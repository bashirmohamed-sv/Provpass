# Riktiga provfrågor

Klyftig innehåller 1 584 uppgifter från högskoleproven 2013–2026: 497 ord (ORD), 412 matteproblem (XYZ), 390 jämförelser (KVA) och 285 Räcker informationen? (NOG). Alla prov som ligger på Studera.nu är med.

## Får vi använda dem?

Ägaren bestämde den 31 december 2026 att de ska användas. Grunden är det Studera.nu (UHR) skriver på sidan [Tidigare högskoleprov](https://www.studera.nu/hogskoleprov/om/forbereda/tidigare/), läst 30–31 december 2026:

- Vissa provfrågor innehåller upphovsskyddat material. Vilka verk det gäller står i källförteckningen till varje prov.
- Övriga provfrågor är allmänna handlingar utan särskilda begränsningar, även för kommersiell användning.
- Texterna i ELF får bara användas vid provet och ligga på Studera.nu en vecka efteråt.

ORD, XYZ, KVA och NOG finns inte med i någon av källförteckningarna till proven. Det gör däremot varje mening i MEK, texterna i LÄS och ELF och flera diagram i DTK. **Kopiera aldrig något från MEK, LÄS, ELF eller DTK.** Ägaren, som är jurist, gick igenom frågan den 2 januari 2027 och kom fram till att de publicerade proven får användas. Studera.nu lästes om samma dag: undantagen för verken i källförteckningarna och för ELF står kvar, och källförteckningarna för 2025 och 2026 tar upp LÄS, MEK och DTK. Regeln ovan gäller därför tills ägaren visar ett tillstånd för de texterna.

Frågorna och facit från 2013–2024 är inlästa av en vän till ägaren, som har gett sitt tillstånd. 2025 och 2026 är avlästa direkt från provhäftena på Studera.nu, och varje svar är jämfört med det officiella facit.

## Så är det byggt

| Fil | Innehåll |
| --- | --- |
| `scripts/hp-source.json` | Frågor, svarsalternativ och officiellt facit. Id är prov-pass-uppgift: `13b-3-21` är hösten 2013, provpass 3, uppgift 21 |
| `scripts/hp.ts` | Gör om formlerna till vanlig text och bygger uppgifterna |
| `scripts/hp-ord-notes.ts`, `hp-kva-notes.ts`, `hp-xyz-notes.ts`, `hp-nog-notes.ts` | Klyftigs egna förklaringar och svårighet (1–5) |

- Bygget stoppar om en fråga saknar förklaring. Rena sifferlikheter i förklaringarna räknas om i `game.test.ts`.
- 63 ord som redan fanns i Klyftig togs inte med, och frågor med figurer finns inte med alls.
- Fältet `exam` visar vilket prov frågan kommer från. Det står under förklaringen när spelaren har svarat, och i genomgången (`examLabel` i `src/game/copy.ts`).
- Svårigheten är en bedömning, inte uppmätt.

## Lägga till ett nytt prov

Vänta tills provet ligger på Studera.nu. Läs källförteckningen först. Lägg frågorna sist i `hp-source.json`, skriv förklaringarna, och ge de nya frågorna en egen dag i `SINCE_BY_YEAR` i `scripts/hp.ts` så att gamla dagspussel inte ändras. Nästa prov är den 10 april 2027.
