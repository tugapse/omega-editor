/** The Omega player: runs a game exported by the editor (game/ next to this page). */
import { PlayerApp } from './player-app';
import { PlayerScreen } from './player-screen';

const screen = new PlayerScreen();
new PlayerApp(screen).start().catch((error) => {
  console.error(error);
  screen.show(`The game could not start. ${error instanceof Error ? error.message : error}`);
});
