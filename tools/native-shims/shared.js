import { isProviderAvailable } from "@t3tools/contracts";
import * as DateTime from "effect/DateTime";
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
function providersWithLimits(providers) {
    return providers.filter((provider) => provider.enabled &&
        provider.installed &&
        isProviderAvailable(provider) &&
        provider.usageLimits !== undefined);
}
function accountKey(driver, email, limits) {
    const normalizedEmail = email?.trim().toLowerCase();
    if (normalizedEmail)
        return `${driver}:${normalizedEmail}`;
    return limits?.credentialFingerprint
        ? `${driver}:credential:${limits.credentialFingerprint}`
        : null;
}
const nativeReport = (provider) => ({
    driver: provider.driver,
    email: provider.auth.email,
    workspaceId: provider.auth.workspaceId,
    usageLimits: provider.usageLimits,
});
function accountKeyResolver(reports) {
    const workspaces = new Map();
    for (const report of reports) {
        const key = accountKey(report.driver, report.email, report.usageLimits);
        if (key && report.workspaceId) {
            workspaces.set(key, (workspaces.get(key) ?? new Set()).add(report.workspaceId));
        }
    }
    return (report) => {
        const key = accountKey(report.driver, report.email, report.usageLimits);
        if (!key)
            return null;
        if (report.workspaceId)
            return `${key}:${report.workspaceId}`;
        const known = workspaces.get(key);
        if (!known)
            return key;
        return known.size === 1 ? `${key}:${[...known][0]}` : null;
    };
}
const hubAccountName = (account) => account.id.replace(/\.json$/i, "");
export function limitsNotice(limits) {
    if (limits.unavailable?.reason === "unsupported") {
        return limits.unavailable.message ?? "This account has no subscription limits.";
    }
    if (limits.unavailable?.reason === "probeFailed") {
        return limits.unavailable.message ?? "Could not read limits.";
    }
    return limits.windows.length === 0 ? "No limits reported." : null;
}
export function remainingPercent(window) {
    return Math.round(100 - Math.max(0, Math.min(100, window.usedPercent)));
}
function resetMillis(window) {
    if (window.resetsAt === undefined)
        return null;
    const at = Date.parse(window.resetsAt);
    return Number.isFinite(at) ? at : null;
}
export function elapsedShare(window, now) {
    const resetsAt = resetMillis(window);
    if (resetsAt === null || window.windowDurationMins === undefined)
        return null;
    const length = window.windowDurationMins * MINUTE;
    if (length <= 0)
        return null;
    return Math.max(0, Math.min(1, (length - (resetsAt - now)) / length));
}
export function paceRemainingPercent(window, now) {
    const elapsed = elapsedShare(window, now);
    return elapsed === null ? null : Math.round((1 - elapsed) * 100);
}
export function paceOf(window, now) {
    const elapsed = elapsedShare(window, now);
    return elapsed === null ? null : paceOfShares(window.usedPercent, elapsed);
}
function paceOfShares(usedPercent, elapsed) {
    const gap = usedPercent - elapsed * 100;
    if (gap > 5)
        return "ahead";
    if (gap < -5)
        return "under";
    return "on";
}
export function formatDuration(ms) {
    const remaining = Math.max(0, ms);
    const days = Math.floor(remaining / DAY);
    const hours = Math.floor((remaining % DAY) / HOUR);
    const minutes = Math.floor((remaining % HOUR) / MINUTE);
    if (days > 0)
        return `${days}d ${hours}h`;
    if (hours > 0)
        return `${hours}h ${minutes}m`;
    return `${minutes}m`;
}
export function hasProviderUsageLimits(driver, providers, sources) {
    return (providersWithLimits(providers).some((provider) => provider.driver === driver) ||
        sources.some((source) => source.accounts.some((account) => account.driver === driver) ||
            (source.error !== undefined && source.accounts.length === 0)));
}
export function collectProviderUsageLimits(instanceId, providers, sources, now) {
    const selected = providers.find((provider) => provider.instanceId === instanceId);
    if (!selected || !hasProviderUsageLimits(selected.driver, providers, sources))
        return null;
    const resolveKey = accountKeyResolver([
        ...providers.filter((provider) => provider.enabled).map(nativeReport),
        ...sources.flatMap((source) => source.accounts),
    ]);
    const nativeByAccount = new Map();
    for (const provider of providersWithLimits(providers)) {
        if (provider.driver !== selected.driver || !provider.usageLimits)
            continue;
        const snapshot = { provider, limits: provider.usageLimits };
        const key = resolveKey(nativeReport(provider)) ?? `instance:${provider.instanceId}`;
        const previous = nativeByAccount.get(key);
        const previousUsable = previous ? limitsNotice(previous.usage.limits) === null : false;
        const usable = limitsNotice(snapshot.limits) === null;
        const providerWins = !previous ||
            (usable && !previousUsable) ||
            (usable === previousUsable &&
                Date.parse(snapshot.limits.checkedAt) > Date.parse(previous.usage.limits.checkedAt));
        const previousCredit = previous?.credits;
        const credits = snapshot.limits.resetCredits &&
            (!previousCredit ||
                Date.parse(snapshot.limits.checkedAt) > Date.parse(previousCredit.limits.checkedAt))
            ? snapshot
            : (previousCredit ?? null);
        nativeByAccount.set(key, {
            usage: providerWins ? snapshot : previous.usage,
            credits,
        });
    }
    const native = [...nativeByAccount.values()];
    const nativeAccountKeys = new Set(native.flatMap(({ usage: { provider, limits } }) => {
        const key = resolveKey(nativeReport(provider));
        return key && limits.windows.length && !limits.unavailable ? [key] : [];
    }));
    const accounts = [];
    const notices = [];
    for (const { usage: { provider, limits }, credits, } of native) {
        const key = resolveKey(nativeReport(provider));
        const hubCredits = sources
            .flatMap((source) => source.accounts.map((account) => ({ source, account })))
            .filter(({ account }) => key !== null &&
            resolveKey(account) === key &&
            account.usageLimits.resetCredits &&
            !limitsNotice(account.usageLimits))
            .sort((a, b) => Date.parse(b.account.usageLimits.checkedAt) - Date.parse(a.account.usageLimits.checkedAt))[0];
        const hubCreditId = hubCredits?.account.usageLimits.resetCredits?.nextCreditId;
        const showHubCredits = hubCredits &&
            (!credits ||
                Date.parse(hubCredits.account.usageLimits.checkedAt) >
                    Date.parse(credits.limits.checkedAt));
        const shownCredits = showHubCredits
            ? hubCredits.account.usageLimits.resetCredits
            : credits?.limits.resetCredits;
        accounts.push({
            id: provider.instanceId,
            driver: provider.driver,
            label: `${provider.displayName?.trim() || String(provider.driver)} [${provider.instanceId}]`,
            ...(provider.auth.label ? { plan: provider.auth.label } : {}),
            instanceId: provider.instanceId,
            resetCreditInput: hubCreditId && hubCredits
                ? {
                    sourceId: hubCredits.source.id,
                    accountId: hubCredits.account.id,
                    creditId: hubCreditId,
                }
                : { instanceId: credits?.provider.instanceId ?? provider.instanceId },
            ...(provider.displayName ? { displayName: provider.displayName } : {}),
            ...(provider.accentColor ? { accentColor: provider.accentColor } : {}),
            ...(provider.auth.email ? { email: provider.auth.email } : {}),
            limits: shownCredits ? { ...limits, resetCredits: shownCredits } : limits,
        });
    }
    for (const source of sources) {
        const matching = source.accounts.filter((account) => account.driver === selected.driver);
        for (const account of matching) {
            const key = resolveKey(account);
            if (key && nativeAccountKeys.has(key))
                continue;
            accounts.push({
                id: `${source.id}:${account.id}`,
                driver: account.driver,
                label: `${source.label} · ${account.displayName ?? hubAccountName(account)}`,
                sourceLabel: source.kind === "magpie" ? "Magpie" : "CLI Proxy",
                ...(account.usageLimits.resetCredits?.nextCreditId
                    ? {
                        resetCreditInput: {
                            sourceId: source.id,
                            accountId: account.id,
                            creditId: account.usageLimits.resetCredits.nextCreditId,
                        },
                    }
                    : {}),
                ...(account.plan ? { plan: account.plan } : {}),
                ...(account.email ? { email: account.email } : {}),
                limits: account.usageLimits,
            });
        }
        if (source.error && (matching.length > 0 || source.accounts.length === 0)) {
            notices.push(`${source.label}: ${source.error}`);
        }
    }
    return { createdAt: DateTime.formatIso(DateTime.makeUnsafe(now)), accounts, notices };
}
