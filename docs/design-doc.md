# Mathopen Pizzeria – designdokument for ny nettside

17. desember 2026 · Sebastian

> Nettversjon med diagrammer: https://claude.ai/artifact/Mh1wUANo8UQcHbSpWqy9po

## Mål og målgruppe

Den nye siden skal gjøre det raskest mulig å bestille mat fra Mathopen Pizzeria, uansett om kunden ringer eller bestiller på nett. Den nåværende bestillingstjenesten (GloriaFood) slutter å virke 30. april 2027, så en ny løsning må være klar før det.

**Mål**

- Menyen er det første kunden ser, med riktige priser som er like overalt på siden.
- Ringe eller bestille er alltid ett trykk unna på mobil.
- Menyen, prisene og åpningstidene ligger ett sted og endres ett sted.
- Lave driftskostnader: fase 1 koster i praksis bare domenet.
- Strukturen gjør det mulig å bygge et eget bestillingssystem med dashbord senere, uten å bygge siden på nytt.

**Målgruppe**

| Hvem | Hva de vil | Hvor de er |
| --- | --- | --- |
| Folk i nærområdet som vil ha mat levert i kveld | Se menyen, pris og leveringstid, bestille raskt | På mobilen, ofte fra sofaen |
| Faste kunder | Telefonnummeret, eller bestille det samme som sist | Mobil, ringer ofte |
| Folk som vil spise i restauranten | Åpningstider, adresse, parkering | Google Maps og Google-søk |
| Kunder som i dag bruker Wolt eller Foodora | En grunn til å bestille direkte (lavere pris eller raskere) | Appene |

## Faser

Arbeidet deles i tre faser, slik at pizzeriaet får en ny side raskt og bare betaler for et eget bestillingssystem hvis det lønner seg.

*Diagram: Egen bestilling må være i drift før GloriaFood stopper 30. april 2027 (faser · 3 faser, 2 beslutningspunkter)*

Fase 2 starter bare hvis tallene viser at nok kunder bestiller på nett. Hvis fase 2 ikke er klar før 30. april 2027, kobles fase 1 til en annen ferdig bestillingstjeneste, så nettbestilling aldri stopper.

## Sidestruktur og innhold

Siden har få sider, og menyen er hovedsiden. Alt som har med bestilling å gjøre, samles under /bestill/ slik at fase 2 kan bytte ut innholdet der uten å endre adressene.

| Side | Adresse | Innhold |
| --- | --- | --- |
| Forside | / | Stort matbilde, «Bestill nå» og «Ring 55 93 03 69», åpent/stengt nå, populære retter, leveringsinfo kort, Google-anmeldelser |
| Meny | /meny/ | Hele menyen med kategorier (Pizza, Innbakt, Grill, Burger, Barn, Drikke), allergener, størrelser og priser |
| Bestill | /bestill/ | Fase 1: lenke til bestillingstjenesten eller «Ring og bestill». Fase 2: egen handlekurv og kasse. |
| Levering | /levering/ | Leveringssoner på kart, gebyr per sone, minstebeløp, ca. leveringstid |
| Om oss | /om-oss/ | Restauranten, bordservering, gratis parkering, bilder fra lokalet |
| Kontakt | /kontakt/ | Telefon, e-post, adresse med kart, åpningstider |
| Allergener | /allergener/ | Tabell over allergener per rett (lovkrav for servering) |
| Personvern | /personvern/ | Hva som lagres ved bestilling og hvor lenge |

I fase 2 kommer to adresser til: /bestilling/\<id>/ der kunden følger sin ordre, og et passordbeskyttet dashbord for restauranten på et eget underdomene.

## Visuell retning

Maten skal selge: store, ekte bilder, varme farger og en meny som er like lett å bla i som en app. De beste restaurantsidene i dag har få ord, tydelig handling og små detaljer som føles levende, uten å bli tunge.

**Grep fra de beste restaurantsidene**

- Menyen først: kategorier i en fast linje øverst som følger med når man ruller, og hopper til riktig del.
- Én tydelig handling per skjerm: «Bestill» eller «Ring», aldri fem knapper samtidig.
- Levende status: «Åpent nå – stenger 22:30» eller «Stengt – åpner 13:00», regnet ut fra åpningstidene.
- Store nærbilder av maten, beskjært likt, med mye luft rundt teksten.
- Små, raske bevegelser: bilder som glir inn, en kurv som «hopper» når noe legges til. Slås av for dem som har redusert bevegelse på telefonen.

