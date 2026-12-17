# Mathopen Pizzeria – nettside

Statisk nettside bygget med [Astro](https://astro.build), hostet på Cloudflare Workers.
Fase 1 i [designdokumentet](../docs/design-doc.md). Mer dokumentasjon ligger i [docs/](../docs/README.md):
arkitektur, oppskrifter på endringer, sikkerhet og plan for egen bestilling.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # bygger til dist/
npm run check    # typesjekk
```

## Endre innhold

Alt innhold som endres ofte ligger i `src/data/`. Endre én fil, så oppdateres alle sider.

| Fil | Innhold |
| --- | --- |
| `site.json` | Navn, telefon, e-post, adresse, betaling, sosiale lenker, `demo` |
| `hours.json` | Åpningstider per ukedag, helligdager og unntak |
| `menu.json` | Kategorier, retter, størrelser, priser, merker og allergener |
| `delivery.json` | Leveringssoner, gebyr, minstebeløp og leveringstid |
| `home.json` | Tekstene på forsiden |
| `navigation.json` | Menyen øverst |

Dataene sjekkes når siden bygges. En skrivefeil (f.eks. pris som tekst eller klokkeslett
uten kolon) stopper bygget med en tydelig feilmelding i stedet for å gi en ødelagt side.

### Rett i menyen

```json
{
  "id": "calamma",
  "name": "Calamma",
  "description": "Tomatsaus, ost, lammekjøtt",
  "sizes": [{ "id": "normal", "label": "", "price": 199 }],
  "allergens": ["gluten", "melk"],
  "tags": ["sterk"],
  "featured": true,
  "available": true
}
```

- `id` må være unik og endres ikke senere (brukes i lenker og i bestillingssystemet i fase 2).
- `featured: true` viser retten under «Favorittene» på forsiden.
- `available: false` skjuler retten uten å slette den.
- `tags`: `sterk`, `vegetar`, `glutenfri`, `husets`, `nyhet`.
- `allergens`: se listen i `src/lib/menu.ts`. Allergensiden fylles ut automatisk.

### Bilder

Legg bilder i `src/assets/images/` og bruk filnavnet uten endelse, f.eks. `"image": "hero-pizza"`.
Bildene komprimeres og lages i flere størrelser automatisk.

## Før lansering

- [ ] Sett `"demo": false` i `site.json` (fjerner banner, «Eksempelbilde»-merker og `noindex`)
- [ ] Bekreft priser i `menu.json` og sett `pricesArePlaceholder` til `false`
- [ ] Bekreft leveringssoner og sett `zonesArePlaceholder` til `false`
- [ ] Bekreft e-post og helligdager
- [ ] Bytt eksempelbilder med egne bilder av rettene
- [ ] Fyll inn allergener
- [ ] Legg inn Facebook/Instagram i `site.json` hvis de finnes
- [ ] Koble domenet og oppdater Google-bedriftsprofilen

## Hosting (Cloudflare Workers)

Siden hostes som statiske filer på Cloudflare Workers. Oppsettet ligger i `wrangler.jsonc`,
Node-versjonen i `.node-version` og sikkerhetsheaderne i `public/_headers`.

**Første gang (Cloudflare-dashbordet):** Workers & Pages → Create → Import a repository → velg repoet, og sett:

| Innstilling | Verdi |
| --- | --- |
| Root directory | `/website` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

Deretter bygges og publiseres siden automatisk ved hver push til `main`.
Adressen blir `https://mathopenpizzeria.<konto>.workers.dev`. Eget domene legges til under
Settings → Domains & Routes.

**Lokalt:**

```sh
npm run preview:cf   # bygger og kjører som på Cloudflare (med _headers), http://localhost:8787
npm run deploy       # bygger og publiserer manuelt (krever `npx wrangler login`)
```

## Fase 2: egen bestilling

`site.order.mode` styrer bestillingssiden: `external` (lenke til bestillingstjeneste),
`phone` (bare telefon) eller `cart` (egen handlekurv, fase 2). Alle «Bestill»-knapper
peker på `/bestill/`, så adressen er den samme når handlekurven kommer.
