import { Container, Rectangle, Text } from 'pixi.js';
import type { Button } from '../../framework/ui/Button.ts';
import { ImageId } from '../GameAssets.ts';
import { GameTexts } from '../config/GameTexts.ts';
import type { QuoteData } from '../data/QuoteData.ts';
import { areaWidth } from '../layouts/GameplayAreasLayout.ts';
import { button, image, label } from './AreaElements.ts';

export class ControlsArea extends Container
{
    private static readonly MAX_BET = 5000;
    private static readonly STEP = 10;
    private static readonly PRESETS = [10, 50, 100, 500];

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
        this.minus = this.addChild(button(minus, '', 16, () => this.setBet(this.bet - ControlsArea.STEP)));
        this.plus = this.addChild(button(plus, '', 16, () => this.setBet(this.bet + ControlsArea.STEP)));
        this.minus.position.set(-offset, rowY);
        this.plus.position.set(offset, rowY);

        const slot = contentWidth / ControlsArea.PRESETS.length;
        const size = slot - gap;
        ControlsArea.PRESETS.forEach((value, index) =>
        {
            const chip = image(ImageId.ButtonCasino, size, size, 0, 0);
            const preset = this.addChild(button(chip, String(value), 17, () => this.setBet(value)));
            preset.position.set((index + 0.5) * slot - contentWidth / 2, top + betHeight - size / 2 - 16);
            this.chips.set(value, preset);
        });

        this.createSummary(top + betHeight + gap, height - betHeight - gap, contentWidth);
        this.currentBet = Math.min(10, Math.max(0, Math.floor(balance)));
        this.setMaxBet(balance);
    }

    private createSummary(top: number, height: number, width: number): void
    {
        this.addChild(image(ImageId.SectionContainer, areaWidth, height, 0, top + height / 2));
        const offset = width / 4;
        this.addChild(label(GameTexts.getText(GameTexts.Multiplier), -offset, top + 23, 13));
        this.addChild(label(GameTexts.getText(GameTexts.PotentialPayout), offset, top + 23, 13));
        this.multiplierText = this.addChild(label('', -offset, top + 47, 22, 0xffffff));
        this.payoutText = this.addChild(label('', offset, top + 47, 22, 0xffffff));
        this.setQuote(null);

        // Keep round actions disabled until quotes and playback are connected.
        const gold = image(ImageId.ButtonMainGold, width, 60, 0, 0);
        const flip = this.addChild(button(gold, GameTexts.getText(GameTexts.Flip), 22));
        flip.y = top + 91;
        flip.setEnabled(false);
        this.addChild(label(GameTexts.getText(GameTexts.Turbo), 0, top + height - 23, 13, 0x91a6be));
    }

    public setQuote(quote: QuoteData | null): void
    {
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
        this.maxBet = Math.max(0, Math.min(ControlsArea.MAX_BET, Math.floor(balance)));
        this.setBet(this.currentBet);
    }

    private setBet(value: number): void
    {
        const previous = this.currentBet;
        this.currentBet = Math.min(this.maxBet, Math.max(1, value));
        this.amount.text = '$' + this.bet.toFixed(2);
        this.minus.setEnabled(this.bet > 1);
        this.plus.setEnabled(this.bet < this.maxBet);

        for (const [amount, chip] of this.chips)
        {
            chip.setEnabled(amount <= this.maxBet);
            chip.tint = amount === this.bet ? 0xffffff : 0xc3cfe0;
        }

        if (previous !== this.bet)
        {
            this.onChanged(this.bet);
        }
    }
}
