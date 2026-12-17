# Beslutninger

Valg som er tatt underveis, og hvorfor. Nyeste øverst. Legg til en rad når du tar et valg som
noen senere kan lure på eller ville «rydde bort».

| Dato | Beslutning | Hvorfor | Konsekvens |
| --- | --- | --- | --- |
| 2026-12-17 | CSP slått på via Astro (`security.csp`) | Blokkerer skript fra andre domener og XSS. Gratis å ha fra start, dyrt å legge til senere. | Ingen inline `style`/`onclick`. Eksterne tjenester må legges til i `astro.config.mjs`. |
| 2026-12-17 | Sonefarger som CSS-klasser (`.zone-1` …) i stedet for inline `style` | Krav fra CSP | Femte sone krever en ny CSS-klasse |
| 2026-12-17 | Markdown-utheving (Shiki) slått av | Siden har ingen kodeblokker, og Shiki bruker inline stiler som CSP blokkerer | Ingen |
| 2026-12-17 | Sikkerhetsheadere i `public/_headers` | `frame-ancestors` virker bare som header, ikke i `<meta>` | Gjelder bare på Cloudflare, ikke i `npm run preview` |
| 2026-12-17 | Mobilmenyen gjør resten av siden `inert` | WCAG: tastatur- og skjermleserbrukere skal ikke havne bak menyen | – |
| 2026-12-17 | Priser med hardt mellomrom (`formatKr`) | «69» og «kr» havnet på hver sin linje på mobil | Bruk alltid `formatKr`, aldri `${pris} kr` |
| 2026-12-17 | Bildet øverst på forsiden bare i WebP | AVIF tok 0,7 s å pakke ut på mobil og frøs siden (Lighthouse 81 → 99) | Andre bilder bruker fortsatt AVIF + WebP |
| 2026-12-17 | Logogrønn brukt som bakgrunn med svart tekst, aldri som tekst på lyst | `#00b916` har 2,6:1 kontrast mot hvitt, under kravet 4,5:1 | Grønne knapper har mørk tekst |
| 2026-12-17 | Ingen bilder per rett i menyen | Ingen egne bilder finnes. Stockbilder av feil retter villeder. | `image`-feltet i `menu.json` er klart når bildene kommer |
| 2026-12-17 | Priser fra menysiden, ikke fra GloriaFood | Menysiden har alle retter. De to kildene er uenige (f.eks. Calamma 199/209). | `pricesArePlaceholder: true` til kunden har bekreftet |
| 2026-12-17 | Åpent/stengt regnes ut i nettleseren | Siden er statisk. Regnet ved bygging ville merket vært utdatert. | Uten JavaScript vises vanlige åpningstider |
| 2026-12-17 | All bestilling går via `/bestill/`, ikke direkte til ekstern tjeneste | Fase 2 kan bytte innholdet der uten å endre knapper eller lenker | Ett ekstra klikk i fase 1 |
| 2026-12-17 | Data i JSON med Zod-sjekk i stedet for CMS | Gratis, ingen innlogging å vedlikeholde, feil stopper bygget | Endringer krever en commit (eller et CMS senere) |
| 2026-12-17 | Astro + Cloudflare Workers, samme oppsett som Riple Maskin | Gratis hosting, rask statisk side, kan få API i samme Worker i fase 2 | – |
