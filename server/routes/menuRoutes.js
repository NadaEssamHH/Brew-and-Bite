import { Router } from 'express';
import {
  computeCatalogStats,
  readMenuItems,
  validateAndBuildItem,
  writeMenuItems,
} from '../services/menuStore.js';

const router = Router();

// GET /api/menu - return all menu items + catalog stats
router.get('/', async (_req, res, next) => {
  try {
    const items = await readMenuItems();
    const stats = computeCatalogStats(items);
    res.json({ items, stats });
  } catch (err) {
    next(err);
  }
});

// POST /api/menu - create a new menu item (FR-15)
router.post('/', async (req, res, next) => {
  try {
    const { item, error } = validateAndBuildItem(req.body || {});
    if (error) {
      return res.status(400).json({ error });
    }

    const items = await readMenuItems();
    const updated = [item, ...items];
    await writeMenuItems(updated);

    return res.status(201).json({
      item,
      stats: computeCatalogStats(updated),
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/menu/:id - update item details, price, description, and daily special fields (FR-15, FR-17, FR-18)
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const items = await readMenuItems();
    const index = items.findIndex((entry) => entry.id === id);

    if (index === -1) {
      return res.status(404).json({ error: `Menu item "${id}" not found.` });
    }

    const { item, error } = validateAndBuildItem(req.body || {}, items[index]);
    if (error) {
      return res.status(400).json({ error });
    }

    const updated = [...items];
    updated[index] = item;
    await writeMenuItems(updated);

    return res.json({
      item,
      stats: computeCatalogStats(updated),
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/menu/:id/availability - toggle in-stock / sold-out status (FR-16)
router.patch('/:id/availability', async (req, res, next) => {
  try {
    const { id } = req.params;
    const items = await readMenuItems();
    const index = items.findIndex((entry) => entry.id === id);

    if (index === -1) {
      return res.status(404).json({ error: `Menu item "${id}" not found.` });
    }

    const current = items[index];
    const nextAvailable =
      typeof req.body?.available === 'boolean' ? req.body.available : !current.available;

    const updatedItem = { ...current, available: nextAvailable };
    const updated = [...items];
    updated[index] = updatedItem;
    await writeMenuItems(updated);

    return res.json({
      item: updatedItem,
      stats: computeCatalogStats(updated),
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/menu/:id - remove an item (FR-15)
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const items = await readMenuItems();
    const exists = items.some((entry) => entry.id === id);

    if (!exists) {
      return res.status(404).json({ error: `Menu item "${id}" not found.` });
    }

    const updated = items.filter((entry) => entry.id !== id);
    await writeMenuItems(updated);

    return res.json({
      deletedId: id,
      stats: computeCatalogStats(updated),
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
