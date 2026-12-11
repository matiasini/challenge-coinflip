import { NetworkMessage } from '../NetworkMessage.ts';

export class ConnectionErrorMessage extends NetworkMessage
{
    public readonly errorCode: number;
    public readonly message: string;

    constructor(errorCode: number, message: string = '')
    {
        super();

        this.errorCode = errorCode;
        this.message = message;
    }
}