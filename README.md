# Klyftig

Ett mobilspel som tränar spelaren inför högskoleprovet, fem minuter i taget. Spelet har alla åtta delar av provet och ett gemensamt dagspussel, Dagens HP.

- **Spela i webbläsaren:** https://klyftig.app/
- **Vill du låta en agent bygga vidare?** Läs `docs/AGENT-SETUP.md`.
- **Lägga upp appen i App Store och Google Play?** Läs `docs/BUTIK.md`.
- **Är du en agent eller utvecklare?** Läs `CLAUDE.md`.
- **Vad är nytt?** Se `CHANGELOG.md`. **Vad är nästa steg?** Se `BACKLOG.md`.

## Innehåll

| Del | Vardagligt namn | Uppgifter | Hur facit kontrolleras |
| --- | --- | --- | --- |
| ORD | Ordförståelse | 476 | Handskrivna, unika alternativ kontrolleras |
| LÄS | Läsförståelse | 30 texter, 90 frågor | Handskrivna |
| MEK | Meningar med luckor | 198 | Handskrivna, antal luckor kontrolleras |
| ELF | Engelsk läsförståelse | 36 texter, 108 frågor | Handskrivna |
| XYZ | Matteproblem | 192 | Genererade, facit räknas om av kod |
| KVA | Jämför storlekar | 291 | Genererade, facit räknas fram för alla tillåtna värden |
| NOG | Räcker informationen? | 190 | Genererade, facit räknas fram genom att alla möjliga värden prövas |
| DTK | Diagram och tabeller | 38 diagram, tabeller och kartor, 167 frågor | Genererade från data, facit räknas av kod |

1 584 uppgifter kommer från högskoleproven 2013–2026, se `docs/PROVFRAGOR.md`. Resten är skrivna för Klyftig. Alla diagram använder påhittade data.

## Kom igång (för utvecklare)

Kräver Node 20+.

```bash
npm install
npx expo install --fix                     # justerar beroenden till din Expo-version
npx playwright install chromium            # för speltestet
npm run check                              # tester, innehåll, webbygge, speltest
npm start                                  # Expo-appen, skanna QR-koden med Expo Go
```

`npm run web-prototype` bygger en fristående webbversion till `dist/provpass.html` och den publicerade sidan till `dist/site/`: hemsidan `index.html` (`web/landing.mjs`) och spelet `spela.html` (installerbar på hemskärmen och spelbar utan nät, se `web/pwa.mjs`).

## Känt

- Expo-appen har inte provkörts på en fysisk telefon. Webbversionen testas från början till slut av `npm run e2e`.
- Versionerna i `package.json` gäller Expo SDK 54.
