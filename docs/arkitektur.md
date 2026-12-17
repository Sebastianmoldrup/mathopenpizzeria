# Arkitektur

Siden er en statisk Astro-side. Alt bygges til ren HTML, CSS og litt JavaScript i `website/dist/`,
som Cloudflare serverer. Det finnes ingen server, database eller innlogging i fase 1.

```
website/
├── astro.config.mjs      Nettadresse, sitemap, CSP
├── wrangler.jsonc        Cloudflare: server dist/ og bruk 404-siden
├── public/               Kopieres urørt: favicon, _headers
└── src/
    ├── data/             ← Innholdet. Det meste som endres, endres her.
    ├── lib/              Leser og sjekker datafilene, hjelpefunksjoner
    ├── components/       Gjenbrukbare deler av sidene
    ├── layouts/          Rammen rundt hver side (head, header, footer)
    ├── pages/            Én fil per side. Filnavn = adresse.
    ├── styles/global.css Farger, skrift, knapper og felles stiler
    └── assets/           Logo og bilder (komprimeres automatisk)
```

## Dataflyt

```
src/data/*.json  →  src/lib/*.ts (Zod-sjekk)  →  sider og komponenter  →  dist/*.html
```

- Sider og komponenter importerer **aldri** JSON-filene direkte. De bruker `site`, `hours`,
  `delivery`, `navigation` fra `lib/site.ts` og `menu`, `allItems`, `featuredItems` fra `lib/menu.ts`.
- `lib/` sjekker dataene når siden bygges. Feil format stopper bygget med en melding som sier hva som er galt.
- Derfor er det trygt å la andre endre JSON: de kan ikke publisere en ødelagt side.

## Datafiler

| Fil | Leses av | Viktige felt |
| --- | --- | --- |
| `site.json` | `lib/site.ts` → `site` | `demo`, kontaktinfo, adresse, `order.mode`, `payment`, `social` |
| `hours.json` | `lib/site.ts` → `hours` | `weekly` (7 dager, mandag først), `exceptions` |
| `delivery.json` | `lib/site.ts` → `delivery` | `zones` (maks 4 uten CSS-endring, se endringer.md), `minimumOrder` |
| `menu.json` | `lib/menu.ts` → `menu` | `categories[].items[]` med `id`, `sizes`, `allergens`, `tags` |
| `home.json` | `pages/index.astro` | Tekster på forsiden |
| `navigation.json` | `lib/site.ts` → `navigation` | Lenkene i headeren og footeren |

`site.demo = true` slår på demobanneret, «Eksempelbilde»-merker, `noindex` og en `robots.txt` som stenger
søkemotorer ute. Sett til `false` ved lansering.

## Sider

| Adresse | Fil | Bruker |
| --- | --- | --- |
| `/` | `pages/index.astro` | `home.json`, `featuredItems`, `delivery`, `hours` |
| `/meny/` | `pages/meny.astro` | `menu` – kategorilinje, søk og filter i nettleseren |
| `/bestill/` | `pages/bestill.astro` | `site.order` – her kommer handlekurven i fase 2 |
| `/levering/` | `pages/levering.astro` | `delivery` |
| `/om-oss/` | `pages/om-oss.astro` | `site.facts` |
| `/kontakt/` | `pages/kontakt.astro` | `site`, `hours` (inkl. unntak) |
| `/allergener/` | `pages/allergener.astro` | `menu` – tabellen lages fra `allergens` per rett |
| `/personvern/` | `pages/personvern.astro` | – |
| `/404` | `pages/404.astro` | – |
| `/robots.txt` | `pages/robots.txt.ts` | `site.demo` |

## Komponenter

| Komponent | Gjør |
| --- | --- |
| `BaseLayout` | `<head>`, header, footer, bestillingslinje på mobil, «reveal»-animasjon |
| `SEO` | Tittel, beskrivelse, delingsbilde og strukturert data (`Restaurant`) |
| `Header` | Logo, meny, åpent/stengt, telefon, «Bestill», mobilmeny med fokusstyring |
| `Footer` | Adresse, åpningstider, kontakt, org.nr., lenker |
| `OpenStatus` | «Åpent nå · stenger 22:30». Regnes ut i nettleseren (Europe/Oslo) fra `hours.json` |
| `OrderBar` | Fast «Ring / Bestill mat» nederst på mobil. Skjules når et element med `data-hides-callbar` er synlig |
| `Photo` | Responsivt bilde (AVIF/WebP) + «Eksempelbilde»-merke i demo |
| `DishCard` | Rettkort på forsiden |
| `MenuItem` | Én rad på menysiden |
| `PageHeader`, `CtaBand`, `Icon`, `Logo`, `DemoBanner` | Små byggeklosser |

## JavaScript på siden

Bare små skript, ingen rammeverk:

- `OpenStatus` – åpent/stengt, oppdateres hvert minutt
- `Header` – mobilmeny og skygge ved rulling
- `OrderBar` – vis/skjul bestillingslinjen
- `BaseLayout` – fade inn elementer med `data-reveal`
- `meny.astro` – aktiv kategori, søk og filter
- `kontakt.astro` – marker dagens rad

Alt innhold er synlig uten JavaScript. Skriptene forbedrer bare.

## Hosting

Cloudflare Workers med statiske filer (`wrangler.jsonc`). Byggekommando `npm run build`, rotmappe
`/website`, deploy `npx wrangler deploy`. `public/_headers` gir sikkerhetsheadere og cache.
Kostnad i fase 1: bare domenet.
