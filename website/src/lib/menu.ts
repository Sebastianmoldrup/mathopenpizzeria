// The whole menu lives in src/data/menu.json. The menu page, the front page,
// the allergen table and (later) the ordering backend all read from it,
// so a price is only ever written in one place.
import { z } from 'astro/zod';
import raw from '../data/menu.json';

export const ALLERGENS = {
  gluten: 'Gluten',
  melk: 'Melk',
  egg: 'Egg',
  fisk: 'Fisk',
  skalldyr: 'Skalldyr',
  bloetdyr: 'Bløtdyr',
  noetter: 'Nøtter',
  peanotter: 'Peanøtter',
  soya: 'Soya',
  selleri: 'Selleri',
  sennep: 'Sennep',
  sesam: 'Sesam',
  sulfitt: 'Sulfitt',
  lupin: 'Lupin',
} as const;

export const TAGS = {
  sterk: 'Sterk',
  vegetar: 'Vegetar',
  glutenfri: 'Glutenfri',
  husets: 'Husets',
  nyhet: 'Nyhet',
} as const;

const allergen = z.enum(Object.keys(ALLERGENS) as [keyof typeof ALLERGENS]);
const tag = z.enum(Object.keys(TAGS) as [keyof typeof TAGS]);

const sizeSchema = z.object({
  id: z.string(),
  /** Empty when the dish only comes in one size */
  label: z.string(),
  price: z.number().int().positive(),
});

const itemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'id must be lowercase-with-dashes'),
  name: z.string(),
  description: z.string().optional(),
  /** Empty = price not set yet, shown as "Spør oss" */
  sizes: z.array(sizeSchema),
  allergens: z.array(allergen),
  tags: z.array(tag).optional(),
  featured: z.boolean().optional(),
  image: z.string().optional(),
  available: z.boolean(),
});

const menuSchema = z.object({
  note: z.string(),
  pricesArePlaceholder: z.boolean(),
  categories: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      intro: z.string().optional(),
      items: z.array(itemSchema).min(1),
    }),
  ),
});

export const menu = menuSchema.parse(raw);

const ids = menu.categories.flatMap((c) => c.items.map((i) => i.id));
const dupe = ids.find((id, i) => ids.indexOf(id) !== i);
if (dupe) throw new Error(`menu.json: dish id "${dupe}" is used twice`);

export type MenuItem = z.infer<typeof itemSchema>;
export type MenuCategory = (typeof menu.categories)[number];

export const allItems = menu.categories.flatMap((c) =>
  c.items.map((item) => ({ ...item, category: c.id })),
);
export const featuredItems = allItems.filter((i) => i.featured && i.available);

/** "Fra 179 kr" for the cheapest size */
export function lowestPrice(item: MenuItem) {
  return item.sizes.length ? Math.min(...item.sizes.map((s) => s.price)) : null;
}
