import type { INetworkConnection } from './INetworkConnection.ts';
import type { NetworkMessage } from './NetworkMessage.ts';

type MessageType<T extends NetworkMessage> = abstract new (...args: any[]) => T;
type MessageCallback<T extends NetworkMessage> = (message: T) => void;

export class NetworkManager
{
    private static readonly _instance = new NetworkManager();

    private connection: INetworkConnection | null = null;

    private readonly subscribers = new Map<Function, Set<MessageCallback<any>>>();

    private constructor()
    {
    }

    public static get instance(): NetworkManager
    {
        return this._instance;
    }

    // Initialization

    public initialize(connection: INetworkConnection): void
    {
        if (this.connection)
        {
            throw new Error('NetworkManager is already initialized');
        }

        this.connection = connection;

        this.connection.initialize((message) =>
        {
            this.publish(message);
        });
    }

    private getConnection(): INetworkConnection
    {
        if (!this.connection)
        {
            throw new Error('NetworkManager is not initialized');
        }

        return this.connection;
    }

    // Connection

    public connect(): void
    {
        this.getConnection().connect();
    }

    public disconnect(): void
    {
        this.getConnection().disconnect();
    }

    public isConnected(): boolean
    {
        return this.connection?.isConnected() ?? false;
    }

    // Send messages

    public send(message: NetworkMessage): string | null
    {
        return this.getConnection().send(message);
    }

    // Subscriptions

    public subscribe<T extends NetworkMessage>(messageType: MessageType<T>, callback: MessageCallback<T>): void
    {
        let listeners = this.subscribers.get(messageType);

        if (!listeners)
        {
            listeners = new Set<MessageCallback<any>>();

            this.subscribers.set(messageType, listeners);
        }

        listeners.add(callback);
    }

    public unsubscribe<T extends NetworkMessage>(messageType: MessageType<T>, callback: MessageCallback<T>): void
    {
        const listeners = this.subscribers.get(messageType);

        if (!listeners)
        {
            return;
        }

        listeners.delete(callback);

        if (listeners.size === 0)
        {
            this.subscribers.delete(messageType);
        }
    }

    // Dispatch received messages

    private publish(message: NetworkMessage): void
    {
        const listeners = this.subscribers.get(message.constructor);

        if (!listeners)
        {
            return;
        }

        // Copy listeners to allow unsubscription during dispatch.
        for (const callback of [...listeners])
        {
            callback(message);
        }
    }

    public clearAllSubscribers(): void
    {
        this.subscribers.clear();
    }
}