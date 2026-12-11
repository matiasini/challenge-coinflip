import { GameEvent } from './GameEvent.ts';

export class GenericEvent extends GameEvent
{
    public readonly eventId: string;
    public readonly payload: Map<string, unknown> | null;

    constructor(eventId: string, payload: Map<string, unknown> | null = null)
    {
        super();

        this.eventId = eventId;
        this.payload = payload;
    }
}