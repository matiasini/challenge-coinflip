import { DrafteaMessage } from '../../DrafteaMessage.ts';
import { MessageId } from '../../MessageId.ts';

export class IncomingErrorMessage extends DrafteaMessage
{
    public readonly reqId: string;
    public readonly code: string;

    constructor(data: { reqId: string; code: string })
    {
        super(MessageId.Error);
        this.reqId = data.reqId;
        this.code = data.code;
    }
}
