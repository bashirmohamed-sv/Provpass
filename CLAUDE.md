# Klyftig – instruktioner för agenter

Klyftig (hette Provpass till 28 december 2026) tränar spelaren till högskoleprovet, fem minuter om dagen. Det finns som webbplats och app. Arkivet, adressen på GitHub och nyckeln `provpass.player.v1` heter fortfarande Provpass: ändra dem inte, då försvinner spelarnas framsteg. Ägaren är inte utvecklare och granskar inte koden. Du ansvarar därför själv för att allt du lämnar efter dig fungerar, är testat och går att förstå för nästa agent.

## Så jobbar du

1. **Läs** `BACKLOG.md` och ta den översta punkten under "Nästa". Gör en punkt per körning. Är punkten för stor, dela upp den i backloggen och gör första delen.
2. **Bygg** ändringen. Håll webbversionen (`web/`) och Expo-appen (`App.tsx`, `src/native/`) i takt: samma funktion ska finnas i båda.
3. **Kör `npm run check`.** Allt måste gå igenom: enhetstester, innehållskontroll, webbygge och speltest i webbläsare. Lägg till tester för det du bygger.
4. **Titta** på skärmdumparna i `tests/e2e/screenshots/` för de skärmar du har ändrat. Rätta det som ser trasigt, trångt eller oläsligt ut på en 390 px bred skärm. För webben: titta även på 1280 px bredd (55–57). Webbplatsen ska kännas gjord för webben, se `docs/DESIGN.md`.
5. **Skriv** en kort post överst i `CHANGELOG.md` på enkel svenska, utan tekniska ord: vad är nytt för spelaren, och vad ska ägaren testa. Flytta punkten i `BACKLOG.md` till "Klart".
6. **Spara** bara om steg 3 gick igenom. Om du inte blir klar: lämna koden som den var, och skriv i `BACKLOG.md` vad som stoppade dig.
7. **Kontrollera GitHub.** Efter att du har sparat: vänta tills körningen i GitHub Actions är klar (`gh run list`). Den kör också typkontrollen av appen, som inte går att köra i sandlådan. Är den röd, rätta direkt.

Behöver något ett beslut av ägaren (pengar, konton, juridik, stora ändringar av spelidén), gör inte det. Lägg frågan under "Frågor till ägaren" i `BACKLOG.md` och ta nästa punkt.

## Kommandon

| Kommando | Vad det gör |
| --- | --- |
| `npm test` | Enhetstester för kärnlogiken (`src/core/core.test.ts`) |
| `npm run content` | Bygger och kontrollerar alla uppgifter till `src/content/` |
| `npm run web-prototype` | Bygger webbversionen till `dist/provpass.html` och den publicerade, installerbara sidan till `dist/site/` |
| `npm run e2e` | Spelar igenom webbversionen i Chromium och sparar skärmdumpar |
| `npm run check` | Allt ovan i rätt ordning. Måste gå igenom innan du sparar |
| `npm start` | Startar Expo-appen (för den som har telefon och Expo Go) |

## Struktur

- `src/core/` – ren TypeScript utan React: typer, Elo, repetition, urval, poäng, dagens pass, apelsinen, sparat tillstånd.
- `src/game/` – spellogik som delas av webb och app: `useSession`, fri träning och missar (`practice.ts`), miniprov (`miniprov.ts`), startsidans nästa steg (`next.ts`), genomgången (`review.ts`), lektioner (`lessons.ts`), texter (`copy.ts`), figuren (`art.ts`), prova på (`trial.ts`), planen inför provet (`plan.ts`), provdatum (`exam.ts`), innehåll, diagramlayout.
- `src/native/` – React Native-skärmar. `web/` – webbversionen (React DOM), samma logik.
- `web/landing.mjs` – webbplatsens två ingångar: förstasidan (`index.html`) och provets sida (`hogskoleprovet.html`, visas på klyftig.app/hogskoleprovet). Spelet ligger på `spela.html`. `404.html` och `.nojekyll` i roten visas bara medan en ny version publiceras.
- `scripts/` – källor och generatorer för uppgifter. `src/content/*.json` genereras; ändra aldrig dem för hand.
- `server/` – servern för klyftig.app (Cloudflare): sidor, konton och mätning. Se `docs/SERVER.md`. `web/account.tsx`, `web/sync.ts`, `web/measure.mjs` och `src/core/merge.ts` hör ihop med den.
- `web/flags.mjs` – det som är byggt men inte påslaget än.
- `tests/e2e/` – speltest i webbläsare.

