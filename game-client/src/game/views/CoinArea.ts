import { gsap } from 'gsap';
import { RoundResultView } from './RoundResultView.ts';
import { Assets, Container, Rectangle, type Text } from 'pixi.js';
import { AnimatedCoin } from './AnimatedCoin.ts';
import type { Button } from '../../framework/ui/Button.ts';
import { GameEngine } from '../../framework/GameEngine.ts';
import { AudioId, ImageId } from '../GameAssets.ts';
import { GameTexts } from '../config/GameTexts.ts';
import { CoinSide } from '../gameplay/CoinSide.ts';
import { areaWidth } from '../layouts/GameplayAreasLayout.ts';
import { button, image, label } from './AreaElements.ts';

export class CoinArea extends Container
{
    private readonly coin: AnimatedCoin;
    private readonly resultView: RoundResultView;
    private skipping = false;
    private presentation?: gsap.core.Timeline;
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
        this.resultView = this.addChild(new RoundResultView(labelY));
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

    public playFlip(result: CoinSide, payout: number, turbo: boolean, onLand: () => void, onComplete: () => void): void
    {
        this.caption.text = '';

        // A single timeline keeps the flight, prize and acknowledgement in sync.
        const timeline = gsap.timeline();
        this.skipping = false;
        this.presentation = timeline;
        const flight = this.coin.createFlipAnimation(result, payout > 0, turbo);
        timeline.add(flight, 0);
        // Use the flight labels so Turbo moves both cues earlier without shortening the celebration.
        timeline.call(() => this.playCue(AudioId.Flip), [], flight.labels.takeoff);
        timeline.call(onLand, [], flight.labels.landing);
        timeline.call(() => this.playCue(AudioId.Land), [], flight.labels.landing);
        if (payout > 0)
        {
            timeline.call(() => this.playCue(AudioId.Win), [], flight.labels.result);
        }

        timeline.add(this.resultView.createAnimation(payout), flight.labels.result);
        timeline.eventCallback('onComplete', () =>
        {
            // Clear the reference before notifying gameplay so repeated taps cannot finish the same round twice.
            this.presentation = undefined;
            onComplete();
        });
    }

    private playCue(id: AudioId): void
    {
        if (!this.skipping)
        {
            GameEngine.instance.audio.play(id);
        }
    }

    public skip(): void
    {
        // Seeking to the end runs any remaining callbacks, including the landing and round completion.
        this.skipping = true;
        this.presentation?.progress(1);
    }

    public override destroy(options?: Parameters<Container['destroy']>[0]): void
    {
        this.presentation?.kill();
        super.destroy(options ?? { children: true });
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
