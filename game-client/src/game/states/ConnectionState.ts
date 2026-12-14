import { GameConfig } from '../config/GameConfig.ts';
import { Sprite, Text } from 'pixi.js';

import type { ViewportInfo } from '../../framework/layout/ViewportManager.ts';
import { AbstractState } from '../../framework/AbstractState.ts';
import { GameLayer } from '../../framework/GameLayers.ts';

import { NetworkManager } from '../../framework/network/NetworkManager.ts';
import { ConnectedMessage } from '../../framework/network/messages/ConnectedMessage.ts';
import { DisconnectedMessage } from '../../framework/network/messages/DisconnectedMessage.ts';
import { ConnectionErrorMessage } from '../../framework/network/messages/ConnectionErrorMessage.ts';

import type { Button } from '../../framework/ui/Button.ts';
import { button, image } from '../views/AreaElements.ts';
import { IncomingErrorMessage } from '../network/messages/incoming/IncomingErrorMessage.ts';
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
    private retryButton!: Button;
    private connectionTimeout?: number;
    private helloRequestId: string | null = null;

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
        this.createRetryButton();
        this.subscribeMessages();
        this.startConnection();
    }

    private createRetryButton(): void
    {
        const background = image(ImageId.ButtonMainGold, 200, 54, 0, 0);
        const retry = button(background, GameTexts.getText(GameTexts.Retry), 22, this.startConnection);
        this.retryButton = this.addElement(retry, GameLayer.UI, ConnectionLayout.retryButton);
    }

    private readonly startConnection = (): void =>
    {
        if (this.connectionTimeout !== undefined)
        {
            return;
        }

        this.retryButton.visible = false;
        this.setStatus(GameTexts.getText(GameTexts.Connecting));
        this.startTimeout();

        try
        {
            NetworkManager.instance.connect();
        }
        catch (error)
        {
            console.error('[ConnectionState] Unable to open socket:', error);
            this.setError(GameTexts.getText(GameTexts.ConnectionFailed));
        }
    };

    private startTimeout(): void
    {
        window.clearTimeout(this.connectionTimeout);
        this.connectionTimeout = window.setTimeout(() =>
        {
            this.setError(GameTexts.getText(GameTexts.ConnectionTimeout));
        }, GameConfig.CONNECTION_TIMEOUT_MS);
    }

    private clearAttempt(): void
    {
        window.clearTimeout(this.connectionTimeout);
        this.connectionTimeout = undefined;
        this.helloRequestId = null;
    }

    private createStatusText(): void
    {
        this.statusText = new Text(
            {
                // LayoutManager measures the label once. Reserve space for the longest status.
                text: GameTexts.getText(GameTexts.ConnectionTimeout),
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
        this.clearAttempt();
        NetworkManager.instance.disconnect();
        this.retryButton.visible = true;
        this.setStatus(message, false);

        this.statusText.style.fill = 0xff7777;
    }

    // Network subscriptions

    private subscribeMessages(): void
    {
        NetworkManager.instance.subscribe(ConnectedMessage, this.onConnected);
        NetworkManager.instance.subscribe(DisconnectedMessage, this.onDisconnected);
        NetworkManager.instance.subscribe(ConnectionErrorMessage, this.onConnectionError);
        NetworkManager.instance.subscribe(IncomingErrorMessage, this.onHelloError);
        NetworkManager.instance.subscribe(IncomingHelloMessage, this.onWelcome);
    }

    private unsubscribeMessages(): void
    {
        NetworkManager.instance.unsubscribe(ConnectedMessage, this.onConnected);
        NetworkManager.instance.unsubscribe(DisconnectedMessage, this.onDisconnected);
        NetworkManager.instance.unsubscribe(ConnectionErrorMessage, this.onConnectionError);
        NetworkManager.instance.unsubscribe(IncomingErrorMessage, this.onHelloError);
        NetworkManager.instance.unsubscribe(IncomingHelloMessage, this.onWelcome);
    }

    private readonly onHelloError = (message: IncomingErrorMessage): void =>
    {
        if (this.helloRequestId && message.reqId === this.helloRequestId)
        {
            this.setError(GameTexts.getText(GameTexts.ConnectionFailed));
        }
    };

    private readonly onWelcome = (message: IncomingHelloMessage): void =>
    {
        if (!this.helloRequestId || message.reqId !== this.helloRequestId)
        {
            return;
        }

        this.clearAttempt();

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

        this.startTimeout();
        this.helloRequestId = NetworkManager.instance.send(new OutgoingHelloMessage(GameConfig.CLIENT_VERSION));
        if (!this.helloRequestId)
        {
            this.setError(GameTexts.getText(GameTexts.ConnectionFailed));
        }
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
        if (this.connectionTimeout !== undefined)
        {
            this.clearAttempt();
            NetworkManager.instance.disconnect();
        }
    }
}