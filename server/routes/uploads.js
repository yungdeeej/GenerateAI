import { Router } from 'express';
import db from '../db.js';
import { recalculateInsights } from '../services/insights.js';

const router = Router();

// Upload a reference ad
router.post('/', async (req, res) => {
  try {
    const {
      collegeId, program, imageData, imageMime,
      headline, primaryText, cta, ctr, cpl,
      performanceTag, notes
    } = req.body;

    if (!collegeId || !program) {
      return res.status(400).json({ error: 'College and program are required' });
    }

    const result = await db.query(
      `INSERT INTO ad_uploads (user_id, college_id, program, image_data, image_mime, headline, primary_text, cta, ctr, cpl, performance_tag, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [req.user.id, collegeId, program, imageData || null, imageMime || null,
       headline || null, primaryText || null, cta || null,
       ctr || null, cpl || null, performanceTag || null, notes || null]
    );

    // Recalculate insights asynchronously
    recalculateInsights(collegeId, program).catch(err =>
      console.error('Insights recalculation error:', err)
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Upload failed' });
  }
});

// Get uploads, optionally filtered
router.get('/', async (req, res) => {
  try {
    const { collegeId, program } = req.query;
    let query = 'SELECT id, user_id, college_id, program, image_mime, headline, primary_text, cta, ctr, cpl, performance_tag, notes, created_at FROM ad_uploads';
    const params = [];
    const conditions = [];

    if (collegeId) {
      params.push(collegeId);
      conditions.push(`college_id = $${params.length}`);
    }
    if (program) {
      params.push(program);
      conditions.push(`program = $${params.length}`);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY created_at DESC';

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Fetch uploads error:', err);
    res.status(500).json({ error: 'Failed to fetch uploads' });
  }
});

// Get single upload with image data
router.get('/:id', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM ad_uploads WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Upload not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Fetch upload error:', err);
    res.status(500).json({ error: 'Failed to fetch upload' });
  }
});

// Delete upload
router.delete('/:id', async (req, res) => {
  try {
    const upload = await db.query('SELECT user_id, college_id, program FROM ad_uploads WHERE id = $1', [req.params.id]);
    if (upload.rows.length === 0) {
      return res.status(404).json({ error: 'Upload not found' });
    }

    // Admin can delete any, members can only delete own
    if (req.user.role !== 'admin' && upload.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'Permission denied' });
    }

    const { college_id, program } = upload.rows[0];
    await db.query('DELETE FROM ad_uploads WHERE id = $1', [req.params.id]);

    // Recalculate insights
    recalculateInsights(college_id, program).catch(err =>
      console.error('Insights recalculation error:', err)
    );

    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ error: 'Delete failed' });
  }
});

export default router;
