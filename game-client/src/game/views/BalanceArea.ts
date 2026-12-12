import { Container, Rectangle, Text } from 'pixi.js';
import { EventBus } from '../../framework/events/EventBus.ts';
import { ImageId } from '../GameAssets.ts';
import { GameTexts } from '../config/GameTexts.ts';
import { PlayerData } from '../data/PlayerData.ts';
import { BalanceChangedEvent } from '../events/BalanceChangedEvent.ts';
import { areaWidth } from '../layouts/GameplayAreasLayout.ts';
import { image, label } from './AreaElements.ts';

export class BalanceArea extends Container
{
    private readonly amount: Text;

    constructor()
    {
        super();

        const height = 78;
        this.boundsArea = new Rectangle(-areaWidth / 2, -height / 2, areaWidth, height);
        this.addChild(image(ImageId.SectionContainer, areaWidth, height, 0, 0));
        this.addChild(label(GameTexts.getText(GameTexts.Balance), 0, -16, 13));
        this.amount = this.addChild(label('', 0, 10, 28, 0xffffff));

        this.setBalance(PlayerData.instance.balance);
        EventBus.subscribe(BalanceChangedEvent, this.onBalanceChanged);
    }

    private setBalance(balance: number): void
    {
        this.amount.text = '$' + balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    private readonly onBalanceChanged = (event: BalanceChangedEvent): void =>
    {
        this.setBalance(event.balance);
    };

    public override destroy(options?: Parameters<Container['destroy']>[0]): void
    {
        EventBus.unsubscribe(BalanceChangedEvent, this.onBalanceChanged);
        super.destroy(options ?? { children: true });
    }
}
