export enum StartupMilestone
{
    EngineReady = 'EngineReady',
    AssetsReady = 'AssetsReady',
    SessionReady = 'SessionReady',
    GameplayReady = 'GameplayReady',
    FirstBetReady = 'FirstBetReady'
}

// Record each milestone once per navigation, even after reconnects or quote refreshes.
export function markStartup(milestone: StartupMilestone): void
{
    if (performance.getEntriesByName(milestone, 'mark').length > 0)
    {
        return;
    }

    const mark = performance.mark(milestone);
    console.log(`[Startup] ${milestone}: ${Math.round(mark.startTime)} ms`);
}
