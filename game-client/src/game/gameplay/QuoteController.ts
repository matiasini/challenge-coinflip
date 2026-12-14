import { GameConfig } from '../config/GameConfig.ts';
import { NetworkManager } from '../../framework/network/NetworkManager.ts';
import { DisconnectedMessage } from '../../framework/network/messages/DisconnectedMessage.ts';
import { QuoteData } from '../data/QuoteData.ts';
import { IncomingGetQuoteMessage } from '../network/messages/incoming/IncomingGetQuoteMessage.ts';
import { OutgoingGetQuoteMessage } from '../network/messages/outgoing/OutgoingGetQuoteMessage.ts';

export class QuoteController
{
    private readonly onQuoteChanged: (quote: QuoteData | null) => void;
    private currentQuote: QuoteData | null = null;
    private pendingQuoteRequest: { reqId: string; bet: number } | null = null;
    private expiryTimer: number | undefined;

    constructor(onQuoteChanged: (quote: QuoteData | null) => void)
    {
        this.onQuoteChanged = onQuoteChanged;
        NetworkManager.instance.subscribe(IncomingGetQuoteMessage, this.onQuoteReceived);
        NetworkManager.instance.subscribe(DisconnectedMessage, this.clearQuote);
    }

    public get quote(): QuoteData | null
    {
        return this.currentQuote?.isExpired ? null : this.currentQuote;
    }

    public requestQuote(bet: number): void
    {
        this.clearQuote();

        if (!Number.isInteger(bet) || bet < GameConfig.MIN_BET || bet > GameConfig.MAX_BET || !NetworkManager.instance.isConnected())
        {
            return;
        }

        const reqId = NetworkManager.instance.send(new OutgoingGetQuoteMessage(bet));
        if (reqId)
        {
            this.pendingQuoteRequest = { reqId, bet };
        }
    }

    private readonly onQuoteReceived = (message: IncomingGetQuoteMessage): void =>
    {
        const request = this.pendingQuoteRequest;
        if (!request || message.reqId !== request.reqId || message.bet !== request.bet)
        {
            return;
        }

        this.pendingQuoteRequest = null;

        if (typeof message.quoteId !== 'string' || !message.quoteId.trim() || typeof message.expiresAt !== 'string')
        {
            return;
        }

        const expiresAt = Date.parse(message.expiresAt);
        if (!Number.isFinite(expiresAt) || !Number.isFinite(message.multiplier) || message.multiplier <= 0)
        {
            return;
        }

        const quote = new QuoteData(message.quoteId, message.bet, message.multiplier, expiresAt);
        if (quote.isExpired)
        {
            return;
        }

        this.currentQuote = quote;
        this.expiryTimer = window.setTimeout(() => this.requestQuote(quote.bet), expiresAt - Date.now());
        this.onQuoteChanged(quote);
    };

    public readonly clearQuote = (): void =>
    {
        window.clearTimeout(this.expiryTimer);
        this.expiryTimer = undefined;
        this.pendingQuoteRequest = null;
        this.currentQuote = null;
        this.onQuoteChanged(null);
    };

    public destroy(): void
    {
        NetworkManager.instance.unsubscribe(IncomingGetQuoteMessage, this.onQuoteReceived);
        NetworkManager.instance.unsubscribe(DisconnectedMessage, this.clearQuote);
        this.clearQuote();
    }
}
