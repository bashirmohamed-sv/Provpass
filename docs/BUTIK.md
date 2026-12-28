# Provpass i App Store och Google Play

Allt som behövs för att lägga upp appen i appbutikerna, utom kontona. Konton och betalning gör ägaren (se "Frågor till ägaren" i `BACKLOG.md`). Texterna i kodblocken nedan kan klistras in direkt. Testet i `src/game/game.test.ts` kontrollerar att de håller butikernas längdgränser.

**Innan något laddas upp:** bestäm appens namn. Namnet och appens id (`se.provpass.app` i `app.json`) syns i butikerna, och id:t går inte att ändra när appen väl är publicerad. Byter du namn ändrar agenten båda i samma körning.

## Namn

Högst 30 tecken i båda butikerna.

```text
Provpass
```

## Undertitel (App Store)

Högst 30 tecken. Visas under namnet.

```text
Träna inför högskoleprovet
```

## Kort beskrivning (Google Play)

Högst 80 tecken.

```text
Dagens pussel och korta träningspass inför högskoleprovet. Gratis, utan konto.
```

## Lång beskrivning

Samma text i båda butikerna (App Store: högst 4 000 tecken).

```text
Provpass hjälper dig att träna inför högskoleprovet, fem minuter i taget.

DAGENS PUSSEL
Varje dag kommer ett nytt pussel med åtta frågor, en från varje del av provet. Pusslet är samma för alla, så du kan jämföra med vänner och dela ditt resultat utan att avslöja frågorna. Måndagar är lätta, och svårigheten ökar fram till fredag.

TRÄNA EN DEL I TAGET
Välj den del du tycker är svårast och kör ett kort pass:
• Ordförståelse
• Läsförståelse
• Meningar med luckor
• Engelsk läsförståelse
• Matteproblem
• Jämför storlekar
• Räcker informationen?
• Diagram och tabeller

Frågorna anpassar sig efter din nivå. Det du svarar fel på kommer tillbaka senare, så att du lär dig det.

TRÄNA I PROVTAKT
En klocka visar hur lång tid man har per fråga på det riktiga provet. Du får alltid svara klart, och ser om du var snabb nog.

SE DIN UTVECKLING
Följ din nivå i varje del de senaste 30 dagarna. Efter några fel av samma slag får du ett strategikort med ett konkret tips.

SCHYSST OCH GRATIS
• Inget konto, ingen reklam och inga köp i appen.
• Inga uppgifter samlas in. Allt sparas bara i din telefon.
• Inga påminnelser och inget tjat. När du är klar för dagen säger appen det.

Alla uppgifter är skrivna för Provpass. Inga frågor är hämtade från riktiga högskoleprov, och alla diagram bygger på påhittade siffror. Provpass är inte kopplat till Universitets- och högskolerådet (UHR).
```

## Nyckelord (App Store)

Högst 100 tecken, kommatecken utan mellanslag. Använd aldrig andra appars namn eller "UHR".

```text
högskoleprov,hp,ord,ordförståelse,läsförståelse,matte,diagram,plugga,provträning,quiz,svenska
```

## Kategori och språk

- **Kategori:** Utbildning (båda butikerna). Ingen andra kategori behövs.
- **Språk:** svenska. Appen finns bara i Sverige till att börja med.
- **Pris:** gratis. Inga köp i appen.

## Åldersgräns

Svara "nej" eller "ingen" på alla frågor om våld, sex, svordomar, droger, spel om pengar, skräck och användargenererat innehåll. Appen har ingen webbläsare, ingen chatt och inga köp. Det ger:

- **App Store:** 4+.
- **Google Play (IARC-enkäten):** PEGI 3 / "Alla". Välj kategorin "Utbildning" eller "Referens, nyheter eller utbildning" i enkäten. Svara "nej" på frågan om användare kan kommunicera med varandra och om appen delar plats.

Appen riktar sig till den som ska skriva högskoleprovet (oftast 16 år och äldre), men den är inte gjord *för barn*. Svara därför "nej" på Googles fråga om barn är en målgrupp, så slipper appen reglerna för Familjeprogrammet.

