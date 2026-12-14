import { GameConfig } from '../config/GameConfig.ts';
import { NetworkManager } from '../../framework/network/NetworkManager.ts';
import { DisconnectedMessage } from '../../framework/network/messages/DisconnectedMessage.ts';
import { PlayerData } from '../data/PlayerData.ts';
import type { QuoteData } from '../data/QuoteData.ts';
import type { RoundData } from '../data/RoundData.ts';
import { IncomingAckRoundMessage } from '../network/messages/incoming/IncomingAckRoundMessage.ts';
import { IncomingBalanceChangedMessage } from '../network/messages/incoming/IncomingBalanceChangedMessage.ts';
import { IncomingErrorMessage } from '../network/messages/incoming/IncomingErrorMessage.ts';
import { IncomingPlaceRoundMessage } from '../network/messages/incoming/IncomingPlaceRoundMessage.ts';
import { OutgoingAckRoundMessage } from '../network/messages/outgoing/OutgoingAckRoundMessage.ts';
import { OutgoingPlaceRoundMessage } from '../network/messages/outgoing/OutgoingPlaceRoundMessage.ts';
import { CoinSide } from './CoinSide.ts';
import { RoundStatus } from './RoundStatus.ts';

export class RoundController
{
    private readonly onRoundRejected: () => void;
    private readonly onRoundStatusChanged: (status: RoundStatus) => void;
    private readonly onRoundReceived: (round: RoundData) => void;
    private pendingRoundRequest: { reqId: string; bet: number; pick: CoinSide } | null = null;
    private pendingAckRequestId: string | null = null;
    private currentRound: RoundData | null = null;
    private status = RoundStatus.Idle;
    private requestTimeout: number | undefined;

    constructor(onRoundStatusChanged: (status: RoundStatus) => void, onRoundReceived: (round: RoundData) => void, onRoundRejected: () => void)
    {
        this.onRoundStatusChanged = onRoundStatusChanged;
        this.onRoundReceived = onRoundReceived;
        this.onRoundRejected = onRoundRejected;

        NetworkManager.instance.subscribe(IncomingPlaceRoundMessage, this.onPlaceRoundReceived);
        NetworkManager.instance.subscribe(IncomingAckRoundMessage, this.onAckRoundReceived);
        NetworkManager.instance.subscribe(IncomingBalanceChangedMessage, this.onBalanceChanged);
        NetworkManager.instance.subscribe(IncomingErrorMessage, this.onServerError);
        NetworkManager.instance.subscribe(DisconnectedMessage, this.onRoundInterrupted);
    }

    public get isIdle(): boolean
    {
        return this.status === RoundStatus.Idle;
    }

    // Round placement

    public canPlaceRound(bet: number, quote: QuoteData | null): boolean
    {
        if (!this.isIdle)
        {
            return false;
        }

        if (!NetworkManager.instance.isConnected())
        {
            return false;
        }

        if (!quote || quote.isExpired)
        {
            return false;
        }

        if (quote.bet !== bet)
        {
            return false;
        }

        return bet >= GameConfig.MIN_BET && bet <= GameConfig.MAX_BET && bet <= PlayerData.instance.balance;
    }

    public placeRound(bet: number, pick: CoinSide, quote: QuoteData | null): void
    {
        if (!quote || !this.canPlaceRound(bet, quote))
        {
            return;
        }

        // Lock input before sending so a second tap cannot place another bet.
        this.setRoundStatus(RoundStatus.Requesting);
        const reqId = NetworkManager.instance.send(new OutgoingPlaceRoundMessage(bet, pick, quote.quoteId));
        if (!reqId)
        {
            this.onRoundInterrupted();
            return;
        }

        this.pendingRoundRequest = { reqId, bet, pick };
        this.requestTimeout = window.setTimeout(this.onRoundInterrupted, GameConfig.REQUEST_TIMEOUT_MS);
    }

    private readonly onPlaceRoundReceived = (message: IncomingPlaceRoundMessage): void =>
    {
        if (!this.pendingRoundRequest || message.reqId !== this.pendingRoundRequest.reqId)
        {
            return;
        }

        if (!this.isValidRound(message.round))
        {
            this.onRoundInterrupted();
            return;
        }

        this.pendingRoundRequest = null;
        this.currentRound = message.round;
        this.setRoundStatus(RoundStatus.Playing);
        this.onRoundReceived(message.round);
    };

