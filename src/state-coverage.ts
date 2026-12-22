export function stateCoverage<K extends string>(
    view: { states: readonly K[] },
    visited: Iterable<K>,
) {
    const seen = new Set(visited);
    const missing = view.states.filter((name) => !seen.has(name));
    return {
        total: view.states.length,
        covered: view.states.length - missing.length,
        missing,
    };
}
