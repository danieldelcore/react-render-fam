/** Export only state names. Fixture values and application data stay private. */
export function stateManifest(
    views: Record<string, { states: readonly string[] }>,
) {
    return {
        version: 1,
        components: Object.entries(views).map(([name, view]) => ({
            name,
            states: view.states,
        })),
    };
}
