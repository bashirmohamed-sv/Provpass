# Provpass

Ett mobilspel som tränar spelaren inför högskoleprovet, fem minuter i taget. Spelet har alla åtta delar av provet och ett gemensamt dagspussel, Dagens HP.

- **Vill du låta en agent bygga vidare?** Läs `docs/AGENT-SETUP.md`.
- **Är du en agent eller utvecklare?** Läs `CLAUDE.md`.
- **Vad är nytt?** Se `CHANGELOG.md`. **Vad är nästa steg?** Se `BACKLOG.md`.

## Innehåll

| Del | Vardagligt namn | Uppgifter | Hur facit kontrolleras |
| --- | --- | --- | --- |
| ORD | Ordförståelse | 204 | Handskrivna, unika alternativ kontrolleras |
| LÄS | Läsförståelse | 6 texter, 18 frågor | Handskrivna |
| MEK | Meningar med luckor | 36 | Handskrivna, antal luckor kontrolleras |
| ELF | Engelsk läsförståelse | 6 texter, 18 frågor | Handskrivna |
| XYZ | Matteproblem | 91 | Genererade, facit räknas om av kod |
| KVA | Jämför storlekar | 152 | Genererade, facit räknas fram för alla tillåtna värden |
| NOG | Räcker informationen? | 60 | Genererade, facit räknas fram genom att alla möjliga värden prövas |
| DTK | Diagram och tabeller | 12 diagram, 43 frågor | Genererade från data, facit räknas av kod |

Inga uppgifter är hämtade från riktiga högskoleprov. Alla diagram använder påhittade data.

## Kom igång (för utvecklare)

Kräver Node 20+.

```bash
npm install
npx expo install --fix                     # justerar beroenden till din Expo-version
npx playwright install chromium            # för speltestet
npm run check                              # tester, innehåll, webbygge, speltest
npm start                                  # Expo-appen, skanna QR-koden med Expo Go
```

`npm run web-prototype` bygger en fristående webbversion till `dist/provpass.html` och den publicerade sidan till `dist/site/` (installerbar på hemskärmen och spelbar utan nät, se `web/pwa.mjs`).

## Känt

- Expo-appen har inte provkörts på en fysisk telefon. Webbversionen testas från början till slut av `npm run e2e`.
- Versionerna i `package.json` gäller Expo SDK 54.
