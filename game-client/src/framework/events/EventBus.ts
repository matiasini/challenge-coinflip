import { GameEvent } from './GameEvent.ts';
import { GenericEvent } from './GenericEvent.ts';

type EventType<T extends GameEvent> = abstract new (...args: any[]) => T;
type EventCallback<T extends GameEvent> = (event: T) => void;

export class EventBus
{
    private static readonly subscribers = new Map<Function, Set<EventCallback<any>>>();

    public static subscribe<T extends GameEvent>(eventType: EventType<T>, callback: EventCallback<T>): void
    {
        let listeners = this.subscribers.get(eventType);

        if (!listeners)
        {
            listeners = new Set<EventCallback<any>>();

            this.subscribers.set(eventType, listeners);
        }

        listeners.add(callback);
    }

    public static unsubscribe<T extends GameEvent>(eventType: EventType<T>, callback: EventCallback<T>): void
    {
        const listeners = this.subscribers.get(eventType);

        if (!listeners)
        {
            return;
        }

        listeners.delete(callback);

        if (listeners.size === 0)
        {
            this.subscribers.delete(eventType);
        }
    }

    public static publish<T extends GameEvent>(event: T): void
    {
        const listeners = this.subscribers.get(event.constructor);

        if (!listeners)
        {
            return;
        }

        // Copy listeners to allow unsubscription during dispatch.
        for (const callback of [...listeners])
        {
            callback(event);
        }
    }

    public static publishGeneric(eventId: string, payload: Map<string, unknown> | null = null): void
    {
        this.publish(new GenericEvent(eventId, payload));
    }

    public static clearAll(): void
    {
        this.subscribers.clear();
    }
}