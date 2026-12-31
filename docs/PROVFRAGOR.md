# Riktiga provfrågor

Klyftig innehåller 1 320 uppgifter från högskoleproven 2013–2024: 428 ord (ORD), 334 matteproblem (XYZ), 319 jämförelser (KVA) och 239 Räcker informationen? (NOG).

## Får vi använda dem?

Ägaren bestämde den 31 december 2026 att de ska användas. Grunden är det Studera.nu (UHR) skriver på sidan [Tidigare högskoleprov](https://www.studera.nu/hogskoleprov/om/forbereda/tidigare/), läst 30–31 december 2026:

- Vissa provfrågor innehåller upphovsskyddat material. Vilka verk det gäller står i källförteckningen till varje prov.
- Övriga provfrågor är allmänna handlingar utan särskilda begränsningar, även för kommersiell användning.
- Texterna i ELF får bara användas vid provet och ligga på Studera.nu en vecka efteråt.

ORD, XYZ, KVA och NOG finns inte med i någon av källförteckningarna till proven. Det gör däremot varje mening i MEK, texterna i LÄS och ELF och flera diagram i DTK. **Kopiera aldrig något från MEK, LÄS, ELF eller DTK.** Det här är en tolkning, inte ett juridiskt besked.

Frågorna och facit är inlästa från proven av en vän till ägaren, som har gett sitt tillstånd.

## Så är det byggt

| Fil | Innehåll |
| --- | --- |
| `scripts/hp-source.json` | Frågor, svarsalternativ och officiellt facit. Id är prov-pass-uppgift: `13b-3-21` är hösten 2013, provpass 3, uppgift 21 |
| `scripts/hp.ts` | Gör om formlerna till vanlig text och bygger uppgifterna |
| `scripts/hp-ord-notes.ts`, `hp-kva-notes.ts`, `hp-xyz-notes.ts`, `hp-nog-notes.ts` | Klyftigs egna förklaringar och svårighet (1–5) |

- Bygget stoppar om en fråga saknar förklaring. Rena sifferlikheter i förklaringarna räknas om i `game.test.ts`.
- 52 ord som redan fanns i Klyftig togs inte med, och frågor med figurer finns inte med alls.
- Fältet `exam` visar vilket prov frågan kommer från. Det står under förklaringen när spelaren har svarat, och i genomgången (`examLabel` i `src/game/copy.ts`).
- Svårigheten är en bedömning, inte uppmätt.

## Lägga till ett nytt prov

Vänta tills provet ligger på Studera.nu. Läs källförteckningen först. Lägg frågorna sist i `hp-source.json`, skriv förklaringarna, och ge de nya frågorna ett senare `since` än `HP_SINCE` så att gamla dagspussel inte ändras.
