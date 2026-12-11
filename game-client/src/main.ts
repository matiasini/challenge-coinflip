import { GameEngine } from './framework/GameEngine.ts';

import { GameAssets } from './game/GameAssets.ts';
import { GameStateId } from './game/GameStateId.ts';

import { LoadingState } from './game/states/LoadingState.ts';
import { MainMenuState } from './game/states/MainMenuState.ts';
import { GameplayState } from './game/states/GameplayState.ts';

async function main(): Promise<void>
{
    const engine = new GameEngine();

    await engine.init(
        {
            width: 800,
            height: 600,
            responsive: true,
            backgroundColor: 0x202030,
            antialias: true
        });

    GameAssets.register();

    engine.states.registerState(GameStateId.Loading, () => new LoadingState(engine));
    engine.states.registerState(GameStateId.MainMenu, () => new MainMenuState(engine));
    engine.states.registerState(GameStateId.Gameplay, () => new GameplayState(engine));

    engine.states.changeState(GameStateId.Loading);
}

main();