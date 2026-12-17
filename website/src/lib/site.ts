// Restaurant details live in src/data/*.json so they are changed in one place.
// This file validates that JSON at build time and adds a few derived values.
import { z } from 'astro/zod';
import siteRaw from '../data/site.json';
import hoursRaw from '../data/hours.json';
import deliveryRaw from '../data/delivery.json';
import navRaw from '../data/navigation.json';

const time = z.string().regex(/^\d{2}:\d{2}$/, 'time must be HH:MM');

const siteSchema = z.object({
  demo: z.boolean(),
  url: z.url(),
  name: z.string(),
  tagline: z.string(),
  description: z.string(),
  orgnr: z.string(),
  phone: z.string().regex(/^\+\d+$/, 'phone must be in +4712345678 format'),
  phoneDisplay: z.string(),
  email: z.email(),
  emailIsPlaceholder: z.boolean(),
  address: z.object({
    street: z.string(),
    postalCode: z.string(),
    city: z.string(),
    municipality: z.string(),
    mapsUrl: z.url(),
    geo: z.object({ lat: z.number(), lng: z.number() }),
  }),
  facts: z.array(z.string()),
  payment: z.array(z.string()).min(1),
  order: z.object({
    // external = link to an ordering service, phone = call only, cart = own ordering (phase 2)
    mode: z.enum(['external', 'phone', 'cart']),
    externalUrl: z.url(),
    externalName: z.string(),
  }),
  social: z.object({
    facebook: z.union([z.url(), z.literal('')]),
    instagram: z.union([z.url(), z.literal('')]),
  }),
});

const hoursSchema = z.object({
  timezone: z.string(),
  weekly: z
    .array(z.object({ day: z.string(), open: time, close: time }))
    .length(7, 'weekly must list all seven days, Monday first'),
  exceptions: z.array(
    z.object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      label: z.string(),
      closed: z.boolean().optional(),
      open: time.optional(),
      close: time.optional(),
    }),
  ),
  exceptionsArePlaceholder: z.boolean(),
});

const deliverySchema = z.object({
  minimumOrder: z.number(),
  estimatedMinutes: z.string(),
  zonesArePlaceholder: z.boolean(),
  zones: z.array(z.object({ id: z.string(), name: z.string(), areas: z.string(), fee: z.number() })),
});

const navSchema = z.array(z.object({ label: z.string(), href: z.string() }));

const data = siteSchema.parse(siteRaw);

export const site = {
  ...data,
  telHref: `tel:${data.phone}`,
  mailHref: `mailto:${data.email}`,
  fullAddress: `${data.address.street}, ${data.address.postalCode} ${data.address.city}`,
};

export const hours = hoursSchema.parse(hoursRaw);
export const delivery = deliverySchema.parse(deliveryRaw);
export const navigation = navSchema.parse(navRaw);

/** "13–22:30" style range used in short labels */
export function formatRange(open: string, close: string) {
  const short = (t: string) => (t.endsWith(':00') ? t.slice(0, 2).replace(/^0/, '') : t);
  return `${short(open)}–${short(close)}`;
}

/** True when every day has the same hours, so the site can say "Alle dager 13–22:30". */
export const sameHoursEveryDay = hours.weekly.every(
  (d) => d.open === hours.weekly[0].open && d.close === hours.weekly[0].close,
);

/** "199 kr" with a non-breaking space, so the price never splits across lines */
export const formatKr = (n: number) => `${n.toLocaleString('nb-NO')}\u00a0kr`;
