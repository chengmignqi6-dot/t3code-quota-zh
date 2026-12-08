function makeTickStore(read, periodMs) {
    let value = read();
    let timer;
    const listeners = new Set();
    // Each tick lands on a wall-clock boundary so every subscriber updates in
    // the same frame instead of each drifting on its own phase.
    const schedule = () => {
        timer = setTimeout(() => {
            timer = undefined;
            const next = read();
            if (next !== value) {
                value = next;
                for (const listener of listeners)
                    listener();
            }
            // Listeners may unsubscribe (stopping the clock) or resubscribe (arming
            // a fresh timer) while notified; only continue a clock nobody re-armed.
            if (listeners.size > 0 && timer === undefined)
                schedule();
        }, periodMs - (Date.now() % periodMs));
    };
    return {
        subscribe: (listener) => {
            if (listeners.size === 0) {
                value = read();
                schedule();
            }
            listeners.add(listener);
            return () => {
                listeners.delete(listener);
                if (listeners.size === 0) {
                    clearTimeout(timer);
                    timer = undefined;
                }
            };
        },
        getSnapshot: () => {
            if (timer === undefined)
                value = read();
            return value;
        },
    };
}
export const minuteTick = makeTickStore(() => new Date().toISOString().slice(0, 16), 60_000);
