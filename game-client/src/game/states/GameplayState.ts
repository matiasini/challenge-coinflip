import { Sprite } from 'pixi.js';
import { GameLayer } from '../../framework/GameLayers.ts';
import type { ViewportInfo } from '../../framework/layout/ViewportManager.ts';
import { AbstractState } from '../../framework/AbstractState.ts';
import { ImageId } from '../GameAssets.ts';
import { GameStateId } from '../GameStateId.ts';

export class GameplayState extends AbstractState
{
    private background!: Sprite;

    constructor()
    {
        super(GameStateId.Gameplay);
    }

    protected override onResize(viewport: ViewportInfo): void
    {
        this.background.setSize(viewport);
    }

    public init(): void
    {
        this.background = this.addElement(Sprite.from(ImageId.Background), GameLayer.Background);
        this.background.setSize(this.engine.viewport.info);
    }
}
