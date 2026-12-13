import { Assets, Container, Rectangle, type Text } from 'pixi.js';
import { AnimatedCoin } from './AnimatedCoin.ts';
import type { Button } from '../../framework/ui/Button.ts';
import { ImageId } from '../GameAssets.ts';
import { GameTexts } from '../config/GameTexts.ts';
import { CoinSide } from '../gameplay/CoinSide.ts';
import { areaWidth } from '../layouts/GameplayAreasLayout.ts';
import { button, image, label } from './AreaElements.ts';

export class CoinArea extends Container
{
    private readonly coin: AnimatedCoin;
    private readonly caption: Text;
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
        const coinSize = labelY + height / 2 - 5 * gap;
        const coinY = -height / 2 + 3 * gap + coinSize / 2;

        this.boundsArea = new Rectangle(-areaWidth / 2, -height / 2, areaWidth, height);
        this.coin = this.addChild(new AnimatedCoin(coinSize));
        this.coin.y = coinY;
        this.caption = this.addChild(label(GameTexts.getText(GameTexts.ChooseSide), 0, labelY, 15));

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

    public setSelectionEnabled(enabled: boolean): void
    {
        this.heads.setEnabled(enabled, false);
        this.tails.setEnabled(enabled, false);
    }

    public setWaiting(waiting: boolean): void
    {
        if (waiting)
        {
            this.coin.startWaiting();
        }
        else
        {
            this.coin.rest();
        }
        this.caption.text = GameTexts.getText(GameTexts.ChooseSide);
    }

    public showIssue(pending: boolean): void
    {
        this.caption.text = GameTexts.getText(pending ? GameTexts.RoundPending : GameTexts.RoundFailed);
    }

    public playFlip(result: CoinSide, turbo: boolean, onLand: () => void, onComplete: () => void): void
    {
        this.caption.text = '';
        this.coin.playFlip(result, turbo, onLand, onComplete);
    }

    public skip(): void
    {
        this.coin.skip();
    }

    public showResult(payout: number): void
    {
        this.caption.text = GameTexts.getText(payout > 0 ? GameTexts.Win : GameTexts.Lose);
    }

    private select(side: CoinSide): void
    {
        if (side === this.selected)
        {
            return;
        }

        this.selected = side;
        const headsSelected = side === CoinSide.Heads;
        this.coin.showSide(side);
        this.heads.setTexture(Assets.get(headsSelected ? ImageId.ButtonMainGold : ImageId.ButtonMainBlue));
        this.tails.setTexture(Assets.get(headsSelected ? ImageId.ButtonMainBlue : ImageId.ButtonMainGold));
        this.onChanged(side);
    }
}
