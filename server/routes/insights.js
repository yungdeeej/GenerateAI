import { Router } from 'express';
import db from '../db.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { collegeId, program } = req.query;

    if (!collegeId || !program) {
      return res.status(400).json({ error: 'collegeId and program are required' });
    }

    const result = await db.query(
      'SELECT * FROM performance_insights WHERE college_id = $1 AND program = $2',
      [collegeId, program]
    );

    if (result.rows.length === 0) {
      return res.json(null);
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Insights error:', err);
    res.status(500).json({ error: 'Failed to fetch insights' });
  }
});

export default router;
