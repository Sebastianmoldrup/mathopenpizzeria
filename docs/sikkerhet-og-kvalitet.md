# Sikkerhet og kvalitet

Siden skal være rask, tilgjengelig og trygg. Dette dokumentet beskriver hva som er satt opp, hvilke
regler som holder det slik, og hva som må sjekkes før publisering.

## Målt status (17. desember 2026)

Lighthouse 12, lokal forhåndsvisning. «Lansering» = `demo: false`.

| | Mobil | PC |
| --- | --- | --- |
| Ytelse | 99–100 | 100 |
| Tilgjengelighet | 100 | 100 |
| Beste praksis | 100 | 100 |
| SEO | 100 (69 i demo, fordi demoen ber Google holde seg unna) | 100 |

Forsiden laster ca. 100 KB ved første besøk. Største innhold vises på ca. 1,6–1,9 s på treg mobil.

## Sikkerhet

### Content Security Policy (CSP)

Satt opp i `website/astro.config.mjs` under `security.csp`. Astro legger en `<meta>`-tag i hver side
med sjekksummer (hasher) for sidens egne skript og stiler. Alt annet blokkeres.

Nåværende regler: bare egne filer (`'self'`), bilder også som `data:`, ingen plugins (`object-src 'none'`).

**Regler som følger av dette:**

- Ingen `style="…"`-attributter i markupen. Bruk klasser (se sonene i `levering.astro`).
- Ingen `onclick="…"` eller andre inline-hendelser. Bruk `<script>` i komponenten.
- Ingen skript, skrifter eller bilder fra andre domener uten å legge dem til (under).
- CSP virker ikke i `npm run dev`. Test med `npm run build && npm run preview`.

### Legge til eksterne tjenester

Legg til adressen i riktig regel i `astro.config.mjs`, bygg, og sjekk nettleserkonsollen for
«Refused to …»-feil.

| Tjeneste | Endring |
| --- | --- |
| Google Maps-innbygging (iframe) | Legg til `"frame-src https://www.google.com"` i `directives` |
| YouTube-video | `"frame-src https://www.youtube-nocookie.com"` |
| Ekstern bestillingswidget (skript + iframe) | `scriptDirective: { resources: ["'self'", "https://leverandor.no"] }` og `frame-src` for iframen |
| Analyse (f.eks. Plausible, Cloudflare Web Analytics) | `scriptDirective.resources` for skriptet + `connect-src` for adressen data sendes til |
| Bilder fra et annet domene | `"img-src 'self' data: https://bilder.eksempel.no"` |

Merk: `scriptDirective.resources` erstatter standardlisten, så `"'self'"` må alltid være med.
Oppdater også personvernsiden hvis tjenesten samler inn data om besøkende.

### HTTP-headere

`website/public/_headers` brukes av Cloudflare på alle svar:

| Header | Hvorfor |
| --- | --- |
| `Content-Security-Policy: frame-ancestors 'none'` + `X-Frame-Options: DENY` | Ingen kan vise siden inne i sin egen (clickjacking) |
| `X-Content-Type-Options: nosniff` | Nettleseren gjetter ikke filtyper |
| `Referrer-Policy` | Sender bare domenet, ikke hele adressen, til andre sider |
| `Permissions-Policy` | Siden ber aldri om kamera, mikrofon, posisjon eller betaling |
| `Strict-Transport-Security` | Alltid HTTPS i ett år |
| `Cross-Origin-Opener-Policy` | Isolerer siden fra vinduer den åpner |
| `Cache-Control` for `/_astro/*` | Byggefiler har unike navn og kan caches i ett år |

`npm run preview` bruker ikke `_headers`. Test med Cloudflares lokale server:
`npx wrangler dev`, deretter `curl -I http://localhost:8787/`.

Skal siden ha et skjema eller en innlogging senere, må det vurderes på nytt (`form-action`, CSRF, osv.).

## Tilgjengelighet (WCAG 2.1 AA)

Det som er på plass, og som må holdes ved like:

- **Kontrast:** all tekst minst 4,5:1. Logogrønn `#00b916` er 2,6:1 mot hvitt og brukes derfor aldri
  som tekst på lys bakgrunn. Sjekk nye farger med en kontrastsjekker.
- **Tastatur:** alt kan nås og brukes med Tab/Enter. Synlig fokus (grønn ramme). «Hopp til innhold»-lenke.
- **Mobilmeny:** fokus flyttes inn i menyen, Tab holdes der, innholdet bak er `inert`, Escape lukker.
- **Skjermleser:** ikonknapper har `aria-label`, pyntebilder `alt=""`, ikoner `aria-hidden`.
  Menyfilteret bruker `aria-pressed`. Søkefeltet har skjult etikett.
- **Zoom** er tillatt (ingen `user-scalable=no`). `lang="nb"` på hver side.
- **Bevegelse** slås av når telefonen ber om redusert bevegelse.
- **Informasjon bærer aldri bare på farge:** «Sterk» og «Vegetar» er tekst. Åpent/stengt er tekst.
- **Overskrifter:** én `h1` per side, deretter `h2`/`h3` i rekkefølge.

Ikke testet ennå: full runde med VoiceOver (iOS/macOS) og TalkBack (Android).

## Ytelse

Budsjett: forsiden under 500 KB, Lighthouse mobil minst 95.

- Bilder går alltid gjennom `Photo` (responsive størrelser, AVIF/WebP, lazy loading under bretten).
- Bildet øverst lastes med `loading="eager"` og høy prioritet, og bruker WebP (se beslutninger.md).
- Skrifter er selvhostet. Ingen tredjepartsskript.
- Nye animasjoner: animer `transform` og `opacity`, ikke størrelse eller posisjon.

## SEO

- Hver side: unik `title` og `description` (sendes til `BaseLayout`), én `h1`, kanonisk adresse.
- Strukturert data (`Restaurant`) i `SEO.astro`, laget fra `site.json` og `hours.json`.
  Test med [Googles test for utvidede resultater](https://search.google.com/test/rich-results) etter lansering.
- Menyen er vanlig tekst, så Google kan lese rettene.
- Sitemap lages automatisk (`/sitemap-index.xml`). 404 er utelatt.
- Utenfor siden: Google-bedriftsprofil med samme navn, adresse og telefon, med lenke til `/meny/`.

## Sjekkliste før publisering

```sh
cd website
npm run check     # typer, 0 feil
npm run build     # data og sider bygger
npm run preview   # se gjennom i nettleseren
npx -y lighthouse http://localhost:4321/ --form-factor=mobile --view
```

- [ ] Ingen «Refused to …»-feil i nettleserkonsollen på noen side
- [ ] Lighthouse mobil ≥ 95 i alle kategorier (SEO først etter `demo: false`)
- [ ] Mobilmenyen og bestillingslinjen virker på en ekte telefon
- [ ] Nye farger har kontrast ≥ 4,5:1
- [ ] Nye bilder har `alt`-tekst
