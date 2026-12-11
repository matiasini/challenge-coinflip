import { DrafteaMessage } from '../../DrafteaMessage.ts';
import { MessageId } from '../../MessageId.ts';

import type { CoinSide } from '../../../gameplay/CoinSide.ts';

export class OutgoingPlaceRoundMessage extends DrafteaMessage
{
    public readonly bet: number;
    public readonly pick: CoinSide;
    public readonly quoteId: string;

    constructor(bet: number, pick: CoinSide, quoteId: string)
    {
        super(MessageId.PlaceRound);

        this.bet = bet;
        this.pick = pick;
        this.quoteId = quoteId;
    }
}