import './App.css'
import {
  HashRouter,
  Routes,
  Route,
} from 'react-router'

import { useEffect, useState } from 'react'
import localforage from 'localforage'
import { saveGameToCloud, loadGamesFromCloud } from './tca-cloud-api'

import { APP_TITLE, Home } from './pages/Home'
import { Setup } from './pages/Setup'
import { Play } from './pages/Play'
import { PlayerDetail } from './pages/PlayerDetail'
import { Layout } from './components/Layout'

import { getGeneralFacts, getLeaderboard, getPreviousPlayers, getUnsyncedGames, mergeGameResults, type GameResult, type FleetStatus, type Grid, type ShipId, type ShotLogEntry, type Theme  } from './GameResults'

import { cycleCell, makeEmptyGrid, makeInitialFleetStatus, nextCellState } from './gridLogic'
import { useLocalStorageState } from './hooks/useLocalStorageState'
import { useLocalForageState } from './hooks/useLocalForageState'

const KEYS = {
  theme: 'tca-battleship:theme',
  gameResults: 'tca-battleship:game-results',
  currentPlayers: 'tca-battleship:current-players',
  gameStart: 'tca-battleship:game-start',
  grid: 'tca-battleship:grid',
  fleetStatus: 'tca-battleship:fleet',
  shotLog: 'tca-battleship:shots',
};

// One-time cleanup. Earlier versions started the leaderboard with five
// sample games, and the storage hook saved them to localStorage on every
// device that opened the app. They're recognized by their exact end
// times, which no real game will share, and removed before the first render.
const SAMPLE_GAME_ENDS = new Set([
  '2026-10-13T23:16:59.883Z',
  '2026-10-13T23:41:02.883Z',
  '2026-10-14T23:26:09.883Z',
  '2026-10-16T23:26:09.883Z',
  '2026-10-15T23:16:02.883Z',
]);

const removeSampleGames = () => {
  const raw = localStorage.getItem(KEYS.gameResults);
  if (raw === null) {
    return;
  }

  try {
    const games = JSON.parse(raw) as GameResult[];
    const realGames = games.filter(game => !SAMPLE_GAME_ENDS.has(game.end));

    if (realGames.length !== games.length) {
      localStorage.setItem(KEYS.gameResults, JSON.stringify(realGames));
    }
  }
  catch {
    // unreadable data is left for useLocalStorageState to handle
  }
};

removeSampleGames();

const getBrowserTheme = (): Theme => (
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
);

