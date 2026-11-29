# Backlogg

Agenten tar den översta punkten under "Nästa". Ägaren kan när som helst lägga till, stryka eller flytta punkter med vanlig svenska.

## Nästa

Punkt 1–15 kommer från designgranskningen 29 november 2026 (se `docs/DESIGN.md`). Varje punkt gäller både webben och appen.

1. **Ny färgpalett och kontrasttest.** Inför paletten i `docs/DESIGN.md` som gemensamma färgkonstanter för webb och app. Klart när ett automatiskt test mäter alla färgpar och underkänner allt under 4,5:1 för text och 3:1 för grafik.
2. **Skilj tid från förlopp.** Visa förloppet som 8 (eller passets antal) punkter under rubriken och tiden som en liten klocka med sekunder och texten "Provtakt". Första gången visas: "Så lång tid har du per uppgift på riktiga provet. När tiden är slut räknas frågan som fel." Klart när speltestet kontrollerar att klockan visar sekunder och att förklaringen visas en gång.
3. **Feedbackpanel med "Nästa".** Rätt/fel och förklaring i en fast panel längst ned med en stor "Nästa"-knapp. Ingen automatisk övergång utom i ordfrågor (efter 2,5 s). Klart när förklaringen syns utan scroll på en 360 px bred skärm för alla åtta delprov.
4. **Rätt och fel med symboler.** ✓ och ✗ samt etiketterna "Ditt svar" och "Rätt svar" på alla alternativ, även i Jämför storlekar, där valt svar ska synas. Klart när inget i appen visar rätt eller fel enbart med färg.
5. **Resultatrutor med former.** Rätt i provtakt: fylld grön ruta med ✓. Rätt men långsamt: kontur med klocksymbol. Fel: grå kontur med ✗. Klart när de tre går att skilja åt i gråskala (skärmdump med filter i speltestet).
6. **Jämför storlekar som styrkors.** Placera de fyra knapparna som svepriktningarna (upp: Lika, vänster: I större, höger: II större, ned: Kan ej avgöras) och ta bort pilarna runt kortet.
7. **Introduktion för nya spelare.** Tills första Dagens HP är spelat: inget streak-piller, ingen frystext och inga nollor, utan en ruta "Så funkar det" med tre korta rader. Därefter enligt designdokumentet: en lätt uppgift direkt och ett snabbtest som ger startnivå.
8. **Färre mått på resultatskärmen.** Visa stjärnor, rätt av totalt och en nivåmätare (t.ex. "Brons → Silver"). Ta bort "poäng", visa XP i liten text. Ändra "Nivå i räcker informationen?: …" till "Räcker informationen?: …".
9. **Hjälp för Räcker informationen?** Knapp "Hur funkar det?" med ett löst exempel, som visas automatiskt de tre första gångerna.
10. **Läsförståelse utan dubbelscroll.** Texten ligger i sidan, frågan och alternativen hålls fasta längst ned (eller flikarna "Text" och "Fråga").
11. **Mörkt läge** som följer telefonens inställning, med samma kontrastkrav och test.
12. **Kompakta träningskort** med en tunn nivåmätare. Den svagaste delen markeras "Föreslås i dag".
13. **Större diagramtext** (minst 12 px) och seriefärgerna i `docs/DESIGN.md`.
14. **Dela via telefonens delningsmeny** (Web Share på webben, Share i appen), med kopiering som reserv.
15. **Lugn bekräftelse vid rätt svar:** en bock som ritas upp och kort haptik. Stängs av vid "minska rörelse".
16. **Arkiv med de senaste 7 dagarnas pussel.** Ska kunna spelas i efterhand men inte räknas i streaken.
17. **Mer innehåll i LÄS och ELF.** Minst 6 nya svenska och 6 nya engelska texter med 3 frågor var. Följ reglerna i `CLAUDE.md`.
18. **Mer innehåll i MEK.** Minst 40 nya meningar, varav en tredjedel med två luckor.
19. **Kartor i DTK.** Egna, enkla kartor ritade med kod (till exempel en påhittad region med siffror per kommun) och 3 frågor per karta.
20. **HP-prognos.** Visa ett uppskattat normerat resultat 0,0–2,0 med osäkerhetsintervall när spelaren har minst 40 svar per provdel, enligt designdokumentet. Visa den inte innan dess.
21. **Strategikort.** Korta tips (under 60 sekunder) som låses upp när samma typ av fel har gjorts tre gånger.
22. **Tillgänglighet.** Skärmläsare, textstorlek och fokusmarkering enligt WCAG 2.2 AA.

## Frågor till ägaren

- Ska appen få ett annat namn än "Provpass"? Namnet behöver kontrolleras mot varumärken och appbutikerna.
- Vilka datum har högskoleproven 2027? Behövs för nedräkning och säsonger.

## Klart

- Ordblixt (ORD) och Vågen (KVA) med adaptiv svårighet och repetition.
- Dagens HP med delning och streak.
- Alla åtta delprov, begripliga namn på delarna, diagram och texter.
- Dagens HP går att pausa och fortsätta men inte börja om. En fråga som lämnas obesvarad räknas som fel.
- Streakfrysar: 2 per månad, används automatiskt vid missad dag.
