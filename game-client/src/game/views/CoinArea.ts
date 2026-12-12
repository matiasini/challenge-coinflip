import { Assets, Container, Rectangle } from 'pixi.js';
import type { Button } from '../../framework/ui/Button.ts';
import { ImageId } from '../GameAssets.ts';
import { GameTexts } from '../config/GameTexts.ts';
import { CoinSide } from '../gameplay/CoinSide.ts';
import { areaWidth } from '../layouts/GameplayAreasLayout.ts';
import { button, image, label } from './AreaElements.ts';

export class CoinArea extends Container
{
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

        // Reserve the upper part of the area for the coin and result.
        this.boundsArea = new Rectangle(-areaWidth / 2, -height / 2, areaWidth, height);
        this.addChild(label(GameTexts.getText(GameTexts.ChooseSide), 0, rowY - buttonHeight / 2 - 20, 15));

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
        this.heads.setTexture(Assets.get(headsSelected ? ImageId.ButtonMainGold : ImageId.ButtonMainBlue));
        this.tails.setTexture(Assets.get(headsSelected ? ImageId.ButtonMainBlue : ImageId.ButtonMainGold));
        this.onChanged(side);
    }
}
