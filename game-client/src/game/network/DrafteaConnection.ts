import type { INetworkConnection } from '../../framework/network/INetworkConnection.ts';
import type { NetworkMessage } from '../../framework/network/NetworkMessage.ts';

import { ConnectedMessage } from '../../framework/network/messages/ConnectedMessage.ts';
import { DisconnectedMessage } from '../../framework/network/messages/DisconnectedMessage.ts';
import { ConnectionErrorMessage } from '../../framework/network/messages/ConnectionErrorMessage.ts';

import { DrafteaMessage } from './DrafteaMessage.ts';
import { MessageId } from './MessageId.ts';

import { WelcomeMessage } from './messages/WelcomeMessage.ts';
import type { WelcomeMessageData } from './messages/WelcomeMessage.ts';

export class DrafteaConnection implements INetworkConnection
{
    private readonly url: string;

    private socket: WebSocket | null = null;

    private onMessage: ((message: NetworkMessage) => void) | null = null;
    private requestId: number = 0;

    private static readonly DEBUG_LOGS: boolean = true;
    
    constructor(url: string)
    {
        this.url = url;
    }

    public initialize(onMessage: (message: NetworkMessage) => void): void
    {
        this.onMessage = onMessage;
    }

    public connect(): void
    {
        if (this.socket)
        {
            return;
        }

        const socket = new WebSocket(this.url);

        this.socket = socket;

        socket.onopen = () =>
        {
            console.log('[Draftea] Connected');

            this.onMessage?.(new ConnectedMessage());
        };

        socket.onmessage = (event) =>
        {
            this.handleMessage(event.data);
        };

        socket.onerror = () =>
        {
            console.error('[Draftea] Connection error');

            this.onMessage?.(
                new ConnectionErrorMessage(-1, 'WebSocket connection error')
            );
        };

        socket.onclose = (event) =>
        {
            this.socket = null;

            console.log('[Draftea] Disconnected:', event.code, event.reason);

            this.onMessage?.(
                new DisconnectedMessage(event.code, event.reason, event.wasClean)
            );
        };
    }

    public disconnect(): void
    {
        this.socket?.close();
    }

    public isConnected(): boolean
    {
        return this.socket?.readyState === WebSocket.OPEN;
    }

    public send(message: NetworkMessage): void
    {
        if (!(message instanceof DrafteaMessage))
        {
            throw new Error('Invalid Draftea message');
        }

        if (!this.socket || !this.isConnected())
        {
            throw new Error('Draftea socket is not connected');
        }

        const data =
            {
                ...message,
                reqId: this.generateRequestId()
            };

        const json = JSON.stringify(data);

        if (DrafteaConnection.DEBUG_LOGS)
        {
            console.log('[Draftea] Sent:', json);
        }

        this.socket.send(json);
    }

    private handleMessage(data: unknown): void
    {
        if (DrafteaConnection.DEBUG_LOGS)
        {
            console.log('[Draftea] Received:', data);
        }

        if (typeof data !== 'string')
        {
            console.error('[Draftea] Invalid message format');

            return;
        }

        let json;

        try
        {
            json = JSON.parse(data);
        }
        catch (error)
        {
            console.error('[Draftea] Invalid JSON:', error);

            return;
        }

        if (!json || typeof json.type !== 'string')
        {
            console.error('[Draftea] Invalid message');

            return;
        }

        switch (json.type)
        {
            case MessageId.Welcome:

                this.onMessage?.(
                    new WelcomeMessage(json as WelcomeMessageData)
                );

                break;

            default:
                console.warn('[Draftea] Unhandled message:', json.type);
                break;
        }
    }

    private generateRequestId(): string
    {
        this.requestId++;

        return `c${this.requestId}`;
    }
}