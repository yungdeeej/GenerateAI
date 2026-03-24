import { Router } from 'express';
import db from '../db.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    let query, params;

    if (req.user.role === 'admin') {
      query = `SELECT ga.*, u.full_name as user_name
               FROM generated_ads ga
               JOIN users u ON ga.user_id = u.id
               ORDER BY ga.created_at DESC`;
      params = [];
    } else {
      query = `SELECT ga.*, u.full_name as user_name
               FROM generated_ads ga
               JOIN users u ON ga.user_id = u.id
               WHERE ga.user_id = $1
               ORDER BY ga.created_at DESC`;
      params = [req.user.id];
    }

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('History error:', err);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM generated_ads WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Not found' });
    }

    const ad = result.rows[0];
    if (req.user.role !== 'admin' && ad.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Permission denied' });
    }

    res.json(ad);
  } catch (err) {
    console.error('History detail error:', err);
    res.status(500).json({ error: 'Failed to fetch ad' });
  }
});

export default router;
