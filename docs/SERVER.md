# Servern och adresserna

- **klyftig.app** är huvudadressen. **klyftigast.se**, `www.klyftig.app` och `www.klyftigast.se` skickar vidare dit. Båda domänerna är köpta hos GoDaddy den 28 december 2026 och ligger i ägarens Cloudflare-konto.
- **Servern** är Cloudflare Workern `klyftig`. Källan är `server/worker.mjs`, med tester i `server/worker.test.mjs` (körs av `npm test`). Den hämtar webbplatsen som GitHub Actions publicerar på GitHub Pages och visar den på klyftig.app. En ny version av webbplatsen syns därför på klyftig.app inom några minuter, utan att servern behöver ändras.
- **Besöksloggen i Cloudflare är avstängd** (observability), eftersom integritetssidan lovar att inget samlas in. Slå inte på den när servern läggs upp igen.
- **Ändras `server/worker.mjs`** måste den läggas upp i Cloudflare. Nattagenten har inte åtkomst dit. Det görs i chatten med ägaren.
- **Innan reklam eller köp införs** måste webbplatsen flyttas från GitHub Pages helt, eftersom GitHub inte tillåter affärsverksamhet där. Lägg då filerna i `dist/site/` som statiska filer i Workern.

## Mejl

`hej@klyftig.app` är kontaktadressen. Cloudflare Email Routing skickar mejlen vidare till ägarens inkorg. Mottagaren ändras i Cloudflare, i chatten med ägaren. Skriv aldrig ägarens egen adress på sidan eller i arkivet.

## Flytten från den gamla adressen

`MOVE_SCRIPT` i `web/pwa.mjs` ligger först på alla sidor. På den gamla adressen frågar den `https://klyftig.app/flytt.json`. Svarar den skickas spelaren vidare med sina framsteg efter `#` i adressen (det skickas aldrig till någon server). Så länge klyftig.app inte svarar fungerar den gamla adressen som vanligt. Ta inte bort skriptet och byt inte namn på nyckeln `provpass.player.v1`.
