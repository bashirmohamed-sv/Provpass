# Backlogg

Agenten tar den översta punkten under "Nästa". Ägaren kan när som helst lägga till, stryka eller flytta punkter med vanlig svenska.

## Nästa

Mängden uppgifter är den största risken: den som spelar varje dag ska inte känna igen frågorna efter några veckor. Därför ligger innehåll först. Följ reglerna i `CLAUDE.md` (egna texter, ett rätt svar, `since`, nya rader sist).

Kön är tom. Ägaren väljer nästa punkt (se "Vad ska komma härnäst?" under "Frågor till ägaren").

## Frågor till ägaren

- **Testa tillgängligheten på en riktig telefon (behöver dig).** Det går inte att testa automatiskt här. Gör så här, gärna på både iPhone och Android, i appen och i webbversionen. Skriv till mig vad som inte fungerade, och på vilken skärm.
  1. **Skärmläsare.** Slå på VoiceOver (iPhone: Inställningar → Hjälpmedel → VoiceOver) eller TalkBack (Android: Inställningar → Tillgänglighet → TalkBack). Svep åt höger genom varje skärm: startsidan, "Så funkar det", dagens pussel, en träning i varje del, resultatskärmen, arkivet, strategikorten och "Se din utveckling". Kontrollera att allt läses upp i en rimlig ordning, att knappar säger vad de gör, och att engelska texter läses med engelskt uttal.
  2. **Svara på en fråga med skärmläsaren.** Hör du om svaret blev rätt eller fel, och vad som var rätt svar? Går det att trycka på Nästa?
  3. **Klockan.** Märks det att tiden går, utan att uppläsningen störs hela tiden?
  4. **Diagram och kartor.** I Diagram och tabeller: går det att få reda på värdena i diagrammet och vilka kommuner som gränsar till varandra bara genom att lyssna?
  5. **Största textstorleken.** Stäng av skärmläsaren och ställ in största textstorleken (iPhone: Hjälpmedel → Skärm och textstorlek → Större text, dra reglaget längst till höger; Android: Skärm → Teckenstorlek). Gå igenom samma skärmar. Hamnar någon text utanför skärmen, blir avklippt eller täcker en knapp?
  6. **Minska rörelse.** Slå på "Minska rörelse" (iPhone) eller "Ta bort animationer" (Android) och svara rätt på en fråga. Bocken ska då visas direkt utan att ritas upp.
- **Vad ska komma härnäst?** Kön under "Nästa" är tom. Eftersom du inte hade svarat tog körningen den 12 december det första förslaget (fler svenska lästexter, nu 24). Kvarvarande förslag: fler uppgifter i Diagram och tabeller (i dag 83, minst av alla delar), eller att besluta om prognosen nedan. Skriv vilken du vill ha, så tar nästa körning den.
- **Prognos för provresultatet (pausad).** Designen vill visa ett uppskattat normerat resultat 0,0–2,0. Det finns i dag inget underlag som kopplar spelets nivåer till riktiga provresultat, så siffran skulle vara gissad och kan vilseleda den som planerar sin ansökan. Förslag: (a) visa i stället något som är sant, till exempel "andel rätt i provtakt de senaste 40 svaren" per provdel, eller (b) samla in frivilliga uppgifter om riktiga provresultat från testare och kalibrera först. Vilket vill du?
- Ska appen få ett annat namn än "Provpass"? Namnet behöver kontrolleras mot varumärken och appbutikerna.
- Vilka datum har högskoleproven 2027? Behövs för nedräkning och säsonger.

## Klart

