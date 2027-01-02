# Klyftig i App Store och Google Play

Allt som behövs för att lägga upp appen i appbutikerna, utom kontona. Konton och betalning gör ägaren (se "Frågor till ägaren" i `BACKLOG.md`). Texterna i kodblocken nedan kan klistras in direkt. Testet i `src/game/game.test.ts` kontrollerar att de håller butikernas längdgränser.

**Innan något laddas upp:** appens id (`app.klyftig` i `app.json`) går inte att ändra när appen väl är publicerad. När påminnelser och insamling av svar byggs (steg 4 i `BACKLOG.md`) måste beskrivningen och svaren om dataskydd nedan skrivas om innan appen skickas in.

## Namn

Högst 30 tecken i båda butikerna.

```text
Klyftig
```

## Undertitel (App Store)

Högst 30 tecken. Visas under namnet.

```text
Träna till högskoleprovet
```

## Kort beskrivning (Google Play)

Högst 80 tecken.

```text
Träna till högskoleprovet, fem minuter om dagen. Gratis och utan konto.
```

## Lång beskrivning

Samma text i båda butikerna (App Store: högst 4 000 tecken).

```text
Klyftig hjälper dig att träna till högskoleprovet, fem minuter om dagen.

DAGENS PASS
Varje dag kommer ett nytt pass med fyra frågor. Alla får samma, så du kan utmana en vän utan att avslöja svaren. Måndagar är lätta, och svårigheten ökar fram till fredag.

FYLL APELSINEN
Provet har åtta delar. Varje del du tränar fyller en klyfta. Efter fyra pass är din första apelsin hel.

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

KLOCKA NÄR DU VILL
Klockan är av från början. Slå på den när du vill öva i samma takt som på det riktiga provet. Du får alltid svara klart.

SE DIN UTVECKLING
Följ din nivå i varje del de senaste 30 dagarna. Efter några fel av samma slag får du ett strategikort med ett konkret tips.

SCHYSST OCH GRATIS
• Inget konto, ingen reklam och inga köp i appen.
• Inga uppgifter samlas in. Allt sparas bara i din telefon.
• Inga påminnelser och inget tjat. När du är klar för dagen säger appen det.

Över 1 500 av frågorna kommer från högskoleproven 2013–2026 (ord, matteproblem, jämförelser och Räcker informationen?). Resten är skrivna för Klyftig, liksom alla förklaringar. Alla diagram bygger på påhittade siffror. Klyftig är inte kopplat till Universitets- och högskolerådet (UHR).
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

- **Integritetssida (krävs av båda):** https://klyftig.app/integritet.html
- **Kontaktadress:** hej@klyftig.app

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
- "Utmana någon" öppnar telefonens vanliga delningsmeny. Det är den app man väljer som skickar texten, inte Klyftig.
- Appen ber inte om några behörigheter. På Android läggs bara vibration till (för den korta vibrationen vid svar), och den räknas inte som data.

### Export av kryptering (App Store)

Appen använder ingen egen kryptering. `app.json` säger det redan (`usesNonExemptEncryption: false`), så App Store frågar inte vid varje uppladdning.

## Skärmbilder

Speltestet (`npm run e2e`) tar butiksbilderna i rätt storlek och lägger dem i `tests/e2e/screenshots/butik/`. På GitHub finns de under **Actions → senaste körningen → Artifacts → skarmdumpar**, mappen `butik`.

| Bild | Visar |
| --- | --- |
| 1 `start` | Startsidan med dagens pass |
| 2 `ordfraga` | En ordfråga med klockan |
| 3 `jamfor-storlekar` | Jämför storlekar |
| 4 `ratt-svar` | Rätt svar med förklaring |
| 5 `diagram` | En fråga i Diagram och tabeller |
| 6 `resultat` | Resultatet av dagens pass |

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
