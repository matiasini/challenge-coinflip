import { Container, Graphics, Text } from 'pixi.js';

import { DrafteaButton } from '../ui/DrafteaButton.ts';
import { GameTexts } from '../config/GameTexts.ts';

export class BetSelectorView extends Container
{
    private static readonly MIN_BET: number = 1;
    private static readonly BET_STEP: number = 10;
    private static readonly QUICK_BETS = [10, 50, 100, 500];

    private readonly betText: Text;
    private readonly multiplierText: Text;
    private readonly payoutText: Text;

    private readonly minusButton: DrafteaButton;
    private readonly plusButton: DrafteaButton;

    private readonly quickBetButtons = new Map<number, DrafteaButton>();

    private currentBet: number = 10;
    private maxBet: number = 0;

    private enabled: boolean = true;

    private readonly onChanged: (bet: number) => void;

    constructor(maxBet: number, onChanged: (bet: number) => void)
    {
        super();

        this.maxBet = Math.max(0, Math.floor(maxBet));
        this.onChanged = onChanged;

        this.currentBet = Math.min(this.currentBet, this.maxBet);

        this.createBackground();

        this.createText(GameTexts.getText(GameTexts.BetAmount), 18, 0x99a9c4, 0, -118);

        this.betText = this.createText('', 38, 0xffffff, 0, -65);

        this.minusButton = this.createButton('-', -150, -65, 65, 55, () =>
        {
            this.setBet(this.currentBet - BetSelectorView.BET_STEP);
        });

        this.plusButton = this.createButton('+', 150, -65, 65, 55, () =>
        {
            this.setBet(this.currentBet + BetSelectorView.BET_STEP);
        });

        this.createQuickBetButtons();

        this.createText(GameTexts.getText(GameTexts.Multiplier), 16, 0x99a9c4, -95, 55);
        this.createText(GameTexts.getText(GameTexts.PotentialPayout), 16, 0x99a9c4, 95, 55);

        this.multiplierText = this.createText(GameTexts.getText(GameTexts.EmptyValue), 30, 0xe6b653, -95, 95);
        this.payoutText = this.createText(GameTexts.getText(GameTexts.EmptyValue), 30, 0xffffff, 95, 95);

        this.refresh();
    }

    // Visual creation

    private createBackground(): void
    {
        const background = new Graphics();

        background.roundRect(-200, -145, 400, 290, 16);
        background.fill(0x202b40);

        this.addChild(background);
    }

    private createText(value: string, fontSize: number, color: number, x: number, y: number): Text
    {
        const text = new Text(
            {
                text: value,
                style:
                    {
                        fontSize: fontSize,
                        fontWeight: 'bold',
                        fill: color
                    }
            });

        text.anchor.set(0.5);
        text.position.set(x, y);

        this.addChild(text);

        return text;
    }

    private createButton(label: string, x: number, y: number, width: number, height: number, onTap: () => void): DrafteaButton
    {
        const button = new DrafteaButton(
            {
                width: width,
                height: height,
                text: label,
                onTap: onTap
            });

        button.position.set(x, y);

        this.addChild(button);

        return button;
    }

    private createQuickBetButtons(): void
    {
        const amounts = BetSelectorView.QUICK_BETS;

        for (let i = 0; i < amounts.length; i++)
        {
            const amount = amounts[i];

            const button = this.createButton(
                amount.toString(),
                -141 + i * 94,
                5,
                84,
                45,
                () =>
                {
                    this.setBet(amount);
                }
            );

            this.quickBetButtons.set(amount, button);
        }
    }

    // Bet management

    public get bet(): number
    {
        return this.currentBet;
    }

    public setBet(bet: number): void
    {
        if (!Number.isFinite(bet))
        {
            return;
        }

        bet = Math.floor(bet);

        bet = Math.min(
            this.maxBet,
            Math.max(BetSelectorView.MIN_BET, bet)
        );

        if (this.currentBet === bet)
        {
            return;
        }

        this.currentBet = bet;

        this.clearQuote();
        this.refresh();

        this.onChanged(bet);
    }

    public setMaxBet(maxBet: number): void
    {
        this.maxBet = Math.max(0, Math.floor(maxBet));

        this.setBet(this.currentBet);

        this.refreshButtons();
    }

    // Quote presentation

    public setQuote(multiplier: number, potentialPayout: number): void
    {
        this.multiplierText.text = `${multiplier.toFixed(2)}x`;
        this.payoutText.text = potentialPayout.toFixed(2);
    }

    public clearQuote(): void
    {
        this.multiplierText.text = GameTexts.getText(GameTexts.EmptyValue);
        this.payoutText.text = GameTexts.getText(GameTexts.EmptyValue);
    }

    // Visual refresh

    private refresh(): void
    {
        this.betText.text = this.currentBet.toFixed(2);

        this.refreshButtons();
    }

    private refreshButtons(): void
    {
        const canDecrease = this.currentBet > BetSelectorView.MIN_BET;
        const canIncrease = this.currentBet < this.maxBet;

        this.minusButton.setEnabled(this.enabled && canDecrease);
        this.plusButton.setEnabled(this.enabled && canIncrease);

        for (const [amount, button] of this.quickBetButtons)
        {
            const available = amount <= this.maxBet;
            const selected = amount === this.currentBet;

            button.setEnabled(this.enabled && available);
            button.setSelected(selected);
        }
    }

    // Interaction

    public setEnabled(enabled: boolean): void
    {
        this.enabled = enabled;

        this.refreshButtons();
    }
}