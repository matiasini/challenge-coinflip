import { Container } from 'pixi.js';

export enum GameLayer 
{
    Background,
    Middle,
    Foreground,
    UI,
    Popup
}

export class GameLayers 
{
    private readonly layers = new Map<GameLayer, Container>();

    constructor(stage: Container) 
    {
        this.createLayer(stage, GameLayer.Background);
        this.createLayer(stage, GameLayer.Middle);
        this.createLayer(stage, GameLayer.Foreground);
        this.createLayer(stage, GameLayer.UI);
        this.createLayer(stage, GameLayer.Popup);
    }

    private createLayer(stage: Container, layer: GameLayer): void 
    {
        const container = new Container();
        container.label = GameLayer[layer];

        this.layers.set(layer, container);
        stage.addChild(container);
    }

    public getLayer(layer: GameLayer): Container 
    {
        const container = this.layers.get(layer);

        if (!container) 
        {
            throw new Error(`GameLayer not found: ${layer}`);
        }

        return container;
    }

    public addElement(element: Container, layer: GameLayer): void 
    {
        this.getLayer(layer).addChild(element);
    }

    public removeElement(element: Container): void 
    {
        element.removeFromParent();
    }
}