| Element | Valg | Merknad |
| --- | --- | --- |
| Aksentfarge | Grønn fra logoen (ca. #00B916) | Bare for «Bestill»-knapper og små detaljer. Bekreftes fra logofilen. |
| Mørk | Kullsvart #161412 | Header, footer, tekst |
| Bakgrunn | Varm kremhvit #FBF6EE | Gir en lunere, mer «mat»-følelse enn ren hvit |
| Varm støttefarge | Tomatrød #D9412B, brukt sparsomt | Merker for «sterk», «nyhet» og «populær» |
| Overskrifter | Bricolage Grotesque (fet, litt leken) | Moderne og personlig, gratis og selvhostet |
| Brødtekst | Inter | Lett å lese på små skjermer, også priser og tall |
| Bilder | Ekte bilder av deres egne retter | Det største enkelttiltaket. En halv dag med fotografering gir bilder til hele siden. Demoen bruker tydelig merkede eksempelbilder. |
| Former | Avrundede hjørner (12–16 px), myke skygger kun på kort som kan trykkes | Moderne app-følelse |

## Komponenter og layout

Siden lages for en mobil på 375 px først. På mobil skal kunden kunne gå fra forsiden til en ferdig kurv med tommelen alene.

| Komponent | Oppførsel |
| --- | --- |
| Header | Logo, «Åpent nå»-merke og «Ring»-ikon. Meny-knapp på mobil, vanlig meny på PC. |
| Hero | Ett stort matbilde, kort slagord, «Bestill nå» og «Se menyen». Bildet lastes først og er under 150 KB. |
| Kategori-linje | Fast øverst på menysiden, kan dras sidelengs, markerer kategorien man er i. |
| Rett-kort | Bilde, navn, kort beskrivelse, pris (liten / stor), merker (sterk, vegetar, populær), allergen-ikon. I fase 2 også «Legg til». |
| Rett-detalj | Panel som glir opp fra bunnen på mobil: størrelse, ekstra fyll, «uten løk», antall. Brukes først i fase 2. |
| Fast bunnlinje (mobil) | Fase 1: «Ring» og «Bestill». Fase 2: blir til handlekurven («3 varer – 547 kr – Til kassen»). Skjules når de samme knappene allerede er på skjermen. |
| Levering-kort | Kart med soner i ulike farger, gebyr og minstebeløp. Fase 2: kunden skriver adressen og ser gebyret med en gang. |
| Anmeldelser | Utvalgte Google-anmeldelser med stjerner, kopiert inn for hånd (ingen tunge innbygde widgets). |
| Footer | Adresse, telefon, e-post, åpningstider, sosiale lenker som virker, org.nr. |

Avstander følger et 8 px-rutenett, innholdet er maks ca. 1200 px bredt, og alle knapper er minst 44 × 44 px.

## Menydata som én kilde

Hele menyen, prisene, leveringssonene og åpningstidene ligger i datafiler, ikke i sidene. Menysiden, forsiden, allergentabellen og senere bestillingssystemet leser alle fra de samme filene, så prisene kan aldri sprike slik de gjør i dag (f.eks. Calamma 199 kr på menysiden og 209 kr i bestillingen).

| Fil | Innhold |
| --- | --- |
| `site.json` | Navn, adresse, telefon, e-post, sosiale lenker, org.nr. |
| `hours.json` | Åpningstider per ukedag, unntak (jul, helligdager), egen tid for levering hvis den er annerledes |
| `menu.json` | Kategorier og retter med priser, størrelser, tillegg og allergener |
| `delivery.json` | Leveringssoner (postnummer eller kart-område), gebyr, minstebeløp, ca. leveringstid |

Eksempel på én rett i `menu.json`:

```json
{
  "id": "calamma",
  "number": 33,
  "category": "innbakt",
  "name": "Calamma",
  "description": "Tomatsaus, ost, lammekjøtt",
  "sizes": [{ "id": "normal", "label": "Normal", "price": 209 }],
  "options": [{ "group": "Ekstra", "items": [{ "id": "ost", "label": "Ekstra ost", "price": 20 }] }],
  "allergens": ["gluten", "melk"],
  "tags": ["populær"],
  "image": "calamma",
  "available": true
}
```

Hver rett og hvert valg har en fast `id`. I fase 2 sender handlekurven bare id-er til backend, og backend regner ut prisen fra den samme filen. Kunden kan derfor ikke endre prisen i nettleseren. Senere kan dataene flyttes til databasen og redigeres i dashbordet, med samme struktur.

## Arkitektur

Fase 1 er en ren statisk side, samme oppsett som Riple Maskin: Astro, datafiler og Cloudflare. Fase 2 legger nye deler ved siden av, i stedet for å bygge om siden.

*Diagram: Fase 2 legger API, database og dashbord ved siden av den statiske siden (arkitektur · fase 1 heltrukket, fase 2 stiplet)*

| Del | Fase 1 | Fase 2 | Kostnad |
| --- | --- | --- | --- |
| Nettside | Astro, statiske filer på Cloudflare Workers | Samme, men /bestill/ får handlekurv (litt JavaScript) | Gratis |
| API | – | Cloudflare Worker: tar imot bestilling, sjekker regler, regner pris | Gratis til ca. 100 000 kall/dag |
| Database | – | Cloudflare D1 (SQLite): ordre, status, senere meny | Gratis i denne størrelsen |
| Dashbord | – | Egen side på eget underdomene, innlogging, oppdateres live | Gratis |
| Varsling | – | Lyd på dashbord, SMS via en norsk SMS-tjeneste | Ca. 0,5 kr per SMS |
| Domene | mathopenpizzeria.no (har de allerede) | Samme | Ca. 150 kr/år |

Viktige valg for å holde dørene åpne:

- Siden og API-et deler samme datafiler, så prisene alltid er like.
- All bestillingslogikk ligger på serveren. Nettleseren sender bare id-er og antall.
- Bestilling kan slås av med én bryter. Da viser siden «Ring og bestill», så en feil aldri stopper salget.

## Bestillingsflyt (fase 2)

En bestilling skal aldri bli liggende ubesvart: kjøkkenet varsles til noen svarer, og kunden får alltid beskjed.

*Diagram: Kjøkkenet varsles til noen svarer, og kunden får alltid svar (bestillingsflyt · kunde, system, kjøkken)*

| Status | Hvem endrer | Kunden ser |
| --- | --- | --- |
| Ny | System, når bestillingen er godkjent av reglene | «Mottatt, venter på restauranten» |
| Godtatt | Kjøkken, med anslått tid | «Klar ca. 18:45» + SMS |
| Avvist | Kjøkken, med grunn | «Beklager, ring oss» + SMS |
| Klar / sendt | Kjøkken | «Klar for henting» eller «På vei» |
| Fullført | Kjøkken eller automatisk etter noen timer | – |

Hvor lenge systemet venter før SMS til eier, avtales med pizzeriaet.

## SEO, ytelse og tilgjengelighet

For en pizzeria betyr lokale søk mest: «pizza Mathopen», «pizza levering Fana», «pizzeria Bergen sør». Grunnmuren legges i fase 1.

**SEO**

- `lang="nb"`, egen tittel og beskrivelse per side, én H1 per side.
- Strukturert data for restaurant (Restaurant med `servesCuisine`, `hasMenu`, åpningstider, adresse, telefon), og menyen som strukturert data, laget fra `menu.json`.
- Menyen som vanlig tekst på siden, ikke som bilde eller inne i en ekstern tjeneste, så Google kan lese den.
- Google-bedriftsprofil med samme navn, adresse og telefon, og lenke til /meny/ og /bestill/.
- Fiks e-postadressen (i dag oppgis et domene som ikke finnes).

**Ytelse**

| Mål | Krav |
| --- | --- |
| Forsiden på mobil | Under 500 KB |
| Largest Contentful Paint (mobil, 4G) | Under 2,5 s |
| Lighthouse (alle fire) | 95 eller høyere |
| JavaScript i fase 1 | Bare for meny-knapp, åpent/stengt-merke og kategori-linjen |

**Tilgjengelighet**

- WCAG 2.1 AA: kontrast, tastatur, skjermleser, og zoom tillatt (sperret i dag).
- Allergener som tekst, ikke bare ikoner.
- Bevegelse slås av når telefonen ber om redusert bevegelse.

## Åpne spørsmål til pizzeriaet

- [ ] Hvor mange bestillinger kommer via nettsiden per uke, og hvor mange via telefon og Wolt/Foodora? (GloriaFood har statistikk.)
- [ ] Vet dere at GloriaFood slutter 30. april 2027?
- [ ] Hvilke priser er riktige: menysiden eller bestillingssystemet?
- [ ] Hvilke leveringssoner og gebyrer gjelder nå (siden sier 55/79/99 kr, bestillingen 69/79/110/119 kr)?
- [ ] Hvilken e-postadresse bruker dere faktisk?
- [ ] Ønsker dere betaling på nett (Vipps/kort), eller fortsatt ved levering og henting?
- [ ] Hvem tar imot bestillinger i dag, og på hvilken enhet (nettbrett, telefon, skriver)?
- [ ] Har dere egne bilder av rettene, eller kan vi ta bilder en ettermiddag?
- [ ] Har dere allergenliste for alle retter?
- [ ] Logo i original (SVG eller høy oppløsning)?
- [ ] Er dere på Wolt eller Foodora, og hvor mye betaler dere i provisjon?
