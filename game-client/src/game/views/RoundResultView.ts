import { Container, Graphics } from 'pixi.js';
import { gsap } from 'gsap';
import { GameTexts } from '../config/GameTexts.ts';
import { label } from './AreaElements.ts';

export class RoundResultView extends Container
{
    private readonly title = label('', 0, 0, 16, 0xffffff);
    private readonly amount = label('', 0, 0, 24, 0xffe596);
    private readonly stars: Graphics[] = [];

    constructor(captionY: number)
    {
        super();

        this.y = captionY;
        this.addChild(this.title, this.amount);
        this.title.style.stroke = { color: 0x08152e, width: 3 };
        this.amount.style.stroke = { color: 0x401e05, width: 3 };

        // Reuse the same small burst on every win.
        for (let i = 0; i < 14; i++)
        {
            const star = new Graphics();
            star.star(0, 0, 4, 9, 3).fill({ color: 0xffb735, alpha: 0.4 });
            star.star(0, 0, 4, 6, 1.8).fill(0xffefac);
            star.alpha = 0;
            this.stars.push(this.addChild(star));
        }

        this.visible = false;
    }

    public createAnimation(payout: number): gsap.core.Timeline
    {
        this.visible = false;
        const timeline = gsap.timeline();
        timeline.set(this, { visible: true }, 0);

        if (payout > 0)
        {
            this.showWin(timeline, payout);
        }
        else
        {
            this.showLoss(timeline);
        }

        return timeline;
    }

    private showWin(timeline: gsap.core.Timeline, payout: number): void
    {
        this.title.text = GameTexts.getText(GameTexts.Win);
        this.title.y = -22;
        this.title.tint = 0xffda88;
        this.amount.visible = true;
        this.amount.text = '$0.00';

        timeline.fromTo(this, { alpha: 0 }, { alpha: 1, duration: 0.12 }, 0);
        timeline.fromTo(this.scale, { x: 0.8, y: 0.8 },
            { x: 1, y: 1, duration: 0.3, ease: 'back.out(2)' }, 0);

        // Only the displayed prize counts up. PlayerData always holds the server balance.
        const counter = { value: 0 };
        timeline.to(counter, {
            value: payout,
            duration: 0.6,
            ease: 'power2.out',
            onUpdate: () =>
            {
                this.amount.text = '$' + counter.value.toFixed(2);
            }
        }, 0);

        this.addStarBurst(timeline);
        timeline.to(this, { alpha: 0, duration: 0.12 }, 0.78);
    }

    private addStarBurst(timeline: gsap.core.Timeline): void
    {
        // Send seven stars up each side, keeping the center clear for the prize.
        this.stars.forEach((star, index) =>
        {
            const direction = index % 2 === 0 ? -1 : 1;
            const row = Math.floor(index / 2);
            // Stagger the mirrored pairs in three waves.
            const delay = (row % 3) * 0.04;

            star.position.set(direction * 60, -66);
            star.rotation = 0;
            star.alpha = 0;
            timeline.to(star, { alpha: 1, duration: 0.09 }, delay);
            timeline.to(star, {
                x: direction * (112 + (row * 17) % 40),
                y: -46 - row * 25,
                rotation: direction * 2,
                duration: 0.68,
                ease: 'power2.out'
            }, delay);
            timeline.to(star, { alpha: 0, duration: 0.32 }, delay + 0.35);
        });
    }

    private showLoss(timeline: gsap.core.Timeline): void
    {
        this.title.text = GameTexts.getText(GameTexts.Lose);
        this.title.y = 0;
        this.title.tint = 0xff9287;
        this.amount.visible = false;

        timeline.fromTo(this, { alpha: 0 }, { alpha: 1, duration: 0.12 });
        // Hold the loss message long enough to read before the selection prompt returns.
        timeline.to(this, { alpha: 0, duration: 0.2 }, 1);
    }
}
