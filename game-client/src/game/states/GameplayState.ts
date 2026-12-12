import { Sprite } from 'pixi.js';
import { GameLayer } from '../../framework/GameLayers.ts';
import { Orientation, type ViewportInfo } from '../../framework/layout/ViewportManager.ts';
import { AbstractState } from '../../framework/AbstractState.ts';
import { ImageId } from '../GameAssets.ts';
import { GameStateId } from '../GameStateId.ts';

import { EventBus } from '../../framework/events/EventBus.ts';
import { BalanceChangedEvent } from '../events/BalanceChangedEvent.ts';
import { PlayerData } from '../data/PlayerData.ts';
import type { CoinSide } from '../gameplay/CoinSide.ts';
import { alignLandscapeAreas, GameplayAreasLayout } from '../layouts/GameplayAreasLayout.ts';
import { BalanceArea } from '../views/BalanceArea.ts';
import { CoinArea } from '../views/CoinArea.ts';
import { ControlsArea } from '../views/ControlsArea.ts';

export class GameplayState extends AbstractState
{
    private background!: Sprite;
    private balance!: BalanceArea;
    private coin!: CoinArea;
    private controls!: ControlsArea;

    constructor()
    {
        super(GameStateId.Gameplay);
    }

    protected override onResize(viewport: ViewportInfo): void
    {
        this.background.setSize(viewport);

        if (viewport.orientation === Orientation.Landscape)
        {
            alignLandscapeAreas(this.balance, this.coin, this.controls);
        }
    }

    public init(): void
    {
        this.createBackground();
        this.createLogo();
        this.createBalanceArea();
        this.createCoinArea();
        this.createControlsArea();
        this.onResize(this.engine.viewport.info);

        EventBus.subscribe(BalanceChangedEvent, this.onBalanceChanged);
    }

    private createBackground(): void
    {
        this.background = this.addElement(Sprite.from(ImageId.Background), GameLayer.Background);
    }

    private createLogo(): void
    {
        const logo = Sprite.from(ImageId.LogoFlipCoin);
        logo.anchor.set(0.5);
        this.addElement(logo, GameLayer.UI, GameplayAreasLayout.logo);
    }

    private createBalanceArea(): void
    {
        this.balance = this.addElement(new BalanceArea(), GameLayer.UI, GameplayAreasLayout.balance);
    }

    private createCoinArea(): void
    {
        this.coin = this.addElement(new CoinArea(this.onSideChanged), GameLayer.Middle, GameplayAreasLayout.coin);
    }

    private createControlsArea(): void
    {
        this.controls = new ControlsArea(PlayerData.instance.balance, this.onBetChanged);
        this.addElement(this.controls, GameLayer.UI, GameplayAreasLayout.controls);
    }

    private readonly onBalanceChanged = (event: BalanceChangedEvent): void =>
    {
        this.controls.setMaxBet(event.balance);
    };

    private readonly onSideChanged = (side: CoinSide): void =>
    {
        console.debug('[Gameplay] Selected side:', side);
    };

    private readonly onBetChanged = (bet: number): void =>
    {
        console.debug('[Gameplay] Bet changed:', bet);
    };

    protected override onDestroy(): void
    {
        EventBus.unsubscribe(BalanceChangedEvent, this.onBalanceChanged);
    }
}
