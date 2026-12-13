import { NetworkManager } from '../../framework/network/NetworkManager.ts';
import { DisconnectedMessage } from '../../framework/network/messages/DisconnectedMessage.ts';
import { PlayerData } from '../data/PlayerData.ts';
import type { QuoteData } from '../data/QuoteData.ts';
import type { RoundData } from '../data/RoundData.ts';
import { IncomingBalanceChangedMessage } from '../network/messages/incoming/IncomingBalanceChangedMessage.ts';
import { IncomingErrorMessage } from '../network/messages/incoming/IncomingErrorMessage.ts';
import { IncomingPlaceRoundMessage } from '../network/messages/incoming/IncomingPlaceRoundMessage.ts';
import { OutgoingPlaceRoundMessage } from '../network/messages/outgoing/OutgoingPlaceRoundMessage.ts';
import { CoinSide } from './CoinSide.ts';
import { RoundStatus } from './RoundStatus.ts';

export class RoundController
{
    private readonly onStatusChanged: (status: RoundStatus) => void;
    private readonly onRoundReceived: (round: RoundData) => void;
    private pending: { reqId: string; bet: number; pick: CoinSide } | null = null;
    private currentRound: RoundData | null = null;
    private status = RoundStatus.Idle;
    private timeout: number | undefined;

    constructor(onStatusChanged: (status: RoundStatus) => void, onRoundReceived: (round: RoundData) => void)
    {
        this.onStatusChanged = onStatusChanged;
        this.onRoundReceived = onRoundReceived;
        NetworkManager.instance.subscribe(IncomingPlaceRoundMessage, this.onResponse);
        NetworkManager.instance.subscribe(IncomingBalanceChangedMessage, this.onBalanceChanged);
        NetworkManager.instance.subscribe(IncomingErrorMessage, this.onError);
        NetworkManager.instance.subscribe(DisconnectedMessage, this.onInterrupted);
    }

    public get isIdle(): boolean
    {
        return this.status === RoundStatus.Idle;
    }

    public canPlace(bet: number, quote: QuoteData | null): boolean
    {
        return this.isIdle && NetworkManager.instance.isConnected()
            && quote !== null && !quote.isExpired && quote.bet === bet
            && bet > 0 && bet <= PlayerData.instance.balance;
    }

    public placeRound(bet: number, pick: CoinSide, quote: QuoteData | null): void
    {
        if (!quote || !this.canPlace(bet, quote))
        {
            return;
        }

        this.setStatus(RoundStatus.Requesting);
        const reqId = NetworkManager.instance.send(new OutgoingPlaceRoundMessage(bet, pick, quote.quoteId));
        if (!reqId)
        {
            this.onInterrupted();
            return;
        }

        this.pending = { reqId, bet, pick };
        this.timeout = window.setTimeout(this.onInterrupted, 10000);
    }

    private readonly onResponse = (message: IncomingPlaceRoundMessage): void =>
    {
        if (!this.pending || message.reqId !== this.pending.reqId)
        {
            return;
        }

        const round = message.round;
        if (!round || typeof round.id !== 'string' || !round.id || round.state !== 'open'
            || round.bet !== this.pending.bet || round.pick !== this.pending.pick
            || (round.result !== CoinSide.Heads && round.result !== CoinSide.Tails)
            || !Number.isFinite(round.multiplier) || round.multiplier <= 0
            || !Number.isFinite(round.payout) || round.payout < 0)
        {
            this.onInterrupted();
            return;
        }

        this.pending = null;
        this.currentRound = round;
        this.setStatus(RoundStatus.Playing);
        this.onRoundReceived(this.currentRound);
    };

    private readonly onBalanceChanged = (message: IncomingBalanceChangedMessage): void =>
    {
        if (Number.isFinite(message.balance) && message.balance >= 0)
        {
            PlayerData.instance.setBalance(message.balance);
        }
    };

    private readonly onError = (message: IncomingErrorMessage): void =>
    {
        if (!this.pending || message.reqId !== this.pending.reqId)
        {
            return;
        }

        this.pending = null;
        this.setStatus(message.code === 'ROUND_OPEN' ? RoundStatus.Recovering : RoundStatus.Idle);
    };

    private readonly onInterrupted = (): void =>
    {
        if (this.status === RoundStatus.Requesting)
        {
            // A late response can still resolve the original request. Never resend it.
            this.setStatus(RoundStatus.Recovering);
        }
    };

    private setStatus(status: RoundStatus): void
    {
        window.clearTimeout(this.timeout);
        this.status = status;
        this.onStatusChanged(status);
    }

    public destroy(): void
    {
        window.clearTimeout(this.timeout);
        NetworkManager.instance.unsubscribe(IncomingPlaceRoundMessage, this.onResponse);
        NetworkManager.instance.unsubscribe(IncomingBalanceChangedMessage, this.onBalanceChanged);
        NetworkManager.instance.unsubscribe(IncomingErrorMessage, this.onError);
        NetworkManager.instance.unsubscribe(DisconnectedMessage, this.onInterrupted);
    }
}
