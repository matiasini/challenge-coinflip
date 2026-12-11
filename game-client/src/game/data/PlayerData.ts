import { EventBus } from '../../framework/events/EventBus.ts';
import { BalanceChangedEvent } from '../events/BalanceChangedEvent.ts';

export class PlayerData
{
    private static readonly _instance = new PlayerData();

    private _balance: number = 0;
    private _userId: string = '';

    private constructor()
    {
    }

    public static get instance(): PlayerData
    {
        return this._instance;
    }

    public get balance(): number
    {
        return this._balance;
    }

    public get userId(): string
    {
        return this._userId;
    }

    public setUserId(userId: string): void
    {
        this._userId = userId;
    }

    public setBalance(balance: number): void
    {
        if (this._balance === balance)
        {
            return;
        }

        this._balance = balance;

        EventBus.publish(new BalanceChangedEvent(balance));
    }
}