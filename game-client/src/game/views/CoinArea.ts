import { Assets, Container, Rectangle, type Sprite } from 'pixi.js';
import { gsap } from 'gsap';
import type { Button } from '../../framework/ui/Button.ts';
import { ImageId } from '../GameAssets.ts';
import { GameTexts } from '../config/GameTexts.ts';
import { CoinSide } from '../gameplay/CoinSide.ts';
import { areaWidth } from '../layouts/GameplayAreasLayout.ts';
import { button, image, label } from './AreaElements.ts';

export class CoinArea extends Container
{
    private readonly coinHolder = new Container();
    private readonly coin: Sprite;
    private readonly heads: Button;
    private readonly tails: Button;
    private readonly onChanged: (side: CoinSide) => void;
    private selected = CoinSide.Heads;

    constructor(onChanged: (side: CoinSide) => void)
    {
        super();

        this.onChanged = onChanged;
        const height = 296;
        const gap = 12;
        const width = (areaWidth - gap) / 2;
        const buttonHeight = 54;
        const rowY = (height - buttonHeight) / 2;
        const offset = (width + gap) / 2;

        const labelY = rowY - buttonHeight / 2 - 20;
        const coinSize = labelY + height / 2 - 3 * gap;
        const coinY = -height / 2 + gap + coinSize / 2;

        this.boundsArea = new Rectangle(-areaWidth / 2, -height / 2, areaWidth, height);
        this.addChild(this.coinHolder);
        this.coinHolder.y = coinY;
        this.coin = this.coinHolder.addChild(image(ImageId.CoinHeads, coinSize, coinSize, 0, 0));
        this.addChild(label(GameTexts.getText(GameTexts.ChooseSide), 0, labelY, 15));

        const gold = image(ImageId.ButtonMainGold, width, buttonHeight, 0, 0);
        const blue = image(ImageId.ButtonMainBlue, width, buttonHeight, 0, 0);
        this.heads = this.addChild(button(gold, GameTexts.getText(GameTexts.Heads), 19, () => this.select(CoinSide.Heads)));
        this.tails = this.addChild(button(blue, GameTexts.getText(GameTexts.Tails), 19, () => this.select(CoinSide.Tails)));
        this.heads.position.set(-offset, rowY);
        this.tails.position.set(offset, rowY);
    }

    public get side(): CoinSide
    {
        return this.selected;
    }

    private select(side: CoinSide): void
    {
        if (side === this.selected)
        {
            return;
        }

        this.selected = side;
        const headsSelected = side === CoinSide.Heads;
        this.coin.texture = Assets.get(headsSelected ? ImageId.CoinHeads : ImageId.CoinTails);
        this.punchCoin();
        this.heads.setTexture(Assets.get(headsSelected ? ImageId.ButtonMainGold : ImageId.ButtonMainBlue));
        this.tails.setTexture(Assets.get(headsSelected ? ImageId.ButtonMainBlue : ImageId.ButtonMainGold));
        this.onChanged(side);
    }

    private punchCoin(): void
    {
        gsap.fromTo(this.coinHolder.scale, { x: 1.07, y: 1.07 },
        {
            x: 1,
            y: 1,
            duration: 0.28,
            ease: 'back.out(1.8)',
            overwrite: true
        });
    }

    public override destroy(options?: Parameters<Container['destroy']>[0]): void
    {
        gsap.killTweensOf(this.coinHolder.scale);
        super.destroy(options ?? { children: true });
    }
}
