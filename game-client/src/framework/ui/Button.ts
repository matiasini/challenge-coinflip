import { Container, Sprite, Texture, Text, Rectangle } from 'pixi.js';
import type { TextStyleOptions } from 'pixi.js';
import { GameEngine } from '../GameEngine.ts';
import { gsap } from 'gsap';

export interface ButtonConfig
{
    texture?: Texture;
    background?: Container;
    text?: string;
    textStyle?: TextStyleOptions;
    tapSound?: string;
    onTap?: () => void;
    hoverScale?: number;
    pressedScale?: number;
}

export class Button extends Container
{
    private readonly content = new Container();
    private readonly background: Container;
    private readonly textLabel: Text;

    private readonly hoverScale: number;
    private readonly pressedScale: number;

    private readonly tapSound?: string;
    private onTapCallback?: () => void;

    private enabled: boolean = true;
    private hovered: boolean = false;

    constructor(config: ButtonConfig)
    {
        super();

        this.hoverScale = config.hoverScale ?? 1.05;
        this.pressedScale = config.pressedScale ?? 0.93;
        this.tapSound = config.tapSound;
        this.onTapCallback = config.onTap;

        this.addChild(this.content);

        // Background
        if (config.background)
        {
            this.background = config.background;
        }
        else if (config.texture)
        {
            const sprite = new Sprite(config.texture);

            sprite.anchor.set(0.5);

            this.background = sprite;
        }
        else
        {
            throw new Error('Button requires a texture or background');
        }
        
        this.content.addChild(this.background);

        // Text
        this.textLabel = new Text(
            {
                text: config.text ?? '',
                style:
                    {
                        fill: 0xffffff,
                        fontSize: 28,
                        fontWeight: 'bold',
                        ...config.textStyle
                    }
            });

        this.textLabel.anchor.set(0.5);
        this.content.addChild(this.textLabel);

        // Interaction
        this.interactiveChildren = false;

        this.updateHitArea();
        this.registerEvents();
        this.setEnabled(true);
    }

    private registerEvents(): void
    {
        this.on('pointerover', this.onPointerOver, this);
        this.on('pointerout', this.onPointerOut, this);
        this.on('pointerdown', this.onPointerDown, this);
        this.on('pointerup', this.onPointerUp, this);
        this.on('pointerupoutside', this.onPointerCancel, this);
        this.on('pointercancel', this.onPointerCancel, this);
        this.on('pointertap', this.onPointerTap, this);
    }

    private updateHitArea(): void
    {
        const width = this.background.width;
        const height = this.background.height;

        this.hitArea = new Rectangle(
            -width / 2,
            -height / 2,
            width,
            height
        );
    }

    private onPointerOver(): void
    {
        if (!this.enabled)
        {
            return;
        }

        this.hovered = true;

        this.animateScale(this.hoverScale);
    }

    private onPointerOut(): void
    {
        this.hovered = false;

        this.animateScale(1);
    }

    private onPointerDown(): void
    {
        if (!this.enabled)
        {
            return;
        }

        this.animateScale(this.pressedScale);
    }

    private onPointerUp(): void
    {
        if (!this.enabled)
        {
            return;
        }

        this.animateScale(this.hovered ? this.hoverScale : 1);
    }

    private onPointerCancel(): void
    {
        this.hovered = false;

        this.animateScale(1);
    }

    private onPointerTap(): void
    {
        if (!this.enabled)
        {
            return;
        }

        if (this.tapSound)
        {
            GameEngine.instance.audio.play(this.tapSound);
        }

        this.onTapCallback?.();
    }

    private animateScale(value: number): void
    {
        gsap.to(this.content.scale,
            {
                x: value,
                y: value,
                duration: 0.12,
                ease: 'power2.out',
                overwrite: true
            });
    }

    public setEnabled(enabled: boolean, dimWhenDisabled = true): void
    {
        this.enabled = enabled;
        this.hovered = false;

        this.eventMode = enabled ? 'static' : 'none';
        this.cursor = enabled ? 'pointer' : 'default';

        this.content.alpha = enabled || !dimWhenDisabled ? 1 : 0.5;

        gsap.killTweensOf(this.content.scale);

        this.content.scale.set(1);
    }

    public isEnabled(): boolean
    {
        return this.enabled;
    }

    public setText(text: string): void
    {
        this.textLabel.text = text;
    }

    public setTexture(texture: Texture): void
    {
        if (!(this.background instanceof Sprite))
        {
            throw new Error('Button background is not a Sprite');
        }

        this.background.texture = texture;

        this.updateHitArea();
    }

    public setOnTap(callback: () => void): void
    {
        this.onTapCallback = callback;
    }

    public override destroy(options?: Parameters<Container['destroy']>[0]): void
    {
        gsap.killTweensOf(this.content.scale);

        this.onTapCallback = undefined;

        super.destroy(options ?? { children: true });
    }
}