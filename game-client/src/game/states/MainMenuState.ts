import { Assets, Sprite } from 'pixi.js';

import { AbstractState } from '../../framework/AbstractState.ts';
import type { GameEngine } from '../../framework/GameEngine.ts';
import { GameLayer } from '../../framework/GameLayers.ts';
import { Button } from '../../framework/ui/Button.ts';

import { GameStateId } from '../GameStateId.ts';
import { MainMenuLayout } from '../layouts/MainMenuLayout.ts';
import { ImageId, AudioId } from '../GameAssets.ts';

export class MainMenuState extends AbstractState
{
    constructor(engine: GameEngine)
    {
        super(GameStateId.MainMenu, engine);
    }

    public init(): void
    {
        this.enter();
    }

    private enter(): void
    {
        const sprite = new Sprite(Assets.get(ImageId.Hero));

        sprite.anchor.set(0.5);

        this.addElement(sprite, GameLayer.Middle, MainMenuLayout.hero);

        const playButton = new Button(
            {
                texture: Assets.get(ImageId.Hero),
                text: 'PLAY',

                onTap: () =>
                {
                    this.engine.audio.play(AudioId.Click);
                    
                    this.changeState(GameStateId.Gameplay);
                }
            });

        this.addElement(playButton, GameLayer.UI, MainMenuLayout.playButton);
    }
}