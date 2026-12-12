import { AbstractState } from '../../framework/AbstractState.ts';
import { GameLayer } from '../../framework/GameLayers.ts';
import { EventBus } from '../../framework/events/EventBus.ts';

import { GameStateId } from '../GameStateId.ts';
import { GameplayLayout } from '../layouts/GameplayLayout.ts';

import { PlayerData } from '../data/PlayerData.ts';
import { BalanceChangedEvent } from '../events/BalanceChangedEvent.ts';

import { CoinSide } from '../gameplay/CoinSide.ts';

import { BalanceView } from '../views/BalanceView.ts';
import { CoinView } from '../views/CoinView.ts';
import { SideSelectorView } from '../views/SideSelectorView.ts';
import { BetSelectorView } from '../views/BetSelectorView.ts';
import { NetworkManager } from '../../framework/network/NetworkManager.ts';

import { OutgoingGetQuoteMessage } from '../network/messages/outgoing/OutgoingGetQuoteMessage.ts';
import { IncomingGetQuoteMessage } from '../network/messages/incoming/IncomingGetQuoteMessage.ts';
import { DrafteaButton } from '../ui/DrafteaButton.ts';
import { GameTexts } from '../config/GameTexts.ts';

import { OutgoingPlaceRoundMessage } from '../network/messages/outgoing/OutgoingPlaceRoundMessage.ts';

import { IncomingPlaceRoundMessage } from '../network/messages/incoming/IncomingPlaceRoundMessage.ts';

import type { RoundData } from '../data/RoundData.ts';

export class GameplayState extends AbstractState
{
    private static readonly DEBUG_LOGS: boolean = true;

    private balanceView!: BalanceView;
    private coinView!: CoinView;

    private sideSelector!: SideSelectorView;
    private betSelector!: BetSelectorView;

    private currentQuote: IncomingGetQuoteMessage | null = null;
    private pendingQuoteRequestId: string | null = null;

    private flipButton!: DrafteaButton;
    private pendingRoundRequestId: string | null = null;
    private currentRound: RoundData | null = null;
    private roundInProgress: boolean = false;
    
    constructor()
    {
        super(GameStateId.Gameplay);
    }

    public init(): void
    {
        this.createBalanceView();
        this.createCoinView();
        this.createSideSelector();
        this.createBetSelector();
        this.createFlipButton();
        
        EventBus.subscribe(BalanceChangedEvent, this.onBalanceChanged);
        
        NetworkManager.instance.subscribe(IncomingGetQuoteMessage, this.onQuoteReceived);
        NetworkManager.instance.subscribe(IncomingPlaceRoundMessage, this.onRoundReceived);
        
        this.requestQuote();
    }

    private readonly onRoundReceived = (message: IncomingPlaceRoundMessage): void =>
    {
        if (message.reqId !== this.pendingRoundRequestId)
        {
            return;
        }

        this.pendingRoundRequestId = null;

        this.currentRound = message.round;

        if (this.currentRound.result === CoinSide.Heads)
        {
            this.coinView.showHeads();
        }
        else if (this.currentRound.result === CoinSide.Tails)
        {
            this.coinView.showTails();
        }
        else
        {
            console.error('[Gameplay] Invalid coin result');
            return;
        }

        if (GameplayState.DEBUG_LOGS)
        {
            console.log('[Gameplay] Round received:', this.currentRound);
            console.log('[Gameplay] Player pick:', this.currentRound.pick);
            console.log('[Gameplay] Coin result:', this.currentRound.result);
            console.log('[Gameplay] Applied multiplier:', this.currentRound.multiplier);
            console.log('[Gameplay] Payout:', this.currentRound.payout);
        }
    };
    
    private requestQuote(): void
    {
        this.currentQuote = null;
        this.pendingQuoteRequestId = null;

        this.betSelector.clearQuote();

        this.refreshFlipButton();
        if (this.roundInProgress)
        {
            return;
        }
        
        const bet = this.betSelector.bet;

        if (bet <= 0)
        {
            return;
        }

        this.pendingQuoteRequestId = NetworkManager.instance.send(new OutgoingGetQuoteMessage(bet));
    }

