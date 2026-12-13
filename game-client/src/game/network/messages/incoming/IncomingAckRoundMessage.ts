import { DrafteaMessage } from '../../DrafteaMessage.ts';
import { MessageId } from '../../MessageId.ts';

export class IncomingAckRoundMessage extends DrafteaMessage
{
    public readonly reqId: string;
    public readonly roundId: string;
    public readonly balance: number;

    constructor(data: { reqId: string; roundId: string; balance: number })
    {
        super(MessageId.Acked);
        this.reqId = data.reqId;
        this.roundId = data.roundId;
        this.balance = data.balance;
    }
}
