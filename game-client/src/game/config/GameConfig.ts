export class GameConfig
{
    // Game
    public static readonly CLIENT_VERSION = '1.0.0'; // Version sent in the hello message.
    public static readonly GAME_ID = 'coinflip'; // Game identifier used in the WebSocket path.

    // Network
    public static readonly SERVER_URL = 'ws://localhost:8081'; // WebSocket origin, including the port.
    public static readonly DEFAULT_USER_ID = 'test'; // Player identifier for the local mock server.
    public static readonly CONNECTION_TIMEOUT_MS = 10000; // Separate deadline for opening the socket and receiving welcome.
    public static readonly REQUEST_TIMEOUT_MS = 10000; // Wait limit for place_round and ack_round replies.

    public static readonly PING_INTERVAL_MS = 5000; // Check the connection every five seconds.
    public static readonly PONG_TIMEOUT_MS = 10000; // Allow delayed replies before declaring a disconnect.

    // Quotes
    public static readonly QUOTE_TIMEOUT_MS = 5000; // Maximum wait for each quote reply.
    public static readonly QUOTE_MAX_RETRIES = 2; // Additional attempts after the initial request.
    public static readonly QUOTE_RETRY_DELAY_MS = 500; // Pause before retrying a temporary failure.

    // Betting
    public static readonly MIN_BET = 1; // Lowest integer bet accepted by the server.
    public static readonly MAX_BET = 5000; // Server bet limit before applying the player's balance.
    public static readonly DEFAULT_BET = 10; // Initial bet, capped by available funds.
    public static readonly BET_STEP = 10; // Amount added or removed by the plus and minus buttons.
    public static readonly BET_PRESETS = [10, 50, 100, 500] as const; // Chip values in display order.

    // Diagnostics
    public static readonly DEBUG_NETWORK = true; // Log connection events and protocol messages.
    public static readonly DEBUG_STARTUP = true; // Print startup timings without changing performance marks.
}
