import { Container } from 'pixi.js';

import type { GameEngine } from './GameEngine.ts';
import { GameLayer } from './GameLayers.ts';

import { LayoutManager } from './layout/LayoutManager.ts';
import type { LayoutConfig } from './layout/LayoutConfig.ts';
import type { ViewportInfo } from './layout/ViewportManager.ts';

export abstract class AbstractState
{
    public readonly id: string;
    protected readonly engine: GameEngine;

    private readonly layers = new Map<GameLayer, Container>();
    private readonly layoutManager: LayoutManager;
    
    constructor(id: string, engine: GameEngine)
    {
        this.id = id;
        this.engine = engine;

        this.layoutManager = new LayoutManager(engine.viewport.info);
    }

    public abstract init(): void;

    public update(_deltaTime: number): void
    {
    }

    // Viewport
    public onViewportChanged(viewport: ViewportInfo): void
    {
        this.layoutManager.update(viewport);

        this.onResize(viewport);
    }

    protected onResize(_viewport: ViewportInfo): void
    {
    }
    
    // Layers
    protected getLayer(layer: GameLayer): Container
    {
        let container = this.layers.get(layer);

        if (!container)
        {
            container = new Container();
            container.label = `${this.id}_${GameLayer[layer]}`;

            this.layers.set(layer, container);

            this.engine.layers.addElement(container, layer);
        }

        return container;
    }

    // Elements
    protected addElement<T extends Container>(element: T, layer: GameLayer, layout?: LayoutConfig): T
    {
        this.getLayer(layer).addChild(element);

        if (layout)
        {
            this.layoutManager.addElement(element, layout);
        }

        return element;
    }

    protected removeElement(element: Container, destroy: boolean = false): void
    {
        this.layoutManager.removeElement(element);

        element.removeFromParent();

        if (destroy)
        {
            element.destroy({ children: true });
        }
    }

    protected changeState(id: string): void
    {
        this.engine.states.changeState(id);
    }

    // Lifecycle
    protected onDestroy(): void
    {
    }

    public destroy(): void
    {
        try
        {
            this.onDestroy();
        }
        finally
        {
            this.layoutManager.destroy();
            
            for (const container of this.layers.values())
            {
                container.destroy({ children: true });
            }

            this.layers.clear();
        }
    }
}