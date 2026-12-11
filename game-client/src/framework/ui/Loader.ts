import { Container, Graphics, Text } from 'pixi.js';
import { gsap } from 'gsap';

export interface LoaderConfig
{
    width: number;
    height: number;

    backgroundColor?: number;
    fillColor?: number;

    text?: string;
    showPercentage?: boolean;
}

export class Loader extends Container
{
    private readonly background = new Graphics();
    private readonly fill = new Graphics();

    private readonly textLabel: Text;
    private readonly percentageLabel: Text;

    private readonly barWidth: number;
    private readonly barHeight: number;
    private readonly fillColor: number;

    private readonly progress = { value: 0 };

    constructor(config: LoaderConfig)
    {
        super();

        this.barWidth = config.width;
        this.barHeight = config.height;
        this.fillColor = config.fillColor ?? 0x398ee2;

        // Background

        this.background.roundRect(
            -this.barWidth / 2,
            -this.barHeight / 2,
            this.barWidth,
            this.barHeight,
            this.barHeight / 2
        );

        this.background.fill(config.backgroundColor ?? 0x393949);

        this.addChild(this.background);
        this.addChild(this.fill);

        // Loading text

        this.textLabel = new Text(
            {
                text: config.text ?? 'Loading...',
                style:
                    {
                        fill: 0xffffff,
                        fontSize: 24
                    }
            });

        this.textLabel.anchor.set(0.5);
        this.textLabel.position.set(0, -this.barHeight / 2 - 30);

        this.addChild(this.textLabel);

        // Percentage

        this.percentageLabel = new Text(
            {
                text: '0%',
                style:
                    {
                        fill: 0xffffff,
                        fontSize: 20
                    }
            });

        this.percentageLabel.anchor.set(0.5);
        this.percentageLabel.position.set(0, this.barHeight / 2 + 25);
        this.percentageLabel.visible = config.showPercentage ?? true;

        this.addChild(this.percentageLabel);
    }

    public setProgress(value: number, animate: boolean = true): void
    {
        value = Math.max(0, Math.min(1, value));

        gsap.killTweensOf(this.progress);

        if (!animate)
        {
            this.progress.value = value;
            this.updateVisual();

            return;
        }

        gsap.to(this.progress,
            {
                value: value,
                duration: 0.2,
                ease: 'power2.out',

                onUpdate: () =>
                {
                    this.updateVisual();
                }
            });
    }

    private updateVisual(): void
    {
        const width = this.barWidth * this.progress.value;

        this.fill.clear();

        if (width > 0)
        {
            this.fill.roundRect(
                -this.barWidth / 2,
                -this.barHeight / 2,
                width,
                this.barHeight,
                Math.min(this.barHeight / 2, width / 2)
            );

            this.fill.fill(this.fillColor);
        }

        this.percentageLabel.text = `${Math.round(this.progress.value * 100)}%`;
    }

    public setText(text: string): void
    {
        this.textLabel.text = text;
    }

    public reset(): void
    {
        this.setProgress(0, false);
    }

    public override destroy(options?: Parameters<Container['destroy']>[0]): void
    {
        gsap.killTweensOf(this.progress);

        super.destroy(options ?? { children: true });
    }
}