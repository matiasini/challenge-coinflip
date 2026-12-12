export class QuoteData
{
    public readonly quoteId: string;
    public readonly bet: number;
    public readonly multiplier: number;
    public readonly expiresAt: number;

    constructor(quoteId: string, bet: number, multiplier: number, expiresAt: number)
    {
        this.quoteId = quoteId;
        this.bet = bet;
        this.multiplier = multiplier;
        this.expiresAt = expiresAt;
    }

    public get isExpired(): boolean
    {
        return Date.now() >= this.expiresAt;
    }

    public get potentialPayout(): number
    {
        return this.bet * this.multiplier;
    }
}
