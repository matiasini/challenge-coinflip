import { GameEngine } from './framework/GameEngine.ts';

import { GameAssets } from './game/GameAssets.ts';
import { GameStateId } from './game/GameStateId.ts';

import { LoadingState } from './game/states/LoadingState.ts';
import { GameplayState } from './game/states/GameplayState.ts';
import { GameplayStateOld } from './game/states/GameplayStateOld.ts';
import { NetworkManager } from './framework/network/NetworkManager.ts';
import { DrafteaConnection } from './game/network/DrafteaConnection.ts';
import { ConnectionState } from './game/states/ConnectionState.ts';

async function main(): Promise<void>
{
    const engine = GameEngine.instance;

    await engine.init(
        {
            width: 800,
            height: 600,
            responsive: true,
            backgroundColor: 0x202030,
            antialias: true
        });

    GameAssets.register();

    NetworkManager.instance.initialize(new DrafteaConnection('ws://localhost:8081/games/coinflip?userId=test'));
    
    engine.states.registerState(GameStateId.Loading, () => new LoadingState());
    engine.states.registerState(GameStateId.Connection, () => new ConnectionState());
    engine.states.registerState(GameStateId.Gameplay, () => new GameplayState());
    engine.states.registerState(GameStateId.GameplayOld, () => new GameplayStateOld());

    engine.states.changeState(GameStateId.Loading);
}

main();