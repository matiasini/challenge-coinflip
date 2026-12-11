import { DrafteaMessage } from '../../DrafteaMessage.ts';
import { MessageId } from '../../MessageId.ts';

import type { RoundData } from '../../../data/RoundData.ts';

export interface IncomingPlaceRoundMessageData
{
    reqId: string;
    round: RoundData;
}

export class IncomingPlaceRoundMessage extends DrafteaMessage
{
    public readonly reqId: string;
    public readonly round: RoundData;

    constructor(data: IncomingPlaceRoundMessageData)
    {
        super(MessageId.Round);

        this.reqId = data.reqId;
        this.round = data.round;
    }
}