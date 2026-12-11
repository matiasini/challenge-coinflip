import { Assets, Sprite } from 'pixi.js';

import { AbstractState } from '../../framework/AbstractState.ts';
import type { GameEngine } from '../../framework/GameEngine.ts';
import { GameLayer } from '../../framework/GameLayers.ts';
import { Button } from '../../framework/ui/Button.ts';

import { GameStateId } from '../GameStateId.ts';
import { MainMenuLayout } from '../layouts/MainMenuLayout.ts';
import { ImageId, AudioId } from '../GameAssets.ts';
import { EventBus } from '../../framework/events/EventBus.ts';
import {BalanceChangedEvent} from "../events/BalanceChangedEvent.ts";

export class MainMenuState extends AbstractState
{
    private socket: WebSocket | null = null;
    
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
                    
                    //this.changeState(GameStateId.Gameplay);

                    this.connectToServer();

                    EventBus.publish(new BalanceChangedEvent(1500));
                }
            });

        this.addElement(playButton, GameLayer.UI, MainMenuLayout.playButton);

        EventBus.subscribe(BalanceChangedEvent, this.onBalanceChanged);
    }

    private onBalanceChanged(event: BalanceChangedEvent): void
    {
        console.log('New balance:', event.balance);
    }
    
    private connectToServer(): void
    {
        const url = 'ws://localhost:8081/games/coinflip?userId=test';

        this.socket = new WebSocket(url);

        this.socket.onopen = () =>
        {
            console.log('[WebSocket] Connected');
        };

        this.socket.onmessage = (event) =>
        {
            console.log('[WebSocket] Received:', event.data);
        };

        this.socket.onerror = (event) =>
        {
            console.error('[WebSocket] Error:', event);
        };

        this.socket.onclose = (event) =>
        {
            console.log('[WebSocket] Disconnected:', event.code, event.reason);
        };
    }

    protected override onDestroy(): void
    {
        this.socket?.close();
        this.socket = null;
    }
}