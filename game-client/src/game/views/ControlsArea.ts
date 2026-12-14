import { GameConfig } from '../config/GameConfig.ts';
import { gsap } from 'gsap';
import { Container, Graphics, Rectangle, Text } from 'pixi.js';
import { Spinner } from '../../framework/ui/Spinner.ts';
import type { RoundData } from '../data/RoundData.ts';
import type { Button } from '../../framework/ui/Button.ts';
import { GameEngine } from '../../framework/GameEngine.ts';
import { AudioId, ImageId } from '../GameAssets.ts';
import { GameTexts } from '../config/GameTexts.ts';
import type { QuoteData } from '../data/QuoteData.ts';
import { areaWidth } from '../layouts/GameplayAreasLayout.ts';
import { button, image, label } from './AreaElements.ts';

export class ControlsArea extends Container
{
    private static readonly TURBO_TAP_GUARD_MS = 300;

    private readonly skipButton = new Container();
    private readonly skipArrow = label('»', 27, -1, 21);
    private skipAnimation?: gsap.core.Timeline;
    private turboAvailableAt = 0;
    private turboEnabled = false;
    private readonly turboSwitch = new Container();
    private flip!: Button;
    private payoutLabel!: Text;
    private readonly spinner = new Spinner();
    private spinnerDelay: number | undefined;
    private readonly amount: Text;
    private multiplierText!: Text;
    private payoutText!: Text;
    private readonly minus: Button;
    private readonly plus: Button;
    private readonly chips = new Map<number, Button>();
    private readonly onChanged: (bet: number) => void;
    private currentBet: number;
    private maxBet = 0;

    constructor(balance: number, onChanged: (bet: number) => void)
    {
        super();

        this.onChanged = onChanged;
        const height = 362;
        const betHeight = 188;
        const gap = 10;
        const top = -height / 2;
        const contentWidth = areaWidth - 40;
        const stepWidth = 60;
        const stepHeight = 50;
        const rowY = top + 65;
        const offset = (contentWidth - stepWidth) / 2;

        this.boundsArea = new Rectangle(-areaWidth / 2, top, areaWidth, height);
        this.addChild(image(ImageId.SectionContainer, areaWidth, betHeight, 0, top + betHeight / 2));
        this.addChild(label(GameTexts.getText(GameTexts.BetAmount), 0, top + 24, 15));
        this.addChild(image(ImageId.DarkContainer, contentWidth - 2 * (stepWidth + gap), stepHeight, 0, rowY));
        this.amount = this.addChild(label('', 0, rowY, 24, 0xffffff));

        const minus = image(ImageId.ButtonMinus, stepWidth, stepHeight, 0, 0);
        const plus = image(ImageId.ButtonPlus, stepWidth, stepHeight, 0, 0);
        this.minus = this.addChild(button(minus, '', 16, () => this.setBet(this.bet - GameConfig.BET_STEP)));
        this.plus = this.addChild(button(plus, '', 16, () => this.setBet(this.bet + GameConfig.BET_STEP)));
        this.minus.position.set(-offset, rowY);
        this.plus.position.set(offset, rowY);

        const slot = contentWidth / GameConfig.BET_PRESETS.length;
        const size = slot - gap;
        GameConfig.BET_PRESETS.forEach((value, index) =>
        {
            const chip = image(ImageId.ButtonCasino, size, size, 0, 0);
            const preset = this.addChild(button(chip, String(value), 17, () => this.setBet(value)));
            preset.position.set((index + 0.5) * slot - contentWidth / 2, top + betHeight - size / 2 - 16);
            this.chips.set(value, preset);
        });

        this.createSummary(top + betHeight + gap, height - betHeight - gap, contentWidth);
        this.currentBet = Math.min(GameConfig.DEFAULT_BET, Math.max(0, Math.floor(balance)));
        this.setMaxBet(balance);
    }

    private createSummary(top: number, height: number, width: number): void
    {
        this.addChild(image(ImageId.SectionContainer, areaWidth, height, 0, top + height / 2));
        const offset = width / 4;
        this.addChild(label(GameTexts.getText(GameTexts.Multiplier), -offset, top + 23, 13));
        this.payoutLabel = this.addChild(label(GameTexts.getText(GameTexts.PotentialPayout), offset, top + 23, 13));
        this.multiplierText = this.addChild(label('', -offset, top + 47, 22, 0xffffff));
        this.payoutText = this.addChild(label('', offset, top + 47, 22, 0xffffff));
        this.setQuote(null);

        const gold = image(ImageId.ButtonMainGold, width, 60, 0, 0);
        this.flip = this.addChild(button(gold, GameTexts.getText(GameTexts.Flip), 22));
        this.flip.y = top + 91;
        this.flip.setEnabled(false);
        this.flip.addChild(this.spinner);
        const actionY = top + height - 23;
        this.createTurboSwitch(actionY);
        this.createSkipButton(actionY);
    }

