import { GameConfig } from '../config/GameConfig.ts';
import { Sprite, Text } from 'pixi.js';

import type { ViewportInfo } from '../../framework/layout/ViewportManager.ts';
import { AbstractState } from '../../framework/AbstractState.ts';
import { GameLayer } from '../../framework/GameLayers.ts';

import { NetworkManager } from '../../framework/network/NetworkManager.ts';
import { ConnectedMessage } from '../../framework/network/messages/ConnectedMessage.ts';
import { DisconnectedMessage } from '../../framework/network/messages/DisconnectedMessage.ts';
import { ConnectionErrorMessage } from '../../framework/network/messages/ConnectionErrorMessage.ts';

import { ImageId } from '../GameAssets.ts';
import { markStartup, StartupMilestone } from '../StartupTiming.ts';
import { GameStateId } from '../GameStateId.ts';
import { ConnectionLayout } from '../layouts/ConnectionLayout.ts';
import { OutgoingHelloMessage } from '../network/messages/outgoing/OutgoingHelloMessage.ts';
import { IncomingHelloMessage } from '../network/messages/incoming/IncomingHelloMessage.ts';
import { PlayerData } from '../data/PlayerData.ts';
import { GameTexts } from '../config/GameTexts.ts';

export class ConnectionState extends AbstractState
{
    private background!: Sprite;

    private statusText!: Text;

    private statusMessage: string = GameTexts.getText(GameTexts.Connecting);
    private animateStatus: boolean = true;

    private elapsedTime: number = 0;
    private dotCount: number = 0;

    constructor()
    {
        super(GameStateId.Connection);
    }

    protected override onResize(viewport: ViewportInfo): void
    {
        this.background.setSize(viewport);
    }

    public init(): void
    {
        this.background = this.addElement(Sprite.from(ImageId.Background), GameLayer.Background);
        this.background.setSize(this.engine.viewport.info);
        this.createStatusText();
        this.subscribeMessages();

        NetworkManager.instance.connect();
    }

    private createStatusText(): void
    {
        this.statusText = new Text(
            {
                text: GameTexts.getText(GameTexts.Connecting),
                style:
                    {
                        fill: 0xffffff,
                        fontSize: 32,
                        fontWeight: 'bold',
                        align: 'center'
                    }
            });

        this.statusText.anchor.set(0.5);

        this.addElement(
            this.statusText,
            GameLayer.UI,
            ConnectionLayout.statusText
        );
    }

    public update(deltaTime: number): void
    {
        if (!this.animateStatus)
        {
            return;
        }

        this.elapsedTime += deltaTime;

        if (this.elapsedTime >= 0.4)
        {
            this.elapsedTime = 0;

            this.dotCount = (this.dotCount + 1) % 4;

            this.statusText.text = this.statusMessage + '.'.repeat(this.dotCount);
        }
    }

    private setStatus(message: string, animate: boolean = true): void
    {
        this.statusMessage = message;
        this.animateStatus = animate;

        this.elapsedTime = 0;
        this.dotCount = 0;

        this.statusText.text = message;
        this.statusText.style.fill = 0xffffff;
    }

    private setError(message: string): void
    {
        this.setStatus(message, false);

        this.statusText.style.fill = 0xff7777;
    }

    // Network subscriptions

    private subscribeMessages(): void
    {
        NetworkManager.instance.subscribe(ConnectedMessage, this.onConnected);
        NetworkManager.instance.subscribe(DisconnectedMessage, this.onDisconnected);
        NetworkManager.instance.subscribe(ConnectionErrorMessage, this.onConnectionError);
        NetworkManager.instance.subscribe(IncomingHelloMessage, this.onWelcome);
    }

    private unsubscribeMessages(): void
    {
        NetworkManager.instance.unsubscribe(ConnectedMessage, this.onConnected);
        NetworkManager.instance.unsubscribe(DisconnectedMessage, this.onDisconnected);
        NetworkManager.instance.unsubscribe(ConnectionErrorMessage, this.onConnectionError);
        NetworkManager.instance.unsubscribe(IncomingHelloMessage, this.onWelcome);
    }

    private readonly onWelcome = (message: IncomingHelloMessage): void =>
    {
        if (GameConfig.DEBUG_NETWORK)
        {
            console.log('[ConnectionState] Welcome received');
            console.log('[ConnectionState] User:', message.userId);
            console.log('[ConnectionState] Balance:', message.balance);
        }

        PlayerData.instance.setUserId(message.userId);
        PlayerData.instance.setBalance(message.balance);

        markStartup(StartupMilestone.SessionReady);
        this.changeState(GameStateId.Gameplay);
    };
    
    // Network callbacks

    private readonly onConnected = (_message: ConnectedMessage): void =>
    {
        if (GameConfig.DEBUG_NETWORK)
        {
            console.log('[ConnectionState] Connected');
        }

        this.setStatus(GameTexts.getText(GameTexts.InitializingSession));

        NetworkManager.instance.send(new OutgoingHelloMessage(GameConfig.CLIENT_VERSION));
    };
    
    private readonly onDisconnected = (message: DisconnectedMessage): void =>
    {
        if (GameConfig.DEBUG_NETWORK)
        {
            console.log('[ConnectionState] Disconnected:', message.code);
        }

        this.setError(GameTexts.getText(GameTexts.Disconnected));
    };

    private readonly onConnectionError = (message: ConnectionErrorMessage): void =>
    {
        console.error('[ConnectionState] Connection error:', message.message);

        this.setError(GameTexts.getText(GameTexts.ConnectionFailed));
    };

    protected override onDestroy(): void
    {
        this.unsubscribeMessages();
    }
}