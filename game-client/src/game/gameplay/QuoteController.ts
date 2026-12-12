import { NetworkManager } from '../../framework/network/NetworkManager.ts';
import { DisconnectedMessage } from '../../framework/network/messages/DisconnectedMessage.ts';
import { QuoteData } from '../data/QuoteData.ts';
import { IncomingGetQuoteMessage } from '../network/messages/incoming/IncomingGetQuoteMessage.ts';
import { OutgoingGetQuoteMessage } from '../network/messages/outgoing/OutgoingGetQuoteMessage.ts';

export class QuoteController
{
    private readonly onChanged: (quote: QuoteData | null) => void;
    private currentQuote: QuoteData | null = null;
    private pending: { reqId: string; bet: number } | null = null;
    private expiryTimer: number | undefined;

    constructor(onChanged: (quote: QuoteData | null) => void)
    {
        this.onChanged = onChanged;
        NetworkManager.instance.subscribe(IncomingGetQuoteMessage, this.onQuoteReceived);
        NetworkManager.instance.subscribe(DisconnectedMessage, this.invalidate);
    }

    public get quote(): QuoteData | null
    {
        return this.currentQuote?.isExpired ? null : this.currentQuote;
    }

    public requestQuote(bet: number): void
    {
        this.invalidate();

        if (!Number.isInteger(bet) || bet <= 0 || !NetworkManager.instance.isConnected())
        {
            return;
        }

        const reqId = NetworkManager.instance.send(new OutgoingGetQuoteMessage(bet));
        if (reqId)
        {
            this.pending = { reqId, bet };
        }
    }

    private readonly onQuoteReceived = (message: IncomingGetQuoteMessage): void =>
    {
        if (!this.pending || message.reqId !== this.pending.reqId || message.bet !== this.pending.bet)
        {
            return;
        }

        this.pending = null;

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
        this.onChanged(quote);
    };

    public readonly invalidate = (): void =>
    {
        window.clearTimeout(this.expiryTimer);
        this.expiryTimer = undefined;
        this.pending = null;
        this.currentQuote = null;
        this.onChanged(null);
    };

    public destroy(): void
    {
        NetworkManager.instance.unsubscribe(IncomingGetQuoteMessage, this.onQuoteReceived);
        NetworkManager.instance.unsubscribe(DisconnectedMessage, this.invalidate);
        this.invalidate();
    }
}
