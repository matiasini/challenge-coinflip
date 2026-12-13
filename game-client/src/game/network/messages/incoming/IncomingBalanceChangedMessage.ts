import { DrafteaMessage } from '../../DrafteaMessage.ts';
import { MessageId } from '../../MessageId.ts';

export class IncomingBalanceChangedMessage extends DrafteaMessage
{
    public readonly balance: number;

    constructor(data: { balance: number })
    {
        super(MessageId.BalanceChanged);
        this.balance = data.balance;
    }
}
