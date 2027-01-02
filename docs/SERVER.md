# Servern, kontona och mätningen

- **klyftig.app** är huvudadressen. **klyftigast.se**, `www.klyftig.app` och `www.klyftigast.se` skickar vidare dit. Båda domänerna är köpta hos GoDaddy den 28 december 2026 och ligger i ägarens Cloudflare-konto.
- **Servern** är Cloudflare Workern `klyftig`. Inställningarna står i `wrangler.jsonc`, koden i `server/`, testerna i `server/*.test.mjs` och `tests/e2e/account.mjs`.

| Fil | Vad den gör |
| --- | --- |
| `server/worker.mjs` | Visar sidorna, skickar vidare de andra adresserna, släpper bara in ändringar från vår egen sida |
| `server/account.mjs` | Mejlkod, Google, framsteg, hämta och ta bort konto |
| `server/google.mjs` | Kontrollerar Googles intyg |
| `server/measure.mjs` | Räknar besök och skickar till PostHog |
| `server/schema.sql` | Databasen `klyftig` (Cloudflare D1, låst till EU) |
| `server/fake.mjs` | Låtsasdatabas och låtsas-Google för testerna |

## Vad är påslaget?

| Del | Läge 2 januari 2027 | Slås på så här |
| --- | --- | --- |
| Mätning och frågan om kakor | På | – |
| Databas | Finns | – |
| Google-inloggning | På | `GOOGLE_CLIENT_ID` i `wrangler.jsonc` (inte hemligt). Projektet `klyftig` ligger i Google-kontot för Prototypfabriken, är publicerat för alla och tillåter bara `https://klyftig.app`. Ladda inte upp en logotyp där: då kräver Google en granskning. Klienthemligheten används inte |
| Mejlkod | Domänen är klar att skicka från. Väntar på betalplanen | `send_email` i `wrangler.jsonc`, och `MAIL_CODES` i `web/flags.mjs` så att texterna stämmer |
| Inloggningen på sidan | På | `ACCOUNTS` i `web/flags.mjs` |
| Filerna hos Cloudflare | Väntar på att ägaren kopplar GitHub till Cloudflare | Se "Flytten från GitHub Pages" |

Tills filerna ligger hos Cloudflare hämtar servern dem från GitHub Pages. Koden klarar båda.

## Så läggs servern upp

GitHub Actions testar allt på `main`. Är allt grönt flyttas grenen `publicera` fram. När Cloudflare är kopplat till arkivet bygger det `publicera` och lägger upp både server och sidor. Därför kommer bara testade versioner ut. Tills dess läggs ändringar i `server/` upp i chatten med ägaren.

Hemligheten `PEPPER` finns bara i Cloudflare. Den används för avtryck av koder och nätverk. Byts den slutar koder som redan är skickade att fungera, inget annat.

## Flytten från GitHub Pages

GitHub tillåter inte affärsverksamhet på Pages, så flytten måste vara klar före reklam eller köp.

1. Ägaren kopplar arkivet: Cloudflare, Workers & Pages, `klyftig`, Settings, Builds, Connect.
2. Grenen sätts till `publicera`. Första bygget läggs upp och kontrolleras på klyftig.app.
3. GitHub Pages får bara en sida som skickar vidare. Den måste ligga kvar, eftersom gamla länkar och sparade framsteg går via `MOVE_SCRIPT` i `web/pwa.mjs`. Byt aldrig namn på nyckeln `provpass.player.v1`.
4. Ta bort "GitHub" från integritetssidan.

## Konton

- Kontot är frivilligt. Spelet sparar alltid på enheten först (`web/main.tsx`) och skickar sedan till kontot (`web/sync.ts`). Utan nät fungerar allt, och det som saknas skickas nästa gång.
- Två enheter skriver aldrig över varandra. Har kontot ändrats sedan sist slås framstegen ihop (`src/core/merge.ts`), och summor räknas från senaste gemensamma sparningen så att inget räknas dubbelt.
- Mejlkoden gäller i tio minuter, i samma webbläsare, fem försök och en gång. Högst fem koder i timmen till samma adress.
- Ett Google-konto kopplas till ett befintligt konto bara om Google själv äger adressen (Gmail eller Workspace). Annars krävs en mejlkod.
- Klyftan frågar "Vill du spara det här?" efter ett klart pass den första, tredje, sjunde och tjugonde speldagen (`src/game/account.ts`). "Senare" finns alltid.
- Vi sparar mejladress, Googles id-nummer och framsteg. Lägg inte till fler uppgifter utan att ändra integritetssidan och fråga ägaren.

## Ansvarig

Prototypfabriken står som ansvarig på integritetssidan. Ägaren, som är jurist, bestämde den 2 januari 2027 att det räcker med det namnet. Skriv inte ut ägarens eget namn på sidan.

## Mätning och kakor

Ägaren bestämde den 31 december 2026 att Klyftig får mäta och använda kakor. Reglerna:

- Ingen mätkaka före ett ja. Ja och nej ska vara lika lätta. Den som har svarat får inte frågan igen på ett halvår (nej) eller ett år (ja).
- Frågan visas bara för den som har spelat, på startsidan. Aldrig för en ny besökare och aldrig mitt i ett pass.
- Utan ja räknas besöket med ett avtryck som byts varje dag.
- Bara händelserna och fälten i `server/measure.mjs` släpps igenom. Skicka aldrig svar, resultat, mejladress eller IP-adress. Många spelare är under 18.
- Reklamkakor (Google, Meta) kräver en ny fråga, en ny text på integritetssidan och ägarens beslut.
- Statistiken ligger i ägarens PostHog-projekt 427208 (EU). `klyftig.app/#raknas-inte` stänger av räkningen på den egna enheten.
- Cloudflares egna loggar är avstängda, eftersom de innehåller IP-adresser.

## Mejl

`hej@klyftig.app` är kontaktadressen. Cloudflare Email Routing skickar mejlen vidare till ägarens inkorg. Mottagaren ändras i Cloudflare, i chatten med ägaren. Skriv aldrig ägarens egen adress på sidan eller i arkivet. Utskick (koder, senare påminnelser) går genom Cloudflare Email Sending från samma adress.

## Flytten från den gamla adressen

`MOVE_SCRIPT` i `web/pwa.mjs` ligger först på alla sidor. På den gamla adressen frågar den `https://klyftig.app/flytt.json`. Svarar den skickas spelaren vidare med sina framsteg efter `#` i adressen (det skickas aldrig till någon server). Ta inte bort skriptet.
