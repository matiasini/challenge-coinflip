import { AbstractState } from '../../framework/AbstractState.ts';
import { GameLayer } from '../../framework/GameLayers.ts';

import { GameStateId } from '../GameStateId.ts';
import { GameplayLayout } from '../layouts/GameplayLayout.ts';

import { BalanceView } from '../views/BalanceView.ts';
import { CoinView } from '../views/CoinView.ts';

export class GameplayState extends AbstractState
{
    private balanceView!: BalanceView;
    private coinView!: CoinView;

    constructor()
    {
        super(GameStateId.Gameplay);
    }

    public init(): void
    {
        this.createBalanceView();
        this.createCoinView();
    }

    private createBalanceView(): void
    {
        this.balanceView = new BalanceView();

        this.addElement(
            this.balanceView,
            GameLayer.UI,
            GameplayLayout.balance
        );
    }

    private createCoinView(): void
    {
        this.coinView = new CoinView();

        this.addElement(
            this.coinView,
            GameLayer.Middle,
            GameplayLayout.coin
        );
    }
}