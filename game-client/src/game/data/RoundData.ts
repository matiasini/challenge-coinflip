import type { CoinSide } from '../gameplay/CoinSide.ts';

export interface RoundData
{
    id: string;

    bet: number;

    pick: CoinSide;
    result: CoinSide;

    multiplier: number;
    payout: number;

    streak?:
        {
            offered: boolean;
            multiplier: number;
        };

    state: 'open' | 'acked';
}