    private readonly onQuoteReceived = (message: IncomingGetQuoteMessage): void =>
    {
        if (message.reqId !== this.pendingQuoteRequestId)
        {
            return;
        }

        if (message.bet !== this.betSelector.bet)
        {
            return;
        }

        this.pendingQuoteRequestId = null;

        const expiresAt = Date.parse(message.expiresAt);

        if (!Number.isFinite(expiresAt) || expiresAt <= Date.now())
        {
            return;
        }

        if (!Number.isFinite(message.multiplier) || message.multiplier <= 0)
        {
            return;
        }

        this.currentQuote = message;

        const potentialPayout = message.bet * message.multiplier;

        this.betSelector.setQuote(message.multiplier, potentialPayout);

        this.refreshFlipButton();
        
        if (GameplayState.DEBUG_LOGS) { console.log('[Gameplay] Quote received:', message);}
    };
    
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

    private createSideSelector(): void
    {
        this.sideSelector = new SideSelectorView(this.onSideChanged);

        this.addElement(
            this.sideSelector,
            GameLayer.UI,
            GameplayLayout.sideSelector
        );
    }

    private createBetSelector(): void
    {
        this.betSelector = new BetSelectorView(
            PlayerData.instance.balance,
            this.onBetChanged
        );

        this.addElement(
            this.betSelector,
            GameLayer.UI,
            GameplayLayout.betSelector
        );
    }

    private createFlipButton(): void
    {
        this.flipButton = new DrafteaButton(
            {
                width: 400,
                height: 80,
                text: GameTexts.getText(GameTexts.Flip),
                onTap: this.onFlipPressed
            });

        this.addElement(
            this.flipButton,
            GameLayer.UI,
            GameplayLayout.flipButton
        );

        this.flipButton.setEnabled(false);
    }
    
    private readonly onSideChanged = (side: CoinSide): void =>
    {
        if (GameplayState.DEBUG_LOGS)
        {
            console.log('[Gameplay] Selected side:', side);
        }
    };

    private readonly onBetChanged = (bet: number): void =>
    {
        if (GameplayState.DEBUG_LOGS) { console.log('[Gameplay] Bet changed:', bet);}

        this.requestQuote();
    };

    private readonly onBalanceChanged = (event: BalanceChangedEvent): void =>
    {
        this.betSelector.setMaxBet(event.balance);
        this.refreshFlipButton();
    };

    protected override onDestroy(): void
    {
        EventBus.unsubscribe(BalanceChangedEvent, this.onBalanceChanged);
        NetworkManager.instance.unsubscribe(IncomingGetQuoteMessage, this.onQuoteReceived);
        NetworkManager.instance.unsubscribe(IncomingPlaceRoundMessage, this.onRoundReceived);

    }

    private readonly onFlipPressed = (): void =>
    {
        if (!this.canFlip() || !this.currentQuote)
        {
            this.refreshFlipButton();

            if (!this.roundInProgress && NetworkManager.instance.isConnected())
            {
                this.requestQuote();
            }

            return;
        }

        const bet = this.betSelector.bet;
        const side = this.sideSelector.side;
        const quoteId = this.currentQuote.quoteId;

        this.setRoundInProgress(true);

        this.pendingRoundRequestId = NetworkManager.instance.send( new OutgoingPlaceRoundMessage(bet, side, quoteId));

        if (this.pendingRoundRequestId === null)
        {
            console.error('[Gameplay] Unable to send round request');
            this.setRoundInProgress(false);
            this.requestQuote();
            return;
        }

        if (GameplayState.DEBUG_LOGS) { console.log('[Gameplay] Round requested:', bet, side, quoteId);}
    };

    private setRoundInProgress(inProgress: boolean): void
    {
        this.roundInProgress = inProgress;

        this.betSelector.setEnabled(!inProgress);
        this.sideSelector.setEnabled(!inProgress);

        this.refreshFlipButton();
    }
    
    private canFlip(): boolean
    {
        if (this.roundInProgress)
        {
            return false;
        }

        if (!NetworkManager.instance.isConnected())
        {
            return false;
        }

        if (!this.currentQuote)
        {
            return false;
        }

        if (this.currentQuote.bet !== this.betSelector.bet)
        {
            return false;
        }

        if (this.betSelector.bet <= 0)
        {
            return false;
        }

        if (this.betSelector.bet > PlayerData.instance.balance)
        {
            return false;
        }

        const expiresAt = Date.parse(this.currentQuote.expiresAt);

        return Number.isFinite(expiresAt) && expiresAt > Date.now();
    }

    private refreshFlipButton(): void
    {
        this.flipButton.setEnabled(this.canFlip());
    }
}