import { GameEvent } from '../../framework/events/GameEvent.ts';

export class BalanceChangedEvent extends GameEvent
{
    public readonly balance: number;

    constructor(balance: number)
    {
        super();

        this.balance = balance;
    }
}