## Dataskydd

Det som står här måste stämma med hur appen faktiskt fungerar. Ändras appen (till exempel konto, statistik eller felrapporter) måste svaren och integritetssidan ändras samtidigt.

- **Integritetssida (krävs av båda):** https://bashirmohamed-sv.github.io/Provpass/integritet.html
- **Kontaktadress:** saknas, se frågan om e-post i `BACKLOG.md`.

### App Store: "App Privacy"

- Samlar du in data från appen? **Nej, vi samlar inte in data från den här appen** ("Data Not Collected").
- Spårning: **Nej.**

### Google Play: "Datasäkerhet"

- Samlar appen in eller delar någon av de obligatoriska datatyperna? **Nej.**
- Krypteras data under överföring? Appen skickar inget, så frågan gäller inte.
- Kan användare begära att data raderas? Det finns ingen data hos oss. Allt raderas när appen tas bort.

### Varför svaret är "inget"

- Svar, nivå, streak och inställningar sparas bara i telefonens lagring (`src/native/storage.ts`). Inget skickas någonstans.
- Appen har ingen inloggning, ingen statistiktjänst, ingen reklam och inga felrapporter som skickas.
- "Dela resultatet" öppnar telefonens vanliga delningsmeny. Det är den app man väljer som skickar texten, inte Provpass.
- Appen ber inte om några behörigheter. På Android läggs bara vibration till (för den korta vibrationen vid svar), och den räknas inte som data.

### Export av kryptering (App Store)

Appen använder ingen egen kryptering. `app.json` säger det redan (`usesNonExemptEncryption: false`), så App Store frågar inte vid varje uppladdning.

## Skärmbilder

Speltestet (`npm run e2e`) tar butiksbilderna i rätt storlek och lägger dem i `tests/e2e/screenshots/butik/`. På GitHub finns de under **Actions → senaste körningen → Artifacts → skarmdumpar**, mappen `butik`.

| Bild | Visar |
| --- | --- |
| 1 `start` | Startsidan med dagens pussel |
| 2 `ordfraga` | En ordfråga med klockan |
| 3 `jamfor-storlekar` | Jämför storlekar med svepkortet |
| 4 `ratt-svar` | Rätt svar med förklaring |
| 5 `diagram` | En fråga i Diagram och tabeller |
| 6 `resultat` | Resultatet av dagens pussel |

- **App Store (iPhone):** filerna `iphone-*.png`, 1290 × 2796 px. Det är storleken för de största iPhone-skärmarna och räcker för alla iPhone-storlekar. Minst 1, högst 10. Appen stöder inte iPad, så inga iPad-bilder behövs.
- **Google Play (telefon):** filerna `android-*.png`, 1080 × 1920 px. Minst 2, högst 8.
- **Google Play kräver också:** en ikon på 512 × 512 px (samma bild som `icon-512.png` på den publicerade sidan) och en bred bild på 1024 × 500 px ("feature graphic"). Den breda bilden finns inte än (står i `BACKLOG.md`).

Bilderna är tagna i webbversionen, som ser ut som appen. Apple vill att bilderna visar själva appen. Ta därför gärna nya bilder i appen på en telefon när den väl är byggd, och jämför.

## Bygget (`eas.json`)

Appen byggs med Expos byggtjänst EAS. Det kräver ett gratis Expo-konto och, för att lägga upp, kontona i butikerna.

- `preview`: en testversion för Android (.apk) som kan installeras direkt på en telefon och skickas till testare.
- `production`: versionen till butikerna. Byggnumret räknas upp av sig själv vid varje bygge.

Kommandon (körs av den som har kontona):

```bash
npx eas-cli build --profile preview --platform android
npx eas-cli build --profile production --platform all
npx eas-cli submit --profile production --platform ios
npx eas-cli submit --profile production --platform android
```

Första gången frågar `eas-cli` efter inloggning och skapar nycklarna för att signera appen. Låt EAS spara dem.