    private createTurboSwitch(y: number): void
    {
        const toggle = this.addChild(this.turboSwitch);
        toggle.y = y;
        toggle.hitArea = new Rectangle(-85, -20, 170, 40);
        toggle.eventMode = 'static';
        toggle.cursor = 'pointer';

        const track = toggle.addChild(new Graphics().roundRect(-75, -9, 36, 18, 9).fill(0xffffff));
        track.tint = 0x415675;
        const knob = toggle.addChild(new Graphics().circle(0, 0, 7).fill(0xffda88));
        knob.x = -66;
        toggle.addChild(label(GameTexts.getText(GameTexts.Turbo), 22, 0, 13, 0xffda88));

        toggle.on('pointertap', () =>
        {
            // Ignore a second tap aimed at Skip after Turbo reappears.
            if (performance.now() < this.turboAvailableAt)
            {
                return;
            }

            GameEngine.instance.audio.play(AudioId.Click);
            this.turboEnabled = !this.turboEnabled;
            track.tint = this.turboEnabled ? 0xb57612 : 0x415675;
            knob.x = this.turboEnabled ? -48 : -66;
        });
    }

    public get turbo(): boolean
    {
        return this.turboEnabled;
    }

    private createSkipButton(y: number): void
    {
        this.addChild(this.skipButton);
        this.skipButton.y = y;
        this.skipButton.visible = false;
        this.skipButton.eventMode = 'static';
        this.skipButton.cursor = 'pointer';
        this.skipButton.hitArea = new Rectangle(-85, -20, 170, 40);
        this.skipButton.addChild(label(GameTexts.getText(GameTexts.Skip), -8, 0, 16));
        this.skipButton.addChild(this.skipArrow);
    }

    public setOnSkip(callback: () => void): void
    {
        this.skipButton.on('pointertap', () =>
        {
            GameEngine.instance.audio.play(AudioId.Click);
            callback();
        });
    }

    public showSkip(): void
    {
        // Skip shares the Turbo slot so a late tap can never place a bet.
        this.turboSwitch.visible = false;
        this.skipButton.visible = true;
        this.skipAnimation = gsap.timeline();
        this.skipAnimation.fromTo(this.skipButton, { alpha: 0 }, { alpha: 1, duration: 0.12 });
        this.skipAnimation.fromTo(this.skipArrow, { x: 27 },
            { x: 32, duration: 0.4, ease: 'sine.inOut', repeat: -1, yoyo: true });
    }

    public hideSkip(): void
    {
        if (this.skipButton.visible)
        {
            // Start the double-tap guard when Skip disappears, even if the server replies immediately.
            this.turboAvailableAt = performance.now() + ControlsArea.TURBO_TAP_GUARD_MS;
        }

        this.skipAnimation?.kill();
        this.skipButton.visible = false;
    }

    public showFlip(onFlip: () => void, enabled: boolean): void
    {
        this.flip.setText(GameTexts.getText(GameTexts.Flip));
        this.flip.setOnTap(onFlip);
        this.flip.setEnabled(enabled);
    }

    public showQuoteRetry(onRetry: () => void): void
    {
        this.flip.setText(GameTexts.getText(GameTexts.Retry));
        this.flip.setOnTap(onRetry);
        this.flip.setEnabled(true);
    }

    public setBetEnabled(enabled: boolean): void
    {
        this.turboSwitch.visible = enabled;
        this.turboSwitch.eventMode = enabled ? 'static' : 'none';
        this.minus.setEnabled(enabled && this.bet > GameConfig.MIN_BET);
        this.plus.setEnabled(enabled && this.bet < this.maxBet);
        for (const [amount, chip] of this.chips)
        {
            chip.setEnabled(enabled && amount <= this.maxBet);
            chip.tint = amount === this.bet ? 0xffffff : 0xc3cfe0;
        }
    }

    public setWaiting(waiting: boolean): void
    {
        window.clearTimeout(this.spinnerDelay);
        this.flip.setEnabled(false, !waiting);
        if (waiting)
        {
            if (this.spinner.visible)
            {
                return;
            }

            this.flip.setText(GameTexts.getText(GameTexts.Flip));
            this.turboSwitch.visible = true;
            this.spinnerDelay = window.setTimeout(() =>
            {
                this.flip.setText('');
                this.spinner.start();
            }, 200);
        }
        else
        {
            this.spinner.stop();
            this.flip.setText(GameTexts.getText(GameTexts.Flip));
        }
    }

    public showResult(round: RoundData): void
    {
        this.payoutLabel.text = GameTexts.getText(GameTexts.Payout);
        this.multiplierText.text = round.multiplier.toFixed(2) + 'x';
        this.payoutText.text = '$' + round.payout.toFixed(2);
    }

    public override destroy(options?: Parameters<Container['destroy']>[0]): void
    {
        window.clearTimeout(this.spinnerDelay);
        this.skipAnimation?.kill();
        super.destroy(options ?? { children: true });
    }

    public setQuote(quote: QuoteData | null): void
    {
        this.payoutLabel.text = GameTexts.getText(GameTexts.PotentialPayout);
        const empty = GameTexts.getText(GameTexts.EmptyValue);
        this.multiplierText.text = quote ? quote.multiplier.toFixed(2) + 'x' : empty;
        this.payoutText.text = quote ? '$' + quote.potentialPayout.toFixed(2) : empty;
    }

    public get bet(): number
    {
        return this.currentBet;
    }

    public setMaxBet(balance: number): void
    {
        this.maxBet = Math.max(0, Math.min(GameConfig.MAX_BET, Math.floor(balance)));
        this.setBet(this.currentBet);
    }

    private setBet(value: number): void
    {
        const previous = this.currentBet;
        this.currentBet = Math.min(this.maxBet, Math.max(GameConfig.MIN_BET, value));
        this.amount.text = '$' + this.bet.toFixed(2);
        this.setBetEnabled(true);

        if (previous !== this.bet)
        {
            this.onChanged(this.bet);
        }
    }
}
