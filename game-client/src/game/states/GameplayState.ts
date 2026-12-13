import { Sprite } from 'pixi.js';
import { GameLayer } from '../../framework/GameLayers.ts';
import { Orientation, type ViewportInfo } from '../../framework/layout/ViewportManager.ts';
import { AbstractState } from '../../framework/AbstractState.ts';
import { ImageId } from '../GameAssets.ts';
import { GameStateId } from '../GameStateId.ts';

import { EventBus } from '../../framework/events/EventBus.ts';
import { BalanceChangedEvent } from '../events/BalanceChangedEvent.ts';
import { PlayerData } from '../data/PlayerData.ts';
import type { QuoteData } from '../data/QuoteData.ts';
import type { RoundData } from '../data/RoundData.ts';
import { RoundController } from '../gameplay/RoundController.ts';
import { RoundStatus } from '../gameplay/RoundStatus.ts';
import { QuoteController } from '../gameplay/QuoteController.ts';
import type { CoinSide } from '../gameplay/CoinSide.ts';
import { alignLandscapeAreas, GameplayAreasLayout } from '../layouts/GameplayAreasLayout.ts';
import { BalanceArea } from '../views/BalanceArea.ts';
import { CoinArea } from '../views/CoinArea.ts';
import { ControlsArea } from '../views/ControlsArea.ts';

export class GameplayState extends AbstractState
{
    private background!: Sprite;
    private balance!: BalanceArea;
    private coin!: CoinArea;
    private roundController!: RoundController;
    private quoteController!: QuoteController;
    private controls!: ControlsArea;

    constructor()
    {
        super(GameStateId.Gameplay);
    }

    protected override onResize(viewport: ViewportInfo): void
    {
        this.background.setSize(viewport);

        if (viewport.orientation === Orientation.Landscape)
        {
            alignLandscapeAreas(this.balance, this.coin, this.controls);
        }
    }

    public init(): void
    {
        this.createBackground();
        this.createLogo();
        this.createBalanceArea();
        this.createCoinArea();
        this.quoteController = new QuoteController(this.onQuoteChanged);
        this.roundController = new RoundController(this.onRoundStatusChanged, this.onRoundReceived);
        this.createControlsArea();
        this.onResize(this.engine.viewport.info);

        EventBus.subscribe(BalanceChangedEvent, this.onBalanceChanged);
        this.quoteController.requestQuote(this.controls.bet);
    }

    private createBackground(): void
    {
        this.background = this.addElement(Sprite.from(ImageId.Background), GameLayer.Background);
    }

    private createLogo(): void
    {
        const logo = Sprite.from(ImageId.LogoFlipCoin);
        logo.anchor.set(0.5);
        this.addElement(logo, GameLayer.UI, GameplayAreasLayout.logo);
    }

    private createBalanceArea(): void
    {
        this.balance = this.addElement(new BalanceArea(), GameLayer.UI, GameplayAreasLayout.balance);
    }

    private createCoinArea(): void
    {
        this.coin = this.addElement(new CoinArea(this.onSideChanged), GameLayer.Middle, GameplayAreasLayout.coin);
    }

    private createControlsArea(): void
    {
        this.controls = new ControlsArea(PlayerData.instance.balance, this.onBetChanged);
        this.controls.setOnFlip(this.onFlipPressed);
        this.addElement(this.controls, GameLayer.UI, GameplayAreasLayout.controls);
    }

    private readonly onBalanceChanged = (event: BalanceChangedEvent): void =>
    {
        if (this.roundController.isIdle)
        {
            this.controls.setMaxBet(event.balance);
        }
    };

    private readonly onSideChanged = (side: CoinSide): void =>
    {
        console.debug('[Gameplay] Selected side:', side);
    };

    private readonly onBetChanged = (bet: number): void =>
    {
        this.quoteController.requestQuote(bet);
    };

    private readonly onQuoteChanged = (quote: QuoteData | null): void =>
    {
        if (this.roundController.isIdle)
        {
            this.controls.setQuote(quote);
            this.controls.setFlipEnabled(this.roundController.canPlace(this.controls.bet, quote));
        }
    };

    private readonly onFlipPressed = (): void =>
    {
        if (!this.roundController.isIdle)
        {
            this.coin.skip();
            return;
        }

        this.roundController.placeRound(this.controls.bet, this.coin.side, this.quoteController.quote);
    };

    private readonly onRoundStatusChanged = (status: RoundStatus, rejected: boolean): void =>
    {
        // Start the flight from the current levitation pose.
        if (status === RoundStatus.Playing)
        {
            this.controls.setWaiting(false);
            this.controls.setSkipping(true);
            return;
        }

        if (status === RoundStatus.Acknowledging)
        {
            return;
        }

        const idle = status === RoundStatus.Idle;
        const waiting = status === RoundStatus.Requesting;
        this.coin.setSelectionEnabled(idle);
        this.controls.setBetEnabled(idle);
        this.controls.setWaiting(waiting);
        this.coin.setWaiting(waiting);

        if (waiting)
        {
            this.quoteController.invalidate();
        }
        else if (idle)
        {
            if (rejected)
            {
                this.coin.showIssue(false);
            }

            // A clamped bet already requests its quote through onBetChanged.
            const previousBet = this.controls.bet;
            this.controls.setMaxBet(PlayerData.instance.balance);
            if (this.controls.bet === previousBet)
            {
                this.quoteController.requestQuote(this.controls.bet);
            }
        }
        else if (status === RoundStatus.Recovering)
        {
            this.coin.showIssue(true);
        }
    };

    private readonly onRoundReceived = (round: RoundData): void =>
    {
        this.coin.playFlip(round.result, this.controls.turbo, () =>
        {
            this.coin.showResult(round.payout);
            this.controls.showResult(round);
        }, this.onPresentationCompleted);
    };

    private readonly onPresentationCompleted = (): void =>
    {
        this.controls.setSkipping(false);
        this.roundController.acknowledgeRound();
    };

    protected override onDestroy(): void
    {
        this.roundController.destroy();
        this.quoteController.destroy();
        EventBus.unsubscribe(BalanceChangedEvent, this.onBalanceChanged);
    }
}
