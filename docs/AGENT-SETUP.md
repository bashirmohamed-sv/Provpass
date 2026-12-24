# Låt en agent bygga vidare på Provpass

Den här guiden kräver ingen programmering. Det tar cirka 20 minuter. Därefter arbetar en agent med appen varje natt, och du ser resultatet på en webbadress.

## 1. Skapa ett GitHub-konto och ett arkiv

1. Gå till github.com och skapa ett gratiskonto.
2. Klicka på **+** uppe till höger och välj **New repository**.
3. Döp det till `provpass`. Välj **Private** om koden ska vara hemlig (se punkt 4 om testlänken).
4. Klicka på **Create repository**.

## 2. Ladda upp koden

1. Packa upp zip-filen på din dator.
2. I det nya arkivet: klicka på **uploading an existing file**.
3. Öppna mappen `provpass` och dra in **allt innehåll** (inte själva mappen) till webbläsaren. Mappen `.github` kan vara dold på datorn. Visa dolda filer om den inte syns, för den behövs för testlänken.
4. Klicka på **Commit changes**.

## 3. Slå på testlänken (GitHub Pages)

1. I arkivet: **Settings → Pages**.
2. Under **Source**: välj **GitHub Actions**.
3. Efter några minuter finns appen på en adress som liknar `https://ditt-namn.github.io/provpass/` (stora och små bokstäver måste stämma med arkivets namn). Den uppdateras automatiskt varje gång agenten har gjort en ändring som klarat alla tester.

GitHub Pages för privata arkiv kräver ett betalt GitHub-konto. Alternativet är att göra arkivet publikt, men då kan vem som helst läsa koden.

## 4. Skapa den schemalagda uppgiften

1. Gå till **claude.ai/code** och koppla ditt GitHub-konto när du blir ombedd.
2. Öppna sidan för schemalagda uppgifter och välj att skapa en ny uppgift som körs i molnet.
3. Välj arkivet `provpass`.
4. Välj schema, till exempel **varje natt kl. 02**.
5. Om det finns ett val för att låta uppgiften spara direkt i huvudgrenen (`main`), slå på det. Annars sparar agenten i en egen gren, och då måste någon godkänna ändringen innan den syns på testlänken.
6. Klistra in instruktionen nedan och spara.

### Instruktion att klistra in

```
Du arbetar med appen Provpass i det här arkivet. Ägaren är inte utvecklare och granskar inte koden, så du ansvarar själv för kvaliteten.

1. Läs CLAUDE.md och följ den noga.
2. Kör npm install och npx playwright install --with-deps chromium.
3. Ta den översta punkten under "Nästa" i BACKLOG.md och genomför den.
4. Kör npm run check. Om något misslyckas: rätta och kör igen. Om du inte kan få allt att gå igenom: ändra ingen kod, skriv vad som stoppade dig i BACKLOG.md och spara bara den filen.
5. Titta på skärmdumparna i tests/e2e/screenshots/ för de skärmar du har ändrat och rätta det som ser fel ut.
6. Skriv en kort post överst i CHANGELOG.md på enkel svenska: vad som är nytt och vad ägaren ska testa. Flytta punkten till "Klart" i BACKLOG.md.
7. Spara (commit) med ett beskrivande meddelande på svenska och skicka (push) till main.

Gör bara en punkt per körning. Fatta inga beslut om pengar, konton, juridik eller stora ändringar av spelidén. Lägg sådana frågor under "Frågor till ägaren" i BACKLOG.md.
```

## Din roll

- **En gång i veckan:** öppna testlänken och spela. Läs överst i `CHANGELOG.md` på GitHub för att se vad som är nytt.
- **Styr riktningen:** redigera `BACKLOG.md` direkt på GitHub (pennikonen). Lägg till, stryk eller flytta punkter med vanlig svenska.
- **Svara på frågor:** agenten lägger frågor till dig under "Frågor till ägaren".
- **Granska innehållet då och då:** be någon som kan svenska och matte titta på ett stickprov av uppgifterna varje månad. Fel facit skadar förtroendet mer än något annat.

## Om något går fel

- Testlänken uppdateras inte: under fliken **Actions** på GitHub syns ett rött kryss om testerna misslyckades. Den förra fungerande versionen ligger då kvar.
- Agenten gör något du inte vill: skriv det i `BACKLOG.md` under "Nästa", till exempel "Ta bort X igen", så tar nästa körning det.
- Varje körning drar från din Claude-plan. Byt till ett glesare schema om det tar för mycket.
