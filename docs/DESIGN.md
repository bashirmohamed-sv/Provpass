# Design – principer och färger

Från designgranskningen 29 november 2026. Agenter ska följa detta när de ändrar utseendet.

## Principer

1. **Lugn koncentration, inte stress.** Varm ljus bakgrund, en accentfärg, mycket luft. Inga blinkande effekter eller konfetti.
2. **Färg är aldrig enda bärare av information.** Rätt och fel visas alltid med ✓/✗ och text, och resultatrutor har olika former.
3. **Accentfärgen betyder "tryck här".** Den används för primärknappar, länkar och Dagens HP-kortet, inte för etiketter eller dekor.
4. **Förklara innan spelaren behöver det.** Nya begrepp (provtakt, streak, frys, NOG-alternativen) förklaras första gången de dyker upp.
5. **Förklaringen är inlärningen.** Spelaren ska alltid hinna läsa förklaringen och själv välja att gå vidare.
6. **Minsta textstorlek 12 px.** Gäller även diagram.

## Webbplatsen är en webbplats, inte en telefonapp

Ägarens beslut 28 december 2026: den publicerade sidan ska kännas gjord för webben.

- Hemsidan, integritetssidan och spelsidan har samma sidhuvud med meny och samma sidfot (`SITE_HEADER` och `FOOTER` i `web/landing.mjs`). De döljs under ett pass och när sidan öppnas från hemskärmen.
- Från 860 px bredd används hela bredden: startsidan har två kolumner, texter och diagram ligger bredvid frågan, och förklaringen visas i sidan under svaren. Paneler nedifrån, svep och knappar över hela bredden hör till mobilen.
- Skriv "Träna" och "Spela dagens pussel", inte "Öppna appen" eller "Spela i webbläsaren". Hemskärmen nämns bara i Frågor och svar.
- Delarna har egna adresser, till exempel `spela.html#trana-ORD`.
- Titta alltid på både 390 px och 1280 px bredd när webben ändras.
- `dist/provpass.html` saknar sidhuvud och används till skärmbilderna för appbutikerna.

## Färger

Alla par är uppmätta mot WCAG 2.2: minst 4,5:1 för text och 3:1 för grafik.

| Roll | Färg | Används till | Kontrast |
| --- | --- | --- | --- |
| Bakgrund | `#F6F4EF` | Sidans bakgrund | – |
| Yta | `#FFFFFF` | Kort och svarsknappar | – |
| Text | `#1C1B1A` | Brödtext | 15,65:1 mot bakgrund |
| Text, sekundär | `#5E5A54` | Hjälptext, etiketter | 6,23:1 mot bakgrund, 6,85:1 mot vitt |
| Accent | `#2B55E0` | Primärknappar, Dagens HP-kortet | Vit text 6,04:1 |
| Accent, text | `#2449C7` | Länkar och textknappar | 6,70:1 mot bakgrund |
| Text på accent, sekundär | `#E3E9FF` | Mindre text på blått kort | 4,99:1 |
| Kant | `#8F897F` | Svarsknappar och kort | 3,47:1 mot vitt |
| Rätt | `#1A7F45` text, `#1E8E4F` fyllning | "Rätt!", rätt-rutor med ✓ | 4,59:1 text, 3,79:1 ruta |
| Fel | `#B3261E` | "Inte riktigt", ✗ | 5,95:1 |
| Långsamt | `#B26A00` | Rätt men långsamt, alltid med klocksymbol | 3,86:1 mot bakgrund |
| Missad | vit fyllning, kant `#6B6760` | Fel-rutor, alltid med ✗ | 5,12:1 |
| Varning, tid | `#B45309` | Klockan de sista sekunderna | 3,81:1 mot spåret `#E4E0D8` |
| Diagramserier | `#2B55E0`, `#C2410C`, `#15803D` | Serie 1–3 | 6,04 / 5,18 / 5,02:1 mot vitt |

Rätt-fyllningen och Långsamt är nästan lika ljusa. De skiljs åt med form och symbol, inte med ljushet.

## Tillgänglighet (WCAG 2.2 AA)

- Textstorlekar anges i rem på webben, så att användarens inställning följs. Inget får hamna utanför skärmen med dubbel text (testas i speltestet).
- Allt man trycker på är minst 44 px högt där det går, och aldrig under 24 × 24 px (testas).
- Alla knappar har ett namn, och diagram och kartor har en beskrivning för skärmläsare (testas).
- Engelsk text märks som engelska (`lang` på webben, `accessibilityLanguage` i appen).
- Fokusmarkering syns på allt som går att välja med tangentbord.
