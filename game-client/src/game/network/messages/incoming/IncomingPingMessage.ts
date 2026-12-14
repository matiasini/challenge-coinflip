import { DrafteaMessage } from '../../DrafteaMessage.ts';
import { MessageId } from '../../MessageId.ts';

export class IncomingPingMessage extends DrafteaMessage
{
    public readonly reqId: string;

    constructor(data: { reqId: string })
    {
        super(MessageId.Pong);
        this.reqId = data.reqId;
    }
}
