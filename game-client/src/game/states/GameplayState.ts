import { Assets, Sprite } from 'pixi.js';
import { Button } from '../../framework/ui/Button.ts';
import { GameLayer } from '../../framework/GameLayers.ts';
import { Orientation, type ViewportInfo } from '../../framework/layout/ViewportManager.ts';
import { AbstractState } from '../../framework/AbstractState.ts';
import { ImageId } from '../GameAssets.ts';
import { markStartup, StartupMilestone } from '../StartupTiming.ts';
import { GameStateId } from '../GameStateId.ts';

import { NetworkManager } from '../../framework/network/NetworkManager.ts';
import { DisconnectedMessage } from '../../framework/network/messages/DisconnectedMessage.ts';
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
import { DisconnectionView } from '../views/DisconnectionView.ts';

export class GameplayState extends AbstractState
{
    private background!: Sprite;
    private balance!: BalanceArea;
    private coin!: CoinArea;
    private roundController!: RoundController;
    private quoteController!: QuoteController;
    private controls!: ControlsArea;
    private disconnectionView?: DisconnectionView;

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
        this.createSoundButton();
        this.createBalanceArea();
        this.createCoinArea();
        this.quoteController = new QuoteController(this.onQuoteChanged, this.onQuoteFailed);
        this.roundController = new RoundController(this.onRoundStatusChanged, this.onRoundReceived, this.onRoundRejected);
        this.createControlsArea();
        this.onResize(this.engine.viewport.info);

        NetworkManager.instance.subscribe(DisconnectedMessage, this.onDisconnected);
        EventBus.subscribe(BalanceChangedEvent, this.onBalanceChanged);
        markStartup(StartupMilestone.GameplayReady);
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

    private createSoundButton(): void
    {
        const audio = this.engine.audio;
        const soundOn = Assets.get(ImageId.SoundOn);
        const soundOff = Assets.get(ImageId.SoundOff);

        const button = new Button(
        {
            texture: audio.isMuted ? soundOff : soundOn,
            onTap: () =>
            {
                audio.setMuted(!audio.isMuted);
                button.setTexture(audio.isMuted ? soundOff : soundOn);
            }
        });

        this.addElement(button, GameLayer.UI, GameplayAreasLayout.sound);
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
        this.controls.setOnSkip(this.onSkipPressed);
        this.addElement(this.controls, GameLayer.UI, GameplayAreasLayout.controls);
    }

    private readonly onDisconnected = (): void =>
    {
        if (this.disconnectionView)
        {
            return;
        }

        this.getLayer(GameLayer.Middle).eventMode = 'none';
        this.getLayer(GameLayer.UI).eventMode = 'none';

        this.disconnectionView = new DisconnectionView(this);
    };

    // Player balance and selection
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

    // Quotes and round placement
    private readonly onQuoteChanged = (quote: QuoteData | null, loading = false): void =>
    {
        if (this.roundController.isIdle)
        {
            this.controls.setQuote(quote);
            this.controls.setWaiting(loading);
            if (loading)
            {
                return;
            }

            const canFlip = this.roundController.canPlaceRound(this.controls.bet, quote);
            this.controls.showFlip(this.onFlipPressed, canFlip);

            if (canFlip)
            {
                markStartup(StartupMilestone.FirstBetReady);
            }
        }
    };

    private readonly onQuoteFailed = (): void =>
    {
        if (this.roundController.isIdle)
        {
            this.controls.setWaiting(false);
            this.controls.showQuoteRetry(this.onRetryQuote);
        }
    };

    private readonly onRetryQuote = (): void =>
    {
        this.quoteController.requestQuote(this.controls.bet);
    };

    private readonly onFlipPressed = (): void =>
    {
        this.roundController.placeRound(this.controls.bet, this.coin.side, this.quoteController.quote);
    };

    private readonly onSkipPressed = (): void =>
    {
        this.coin.skip();
    };

    // Each round status owns its UI changes.

    private readonly onRoundStatusChanged = (status: RoundStatus): void =>
    {
        switch (status)
        {
            case RoundStatus.Idle:
                this.onRoundIdle();
                break;

            case RoundStatus.Requesting:
                this.onRoundRequesting();
                break;

            case RoundStatus.Playing:
                this.onRoundPlaying();
                break;

            case RoundStatus.Acknowledging:
                this.onRoundAcknowledging();
                break;

            case RoundStatus.Recovering:
                this.onRoundRecovering();
                break;
        }
    };

    private onRoundIdle(): void
    {
        this.coin.setWaiting(false);
        this.controls.setWaiting(false);
        this.coin.setSelectionEnabled(true);

        // setMaxBet also refreshes the buttons. A changed bet triggers onBetChanged.
        const previousBet = this.controls.bet;
        this.controls.setMaxBet(PlayerData.instance.balance);
        if (this.controls.bet === previousBet)
        {
            this.quoteController.requestQuote(this.controls.bet);
        }
    }

    private onRoundRequesting(): void
    {
        this.coin.setSelectionEnabled(false);
        this.controls.setBetEnabled(false);
        this.coin.setWaiting(true);
        this.controls.setWaiting(true);

        // Stop automatic renewal but keep the quoted values visible during the flip.
        this.quoteController.clearQuote();
    }

    private onRoundPlaying(): void
    {
        // Leave the coin in its current pose so the launch continues from levitation.
        this.controls.setWaiting(false);
        this.controls.showSkip();
    }

    private onRoundAcknowledging(): void
    {
        this.controls.hideSkip();
    }

    private onRoundRecovering(): void
    {
        // Keep input locked until the server confirms what happened.
        this.coin.setSelectionEnabled(false);
        this.controls.setBetEnabled(false);
        this.controls.setWaiting(false);
        this.coin.setWaiting(false);
        this.controls.hideSkip();
        this.coin.showIssue(true);
    }

    private readonly onRoundRejected = (): void =>
    {
        this.coin.showIssue(false);
    };

    // Round presentation

    private readonly onRoundReceived = (round: RoundData): void =>
    {
        this.coin.playFlip(round.result, round.payout, this.controls.turbo, () =>
        {
            this.controls.showResult(round);
        }, this.onRoundPresentationCompleted);
    };

    private readonly onRoundPresentationCompleted = (): void =>
    {
        // Normal playback, Turbo and Skip all acknowledge the round here.
        this.roundController.acknowledgeRound();
    };

    protected override onDestroy(): void
    {
        NetworkManager.instance.unsubscribe(DisconnectedMessage, this.onDisconnected);
        this.roundController.destroy();
        this.quoteController.destroy();
        EventBus.unsubscribe(BalanceChangedEvent, this.onBalanceChanged);
    }
}
