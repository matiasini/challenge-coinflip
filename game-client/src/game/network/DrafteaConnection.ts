import { GameConfig } from '../config/GameConfig.ts';
import { IncomingAckRoundMessage } from './messages/incoming/IncomingAckRoundMessage.ts';
import { IncomingBalanceChangedMessage } from './messages/incoming/IncomingBalanceChangedMessage.ts';
import { IncomingErrorMessage } from './messages/incoming/IncomingErrorMessage.ts';
import type { INetworkConnection } from '../../framework/network/INetworkConnection.ts';
import type { NetworkMessage } from '../../framework/network/NetworkMessage.ts';

import { ConnectedMessage } from '../../framework/network/messages/ConnectedMessage.ts';
import { DisconnectedMessage } from '../../framework/network/messages/DisconnectedMessage.ts';
import { ConnectionErrorMessage } from '../../framework/network/messages/ConnectionErrorMessage.ts';

import { DrafteaMessage } from './DrafteaMessage.ts';
import { MessageId } from './MessageId.ts';

import { IncomingHelloMessage } from './messages/incoming/IncomingHelloMessage.ts';
import type { WelcomeMessageData } from './messages/incoming/IncomingHelloMessage.ts';
import { IncomingGetQuoteMessage } from './messages/incoming/IncomingGetQuoteMessage.ts';
import type { QuoteMessageData } from './messages/incoming/IncomingGetQuoteMessage.ts';
import { IncomingPlaceRoundMessage } from './messages/incoming/IncomingPlaceRoundMessage.ts';
import type { IncomingPlaceRoundMessageData } from './messages/incoming/IncomingPlaceRoundMessage.ts';

export class DrafteaConnection implements INetworkConnection
{
    private readonly url: string;

    private socket: WebSocket | null = null;

    private onMessage: ((message: NetworkMessage) => void) | null = null;

    constructor(userId: string, sessionId?: string)
    {
        this.url = this.buildUrl(userId, sessionId);
    }

    private buildUrl(userId: string, sessionId?: string): string
    {
        const url = new URL(`/games/${GameConfig.GAME_ID}`, GameConfig.SERVER_URL);
        url.searchParams.set('userId', userId);

        if (sessionId)
        {
            url.searchParams.set('sessionId', sessionId);
        }

        return url.toString();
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
            if (GameConfig.DEBUG_NETWORK)
            {
                console.log('[Draftea] Connected');
            }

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

            if (GameConfig.DEBUG_NETWORK)
            {
                console.log('[Draftea] Disconnected:', event.code, event.reason);
            }

            this.onMessage?.(
                new DisconnectedMessage(event.code, event.reason, event.wasClean)
            );
        };
    }

    public disconnect(): void
    {
        const socket = this.socket;
        if (!socket)
        {
            return;
        }

        // A cancelled attempt must not dispatch late events into the next connection.
        this.socket = null;
        socket.onopen = null;
        socket.onmessage = null;
        socket.onerror = null;
        socket.onclose = null;
        socket.close();
    }

    public isConnected(): boolean
    {
        return this.socket?.readyState === WebSocket.OPEN;
    }

    public send(message: NetworkMessage): string | null
    {
        if (!(message instanceof DrafteaMessage))
        {
            throw new Error('Invalid Draftea message');
        }

        if (!this.socket || !this.isConnected())
        {
            throw new Error('Draftea socket is not connected');
        }

        const reqId = this.generateRequestId();
        
        const data =
            {
                ...message,
                reqId: reqId
            };

        const json = JSON.stringify(data);

        try
        {
            this.socket.send(json);
        }
        catch (error)
        {
            console.error('[Draftea] Send failed:', error);

            return null;
        }

        if (GameConfig.DEBUG_NETWORK)
        {
            console.log('[Draftea] Sent:', json);
        }

        return reqId;
    }

    private handleMessage(data: unknown): void
    {
        if (GameConfig.DEBUG_NETWORK)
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

                this.onMessage?.(new IncomingHelloMessage(json as WelcomeMessageData));

                break;
                
            case MessageId.Quote:
            {
                this.onMessage?.(new IncomingGetQuoteMessage(json as QuoteMessageData));

                break;
            }
            case MessageId.BalanceChanged:
                this.onMessage?.(new IncomingBalanceChangedMessage(json));
                break;

            case MessageId.Error:
                this.onMessage?.(new IncomingErrorMessage(json));
                break;

            case MessageId.Acked:
                this.onMessage?.(new IncomingAckRoundMessage(json));
                break;

            case MessageId.Round:
            {
                this.onMessage?.(new IncomingPlaceRoundMessage(json as IncomingPlaceRoundMessageData));
                break;
            }
            default:
                console.warn('[Draftea] Unhandled message:', json.type);
                break;
        }
    }

    private generateRequestId(): string
    {
        return crypto.randomUUID();
    }
}