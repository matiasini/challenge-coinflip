import { Container, Graphics, Text } from 'pixi.js';
import { GameTexts } from '../config/GameTexts.ts';

export class CoinView extends Container
{
    private readonly heads: Container;
    private readonly tails: Container;

    constructor()
    {
        super();

        this.heads = this.createFace('H', GameTexts.getText(GameTexts.Heads));
        this.tails = this.createFace('T', GameTexts.getText(GameTexts.Tails));

        this.addChild(this.heads);
        this.addChild(this.tails);

        this.showHeads();
    }

    private createFace(symbol: string, title: string): Container
    {
        const face = new Container();

        const graphics = new Graphics();

        // Outer edge

        graphics.circle(0, 0, 125);
        graphics.fill(0xa87528);

        // Main surface

        graphics.circle(0, 0, 119);
        graphics.fill(0xe6b653);

        // Outer ring

        graphics.circle(0, 0, 109);
        graphics.stroke(
            {
                color: 0xffe5a0,
                width: 3
            });

        // Inner surface

        graphics.circle(0, 0, 98);
        graphics.fill(0xd5a03c);

        graphics.circle(0, 0, 94);
        graphics.stroke(
            {
                color: 0xb1812d,
                width: 2
            });

        face.addChild(graphics);

        // Symbol

        const symbolText = new Text(
            {
                text: symbol,
                style:
                    {
                        fontSize: 110,
                        fontWeight: 'bold',
                        fill: 0xffe5a0
                    }
            });

        symbolText.anchor.set(0.5);
        symbolText.position.set(0, -12);

        face.addChild(symbolText);

        // Face name

        const titleText = new Text(
            {
                text: title,
                style:
                    {
                        fontSize: 20,
                        fontWeight: 'bold',
                        fill: 0xffe5a0
                    }
            });

        titleText.anchor.set(0.5);
        titleText.position.set(0, 64);

        face.addChild(titleText);

        return face;
    }

    public showHeads(): void
    {
        this.heads.visible = true;
        this.tails.visible = false;
    }

    public showTails(): void
    {
        this.heads.visible = false;
        this.tails.visible = true;
    }
}