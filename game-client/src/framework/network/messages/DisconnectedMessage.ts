import { NetworkMessage } from '../NetworkMessage.ts';

export class DisconnectedMessage extends NetworkMessage
{
    public readonly code: number;
    public readonly reason: string;
    public readonly wasClean: boolean;

    constructor(code: number, reason: string = '', wasClean: boolean = false)
    {
        super();

        this.code = code;
        this.reason = reason;
        this.wasClean = wasClean;
    }
}