    private isValidRound(round: RoundData): boolean
    {
        if (!round || typeof round.id !== 'string' || !round.id)
        {
            return false;
        }

        if (round.state !== 'open')
        {
            return false;
        }

        const request = this.pendingRoundRequest;
        if (!request || round.bet !== request.bet || round.pick !== request.pick)
        {
            return false;
        }

        if (round.result !== CoinSide.Heads && round.result !== CoinSide.Tails)
        {
            return false;
        }

        if (!Number.isFinite(round.multiplier) || round.multiplier <= 0)
        {
            return false;
        }

        return Number.isFinite(round.payout) && round.payout >= 0;
    }

    // Round acknowledgement

    public acknowledgeRound(): void
    {
        if (this.status !== RoundStatus.Playing || !this.currentRound)
        {
            return;
        }

        if (!NetworkManager.instance.isConnected())
        {
            this.setRoundStatus(RoundStatus.Recovering);
            return;
        }

        this.setRoundStatus(RoundStatus.Acknowledging);
        this.pendingAckRequestId = NetworkManager.instance.send(new OutgoingAckRoundMessage(this.currentRound.id));
        if (!this.pendingAckRequestId)
        {
            this.onRoundInterrupted();
            return;
        }

        this.requestTimeout = window.setTimeout(this.onRoundInterrupted, GameConfig.REQUEST_TIMEOUT_MS);
    }

    private readonly onAckRoundReceived = (message: IncomingAckRoundMessage): void =>
    {
        if (!this.pendingAckRequestId || message.reqId !== this.pendingAckRequestId)
        {
            return;
        }

        if (!this.currentRound || message.roundId !== this.currentRound.id)
        {
            return;
        }

        if (!Number.isFinite(message.balance) || message.balance < 0)
        {
            this.onRoundInterrupted();
            return;
        }

        this.pendingAckRequestId = null;
        // Apply the official balance before Idle refreshes the bet and quote.
        PlayerData.instance.setBalance(message.balance);
        this.currentRound = null;
        this.setRoundStatus(RoundStatus.Idle);
    };

    // Balance updates

    private readonly onBalanceChanged = (message: IncomingBalanceChangedMessage): void =>
    {
        if (Number.isFinite(message.balance) && message.balance >= 0)
        {
            PlayerData.instance.setBalance(message.balance);
        }
    };

    // Errors and interruptions

    private readonly onServerError = (message: IncomingErrorMessage): void =>
    {
        if (this.pendingAckRequestId && message.reqId === this.pendingAckRequestId)
        {
            this.setRoundStatus(RoundStatus.Recovering);
            return;
        }

        if (!this.pendingRoundRequest || message.reqId !== this.pendingRoundRequest.reqId)
        {
            return;
        }

        this.pendingRoundRequest = null;
        if (message.code === 'ROUND_OPEN')
        {
            this.setRoundStatus(RoundStatus.Recovering);
            return;
        }

        this.setRoundStatus(RoundStatus.Idle);
        this.onRoundRejected();
    };

    private readonly onRoundInterrupted = (): void =>
    {
        if (this.status === RoundStatus.Requesting || this.status === RoundStatus.Acknowledging)
        {
            // A late response can still resolve the original request. Never resend it.
            this.setRoundStatus(RoundStatus.Recovering);
        }
    };

    // Round status

    private setRoundStatus(status: RoundStatus): void
    {
        window.clearTimeout(this.requestTimeout);
        this.status = status;
        this.onRoundStatusChanged(status);
    }

    // Cleanup

    public destroy(): void
    {
        window.clearTimeout(this.requestTimeout);
        NetworkManager.instance.unsubscribe(IncomingPlaceRoundMessage, this.onPlaceRoundReceived);
        NetworkManager.instance.unsubscribe(IncomingAckRoundMessage, this.onAckRoundReceived);
        NetworkManager.instance.unsubscribe(IncomingBalanceChangedMessage, this.onBalanceChanged);
        NetworkManager.instance.unsubscribe(IncomingErrorMessage, this.onServerError);
        NetworkManager.instance.unsubscribe(DisconnectedMessage, this.onRoundInterrupted);
    }
}
