import { DrafteaMessage } from '../../DrafteaMessage.ts';
import { MessageId } from '../../MessageId.ts';

export class IncomingHelloMessage extends DrafteaMessage
{
    public readonly reqId: string;
    public readonly sessionId: string;
    public readonly gameId: string;
    public readonly userId: string;
    public readonly balance: number;
    public readonly openRound: unknown;
    public readonly resumed: boolean;

    constructor(data: WelcomeMessageData)
    {
        super(MessageId.Welcome);

        this.reqId = data.reqId;
        this.sessionId = data.sessionId;
        this.gameId = data.gameId;
        this.userId = data.userId;
        this.balance = data.balance;
        this.openRound = data.openRound;
        this.resumed = data.resumed ?? false;
    }
}

export interface WelcomeMessageData
{
    reqId: string;
    sessionId: string;
    gameId: string;
    userId: string;
    balance: number;
    openRound: unknown;
    resumed?: boolean;
}