import { AbstractState } from './AbstractState.ts';
import type { ViewportInfo } from './layout/ViewportManager.ts';

export class StateManager 
{
    private readonly factories = new Map<string, () => AbstractState>();

    private currentState: AbstractState | null = null;

    public registerState(id: string, factory: () => AbstractState): void 
    {
        if (this.factories.has(id))
        {
            throw new Error(`State already registered: ${id}`);
        }

        this.factories.set(id, factory);
    }

    public changeState(id: string): void 
    {
        const factory = this.factories.get(id);

        if (!factory)
        {
            throw new Error(`State not registered: ${id}`);
        }

        const previousState = this.currentState;
        this.currentState = null;

        previousState?.destroy();

        this.currentState = factory();
        this.currentState.init();
    }

    public update(deltaTime: number): void 
    {
        this.currentState?.update(deltaTime);
    }

    public getCurrentStateId(): string | null 
    {
        return this.currentState?.id ?? null;
    }

    public onViewportChanged(viewport: ViewportInfo): void
    {
        this.currentState?.onViewportChanged(viewport);
    }
}