# Design – principer och färger

Från designgranskningen 29 november 2026, omarbetad 28 december 2026 när Provpass blev Klyftig. Agenter ska följa detta när de ändrar utseendet.

## Principer

1. **Lugn koncentration, inte stress.** Varm ljus bakgrund, en accentfärg, mycket luft. Inga blinkande effekter eller konfetti.
2. **Färg är aldrig enda bärare av information.** Rätt och fel visas alltid med ✓/✗ och text, och resultatrutor har olika former.
3. **Mörk orange betyder "tryck här".** Den används för primärknappar, länkar och kortet för dagens pass. Den ljusa apelsinfärgen (`#F28C1B`) är bara till för figuren och apelsinen, aldrig för text eller knappar. I mörkt läge är det tvärtom: där är knapparna ljust orange, se "Mörkt läge".
4. **Spela först, förklara sen.** En ny besökare ska svara på en fråga inom tio sekunder. Nya begrepp visas först när de behövs. XP, stjärnor, kombo, strategikort och fridagar syns från tredje speldagen (`showExtras`).
5. **Förklaringen är inlärningen.** Spelaren ska alltid hinna läsa förklaringen och själv välja att gå vidare.
6. **Minsta textstorlek 12 px.** Gäller även diagram.

## Klyftan och apelsinen

- **Klyftan** är figuren: en apelsinklyfta med ansikte. Den ritas i `src/game/art.ts` och ser likadan ut på hemsidan, i spelet, i appen och i ikonen.
- **En replik per skärm, högst tolv ord,** som säger vad nästa steg är eller reagerar på resultatet. Aldrig skuld.
- **Den visar vägen** (ägarens beslut 28 december 2026). Första gången något är nytt pekar Klyftan och förklarar: på hemsidan, ovanför den första frågan av varje sort, på startsidan de första dagarna och vid resultat. När man har gjort det en gång håller den sig borta från frågorna. Efter svaret reagerar den kort (skutt vid rätt, fundersam vid fel), aldrig ledsen eller besviken, och stilla vid "minska rörelse".
- **Lektionerna** ligger i `src/game/lessons.ts` och delas av webb och app. Ett till fyra steg, en sak i taget, från det enkla (apelsiner) till det riktiga. Fel svar ger en ledtråd och ett nytt försök. Lektionen visas av sig själv innan den första frågan av en ny sort, går alltid att hoppa över och finns sedan bakom "Hur gör man?". Frågan räknas inte som sedd och klockan går inte under lektionen (`lesson` i `useSession`).
- **Lägen:** `pekar` (gör det här), `glad`, `fundersam` (ledtråd vid fel), `oj` (hel apelsin, utmaning) och `sover` (används inte just nu).
- **Apelsinen** har åtta klyftor, en för varje del av provet. Varje del som tränas fyller en klyfta (`fillOrange`). Fyra dagars pass gör den hel.

## Två ingångar, samma spel

Ägarens beslut 28 december 2026: man möts av olika saker beroende på varför man kommer.

**Direkt till sidan (klyftig.app).** För den som är nyfiken eller får en länk av en vän.

1. "Hur klyftig är du?" och ett ord att svara på direkt. Provet nämns inte överst.
2. En mening med lucka och en jämförelse, utan klocka (`src/game/trial.ts`). Jämförelsen börjar med lektionen: apelsiner före tal.
3. Tre fyllda klyftor, sedan dagens pass eller blandade frågor. Provet nämns på en rad: "Ska du skriva högskoleprovet?" (`PlanAsk`).

**Via provet (klyftig.app/hogskoleprovet).** Dit leder all reklam och alla länkar om högskoleprovet. Rubriken ska säga det som reklamen lovade.

1. Tre val: mål, provdatum och tid per dag (`src/game/plan.ts`). Varje val måste ändra något i planen, annars ska det bort. Lägg inte till ett fjärde.
2. Planen visar **en** sak att börja med: rundturen "Lär känna provet", ett miniprov eller tre provfrågor.
3. På startsidan syns bara dagens mål i frågor (`PlanStrip`). Planens första steg och veckans miniprov kommer som startsidans stora steg när det är dags. Ett missat mål nämns aldrig.

Den som inte har valt provet ska inte se nedräkning eller provspråk på startsidan (`forExam` i `copy.ts`). Provets förkortningar (ORD, LÄS ...) visas bara på provets sida.

## Öva så länge man vill

Ägarens beslut 28 december 2026: dagens pass är en början, inte ett slut. Den som har mer tid ska kunna sitta kvar.

