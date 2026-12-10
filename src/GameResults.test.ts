import { describe, expect, it } from 'vitest';
import { getLeaderboard, getPlayerStreaks, getUnsyncedGames, mergeGameResults, type GameResult } from './GameResults';

// a tiny helper so each test reads like a list of games, oldest first
const game = (winner: string, loser: string): GameResult => ({
    winner,
    players: [winner, loser],
    start: '2026-01-01T00:00:00.000Z',
    end: '2026-01-01T00:10:00.000Z',
});

describe('getPlayerStreaks', () => {

    it('counts the current win streak and the best win streak', () => {
        const games = [
            game('Ann', 'Bob'),
            game('Ann', 'Bob'),
            game('Ann', 'Bob'),
            game('Bob', 'Ann'),
            game('Ann', 'Bob'),
            game('Ann', 'Bob'),
        ];

        expect(getPlayerStreaks(games, 'Ann')).toMatchObject({
            currentCount: 2,
            currentIsWin: true,
            bestWinStreak: 3,
        });
    });

    it('counts a current losing streak', () => {
        const games = [
            game('Ann', 'Bob'),
            game('Bob', 'Ann'),
            game('Bob', 'Ann'),
        ];

        expect(getPlayerStreaks(games, 'Ann')).toMatchObject({
            currentCount: 2,
            currentIsWin: false,
            bestWinStreak: 1,
        });
    });

    it('ignores games the player was not in, and handles no games', () => {
        const games = [game('Cy', 'Di')];

        expect(getPlayerStreaks(games, 'Ann')).toMatchObject({
            results: [],
            currentCount: 0,
            bestWinStreak: 0,
        });
    });
});

describe('getLeaderboard', () => {

    it('ranks by win average and counts wins and losses', () => {
        const games = [
            game('Ann', 'Bob'),
            game('Ann', 'Bob'),
            game('Bob', 'Ann'),
        ];

        expect(getLeaderboard(games)).toEqual([
            { player: 'Ann', wins: 2, losses: 1, avg: 2 / 3 },
            { player: 'Bob', wins: 1, losses: 2, avg: 1 / 3 },
        ]);
    });
});

describe('cloud sync helpers', () => {

    // games told apart by their end time, the same key the cloud uses
    const at = (end: string, winner = 'Ann'): GameResult => ({
        winner,
        players: ['Ann', 'Bob'],
        start: '2026-01-01T00:00:00.000Z',
        end,
    });

    it('keeps a game finished offline when cloud results load later', () => {
        const local = [at('2026-01-01T01:00:00.000Z'), at('2026-01-01T03:00:00.000Z')];
        const cloud = [at('2026-01-01T01:00:00.000Z'), at('2026-01-01T02:00:00.000Z')];

        expect(mergeGameResults(local, cloud).map(g => g.end)).toEqual([
            '2026-01-01T01:00:00.000Z',
            '2026-01-01T02:00:00.000Z',
            '2026-01-01T03:00:00.000Z',
        ]);
    });

    it('does not duplicate a game that is in both lists', () => {
        const game = at('2026-01-01T01:00:00.000Z');

        expect(mergeGameResults([game], [game])).toHaveLength(1);
    });

    it('lists only the local games the cloud is missing', () => {
        const local = [at('2026-01-01T01:00:00.000Z'), at('2026-01-01T03:00:00.000Z')];
        const cloud = [at('2026-01-01T01:00:00.000Z')];

        expect(getUnsyncedGames(local, cloud).map(g => g.end)).toEqual([
            '2026-01-01T03:00:00.000Z',
        ]);
    });
});
