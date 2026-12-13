import { gsap } from 'gsap';
import { Container, Graphics, Rectangle, Text } from 'pixi.js';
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
    private readonly glint = new Graphics();
    private creditAnimation?: gsap.core.Timeline;
    private displayedBalance = 0;

    constructor()
    {
        super();

        const height = 78;
        this.boundsArea = new Rectangle(-areaWidth / 2, -height / 2, areaWidth, height);
        this.addChild(image(ImageId.SectionContainer, areaWidth, height, 0, 0));
        this.addChild(label(GameTexts.getText(GameTexts.Balance), 0, -16, 13));
        this.amount = this.addChild(label('', 0, 10, 28, 0xffffff));

        this.glint.poly([-18, 29, 6, -29, 22, -29, -2, 29]).fill(0xffe4a1);
        this.glint.blendMode = 'add';
        this.glint.alpha = 0;
        this.addChild(this.glint);

        this.setBalance(PlayerData.instance.balance);
        EventBus.subscribe(BalanceChangedEvent, this.onBalanceChanged);
    }

    private setBalance(balance: number): void
    {
        this.displayedBalance = balance;
        this.amount.text = '$' + balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    private readonly onBalanceChanged = (event: BalanceChangedEvent): void =>
    {
        const credited = event.balance > this.displayedBalance;
        this.setBalance(event.balance);

        this.creditAnimation?.kill();
        this.amount.scale.set(1);
        this.glint.alpha = 0;

        if (credited)
        {
            this.highlightCredit();
        }
    };

    private highlightCredit(): void
    {
        const timeline = gsap.timeline();
        this.creditAnimation = timeline;
        timeline.fromTo(this.amount.scale, { x: 1.12, y: 1.12 },
            { x: 1, y: 1, duration: 0.38, ease: 'back.out(2)' }, 0);

        const travel = areaWidth / 2 - 34;
        timeline.fromTo(this.glint, { x: -travel }, { x: travel, duration: 0.45, ease: 'sine.inOut' }, 0);
        timeline.to(this.glint, { alpha: 0.24, duration: 0.225, repeat: 1, yoyo: true }, 0);
    }

    public override destroy(options?: Parameters<Container['destroy']>[0]): void
    {
        this.creditAnimation?.kill();
        EventBus.unsubscribe(BalanceChangedEvent, this.onBalanceChanged);
        super.destroy(options ?? { children: true });
    }
}
