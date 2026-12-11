import { DrafteaMessage } from '../../DrafteaMessage.ts';
import { MessageId } from '../../MessageId.ts';

export class OutgoingGetQuoteMessage extends DrafteaMessage
{
    public readonly bet: number;

    constructor(bet: number)
    {
        super(MessageId.GetQuote);

        this.bet = bet;
    }
}