import { DrafteaMessage } from '../../DrafteaMessage.ts';
import { MessageId } from '../../MessageId.ts';

export class OutgoingHelloMessage extends DrafteaMessage
{
    public readonly clientVersion: string;

    constructor(clientVersion: string)
    {
        super(MessageId.Hello);

        this.clientVersion = clientVersion;
    }
}