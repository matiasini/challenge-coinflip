import { AbstractState } from '../../framework/AbstractState.ts';
import { GameStateId } from '../GameStateId.ts';

export class GameplayState extends AbstractState
{
    constructor()
    {
        super(GameStateId.Gameplay);
    }

    public init(): void
    {
    }
}
