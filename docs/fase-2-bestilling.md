# Fase 2: egen bestilling

Plan for å gå fra lenke til en ekstern bestillingstjeneste til egen handlekurv, backend og dashbord
for kjøkkenet. Bakgrunn og flyt står i [design-doc.md](design-doc.md). Dette dokumentet er den tekniske planen.

**Frist:** GloriaFood, som brukes i dag, slutter 30. april 2027. Er ikke fase 2 klar, settes
`order.mode` til en annen ekstern tjeneste eller til `phone`.

## Prinsipper (allerede lagt til rette for i fase 1)

1. **Samme adresser.** Alle «Bestill»-knapper går til `/bestill/`. Handlekurven kommer der.
2. **Samme data.** Siden og API-et leser samme `menu.json`, `hours.json` og `delivery.json`.
3. **Serveren regner prisen.** Nettleseren sender bare id-er og antall. Prisene i nettleseren er bare visning.
4. **Faste id-er.** Retter, størrelser og soner har `id` som aldri endres. Ordre lagrer id + navn og pris
   slik de var da ordren ble lagt inn.
5. **Av-bryter.** Nettbestilling kan slås av uten ny deploy. Da viser `/bestill/` bare telefon.

## Arkitektur

Én Cloudflare Worker serverer både den statiske siden og API-et, slik at alt ligger på samme domene
(ingen CORS, og CSP `'self'` dekker API-kallene).

```
Nettleser ──► Cloudflare Worker
               ├── /api/*        → worker/ (TypeScript): bestilling, status, dashbord-API
               │                   ├── D1 (SQLite): ordre
               │                   ├── KV: av-bryter, innstillinger
               │                   └── SMS-leverandør: varsel til kunde og eier
               ├── /dashbord/*   → beskyttet av Cloudflare Access (innlogging med e-post)
               └── alt annet     → statiske filer fra dist/ (som i dag)
```

Endring i `wrangler.jsonc`:

```jsonc
{
  "name": "mathopenpizzeria",
  "main": "worker/index.ts",
  "compatibility_date": "2026-12-01",
  "assets": {
    "directory": "./dist",
    "binding": "ASSETS",
    "not_found_handling": "404-page",
    "run_worker_first": ["/api/*"]
  },
  "d1_databases": [{ "binding": "DB", "database_name": "mathopen", "database_id": "…" }],
  "kv_namespaces": [{ "binding": "SETTINGS", "id": "…" }],
  "triggers": { "crons": ["*/1 * * * *"] }
}
```

Cron-jobben (hvert minutt) sender SMS til eier når en ordre har stått ubesvart for lenge,
og sletter persondata fra gamle ordre.

## Forarbeid i fase 1-koden

Gjør dette først, så kan nettleser og server dele logikk:

- [ ] Flytt beregningen av åpent/stengt fra skriptet i `OpenStatus.astro` til `src/lib/hours.ts`
      (ren funksjon: `isOpen(hours, date)`, `nextOpening(hours, date)`). Bruk den i komponenten og i API-et.
- [ ] Flytt Zod-skjemaene i `lib/site.ts` og `lib/menu.ts` slik at `worker/` kan importere dem
      (de importerer JSON direkte, det fungerer også i Workeren).
- [ ] Legg til `options` (tillegg som «ekstra ost») per rett i `menu.json`, med egen `id` og pris.
      Kategorien «Ekstra» i dag er en egen liste og må kobles til rettene.
- [ ] Legg til `"cart"` som behandlet verdi i `order.mode` i `bestill.astro`.

## API

### `POST /api/orders`

Forespørsel:

```json
{
  "type": "delivery",
  "items": [
    { "itemId": "calamma", "sizeId": "normal", "optionIds": ["ekstra-ost"], "qty": 2 }
  ],
  "customer": { "name": "Kari", "phone": "+4791234567" },
  "address": { "street": "Skareveien 1", "postalCode": "5174", "zoneId": "sone-1" },
  "time": "asap",
  "comment": "Uten løk"
}
```

Serveren sjekker, i denne rekkefølgen, og svarer `422` med en lesbar norsk melding ved feil:

1. Nettbestilling er slått på (KV `ordering_enabled`)
2. Restauranten er åpen nå, eller ønsket tid er innenfor åpningstid (`lib/hours.ts`)
3. Alle `itemId`/`sizeId`/`optionIds` finnes og er `available`
4. Sone finnes (levering), og summen er minst `minimumOrder`
5. Telefonnummer er gyldig norsk nummer

Svar `201`:

```json
{ "orderId": "MP-2741", "statusUrl": "/bestilling/MP-2741/?t=…", "total": 467, "deliveryFee": 69 }
```

`t` er et tilfeldig token, så andre ikke kan se ordren ved å gjette nummeret.

### Øvrige endepunkter

