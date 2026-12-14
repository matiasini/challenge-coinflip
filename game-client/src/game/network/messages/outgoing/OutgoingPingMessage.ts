import { DrafteaMessage } from '../../DrafteaMessage.ts';
import { MessageId } from '../../MessageId.ts';

export class OutgoingPingMessage extends DrafteaMessage
{
    constructor()
    {
        super(MessageId.Ping);
    }
}
