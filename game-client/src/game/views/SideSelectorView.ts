import { Container } from 'pixi.js';

import { CoinSide } from '../gameplay/CoinSide.ts';
import { GameTexts } from '../config/GameTexts.ts';
import { DrafteaButton } from '../ui/DrafteaButton.ts';

export class SideSelectorView extends Container
{
    private readonly headsButton: DrafteaButton;
    private readonly tailsButton: DrafteaButton;

    private selectedSide: CoinSide = CoinSide.Heads;

    private readonly onChanged: (side: CoinSide) => void;

    constructor(onChanged: (side: CoinSide) => void)
    {
        super();

        this.onChanged = onChanged;

        this.headsButton = new DrafteaButton(
            {
                width: 184,
                height: 70,
                text: GameTexts.getText(GameTexts.Heads),
                selected: true,
                onTap: () =>
                {
                    this.setSide(CoinSide.Heads);
                }
            });

        this.tailsButton = new DrafteaButton(
            {
                width: 184,
                height: 70,
                text: GameTexts.getText(GameTexts.Tails),
                onTap: () =>
                {
                    this.setSide(CoinSide.Tails);
                }
            });

        this.headsButton.position.set(-100, 0);
        this.tailsButton.position.set(100, 0);

        this.addChild(this.headsButton);
        this.addChild(this.tailsButton);
    }

    public setSide(side: CoinSide): void
    {
        if (this.selectedSide === side)
        {
            return;
        }

        this.selectedSide = side;

        this.refresh();

        this.onChanged(side);
    }

    public get side(): CoinSide
    {
        return this.selectedSide;
    }

    private refresh(): void
    {
        this.headsButton.setSelected(this.selectedSide === CoinSide.Heads);
        this.tailsButton.setSelected(this.selectedSide === CoinSide.Tails);
    }

    public setEnabled(enabled: boolean): void
    {
        this.headsButton.setEnabled(enabled);
        this.tailsButton.setEnabled(enabled);
    }
}