| Endepunkt | Hvem | Gjør |
| --- | --- | --- |
| `GET /api/orders/:id?t=` | Kunde | Status og ansl. tid (statussiden spør hvert 15. sekund) |
| `GET /api/dashboard/orders` | Kjøkken | Åpne ordre, nyeste først |
| `POST /api/dashboard/orders/:id/accept` | Kjøkken | `{ "etaMinutes": 30 }` → SMS til kunde |
| `POST /api/dashboard/orders/:id/reject` | Kjøkken | `{ "reason": "…" }` → SMS til kunde |
| `POST /api/dashboard/orders/:id/status` | Kjøkken | `ready` / `out_for_delivery` / `completed` |
| `POST /api/dashboard/ordering` | Kjøkken | Slå nettbestilling av/på |

Dashbord-endepunktene beskyttes av Cloudflare Access. Workeren sjekker i tillegg headeren
`Cf-Access-Jwt-Assertion`.

## Database (D1)

```sql
CREATE TABLE orders (
  id            TEXT PRIMARY KEY,          -- MP-2741
  token         TEXT NOT NULL,
  created_at    INTEGER NOT NULL,          -- unix ms
  status        TEXT NOT NULL,             -- new | accepted | rejected | ready | out_for_delivery | completed
  type          TEXT NOT NULL,             -- pickup | delivery
  customer_name TEXT,                      -- slettes etter 30 dager
  phone         TEXT,                      -- slettes etter 30 dager
  address       TEXT,                      -- slettes etter 30 dager
  zone_id       TEXT,
  delivery_fee  INTEGER NOT NULL DEFAULT 0,
  total         INTEGER NOT NULL,          -- hele kroner
  comment       TEXT,
  eta_minutes   INTEGER,
  reject_reason TEXT,
  escalated_at  INTEGER
);

CREATE TABLE order_items (
  order_id   TEXT NOT NULL REFERENCES orders(id),
  item_id    TEXT NOT NULL,
  size_id    TEXT NOT NULL,
  name       TEXT NOT NULL,                -- navn slik det var ved bestilling
  unit_price INTEGER NOT NULL,             -- pris slik den var ved bestilling
  options    TEXT NOT NULL DEFAULT '[]',   -- JSON: [{ id, name, price }]
  qty        INTEGER NOT NULL
);

CREATE INDEX orders_status ON orders(status, created_at);
```

Statusflyt: `new → accepted | rejected`, `accepted → ready | out_for_delivery → completed`.
Ordre som er `new` i mer enn avtalt antall minutter, får `escalated_at` og SMS til eier.

## Nettleser

- **Handlekurv:** lagres i `localStorage` (id-er og antall). `OrderBar` blir handlekurvlinjen
  («3 varer · 547 kr · Til kassen»). «Legg til» legges i `MenuItem` og `DishCard`.
- **Rettvalg:** panel som glir opp fra bunnen (størrelse, tillegg, antall). Bruk `<dialog>` for
  fokusstyring og Escape.
- **Kasse:** `/bestill/` når `order.mode` er `cart`. Henting/levering, tid, navn, telefon, adresse, kommentar.
- **Statusside:** `/bestilling/[id]/` (statisk side som henter status fra API-et).
- **Dashbord:** `/dashbord/`, laget for nettbrett i liggende format. Ny ordre = lyd (Web Audio,
  krever ett trykk på «Start skift» først) + blinkende kort. Store knapper.
  Henter nye ordre hvert 5. sekund. Det er nok ved dette volumet og enklere enn WebSockets.

## Sikkerhet i fase 2

- Begrens antall bestillinger per IP (Cloudflare Rate Limiting-regel på `/api/orders`).
- Ved spam: legg til Cloudflare Turnstile i kassen (krever CSP-tillegg for `challenges.cloudflare.com`).
- Ingen kortbetaling i fase 2 (betaling ved henting/levering). Betaling på nett (Vipps/kort) er fase 3
  og krever egen avtale og vurdering.
- Persondata slettes automatisk etter 30 dager (cron). Oppdater personvernsiden.
- Skjemaet bruker `fetch` til samme domene, så `form-action 'self'` og `connect-src 'self'` holder.

## Fase 3: menyen i databasen

Når restauranten vil endre menyen selv:

1. Flytt `menu.json` til D1-tabeller med samme struktur og id-er.
2. Rediger i dashbordet.
3. Ved lagring: kall en Cloudflare deploy hook, så bygges den statiske menysiden på nytt (ca. 1 minutt).
   Siden forblir statisk og rask. API-et leser fra D1 direkte.

## Rekkefølge og testing

1. Forarbeid (over)
2. `worker/` med `POST /api/orders` + D1, testet lokalt med `npx wrangler dev`
3. Handlekurv og kasse bak `order.mode: "cart"`, først bare på en test-URL
4. Dashbord + Cloudflare Access
5. SMS og eskalering
6. Prøvedrift: én kveld med ekte bestillinger mens telefonen er hovedkanal
7. Bytt `order.mode` til `cart`

Test alltid: stengt restaurant, for lav sum, ukjent rett, ugyldig telefon, to faner med samme handlekurv,
og at en ordre aldri forsvinner hvis SMS-leverandøren er nede (ordren lagres først, SMS sendes etterpå).
