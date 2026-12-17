# Vanlige endringer

Oppskrifter for det som oftest skal endres. Kjør alltid `npm run build` etterpå: bygget stopper
med en forklaring hvis noe er feil i dataene.

## Meny og priser

**Endre pris eller beskrivelse:** finn retten i `src/data/menu.json` og endre `price` eller `description`.
Menysiden, forsiden og (i fase 2) bestillingen oppdateres samtidig.

**Ny rett:** legg til et objekt i riktig kategori. `id` må være unik, med små bokstaver og bindestrek
(`ny-pizza`). Bygget stopper hvis id-en finnes fra før.

**Skjule en rett midlertidig:** `"available": false`. Ikke slett den, id-en kan være i bruk i lenker eller ordre.

**Ny kategori:** legg til `{ "id": "salat", "name": "Salat", "items": [...] }` i `categories`.
Den dukker opp i kategorilinjen og menyen automatisk. Vil du ha den i den grønne stripen på forsiden,
legg ordet til i `home.json` → `ticker`.

**Vise en rett under «Favorittene» på forsiden:** `"featured": true`. Seks fungerer best (to rader à tre).

**Nytt merke (tag):** legg nøkkel og tekst til i `TAGS` i `src/lib/menu.ts`, og gi den farge med
`.tag--nokkel` i `src/styles/global.css`. Husk kontrast (se sikkerhet-og-kvalitet.md).

**Allergener:** fyll inn `"allergens": ["gluten", "melk"]` per rett. Gyldige verdier står i `ALLERGENS`
i `src/lib/menu.ts`. Allergensiden bytter fra «Oversikten kommer» til tabell så snart én rett har allergener.

## Åpningstider

`src/data/hours.json`:

- `weekly`: nøyaktig sju dager, mandag først, klokkeslett som `"13:00"`.
- `exceptions`: helligdager og unntak. `"closed": true` for stengt, eller `open`/`close` for andre tider.
  Unntak som har passert, vises ikke. Åpent/stengt-merket bruker unntakene automatisk.
- Har ulike dager ulike tider, viser footer og forside full liste i stedet for «Alle dager».

Merk: siden bygges statisk. Unntakslisten på kontaktsiden filtreres når siden bygges, så bygg på nytt
etter at et unntak har passert (Cloudflare bygger ved hver push).

## Levering

`src/data/delivery.json`: endre `fee`, `areas`, `minimumOrder` og `estimatedMinutes` fritt.

**Femte sone:** fargene og størrelsene på ringene står i CSS i `src/pages/levering.astro`
(`.zone-1` til `.zone-4`). Legg til `.zone-5` og juster `--s` (størrelsen) på alle, ellers får den nye
sonen ingen farge. Inline `style` kan ikke brukes på grunn av CSP.

## Kontaktinfo, adresse, sosiale medier

`src/data/site.json`. Telefon lagres som `+4755930369` (brukes i lenker) og vises som `phoneDisplay`.
Sosiale lenker: fyll inn `facebook`/`instagram`, så vises ikonene i footeren. Tom streng skjuler dem.

## Bestillingsmåte

`site.json` → `order.mode`:

| Verdi | Effekt på `/bestill/` |
| --- | --- |
| `external` | «Bestill på nett» lenker til `order.externalUrl`, pluss «Ring og bestill» |
| `phone` | Bare «Ring og bestill» |
| `cart` | Reservert for fase 2 (egen handlekurv). Ikke laget ennå. |

Alle «Bestill»-knapper på siden går til `/bestill/`, så bare den siden må endres.

## Ny side

1. Lag `src/pages/navn.astro`:
   ```astro
   ---
   import BaseLayout from '../layouts/BaseLayout.astro';
   import PageHeader from '../components/PageHeader.astro';
   ---
   <BaseLayout title="Tittel" description="Én setning for Google, ca. 150 tegn.">
     <PageHeader eyebrow="Liten overskrift" title="Tittel" lead="Ingress." />
     <section class="wrap section">…</section>
   </BaseLayout>
   ```
2. Vil du ha den i menyen: legg den til i `src/data/navigation.json`.
3. Sitemap oppdateres automatisk. Adressen blir `/navn/` (med skråstrek til slutt).

## Bilder

- Legg bildet i `src/assets/images/` og bruk filnavnet uten endelse: `<Photo name="calamma" alt="…" />`.
- Astro lager AVIF og WebP i flere størrelser. Last opp originalen (gjerne 2000 px bred), ikke en komprimert versjon.
- Skriv alltid en `alt`-tekst som beskriver bildet. Rent pyntebilde: `alt=""`.
- Bildet øverst på forsiden bruker bare WebP (`formats={['webp']}`), se beslutninger.md.
- I demo vises «Eksempelbilde». Bruk `badge={false}` på egne bilder eller sett `demo: false`.

## Farger, skrift og form

Alle tokens står øverst i `src/styles/global.css` (`--c-green`, `--c-ink`, `--radius` osv.).
Endrer du en farge der, endres den overalt.

- Logogrønn (`--c-green`) har for lav kontrast mot hvitt. Bruk den som bakgrunn med mørk tekst,
  eller som tekst på mørk bakgrunn. Aldri grønn tekst på lys bakgrunn.
- Skriftene er selvhostet via `@fontsource-variable`. Ny skrift: `npm install @fontsource-variable/navn`,
  importer i `global.css` og endre `--f-display` eller `--f-body`. Ikke bruk Google Fonts-lenker (blokkeres av CSP).

## Små verktøy i markupen

| Attributt / klasse | Effekt |
| --- | --- |
| `data-reveal` | Elementet glir inn når det kommer på skjermen |
| `data-hides-callbar` | Bestillingslinjen på mobil skjules mens dette elementet er synlig. Sett på knapper som allerede gjør det samme. |
| `.btn`, `.btn--green`, `.btn--light`, `.btn--ghost`, `.btn--sm` | Knapper |
| `.wrap`, `.section`, `.eyebrow`, `.lead`, `.tag` | Layout og typografi |

**Nytt ikon:** importer det fra `lucide-static` i `src/components/Icon.astro` og legg det til i `icons`.
Se navnene på [lucide.dev](https://lucide.dev/icons/).

## Legge til noe fra en annen nettside

Kart, video, bestillingswidget, analyse, chat osv. blokkeres av CSP til adressen er lagt inn.
Se «Legge til eksterne tjenester» i [sikkerhet-og-kvalitet.md](sikkerhet-og-kvalitet.md).
