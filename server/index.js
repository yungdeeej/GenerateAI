import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { initDB } from './db.js';
import { authMiddleware } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import uploadRoutes from './routes/uploads.js';
import generateRoutes from './routes/generate.js';
import historyRoutes from './routes/history.js';
import insightsRoutes from './routes/insights.js';
import archiver from 'archiver';
import db from './db.js';

const app = express();
const PORT = 3001;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '50mb' }));
app.use(cookieParser());

// Public routes
app.use('/api/auth', authRoutes);

// Protected routes
app.use('/api/uploads', authMiddleware, uploadRoutes);
app.use('/api/generate', authMiddleware, generateRoutes);
app.use('/api/history', authMiddleware, historyRoutes);
app.use('/api/insights', authMiddleware, insightsRoutes);

// Export ZIP endpoint
app.get('/api/export/:id', authMiddleware, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM generated_ads WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Not found' });
    }

    const ad = result.rows[0];
    if (req.user.role !== 'admin' && ad.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Permission denied' });
    }

    const variants = ad.variants;

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="eduad-${ad.college_id}-${ad.program.replace(/\s+/g, '-')}-${ad.id}.zip"`);

    const archive = archiver('zip', { zlib: { level: 9 } });
    archive.pipe(res);

    // Add brief.txt
    let brief = `EduAd Studio — Ad Package\n`;
    brief += `========================\n\n`;
    brief += `College: ${ad.college_id}\n`;
    brief += `Program: ${ad.program}\n`;
    brief += `Funnel Stage: ${ad.funnel_stage}\n`;
    brief += `Ad Format: ${ad.ad_format}\n`;
    brief += `Generated: ${ad.created_at}\n\n`;
    brief += `--- RESEARCH SUMMARY ---\n\n${ad.research_summary || 'N/A'}\n\n`;

    variants.forEach((v, i) => {
      brief += `--- VARIANT ${i + 1}: ${v.angle} ---\n`;
      brief += `Headline: ${v.headline}\n`;
      brief += `Primary Text: ${v.primaryText}\n`;
      brief += `Description: ${v.description}\n`;
      brief += `CTA: ${v.cta}\n`;
      brief += `Rationale: ${v.rationale}\n`;
      brief += `Image Brief: ${v.imageBrief}\n\n`;
    });

    archive.append(brief, { name: 'brief.txt' });

    // Add image URLs as a reference file (actual download would need fetching)
    let imageRef = 'Image URLs\n==========\n\n';
    variants.forEach((v, i) => {
      if (v.images) {
        Object.entries(v.images).forEach(([key, val]) => {
          if (key !== 'error' && val) {
            imageRef += `Variant ${i + 1} (${key}): ${val}\n`;
          }
        });
      }
    });
    archive.append(imageRef, { name: 'image-urls.txt' });

    await archive.finalize();
  } catch (err) {
    console.error('Export error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Export failed' });
    }
  }
});

async function start() {
  try {
    await initDB();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
