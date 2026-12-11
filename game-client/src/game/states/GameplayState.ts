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

export class GameplayState extends AbstractState
{
    private static readonly DEBUG_LOGS: boolean = true;

    private balanceView!: BalanceView;
    private coinView!: CoinView;

    private sideSelector!: SideSelectorView;
    private betSelector!: BetSelectorView;

    private currentQuote: IncomingGetQuoteMessage | null = null;
    private pendingQuoteRequestId: string | null = null;
    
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

        EventBus.subscribe(BalanceChangedEvent, this.onBalanceChanged);
        
        NetworkManager.instance.subscribe(IncomingGetQuoteMessage, this.onQuoteReceived);
        this.requestQuote();
    }

    private requestQuote(): void
    {
        this.currentQuote = null;
        this.pendingQuoteRequestId = null;

        this.betSelector.clearQuote();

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
    };

    protected override onDestroy(): void
    {
        EventBus.unsubscribe(BalanceChangedEvent, this.onBalanceChanged);
        NetworkManager.instance.unsubscribe(IncomingGetQuoteMessage, this.onQuoteReceived);
    }
}