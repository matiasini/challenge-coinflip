import { NetworkMessage } from '../../framework/network/NetworkMessage.ts';
import { MessageId } from './MessageId.ts';

export abstract class DrafteaMessage extends NetworkMessage
{
    public readonly type: MessageId;

    constructor(type: MessageId)
    {
        super();

        this.type = type;
    }
}