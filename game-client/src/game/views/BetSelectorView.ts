import { Container, Graphics, Text } from 'pixi.js';
import { GameTexts } from '../config/GameTexts.ts';

export class BetSelectorView extends Container
{
    private static readonly MIN_BET: number = 1;
    private static readonly BET_STEP: number = 10;

    private readonly betText: Text;
    private readonly multiplierText: Text;
    private readonly payoutText: Text;

    private readonly buttons: Container[] = [];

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

        this.createText(GameTexts.BetAmount, 18, 0x99a9c4, 0, -118);

        this.betText = this.createText('', 38, 0xffffff, 0, -65);

        this.createButton('-', -150, -65, 65, 55, () =>
        {
            this.setBet(this.currentBet - BetSelectorView.BET_STEP);
        });

        this.createButton('+', 150, -65, 65, 55, () =>
        {
            this.setBet(this.currentBet + BetSelectorView.BET_STEP);
        });

        this.createQuickBetButtons();

        this.createText(GameTexts.Multiplier, 16, 0x99a9c4, -95, 55);
        this.createText(GameTexts.PotentialPayout, 16, 0x99a9c4, 95, 55);

        this.multiplierText = this.createText(GameTexts.EmptyValue, 30, 0xe6b653, -95, 95);
        this.payoutText = this.createText(GameTexts.EmptyValue, 30, 0xffffff, 95, 95);

        this.refreshBet();
    }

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

    private createButton(label: string, x: number, y: number, width: number, height: number, onTap: () => void): void
    {
        const button = new Container();

        const background = new Graphics();

        background.roundRect(
            -width / 2,
            -height / 2,
            width,
            height,
            8
        );

        background.fill(0x35445e);

        button.addChild(background);

        const text = new Text(
            {
                text: label,
                style:
                    {
                        fontSize: 24,
                        fontWeight: 'bold',
                        fill: 0xffffff
                    }
            });

        text.anchor.set(0.5);

        button.addChild(text);

        button.position.set(x, y);
        button.eventMode = 'static';
        button.cursor = 'pointer';

        button.on('pointertap', onTap);

        this.addChild(button);

        this.buttons.push(button);
    }

    private createQuickBetButtons(): void
    {
        const amounts = [10, 50, 100, 500];

        for (let i = 0; i < amounts.length; i++)
        {
            const amount = amounts[i];

            this.createButton(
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
        }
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

        this.refreshBet();
        this.clearQuote();

        this.onChanged(bet);
    }

    public setMaxBet(maxBet: number): void
    {
        this.maxBet = Math.max(0, Math.floor(maxBet));

        if (this.currentBet > this.maxBet || this.currentBet === 0)
        {
            this.setBet(this.currentBet);
        }
    }

    public get bet(): number
    {
        return this.currentBet;
    }

    private refreshBet(): void
    {
        this.betText.text = this.currentBet.toFixed(2);
    }

    public setQuote(multiplier: number, potentialPayout: number): void
    {
        this.multiplierText.text = `${multiplier.toFixed(2)}x`;
        this.payoutText.text = potentialPayout.toFixed(2);
    }

    public clearQuote(): void
    {
        this.multiplierText.text = '—';
        this.payoutText.text = '—';
    }

    public setEnabled(enabled: boolean): void
    {
        this.enabled = enabled;

        for (const button of this.buttons)
        {
            button.eventMode = this.enabled ? 'static' : 'none';
        }

        this.alpha = enabled ? 1 : 0.5;
    }
}