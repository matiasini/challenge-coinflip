import { Application } from 'pixi.js';
import { GameLayers } from './GameLayers.ts';
import { StateManager } from './StateManager.ts';
import { ViewportManager } from './layout/ViewportManager.ts';
import type { ViewportInfo } from './layout/ViewportManager.ts';
import { AudioManager } from './audio/AudioManager.ts';

export interface GameEngineConfig
{
    width: number;
    height: number;

    responsive?: boolean;
    backgroundColor?: number;
    antialias?: boolean;
}

export class GameEngine
{
    private static readonly _instance = new GameEngine();
    
    public readonly app = new Application();
    public readonly states = new StateManager();
    public readonly audio = new AudioManager();
    
    public layers!: GameLayers;
    public viewport!: ViewportManager;

    public static get instance(): GameEngine
    {
        return this._instance;
    }

    private constructor()
    {
    }
    
    public async init(config: GameEngineConfig): Promise<void>
    {
        this.viewport = new ViewportManager(
            config.width,
            config.height,
            config.responsive ?? false,
            (viewport) =>
            {
                if (this.app.renderer)
                {
                    this.onViewportChanged(viewport);
                }
            }
        );

        await this.app.init(
            {
                width: this.viewport.info.width,
                height: this.viewport.info.height,
                backgroundColor: config.backgroundColor ?? 0x000000,
                antialias: config.antialias ?? true,
                resolution: Math.min(window.devicePixelRatio, 2),
                autoDensity: true
            });

        document.body.appendChild(this.app.canvas);

        this.layers = new GameLayers(this.app.stage);

        this.onViewportChanged(this.viewport.info);

        this.app.ticker.add((ticker) =>
        {
            this.states.update(ticker.deltaMS / 1000);
        });
    }

    private onViewportChanged(viewport: ViewportInfo): void
    {
        this.app.renderer.resize(viewport.width, viewport.height);

        this.states.onViewportChanged(viewport);
    }
}