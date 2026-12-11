import { DrafteaMessage } from '../../DrafteaMessage.ts';
import { MessageId } from '../../MessageId.ts';

export interface QuoteMessageData
{
    reqId: string;
    quoteId: string;
    bet: number;
    multiplier: number;
    expiresAt: string;
}

export class IncomingGetQuoteMessage extends DrafteaMessage
{
    public readonly reqId: string;
    public readonly quoteId: string;

    public readonly bet: number;
    public readonly multiplier: number;

    public readonly expiresAt: string;

    constructor(data: QuoteMessageData)
    {
        super(MessageId.Quote);

        this.reqId = data.reqId;
        this.quoteId = data.quoteId;

        this.bet = data.bet;
        this.multiplier = data.multiplier;

        this.expiresAt = data.expiresAt;
    }
}