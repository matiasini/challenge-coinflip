import { DrafteaMessage } from '../../DrafteaMessage.ts';
import { MessageId } from '../../MessageId.ts';

export class OutgoingAckRoundMessage extends DrafteaMessage
{
    public readonly roundId: string;

    constructor(roundId: string)
    {
        super(MessageId.AckRound);
        this.roundId = roundId;
    }
}
