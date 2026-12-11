import { Container, Graphics, Text } from 'pixi.js';

import { CoinSide } from '../gameplay/CoinSide.ts';
import { GameTexts } from '../config/GameTexts.ts';

export class SideSelectorView extends Container
{
    private readonly headsBackground = new Graphics();
    private readonly tailsBackground = new Graphics();

    private readonly headsButton: Container;
    private readonly tailsButton: Container;

    private selectedSide: CoinSide = CoinSide.Heads;

    private readonly onChanged: (side: CoinSide) => void;

    constructor(onChanged: (side: CoinSide) => void)
    {
        super();

        this.onChanged = onChanged;

        this.headsButton = this.createButton(
            CoinSide.Heads,
            this.headsBackground
        );

        this.tailsButton = this.createButton(
            CoinSide.Tails,
            this.tailsBackground
        );

        this.headsButton.position.set(-100, 0);
        this.tailsButton.position.set(100, 0);

        this.addChild(this.headsButton);
        this.addChild(this.tailsButton);

        this.refresh();
    }

    private createButton(side: CoinSide, background: Graphics): Container
    {
        const button = new Container();
        let buttonText: string = GameTexts.Heads;

        if (side === CoinSide.Tails)
        {
            buttonText = GameTexts.Tails;
        }
        
        button.addChild(background);

        const label = new Text(
            {
                text: buttonText,
                style:
                    {
                        fontSize: 24,
                        fontWeight: 'bold',
                        fill: 0xffffff
                    }
            });

        label.anchor.set(0.5);

        button.addChild(label);

        button.eventMode = 'static';
        button.cursor = 'pointer';

        button.on('pointertap', () =>
        {
            this.setSide(side);
        });

        return button;
    }

    public setSide(side: CoinSide): void
    {
        if (this.selectedSide === side)
        {
            return;
        }

        this.selectedSide = side;

        this.refresh();

        this.onChanged(side);
    }

    public get side(): CoinSide
    {
        return this.selectedSide;
    }

    private refresh(): void
    {
        this.drawButton(
            this.headsBackground,
            this.selectedSide === CoinSide.Heads
        );

        this.drawButton(
            this.tailsBackground,
            this.selectedSide === CoinSide.Tails
        );
    }

    private drawButton(graphics: Graphics, selected: boolean): void
    {
        graphics.clear();

        graphics.roundRect(-92, -35, 184, 70, 12);

        graphics.fill(selected ? 0x544128 : 0x202b40);

        graphics.stroke(
            {
                color: selected ? 0xe6b653 : 0x35445e,
                width: 3
            });
    }

    public setEnabled(enabled: boolean): void
    {
        this.headsButton.eventMode = enabled ? 'static' : 'none';
        this.tailsButton.eventMode = enabled ? 'static' : 'none';

        this.alpha = enabled ? 1 : 0.5;
    }
}