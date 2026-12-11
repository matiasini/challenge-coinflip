import { Assets, Sprite } from 'pixi.js';

import { AbstractState } from '../../framework/AbstractState.ts';
import { GameLayer } from '../../framework/GameLayers.ts';
import { Button } from '../../framework/ui/Button.ts';

import { GameStateId } from '../GameStateId.ts';
import { MainMenuLayout } from '../layouts/MainMenuLayout.ts';
import { ImageId, AudioId } from '../GameAssets.ts';
import { EventBus } from '../../framework/events/EventBus.ts';
import {BalanceChangedEvent} from "../events/BalanceChangedEvent.ts";
import { NetworkManager } from '../../framework/network/NetworkManager.ts';

import { ConnectedMessage } from '../../framework/network/messages/ConnectedMessage.ts';
import { DisconnectedMessage } from '../../framework/network/messages/DisconnectedMessage.ts';
import { ConnectionErrorMessage } from '../../framework/network/messages/ConnectionErrorMessage.ts';

export class MainMenuState extends AbstractState
{
    constructor()
    {
        super(GameStateId.MainMenu);
    }

    public init(): void
    {
        NetworkManager.instance.subscribe(ConnectedMessage, this.onConnected);
        NetworkManager.instance.subscribe(DisconnectedMessage, this.onDisconnected);
        NetworkManager.instance.subscribe(ConnectionErrorMessage, this.onConnectionError);
        
        this.enter();
    }

    private readonly onConnected = (_message: ConnectedMessage): void =>
    {
        console.log('[MainMenu] Connected to server');
    };

    private readonly onDisconnected = (message: DisconnectedMessage): void =>
    {
        console.log('[MainMenu] Disconnected:', message.code, message.reason);
    };

    private readonly onConnectionError = (message: ConnectionErrorMessage): void =>
    {
        console.error('[MainMenu] Connection error:', message.errorCode, message.message);
    };
    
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

                    NetworkManager.instance.connect();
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
    

    protected override onDestroy(): void
    {
        NetworkManager.instance.unsubscribe(ConnectedMessage, this.onConnected);
        NetworkManager.instance.unsubscribe(DisconnectedMessage, this.onDisconnected);
        NetworkManager.instance.unsubscribe(ConnectionErrorMessage, this.onConnectionError);
    }
}