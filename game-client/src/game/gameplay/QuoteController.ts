import { GameConfig } from '../config/GameConfig.ts';
import { NetworkManager } from '../../framework/network/NetworkManager.ts';
import { DisconnectedMessage } from '../../framework/network/messages/DisconnectedMessage.ts';
import { QuoteData } from '../data/QuoteData.ts';
import { IncomingErrorMessage } from '../network/messages/incoming/IncomingErrorMessage.ts';
import { IncomingGetQuoteMessage } from '../network/messages/incoming/IncomingGetQuoteMessage.ts';
import { OutgoingGetQuoteMessage } from '../network/messages/outgoing/OutgoingGetQuoteMessage.ts';

export class QuoteController
{
    private readonly onQuoteChanged: (quote: QuoteData | null, loading?: boolean) => void;
    private readonly onQuoteFailed: () => void;
    private currentQuote: QuoteData | null = null;
    private pendingQuoteRequest: { reqId: string; bet: number } | null = null;
    private requestTimeout: number | undefined;
    private retryTimer: number | undefined;
    private retryCount = 0;
    private expiryTimer: number | undefined;

    constructor(onQuoteChanged: (quote: QuoteData | null, loading?: boolean) => void, onQuoteFailed: () => void)
    {
        this.onQuoteChanged = onQuoteChanged;
        this.onQuoteFailed = onQuoteFailed;
        NetworkManager.instance.subscribe(IncomingGetQuoteMessage, this.onQuoteReceived);
        NetworkManager.instance.subscribe(IncomingErrorMessage, this.onServerError);
        NetworkManager.instance.subscribe(DisconnectedMessage, this.clearQuote);
    }

    public get quote(): QuoteData | null
    {
        return this.currentQuote?.isExpired ? null : this.currentQuote;
    }

    public requestQuote(bet: number): void
    {
        if (!Number.isInteger(bet) || bet < GameConfig.MIN_BET || bet > GameConfig.MAX_BET)
        {
            this.clearQuote();
            return;
        }

        this.resetQuote();
        this.onQuoteChanged(null, true);
        this.sendQuoteRequest(bet);
    }

    private sendQuoteRequest(bet: number): void
    {
        if (!NetworkManager.instance.isConnected())
        {
            this.clearQuote();
            return;
        }

        const reqId = NetworkManager.instance.send(new OutgoingGetQuoteMessage(bet));
        if (!reqId)
        {
            this.retryQuote(bet);
            return;
        }

        this.pendingQuoteRequest = { reqId, bet };
        this.requestTimeout = window.setTimeout(this.onRequestTimeout, GameConfig.QUOTE_TIMEOUT_MS);
    }

    private readonly onRequestTimeout = (): void =>
    {
        if (!this.pendingQuoteRequest)
        {
            return;
        }

        console.warn('[QuoteController] get_quote timed out');
        this.retryQuote(this.pendingQuoteRequest.bet);
    };

    private retryQuote(bet: number): void
    {
        this.clearPendingRequest();
        if (this.retryCount >= GameConfig.QUOTE_MAX_RETRIES)
        {
            this.onQuoteFailed();
            return;
        }

        this.retryCount++;
        this.retryTimer = window.setTimeout(() => this.sendQuoteRequest(bet), GameConfig.QUOTE_RETRY_DELAY_MS);
    }

    private readonly onServerError = (message: IncomingErrorMessage): void =>
    {
        const request = this.pendingQuoteRequest;
        if (!request || message.reqId !== request.reqId)
        {
            return;
        }

        if (message.code === 'INTERNAL' || message.code === 'QUOTE_EXPIRED')
        {
            this.retryQuote(request.bet);
            return;
        }

        this.clearQuote();
    };

    private readonly onQuoteReceived = (message: IncomingGetQuoteMessage): void =>
    {
        const request = this.pendingQuoteRequest;
        if (!request || message.reqId !== request.reqId || message.bet !== request.bet)
        {
            return;
        }

        if (typeof message.quoteId !== 'string' || !message.quoteId.trim() || typeof message.expiresAt !== 'string')
        {
            this.retryQuote(request.bet);
            return;
        }

        const expiresAt = Date.parse(message.expiresAt);
        if (!Number.isFinite(expiresAt) || !Number.isFinite(message.multiplier) || message.multiplier <= 0)
        {
            this.retryQuote(request.bet);
            return;
        }

        const quote = new QuoteData(message.quoteId, message.bet, message.multiplier, expiresAt);
        if (quote.isExpired)
        {
            this.retryQuote(request.bet);
            return;
        }

        this.clearPendingRequest();
        this.currentQuote = quote;
        this.expiryTimer = window.setTimeout(() => this.requestQuote(quote.bet), expiresAt - Date.now());
        this.onQuoteChanged(quote);
    };

    private clearPendingRequest(): void
    {
        window.clearTimeout(this.requestTimeout);
        this.requestTimeout = undefined;
        this.pendingQuoteRequest = null;
    }

    private resetQuote(): void
    {
        this.clearPendingRequest();
        window.clearTimeout(this.retryTimer);
        this.retryTimer = undefined;
        this.retryCount = 0;
        window.clearTimeout(this.expiryTimer);
        this.expiryTimer = undefined;
        this.currentQuote = null;
    }

    public readonly clearQuote = (): void =>
    {
        this.resetQuote();
        this.onQuoteChanged(null);
    };

    public destroy(): void
    {
        NetworkManager.instance.unsubscribe(IncomingGetQuoteMessage, this.onQuoteReceived);
        NetworkManager.instance.unsubscribe(IncomingErrorMessage, this.onServerError);
        NetworkManager.instance.unsubscribe(DisconnectedMessage, this.clearQuote);
        this.resetQuote();
    }
}