- Startsidan har ett enda stort steg med ett skäl (`nextStep` i `src/game/next.ts`), även efter dagens pass. Allt annat är rader under "Mer träning". Lägg inte till fler färgade kort eller mått där: de hör hemma i Din utveckling.
- I resultatet är "Fortsätt öva" den tydligaste knappen.
- **Blandade frågor** har inget slut. Spelaren avslutar själv och får då ett resultat (`mixBatch` och `endless` i `useSession`).
- **Öva på dina missar** visas bara när det finns missar. Ett rätt svar tar bort frågan ur listan.
- **Miniprov på tid:** 16 frågor på 22 minuter, inget facit under provet, och klockan går även om man lämnar sidan. Alla får lika svåra frågor, så att resultaten går att jämföra. Räkna aldrig om det till ett resultat på högskoleprovet.
- **Gå igenom dina svar** finns efter varje pass och visar facit och förklaring.
- Tidigare dagars pass finns inte längre.

Säg "Dagens pass", aldrig "pussel". Säg "dagar i rad" och "fridag", aldrig "streak" och "streakfrys". Ge ett enda träningsråd, samma överallt (`suggestDelprov`).

## Webbplatsen är en webbplats, inte en telefonapp

Ägarens beslut 28 december 2026: den publicerade sidan ska kännas gjord för webben.

- Hemsidan, integritetssidan och spelsidan har samma sidhuvud med meny och samma sidfot (`SITE_HEADER` och `FOOTER` i `web/landing.mjs`). De döljs under ett pass och när sidan öppnas från hemskärmen.
- Från 860 px bredd används hela bredden: startsidan har två kolumner, texter och diagram ligger bredvid frågan, och förklaringen visas i sidan under svaren. Paneler nedifrån och knappar över hela bredden hör till mobilen.
- Skriv "Träna" och "Spela dagens pussel", inte "Öppna appen" eller "Spela i webbläsaren". Hemskärmen nämns bara i Frågor och svar.
- Delarna har egna adresser, till exempel `spela.html#trana-ORD`.
- Titta alltid på både 390 px och 1280 px bredd när webben ändras.
- `dist/provpass.html` saknar sidhuvud och används till skärmbilderna för appbutikerna.

## Färger

Alla par är uppmätta mot WCAG 2.2: minst 4,5:1 för text och 3:1 för grafik.

| Roll | Färg | Används till | Kontrast |
| --- | --- | --- | --- |
| Bakgrund | `#FFF6E6` | Sidans bakgrund | – |
| Yta | `#FFFFFF` | Kort och svarsknappar | – |
| Text | `#2A2320` | Brödtext | 14,40:1 mot bakgrund |
| Text, sekundär | `#6B5D50` | Hjälptext, etiketter | 5,92:1 mot bakgrund |
| Accent | `#B85200` | Primärknappar, dagens pass | Vit text 4,95:1 |
| Accent, text | `#A84A00` | Länkar och textknappar | 5,37:1 mot bakgrund |
| Kant | `#A08A68` | Svarsknappar och kort | 3,32:1 mot vitt |
| Rätt | `#19763F` text, `#1E8E4F` fyllning | "Rätt!", rätt-rutor med ✓ | 5,28:1 text |
| Fel | `#B3261E` | "Inte riktigt", ✗, klockans sista sekunder | 6,09:1 |
| Långsamt | `#2B62C4` | Rätt men långsamt, alltid med klocksymbol. Blå, så att den inte liknar accenten | 5,37:1 |
| Figur och apelsin | `#F28C1B`, `#FFC46B`, `#FFF6E6` | Bara i `art.ts` och ikonen | dekor |
| Diagramserier | `#2B55E0`, `#C2410C`, `#15803D` | Serie 1–3 | 6,04 / 5,18 / 5,02:1 mot vitt |

### Mörkt läge

Plommonlila kväll med lysande apelsin (ägarens önskemål 28 december 2026: det mörka läget ska vara lika fint som det ljusa). Värdena finns i `DARK` i `src/game/theme.ts` och `npm test` mäter alla par i båda lägena.

- **Aldrig brunt eller grått.** Bakgrund `#1E1630`, ytor `#2B2143`. Lila är valt för att figuren och knapparna är orange.
- **Knappar är ljust orange med mörk text** (`#FF9B3D`), inte mörkt orange med vit text som i ljust läge.
- **Korten bärs av ytan, inte av ramen** (`cardLine`). Bara det man svarar med har en tydlig kant (`border`).
- **Figuren står aldrig på orange** i mörkt läge, eftersom den då försvinner (`trial`).
- **Tomma klyftor är lila** (`slice`), så att de fyllda syns.

## Tillgänglighet (WCAG 2.2 AA)

- Textstorlekar anges i rem på webben, så att användarens inställning följs. Inget får hamna utanför skärmen med dubbel text (testas i speltestet).
- Allt man trycker på är minst 44 px högt där det går, och aldrig under 24 × 24 px (testas).
- Alla knappar har ett namn, och diagram och kartor har en beskrivning för skärmläsare (testas).
- Engelsk text märks som engelska (`lang` på webben, `accessibilityLanguage` i appen).
- Fokusmarkering syns på allt som går att välja med tangentbord.
