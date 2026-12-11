import type { INetworkConnection } from '../../framework/network/INetworkConnection.ts';
import type { NetworkMessage } from '../../framework/network/NetworkMessage.ts';

import { ConnectedMessage } from '../../framework/network/messages/ConnectedMessage.ts';
import { DisconnectedMessage } from '../../framework/network/messages/DisconnectedMessage.ts';
import { ConnectionErrorMessage } from '../../framework/network/messages/ConnectionErrorMessage.ts';

export class DrafteaConnection implements INetworkConnection
{
    private readonly url: string;

    private socket: WebSocket | null = null;

    private onMessage: ((message: NetworkMessage) => void) | null = null;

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

    public send(_message: NetworkMessage): void
    {
        throw new Error('Message serialization not implemented');
    }

    private handleMessage(data: unknown): void
    {
        console.log('[Draftea] Received:', data);
    }
}