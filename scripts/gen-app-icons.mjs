// Skriver appens ikoner och startbild till assets/ från samma ritning som webbens ikon (web/pwa.mjs).
// Kör `npm run icons` om ikonen ändras. game.test.ts kontrollerar att filerna stämmer.
import { mkdirSync, writeFileSync } from 'node:fs';
import { APP_ASSETS } from '../web/pwa.mjs';

mkdirSync('assets', { recursive: true });
for (const [name, draw] of Object.entries(APP_ASSETS)) {
  writeFileSync(`assets/${name}`, draw());
  console.log(`assets/${name}`);
}
