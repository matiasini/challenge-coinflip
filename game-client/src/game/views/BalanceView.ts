import { Container, Graphics, Text } from 'pixi.js';

import { EventBus } from '../../framework/events/EventBus.ts';
import { BalanceChangedEvent } from '../events/BalanceChangedEvent.ts';
import { PlayerData } from '../data/PlayerData.ts';
import { GameTexts } from '../config/GameTexts.ts';

export class BalanceView extends Container
{
    private readonly balanceText: Text;

    constructor()
    {
        super();

        // Background

        const background = new Graphics();

        background.roundRect(-150, -44, 300, 88, 16);
        background.fill(0x202b40);

        this.addChild(background);

        // Label

        const label = new Text(
            {
                text: GameTexts.getText(GameTexts.Balance),
                style:
                    {
                        fontSize: 16,
                        fill: 0x99a9c4,
                        fontWeight: 'bold'
                    }
            });

        label.anchor.set(0.5);
        label.position.set(0, -20);

        this.addChild(label);

        // Balance

        this.balanceText = new Text(
            {
                text: '',
                style:
                    {
                        fontSize: 32,
                        fill: 0xffffff,
                        fontWeight: 'bold'
                    }
            });

        this.balanceText.anchor.set(0.5);
        this.balanceText.position.set(0, 13);

        this.addChild(this.balanceText);

        this.setBalance(PlayerData.instance.balance);

        EventBus.subscribe(BalanceChangedEvent, this.onBalanceChanged);
    }

    private setBalance(balance: number): void
    {
        this.balanceText.text = balance.toLocaleString('en-US',
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
    }

    private readonly onBalanceChanged = (event: BalanceChangedEvent): void =>
    {
        this.setBalance(event.balance);
    };

    public override destroy(options?: Parameters<Container['destroy']>[0]): void
    {
        EventBus.unsubscribe(BalanceChangedEvent, this.onBalanceChanged);

        super.destroy(options ?? { children: true });
    }
}