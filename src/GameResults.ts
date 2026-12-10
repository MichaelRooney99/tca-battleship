import { durationFormatter } from "human-readable";

const formatGameDuration = durationFormatter<string>();

const formatLastPlayed = durationFormatter<string>(
    {
        allowMultiples: [
            "y",
            "mo",
            "d",
        ]
    }
);


// type defs/aliases


export type CellState = 'empty' | 'hit' | 'miss' | 'sunk';

// The 10x10 board as ONE flat list of 100 cells, not a list of rows.
// The cell at (row, col) is at index row * 10 + col.
export type Grid = CellState[];

export type ShipId = 'carrier' | 'battleship' | 'cruiser' | 'submarine' | 'destroyer';

export type ShipDef = {
    id: ShipId;
    name: string;
    size: number;
};

export const FLEET: ShipDef[] = [
    { id: 'carrier', name: 'Carrier', size: 5 },
    { id: 'battleship', name: 'Battleship', size: 4 },
    { id: 'cruiser', name: 'Cruiser', size: 3 },
    { id: 'submarine', name: 'Submarine', size: 3 },
    { id: 'destroyer', name: 'Destroyer', size: 2 },
];

export type ShipStatus = 'afloat' | 'sunk';

export type FleetStatus = Record<ShipId, ShipStatus>;

export type ShotLogEntry = {
    row: number;
    col: number;
    result: CellState;
    timestamp: number;
};

export type Theme = 'light' | 'dark';

export type GameResult = {
    winner: string;
    players: string[];
    start: string;
    end: string;
};

export type LeaderboardEntry = {
    wins: number;
    losses: number;
    avg: number;
    player: string;
};

export type GeneralFacts = {
    lastPlayed: string;
    totalGames: number;
    shortestGame: string;
    longestGame: string;
};

export type GameDurationEntry = {
    players: number;
    games: number;
    avg: string;
};

//
// public funcs
//
export const getLeaderboard = (
    games: GameResult[]
): LeaderboardEntry[] => getPreviousPlayers(
    games
)
    .map(
        x => ({
            ...getLeaderboarEntry(
                games,
                x,
            )
        })
    )
    .sort(
        (a, b) => (
            a.avg !== b.avg
                ? b.avg - a.avg
                : a.wins === 0 && b.wins === 0
                    ? (a.wins + a.losses) - (b.wins + b.losses)
                    : (b.wins + b.losses) - (a.wins + a.losses)
        )
    )
;

export type PlayerStreaks = {
    // the player's results, oldest first: true = win, false = loss
    results: boolean[];
    // the streak they are on right now, e.g. 3 wins in a row
    currentCount: number;
    currentIsWin: boolean;
    bestWinStreak: number;
};

export const getPlayerStreaks = (
    games: GameResult[],
    player: string,
): PlayerStreaks => {

    // games are saved oldest first, so the results are too
    const results = games
        .filter(
            x => x.players.includes(player)
        )
        .map(
            x => x.winner === player
        );

    let bestWinStreak = 0;
    let run = 0;
    results.forEach(
        won => {
            run = won ? run + 1 : 0;
            bestWinStreak = Math.max(bestWinStreak, run);
        }
    );

    // walk backwards from the newest game while the result stays the same
    const last = results[results.length - 1];
    let currentCount = 0;
    for (let i = results.length - 1; i >= 0 && results[i] === last; i--) {
        currentCount++;
    }

    return {
        results,
        currentCount,
        currentIsWin: last === true,
        bestWinStreak,
    };
};

export const getGeneralFacts = (
    games: GameResult[],
): GeneralFacts => {

    if (
        games.length === 0
    ) {
        return (
            {
                lastPlayed: "N/A",
                totalGames: 0,
                shortestGame: "N/A",
                longestGame: "N/A",
            }
        );
    }

    const nowForCalcs = Date.now();

    const gamesLastPlayedInMs = games.map(
        x => nowForCalcs - Date.parse(x.end)
    );

    const mostRecentGameInMs = Math.min(
        ...gamesLastPlayedInMs
    );

    const gameDurationsInMs = games.map(
        x => Date.parse(x.end) - Date.parse(x.start)
    );

    return (
        {
            lastPlayed: `${formatLastPlayed(mostRecentGameInMs)} ago`,
            totalGames: games.length,
            shortestGame: formatGameDuration(
                Math.min(
                    ...gameDurationsInMs,
                ),
            ),
            longestGame: formatGameDuration(
                Math.max(
                    ...gameDurationsInMs,
                ),
            ),
        }
    );
};

export const getGameDurations = (
    games: GameResult[],
): GameDurationEntry[] => games

    // unique player counts
    .map(
        x => x.players.length
    )
    .filter(
        (x, i, a) => i === a.indexOf(x)
    )

    // sorted 1 - n
    .sort(
        (a, b) => a - b
    )

    .map(
        playerCount => {
            const durationsInMs = games
                .filter(
                    x => x.players.length === playerCount
                )
                .map(
                    x => Date.parse(x.end) - Date.parse(x.start)
                );

            return {
                players: playerCount,
                games: durationsInMs.length,
                avg: formatGameDuration(
                    durationsInMs.reduce(
                        (acc, x) => acc + x,
                        0,
                    ) / durationsInMs.length
                ),
            };
        }
    )
;

export const getPreviousPlayers = (
    games: GameResult[],
): string[] => games

    .flatMap(
        x => x.players
    )

    .filter(
        (x, i, a) => i === a.findIndex(
            y => y === x
        )
    )

    .sort(
        (a, b) => a.localeCompare(b)
    )
;


// helper funcs
const getLeaderboarEntry = (
    games: GameResult[],
    player: string,
): LeaderboardEntry => {

    const numberOfPlayerGames = games.filter(
        x => x.players.some(
            y => y === player
        )
    ).length;

    const numerOfPlayerWins = games.filter(
        x => x.winner === player
    ).length;

    return {
        wins: numerOfPlayerWins,
        losses: numberOfPlayerGames - numerOfPlayerWins,
        avg: numberOfPlayerGames > 0
            ? numerOfPlayerWins / numberOfPlayerGames
            : 0,
        player: player
    };
};


// cloud sync helpers
//
// A finished game is identified by its `end` timestamp. It's also the sort
// key the cloud API stores it under, so the same game always has the same
// `end` locally and in the cloud.

// Every game from both lists, each one once, oldest first. When a game is
// in both lists the cloud copy wins (they should be identical anyway).
export const mergeGameResults = (
    local: GameResult[],
    cloud: GameResult[],
): GameResult[] => {
    const byEnd = new Map<string, GameResult>();

    for (const game of local) {
        byEnd.set(game.end, game);
    }
    for (const game of cloud) {
        byEnd.set(game.end, game);
    }

    return [...byEnd.values()].sort(
        (a, b) => a.end.localeCompare(b.end)
    );
};

// Local games the cloud doesn't have yet: a game finished while the phone
// was offline, so its save to the cloud failed.
export const getUnsyncedGames = (
    local: GameResult[],
    cloud: GameResult[],
): GameResult[] => {
    const cloudEnds = new Set(cloud.map(game => game.end));

    return local.filter(
        game => !cloudEnds.has(game.end)
    );
};
