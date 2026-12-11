import { Assets, Sprite, Text } from 'pixi.js';

import { AbstractState } from '../../framework/AbstractState.ts';
import type { GameEngine } from '../../framework/GameEngine.ts';
import { GameLayer } from '../../framework/GameLayers.ts';

import { GameStateId } from '../GameStateId.ts';
import { GameplayLayout } from '../layouts/GameplayLayout.ts';

import { ImageId } from '../GameAssets.ts';

export class GameplayState extends AbstractState
{
    private sprite!: Sprite;

    constructor(engine: GameEngine)
    {
        super(GameStateId.Gameplay, engine);
    }

    public init(): void
    {
        this.sprite = new Sprite(Assets.get(ImageId.Hero));

        this.sprite.anchor.set(0.5);

        this.addElement(this.sprite, GameLayer.Middle, GameplayLayout.hero);

        const backButton = new Text(
            {
                text: 'BACK',
                style:
                    {
                        fill: 0xffffff,
                        fontSize: 30
                    }
            });

        backButton.eventMode = 'static';
        backButton.cursor = 'pointer';

        backButton.on('pointertap', () =>
        {
            this.changeState(GameStateId.MainMenu);
        });

        this.addElement(backButton, GameLayer.UI, GameplayLayout.backButton);
    }

    public update(deltaTime: number): void
    {
        this.sprite.rotation += deltaTime;
    }
}