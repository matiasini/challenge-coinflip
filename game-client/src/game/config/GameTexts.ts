export class GameTexts
{
    // Loading and connection

    public static readonly Loading = 'label.loading';
    public static readonly LoadingFailed = 'label.loadingFailed';
    public static readonly Connecting = 'label.connecting';
    public static readonly InitializingSession = 'label.initializingSession';
    public static readonly ConnectionTimeout = 'label.connectionTimeout';
    public static readonly ConnectionFailed = 'label.connectionFailed';
    public static readonly ConnectionLost = 'label.connectionLost';
    public static readonly ReloadGame = 'label.reloadGame';
    public static readonly Disconnected = 'label.disconnected';
    public static readonly Reconnecting = 'label.reconnecting';

    // Gameplay

    public static readonly GameTitle = 'label.gameTitle';
    public static readonly Balance = 'label.balance';
    public static readonly ChooseSide = 'label.chooseSide';
    public static readonly Heads = 'label.heads';
    public static readonly Tails = 'label.tails';
    public static readonly BetAmount = 'label.betAmount';
    public static readonly Multiplier = 'label.multiplier';
    public static readonly PotentialPayout = 'label.potentialPayout';
    public static readonly Flip = 'label.flip';
    public static readonly Skip = 'label.skip';
    public static readonly Turbo = 'label.turbo';

    // Round results

    public static readonly Win = 'label.win';
    public static readonly Lose = 'label.lose';
    public static readonly Payout = 'label.payout';

    // Errors and actions

    public static readonly Retry = 'label.retry';
    public static readonly InsufficientBalance = 'label.insufficientBalance';
    public static readonly RoundPending = 'label.roundPending';
    public static readonly RoundFailed = 'label.roundFailed';
    public static readonly QuoteUnavailable = 'label.quoteUnavailable';
    public static readonly ChangeBet = 'label.changeBet';
    public static readonly QuoteExpired = 'label.quoteExpired';
    public static readonly SessionReplaced = 'label.sessionReplaced';

    // Common

    public static readonly EmptyValue = 'label.emptyValue';

    private static readonly texts = new Map<string, string>(
    [
        [GameTexts.Loading, 'Loading assets'],
        [GameTexts.LoadingFailed, 'Loading failed'],
        [GameTexts.Connecting, 'Connecting'],
        [GameTexts.InitializingSession, 'Initializing session'],
        [GameTexts.ConnectionTimeout, 'Connection timed out'],
        [GameTexts.ConnectionFailed, 'Connection failed'],
        [GameTexts.ConnectionLost, 'Connection lost'],
        [GameTexts.ReloadGame, 'Please reload the game to reconnect.'],
        [GameTexts.Disconnected, 'Disconnected'],
        [GameTexts.Reconnecting, 'Reconnecting'],
        [GameTexts.GameTitle, 'COIN FLIP'],
        [GameTexts.Balance, 'BALANCE'],
        [GameTexts.ChooseSide, 'CHOOSE YOUR SIDE'],
        [GameTexts.Heads, 'HEADS'],
        [GameTexts.Tails, 'TAILS'],
        [GameTexts.BetAmount, 'BET AMOUNT'],
        [GameTexts.Multiplier, 'MULTIPLIER'],
        [GameTexts.PotentialPayout, 'POTENTIAL PAYOUT'],
        [GameTexts.Flip, 'FLIP COIN'],
        [GameTexts.Skip, 'SKIP'],
        [GameTexts.Turbo, 'TURBO MODE'],
        [GameTexts.Win, 'YOU WIN'],
        [GameTexts.Lose, 'YOU LOSE'],
        [GameTexts.Payout, 'PAYOUT'],
        [GameTexts.Retry, 'RETRY'],
        [GameTexts.InsufficientBalance, 'Insufficient balance'],
        [GameTexts.RoundPending, 'Awaiting round confirmation'],
        [GameTexts.RoundFailed, 'Unable to complete round'],
        [GameTexts.QuoteUnavailable, 'Unavailable'],
        [GameTexts.ChangeBet, 'Change bet'],
        [GameTexts.QuoteExpired, 'Quote expired'],
        [GameTexts.SessionReplaced, 'Session opened on another device'],
        [GameTexts.EmptyValue, '—']
    ]);

    public static getText(key: string): string
    {
        return GameTexts.texts.get(key) ?? key;
    }
}
