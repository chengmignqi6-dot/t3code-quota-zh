export function formatContextWindowCompactionMessage(autoCompactThreshold) {
    if (typeof autoCompactThreshold === "number" && autoCompactThreshold > 0) {
        return `Compacts automatically at about ${autoCompactThreshold.toLocaleString("en-US")} tokens.`;
    }
    return "Context compacts automatically when needed.";
}