- Ordblixt (ORD) och Vågen (KVA) med adaptiv svårighet och repetition.
- Dagens HP med delning och streak.
- Alla åtta delprov, begripliga namn på delarna, diagram och texter.
- Dagens HP går att pausa och fortsätta men inte börja om. En fråga som lämnas obesvarad räknas som fel.
- Streakfrysar: 2 per månad, används automatiskt vid missad dag.
- Designgranskningen (29 november 2026), i både webb och app: ny färgpalett med kontrasttest, mörkt läge, klocka skild från förlopp, förklaring av klockan första gången, feedbackpanel med Nästa, ✓/✗ och "Ditt svar"/"Rätt svar", resultatrutor med former (testas i gråskala), Jämför storlekar som styrkors, "Så funkar det" för nya spelare, enklare resultatskärm med nivåmätare, hjälp för Räcker informationen?, läsning utan dubbelscroll, kompakta träningskort med förslag, större diagramtext, delning via telefonens meny. Bocken ritas upp vid rätt svar (av vid "minska rörelse").
- Startnivå: första dagens pussel fungerar som snabbtest, eftersom nivån ändras snabbt de första svaren (K-faktor 64 i `src/core/elo.ts`). "Så funkar det" säger det. Ingen separat snabbtestskärm behövs.
- Arkiv med de senaste 7 dagarnas pussel (webb och app). Spelas en gång i efterhand, ger XP och påverkar nivån, men räknas inte i streaken (`player.archive`).
- 6 nya svenska och 6 nya engelska lästexter med 3 frågor var (nu 12 + 12 texter).
- 42 nya meningar med luckor, varav 14 med två luckor (nu 78).
- Kartor i DTK: tre påhittade län (`MAPS` i `scripts/gen-dtk.ts`, ritas av `layoutChart`), 3 kodkontrollerade frågor per karta: avläsning, grannar, beräkning. Skärmläsare får kommunernas värden och grannar som text.
- Strategikort (webb och app): 13 korta tips i `src/game/strategy.ts`. Ett kort låses upp efter tre fel av samma typ (ämneskort om uppgiften har en matchande tagg, annars delprovets kort). Visas på resultatskärmen och under "Dina strategikort" på startsidan. Fel räknas när ett pass är klart (`player.strategy`).
- Tillgänglighet, del 1: speltestet kontrollerar på varje skärm att knappar har namn, att mål är minst 24 × 24 px, att bilder har beskrivning och att inget hamnar utanför skärmen, även med dubbel textstorlek. Textstorlekar i rem, fokusmarkering på allt, engelsk text märkt som engelska (webb: lang, app: accessibilityLanguage).
- Skydd för gamla dagspussel: nytt innehåll får `since` (första pusseldag), och `npm run content` stoppar om ett pussel som redan har funnits ändras (`scripts/daily-history.json`).
- Typkontroll av hela koden (även appen) i GitHub Actions. Den körs bara där, eftersom appens paket inte finns i agentens sandlåda: kontrollera att körningen blir grön efter varje ändring.
- 112 nya ordfrågor (nu 316). Nya ord läggs sist i `scripts/ord-source.ts` inom `withSince(datum, [...])` så att gamla dagspussel inte ändras.
- 40 nya uppgifter i Räcker informationen? (nu 100) från fyra nya mallar i `scripts/gen-nog.ts` (rea, andel, medelvärde, vinklar). De ligger i `EXTRA_SCENARIOS` med egen slump och `since`, så att de 60 äldre uppgifterna och gamla dagspussel inte ändras. Påståenden som bygger på samma upplysning (`uses`) paras inte ihop.
- 45 nya uppgifter i Matteproblem (nu 136) från sex nya mallar i `scripts/gen-xyz.ts` (`generateXyzExtra`): ekvationssystem, viktat medelvärde, skala (längd och area), kombinatorik, olikheter och procentenheter. De har `since` och läggs sist, så att äldre id:n och dagspussel inte ändras. Minsta antal XYZ är nu 130.
- 60 nya uppgifter i Jämför storlekar (nu 212) från åtta nya mallar i `scripts/kva-templates.ts` (`generateDraftsExtra`): bråk mot bråk, upprepade procentförändringar, olikheter med två variabler, geometri (Pythagoras, triangelns sidor, omkrets), median, rester vid division, enheter och kombinatorik. Facit räknas fram av koden, och mallens förväntade svar kontrolleras. De har `since` och läggs sist; en ny uppgift som redan finns stoppar bygget. Minsta antal KVA är nu 200.
- 5 nya diagram och tabeller och 2 nya kartor i Diagram och tabeller (nu 17 diagram/tabeller och 5 kartor, 83 frågor). De ligger i `CHARTS_EXTRA` och `MAPS_EXTRA` i `scripts/gen-dtk.ts` med egen slump och `since` = 2026-12-05, så att äldre uppgifter och dagspussel inte ändras. Två nya frågetyper för de nya diagrammen: andel av helheten (avrundad, aldrig nära en halv procent) och var skillnaden mellan två serier är störst. Nya kartor får en fråga om antal grannar, och bygget stoppar om två kommuner bara möts i ett hörn. Test i `game.test.ts` kontrollerar att etiketterna under staplarna får plats. Minsta antal DTK är nu 65.
- 6 nya svenska och 6 nya engelska lästexter till (nu 18 + 18 texter, 54 frågor var), `since` = 2026-12-06, sist i `scripts/reading-source.ts`. Bygget kontrollerar nu att varje text har exakt 3 frågor, att id:n är unika, och att rätt svar är det längsta alternativet i högst 40 % av de nya läsfrågorna (i de äldre är det cirka 75 %, men de ändras inte för att skydda gamla pussel). Minsta antal LÄS och ELF är nu 50.
- Spara på hemskärmen och spela utan nät (bara webben; appen installeras redan som app). `npm run web-prototype` bygger `dist/site/` med `index.html`, `manifest.webmanifest`, ikoner (PNG ritas i `web/pwa.mjs` utan extra paket) och `sw.js`. Service workern sparar alla filer och visar dem från minnet; versionen är en kontrollsumma, så en ny publicering ersätter den gamla vid nästa start. GitHub Pages publicerar hela `dist/site/`. Speltestet startar en lokal server, kontrollerar manifest och ikonstorlekar, stänger av nätet och servern och spelar vidare.
- Din utveckling (webb och app): skärm med nivån i varje del de senaste 30 dagarna. `finishSession` sparar en punkt per dag i `player.history` (avrundad förmåga för tränade delar, äldre än 60 dagar rensas). `progressLines` i `src/core/progress.ts` räknar fram linjerna (nivån från före perioden blir startpunkt), `layoutProgress` i `src/game/progressLayout.ts` ritar dem med nivånamn i stället för siffror, och `progressSummary` i `copy.ts` ger en saklig mening. Webb och app delar ritaren `LayoutSvg` med DTK-diagrammen.
- Tillgänglighet, del 2: en lista över vad som ska testas med VoiceOver, TalkBack, största textstorleken och "minska rörelse" ligger under "Frågor till ägaren". Testet kräver en riktig telefon och görs av ägaren.
- 40 nya meningar med luckor, varav 14 med två luckor (nu 118), `since` = 2026-12-10, sist i `scripts/mek-source.ts`. Bygget stoppar nu om samma mening finns två gånger, och minsta antal MEK är 110. Test i `game.test.ts` kontrollerar antal, dubbletter och att alternativen har lika många delar som luckor.
- 80 nya ordfrågor (nu 396), `since` = 2026-12-11, sist i `scripts/ord-source.ts`. Minsta antal ORD är nu 390. Test i `game.test.ts` kontrollerar antal, unika ord, fem olika alternativ och att de nya orden ligger sist.
- 6 nya engelska lästexter med 3 frågor var (nu 24 engelska texter, 72 frågor), `since` = 2026-12-12, sist i `scripts/reading-source.ts`. Rätt svar är längst i 4 av de 18 nya frågorna. Minsta antal ELF är nu 70. Test i `game.test.ts` kontrollerar antal, 3 frågor per text, att de nya ligger sist och regeln om längsta svaret.
- 6 nya svenska lästexter med 3 frågor var (nu 24 svenska texter, 72 frågor), `since` = 2026-12-13, sist i `scripts/reading-source.ts`. Rätt svar är längst i 4 av de 18 nya frågorna. Minsta antal LÄS är nu 70. Test i `game.test.ts` kontrollerar antal, 3 frågor per text, att de nya ligger sist och regeln om längsta svaret.
