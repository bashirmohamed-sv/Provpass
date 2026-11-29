# Backlogg

Agenten tar den översta punkten under "Nästa". Ägaren kan när som helst lägga till, stryka eller flytta punkter med vanlig svenska.

## Nästa

1. **Introduktion, del 2.** Enligt designdokumentet: en lätt uppgift direkt för en ny spelare och ett kort snabbtest som ger startnivå i varje del. (Första delen, rutan "Så funkar det", är klar.)
2. **Bock som ritas upp i appen.** Webben ritar upp bocken vid rätt svar och stänger av rörelsen vid "minska rörelse". Gör samma sak i appen (`AccessibilityInfo.isReduceMotionEnabled`).
3. **Typkontroll av appen.** CI kör nu `npm run typecheck` utan att stoppa bygget (steget "Typkontroll" i GitHub Actions). Rätta eventuella fel och gör sedan steget obligatoriskt (ta bort `continue-on-error`).
4. **Arkiv med de senaste 7 dagarnas pussel.** Ska kunna spelas i efterhand men inte räknas i streaken.
5. **Mer innehåll i LÄS och ELF.** Minst 6 nya svenska och 6 nya engelska texter med 3 frågor var. Följ reglerna i `CLAUDE.md`.
6. **Mer innehåll i MEK.** Minst 40 nya meningar, varav en tredjedel med två luckor.
7. **Kartor i DTK.** Egna, enkla kartor ritade med kod (till exempel en påhittad region med siffror per kommun) och 3 frågor per karta.
8. **HP-prognos.** Visa ett uppskattat normerat resultat 0,0–2,0 med osäkerhetsintervall när spelaren har minst 40 svar per provdel, enligt designdokumentet. Visa den inte innan dess.
9. **Strategikort.** Korta tips (under 60 sekunder) som låses upp när samma typ av fel har gjorts tre gånger.
10. **Tillgänglighet.** Skärmläsare, textstorlek och fokusmarkering enligt WCAG 2.2 AA.

## Frågor till ägaren

- Ska appen få ett annat namn än "Provpass"? Namnet behöver kontrolleras mot varumärken och appbutikerna.
- Vilka datum har högskoleproven 2027? Behövs för nedräkning och säsonger.

## Klart

- Ordblixt (ORD) och Vågen (KVA) med adaptiv svårighet och repetition.
- Dagens HP med delning och streak.
- Alla åtta delprov, begripliga namn på delarna, diagram och texter.
- Dagens HP går att pausa och fortsätta men inte börja om. En fråga som lämnas obesvarad räknas som fel.
- Streakfrysar: 2 per månad, används automatiskt vid missad dag.
- Designgranskningen (29 november 2026), i både webb och app: ny färgpalett med kontrasttest, mörkt läge, klocka skild från förlopp, förklaring av klockan första gången, feedbackpanel med Nästa, ✓/✗ och "Ditt svar"/"Rätt svar", resultatrutor med former (testas i gråskala), Jämför storlekar som styrkors, "Så funkar det" för nya spelare, enklare resultatskärm med nivåmätare, hjälp för Räcker informationen?, läsning utan dubbelscroll, kompakta träningskort med förslag, större diagramtext, delning via telefonens meny.
