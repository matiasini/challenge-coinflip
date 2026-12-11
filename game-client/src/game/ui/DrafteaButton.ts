import { Graphics } from 'pixi.js';

import { Button } from '../../framework/ui/Button.ts';

export interface DrafteaButtonConfig
{
    width: number;
    height: number;

    text: string;

    selected?: boolean;

    onTap: () => void;
}

export class DrafteaButton extends Button
{
    private readonly graphics: Graphics;

    private readonly buttonWidth: number;
    private readonly buttonHeight: number;

    private selected: boolean = false;

    constructor(config: DrafteaButtonConfig)
    {
        const graphics = new Graphics();

        graphics.roundRect(
            -config.width / 2,
            -config.height / 2,
            config.width,
            config.height,
            12
        );

        graphics.fill(0x35445e);

        super(
            {
                background: graphics,
                text: config.text,
                hoverScale: 1.05,
                pressedScale: 0.95,
                onTap: config.onTap
            });

        this.graphics = graphics;

        this.buttonWidth = config.width;
        this.buttonHeight = config.height;

        this.selected = config.selected ?? false;

        this.refresh();
    }

    public setSelected(selected: boolean): void
    {
        if (this.selected === selected)
        {
            return;
        }

        this.selected = selected;

        this.refresh();
    }

    public get isSelected(): boolean
    {
        return this.selected;
    }

    private refresh(): void
    {
        let fillColor = 0x35445e;
        let borderColor = 0x50617d;

        if (this.selected)
        {
            fillColor = 0x544128;
            borderColor = 0xe6b653;
        }

        this.graphics.clear();

        this.graphics.roundRect(
            -this.buttonWidth / 2,
            -this.buttonHeight / 2,
            this.buttonWidth,
            this.buttonHeight,
            12
        );

        this.graphics.fill(fillColor);

        this.graphics.stroke(
            {
                color: borderColor,
                width: 2
            });
    }
}