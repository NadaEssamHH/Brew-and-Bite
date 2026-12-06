import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BEVERAGE_CATEGORIES,
  DEFAULT_EXTRAS,
  DEFAULT_MILKS,
  DEFAULT_PLACEHOLDER_IMAGE,
  DEFAULT_SIZES,
  DEFAULT_SUGAR_LEVELS,
  SEED_MENU_ITEMS,
  VALID_CATEGORIES,
} from '../data/seedMenu.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DATA_DIR = path.resolve(__dirname, '../data');
export const MENU_FILE_PATH = path.join(DATA_DIR, 'menu.json');

/**
 * Compute live catalog KPIs from the menu list.
 */
export function computeCatalogStats(items) {
  const total = items.length;
  const inStock = items.filter((item) => item.available !== false).length;
  const soldOut = items.filter((item) => item.available === false).length;
  const activeSpecials = items.filter((item) => Boolean(item.isDailySpecial)).length;
  return { total, inStock, soldOut, activeSpecials };
}

/**
 * Ensure menu.json exists and is seeded on first run.
 */
export async function ensureMenuFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const content = await fs.readFile(MENU_FILE_PATH, 'utf-8');
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed)) {
      throw new Error('menu.json does not contain an array');
    }
    return parsed.map(normalizeStoredItem);
  } catch (err) {
    if (err.code === 'ENOENT' || err instanceof SyntaxError) {
      const seeded = SEED_MENU_ITEMS.map(normalizeStoredItem);
      await writeMenuItems(seeded);
      return seeded;
    }
    throw err;
  }
}

function normalizeStoredItem(item) {
  return {
    ...item,
    available: item.available !== false,
    popular: Boolean(item.popular),
    isDailySpecial: Boolean(item.isDailySpecial),
    ...(item.specialPrice !== undefined && item.specialPrice !== null
      ? { specialPrice: Number(item.specialPrice) }
      : {}),
    ...(item.specialTagline ? { specialTagline: String(item.specialTagline) } : {}),
  };
}

export async function readMenuItems() {
  return ensureMenuFile();
}

export async function writeMenuItems(items) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(MENU_FILE_PATH, JSON.stringify(items, null, 2), 'utf-8');
}

/**
 * Validate and sanitize incoming item payload for create/update.
 */
export function validateAndBuildItem(payload, existingItem = null) {
  const name = (payload.name ?? existingItem?.name ?? '').toString().trim();
  if (!name) {
    return { error: 'Item name is required.' };
  }

  const category = (payload.category ?? existingItem?.category ?? '').toString().trim();
  if (!VALID_CATEGORIES.includes(category)) {
    return {
      error: `Category must be one of: ${VALID_CATEGORIES.join(', ')}.`,
    };
  }

  const rawPrice = payload.price !== undefined ? Number(payload.price) : existingItem?.price;
  if (!Number.isFinite(rawPrice) || rawPrice < 0) {
    return { error: 'Price must be a valid non-negative number.' };
  }

  const isDailySpecial =
    payload.isDailySpecial !== undefined
      ? Boolean(payload.isDailySpecial)
      : Boolean(existingItem?.isDailySpecial);

  let specialPrice;
  if (payload.specialPrice !== undefined && payload.specialPrice !== null && payload.specialPrice !== '') {
    const parsedSpecial = Number(payload.specialPrice);
    if (!Number.isFinite(parsedSpecial) || parsedSpecial < 0) {
      return { error: 'Special price must be a valid non-negative number.' };
    }
    specialPrice = Math.round(parsedSpecial * 100) / 100;
  } else if (payload.specialPrice === null || payload.specialPrice === '') {
    specialPrice = undefined;
  } else if (isDailySpecial && existingItem?.specialPrice !== undefined) {
    specialPrice = existingItem.specialPrice;
  }

  let specialTagline;
  if (payload.specialTagline !== undefined) {
    const trimmed = String(payload.specialTagline || '').trim();
    specialTagline = trimmed || undefined;
  } else if (isDailySpecial && existingItem?.specialTagline) {
    specialTagline = existingItem.specialTagline;
  }

  const description = (payload.description ?? existingItem?.description ?? '').toString().trim();
  const image =
    (payload.image ?? existingItem?.image ?? '').toString().trim() || DEFAULT_PLACEHOLDER_IMAGE;
  const available =
    payload.available !== undefined
      ? Boolean(payload.available)
      : existingItem
      ? existingItem.available !== false
      : true;
  const popular =
    payload.popular !== undefined ? Boolean(payload.popular) : Boolean(existingItem?.popular);

  const rawPrepTime =
    payload.prepTimeMinutes !== undefined
      ? Number(payload.prepTimeMinutes)
      : existingItem?.prepTimeMinutes;
  const prepTimeMinutes =
    Number.isFinite(rawPrepTime) && rawPrepTime > 0 ? Math.round(rawPrepTime) : undefined;

  const rawCalories =
    payload.calories !== undefined ? Number(payload.calories) : existingItem?.calories;
  const calories =
    Number.isFinite(rawCalories) && rawCalories >= 0 ? Math.round(rawCalories) : undefined;

  const isBeverage = BEVERAGE_CATEGORIES.includes(category);

  const built = {
    id: existingItem?.id || `custom-${Date.now()}`,
    name,
    category,
    price: Math.round(rawPrice * 100) / 100,
    description,
    image,
    popular,
    available,
    isDailySpecial,
    ...(isDailySpecial && specialPrice !== undefined ? { specialPrice } : {}),
    ...(isDailySpecial && specialTagline ? { specialTagline } : {}),
    ...(prepTimeMinutes !== undefined ? { prepTimeMinutes } : {}),
    ...(calories !== undefined ? { calories } : {}),
    sizeOptions: payload.sizeOptions ?? existingItem?.sizeOptions ?? (isBeverage ? DEFAULT_SIZES : undefined),
    milkOptions: payload.milkOptions ?? existingItem?.milkOptions ?? (isBeverage ? DEFAULT_MILKS : undefined),
    sugarOptions:
      payload.sugarOptions ?? existingItem?.sugarOptions ?? (isBeverage ? DEFAULT_SUGAR_LEVELS : undefined),
    extraOptions:
      payload.extraOptions ?? existingItem?.extraOptions ?? (isBeverage ? DEFAULT_EXTRAS : undefined),
  };

  // Strip undefined keys cleanly for JSON persistence
  Object.keys(built).forEach((key) => {
    if (built[key] === undefined) {
      delete built[key];
    }
  });

  return { item: built };
}