const App = () => {

  // hooks
  
  const [title, setTitle] = useState(APP_TITLE);

  // 'light' or 'dark'. Starts as the browser's setting, then remembers
  // whatever the toggle button last chose.
  const [theme, setTheme, themeLoaded] = useLocalForageState<Theme>(KEYS.theme, getBrowserTheme);

  // finished games (this is what the leaderboard is built from)
  const [gameResults, setGameResults] = useLocalStorageState<GameResult[]>(KEYS.gameResults, []);

  // the game being played right now
  const [currentPlayers, setCurrentPlayers] = useLocalStorageState<string[]>(KEYS.currentPlayers, []);

  const [gameStart, setGameStart] = useLocalStorageState<string>(KEYS.gameStart, '');
  
  const [grid, setGrid] = useLocalStorageState<Grid>(KEYS.grid, makeEmptyGrid);
  const [fleetStatus, setFleetStatus] = useLocalStorageState<FleetStatus>(KEYS.fleetStatus, makeInitialFleetStatus);
  const [shotLog, setShotLog] = useLocalStorageState<ShotLogEntry[]>(KEYS.shotLog, []);


  useEffect(
    () => document.documentElement.setAttribute('data-theme', `battleship-${theme}`),
    [theme],
  );

  const [emailForCloudApi, setEmailForCloudApi] = useState('');

  useEffect(
    () => {
      let ignore = false;
      localforage.getItem<string>('email').then(
        saved => { if (!ignore) setEmailForCloudApi(saved ?? ''); }
      );
      return () => { ignore = true; };
    },
    [],
  );

  useEffect(
    () => {
      let ignore = false;

      const loadGameResults = async () => {
        try {
          const cloudResults = await loadGamesFromCloud(
            emailForCloudApi,
            'tca-battleship-26f',
          );

          if (ignore || !cloudResults) {
            return;
          }

          // A game finished while offline is saved locally, but its cloud save
          // failed. Upload those now that the cloud is reachable again.
          for (const game of getUnsyncedGames(gameResults, cloudResults)) {
            try {
              await saveGameToCloud(emailForCloudApi, 'tca-battleship-26f', game.end, game);
            }
            catch (error) {
              // Still unreachable: the game stays local and is retried next load.
              console.error(error);
            }
          }

          if (!ignore) {
            // Merge instead of replace: replacing the local list with the
            // cloud's copy is what used to erase games played offline.
            setGameResults(
              current => mergeGameResults(current, cloudResults)
            );
          }
        }
        catch (error) {
          console.error(error);
        }
      };

      loadGameResults();
      return () => { ignore = true; };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [emailForCloudApi],
  );

  const saveEmail = async (email: string) => {
    await localforage.setItem('email', email);
    setEmailForCloudApi(email);
  };

 //helper funcs
  const toggleTheme = () => setTheme(
    current => current === 'light' ? 'dark' : 'light'
  );

  const startGame = (players: string[]) => {
    setCurrentPlayers(players);
    setGameStart(new Date().toISOString());
    setGrid(makeEmptyGrid());
    setFleetStatus(makeInitialFleetStatus());
    setShotLog([]);
  };


  const clickCell = (row: number, col: number) => {
    const index = row * 10 + col;

    setGrid(
      grid => cycleCell(grid, index)
    );

    setShotLog(
      [
        ...shotLog,
        {
          row,
          col,
          result: nextCellState(grid[index]),
          timestamp: Date.now(),
        },
      ]
    );

  };

  const toggleSunk = (id: ShipId) => setFleetStatus(
    status => ({
      ...status,
      [id]: status[id] === 'sunk' ? 'afloat' : 'sunk',
    })
  );

  const finishGame = async (winner: string) => {
    const newGameResult: GameResult = {
      winner,
      players: currentPlayers,
      start: gameStart,
      end: new Date().toISOString(),
    };

    try {
      if (emailForCloudApi.length > 0) {
        await saveGameToCloud(
          emailForCloudApi,
          'tca-battleship-26f',
          newGameResult.end,
          newGameResult,
        );
      }
    }
    catch (error) {
      console.error(error);
    }

    setGameResults([...gameResults, newGameResult]);
    setCurrentPlayers([]);
  };
  useEffect(
  () => {
    if (themeLoaded) {
      document.documentElement.setAttribute('data-theme', `battleship-${theme}`)
    }
  },
  [theme, themeLoaded],
);

if (!themeLoaded) {
  return null
}

  return (
    <HashRouter>
      <Routes>
        <Route
          element={
            <Layout
              title={
                title
              }
              theme={
                theme
              }
              onToggleTheme={
                toggleTheme
              }
              email={
                emailForCloudApi
              }
              onSaveEmail={
                saveEmail
              }
            />
          }
        >
          <Route
            path='/'
            element={
              <Home
                leaderboard={
                  getLeaderboard(gameResults)
                }
                generalFacts={
                  getGeneralFacts(gameResults)
                }
                gameResults={
                  gameResults
                }
                setTitle={
                  setTitle
                }
              />
            }
          />
          <Route
            path='/setup'
            element={
              <Setup
                previousPlayers={
                  getPreviousPlayers(gameResults)
                }
                onStartGame={
                  startGame
                }
                setTitle={
                  setTitle
                }
              />
            }
          />
          <Route
            path='/play'
            element={
              <Play
                currentPlayers={
                  currentPlayers
                }
                grid={
                  grid
                }
                fleetStatus={
                  fleetStatus
                }
                //annoying, delayed? but how?
                shotLog={
                  shotLog
                }
                onCellClick={
                  clickCell
                }
                onToggleSunk={
                  toggleSunk
                }
                onFinishGame={
                  finishGame
                }
                setTitle={
                  setTitle
                }
              />
            }
          />
          <Route
            path='/player/:name'
            element={
              <PlayerDetail
                leaderboard={
                  getLeaderboard(gameResults)
                }
                gameResults={
                  gameResults
                }
                setTitle={
                  setTitle
                }
              />
            }
          />
        </Route>
      </Routes>
    </HashRouter>

  )
}

export default App
