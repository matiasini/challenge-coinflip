import type { NetworkMessage } from './NetworkMessage.ts';

export interface INetworkConnection
{
    initialize(onMessage: (message: NetworkMessage) => void): void;

    connect(): void;

    disconnect(): void;

    send(message: NetworkMessage): string | null;

    isConnected(): boolean;
}