## Regler för innehåll

- **Riktiga provfrågor får bara användas i ORD, XYZ, KVA och NOG** (ägarens beslut 31 december 2026). Kopiera aldrig texter, meningar eller diagram från MEK, LÄS, ELF eller DTK: de är skyddade. Reglerna och hur man lägger till fler prov står i `docs/PROVFRAGOR.md`. Använd inget annat upphovsrättsskyddat material.
- Varje uppgift ska ha exakt ett rätt svar. Matematik och logik ska kontrolleras av kod i generatorn, inte bara skrivas för hand.
- Textuppgifter (ORD, MEK, LÄS, ELF) skrivs i `scripts/*-source.ts`, och de på provets nivå i `scripts/*-exam*.ts` (se `docs/PROVFRAGOR.md`). Läs igenom varje distraktor: kan den försvaras som rätt svar? Byt i så fall.
- **Rätt svar får inte gå att gissa på längden.** I ORD ska rätt svar vara längst ungefär lika ofta som slumpen (testas). Blanda enkla ord och fraser bland de felaktiga svaren. Kortas ett rätt svar läggs den fulla betydelsen i `FULL_MEANING` i `scripts/ord-source.ts`.
- **Förklaringen ska lära ut något**, inte bara upprepa svaret: en exempelmening, ett ursprung, en fälla eller en uträkning. Kommentarer till ord ligger i `scripts/ord-notes.ts`, uträkningar till Räcker informationen? i `scripts/nog-how.ts`. Saknas de stoppar bygget.
- Data i diagram är påhittad och märks "Fiktiva data".
- **Nytt innehåll får aldrig ändra gamla dagspussel.** Ge nya uppgifter, texter och diagram `since` = dagen efter i dag (YYYY-MM-DD), och lägg dem sist i källfilen så att gamla id:n inte flyttas. `npm run content` stoppar om ett gammalt pussel ändras.

## Regler för spelet

Läs designdokumentets etiska principer. Kortfattat:

- Sälj aldrig poäng, prognos eller inlärning. Inga lootboxar, inga dolda valutor, inga falska nedräkningar.
- Inga notiser nattetid och ingen skuldbeläggning ("vi saknar dig"). Dagens pass har ett tydligt slut, men spelet skickar aldrig iväg någon: det erbjuder alltid mer träning (ägarens beslut 28 december 2026). Den som vill sluta får göra det utan skuld.
- Texterna i appen är på svenska, sakliga och vänliga. Använd vardagliga namn på delproven (se `DELPROV_INFO` i `src/game/copy.ts`). Testare förstod inte förkortningar eller spelnamn.
- Appen får inte se ut att vara kopplad till UHR.
- **Uppgifter om spelarna:** mät bara det som står i `server/measure.mjs`, och spara bara det som står på integritetssidan. Ingen mätkaka före ett ja. Skicka aldrig svar, resultat eller mejladress till statistik eller reklam.
- **Utseende:** följ principerna och färgerna i `docs/DESIGN.md`. Rätt och fel får aldrig visas enbart med färg.

## Kodstil

- TypeScript i strikt läge, små funktioner, kommentarer på svenska där logiken inte är självklar.
- Ingen ny tung beroende utan tydligt skäl. Lägg till nya Expo-paket i `package.json` med versioner som passar Expo SDK 54.
- Sparat tillstånd (`PlayerState`) måste gå att läsa från äldre versioner. Lägg till fält med standardvärden i `parseState`, och testa det.
