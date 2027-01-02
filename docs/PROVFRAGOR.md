# Riktiga provfrågor

Klyftig innehåller 1 584 uppgifter från högskoleproven 2013–2026: 497 ord (ORD), 412 matteproblem (XYZ), 390 jämförelser (KVA) och 285 Räcker informationen? (NOG). Alla prov som ligger på Studera.nu är med.

## Får vi använda dem?

Ägaren bestämde den 31 december 2026 att de ska användas. Grunden är det Studera.nu (UHR) skriver på sidan [Tidigare högskoleprov](https://www.studera.nu/hogskoleprov/om/forbereda/tidigare/), läst 30–31 december 2026:

- Vissa provfrågor innehåller upphovsskyddat material. Vilka verk det gäller står i källförteckningen till varje prov.
- Övriga provfrågor är allmänna handlingar utan särskilda begränsningar, även för kommersiell användning.
- Texterna i ELF får bara användas vid provet och ligga på Studera.nu en vecka efteråt.

ORD, XYZ, KVA och NOG finns inte med i någon av källförteckningarna till proven. Det gör däremot varje mening i MEK, texterna i LÄS och ELF och flera diagram i DTK. **Kopiera aldrig något från MEK, LÄS, ELF eller DTK.** Ägaren, som är jurist, gick igenom frågan den 2 januari 2027 och kom fram till att de publicerade proven får användas. Studera.nu lästes om samma dag: undantagen för verken i källförteckningarna och för ELF står kvar, och källförteckningarna för 2025 och 2026 tar upp LÄS, MEK och DTK. Regeln ovan gäller därför tills ägaren visar ett tillstånd för de texterna. Samma dag bestämde ägaren att Klyftig skriver egna frågor till de fyra delarna, se nästa avsnitt.

Frågorna och facit från 2013–2024 är inlästa av en vän till ägaren, som har gett sitt tillstånd. 2025 och 2026 är avlästa direkt från provhäftena på Studera.nu, och varje svar är jämfört med det officiella facit.

## Egna frågor på provets nivå (MEK, LÄS, ELF och DTK)

Skrivna den 2 januari 2027 på ägarens uppdrag: egna frågor med mycket inspiration från UHR:s prov. Det vi har tagit från proven är **uppläggen**: textlängd, sorters texter, frågetyper, antal luckor, hur felaktiga svar byggs och hur diagram kombineras. Vi har inte tagit meningar, texter, frågor, data eller bilder.

| Fil | Innehåll |
| --- | --- |
| `scripts/mek-exam.ts` | 80 meningar: 30 med en lucka, 28 med två och 22 med tre |
| `scripts/reading-exam-sv.ts` | 8 långa texter (500–600 ord, fyra frågor) och 8 kortare (två frågor) |
| `scripts/reading-exam-en.ts` | 5 långa texter, 5 lucktexter med fem luckor och 10 korta texter med en fråga |
| `scripts/gen-dtk-exam.ts` | 12 uppgifter med fyra frågor var. Svaren räknas fram ur samma data som ritas |

- Så byggs felaktiga svar i LÄS och ELF, som på provet: starkare än texten, rätt sak men fel person, orsak och verkan i omvänd ordning, eller rimligt men inte sagt.
- Påhittade böcker, utredningar och studier sägs vara påhittade i rubriken. Fakta i övriga texter ska stämma.
- Långa texter och lucktexter har `long: true`. De är inte med i dagens pass, miniprovet eller de blandade frågorna, eftersom de tar för lång tid. De har taggen `prov` och nås i träningen och via raden "Som på provet" (`examPass` i `src/game/practice.ts`), som finns för den som ska skriva provet.
- Den första frågan till en lång text har en egen provtakt (`pace`) som rymmer läsningen. Hela texten följer provets tid.

## Så är de riktiga provfrågorna byggda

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
