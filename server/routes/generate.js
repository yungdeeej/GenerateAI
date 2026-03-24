import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../db.js';
import { BRANDS, FUNNEL_STAGES, AD_FORMATS } from '../config/brands.js';
import { runResearch, generateCopy, regenerateVariant } from '../services/claude.js';
import { generateImages } from '../services/fal.js';

const router = Router();

// In-memory generation state (single-server deployment)
const generations = new Map();

// Start generation
router.post('/', async (req, res) => {
  const { collegeId, program, funnelStage, adFormat, additionalContext, referenceAdIds } = req.body;

  if (!collegeId || !program || !funnelStage || !adFormat) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const brand = BRANDS[collegeId];
  if (!brand) {
    return res.status(400).json({ error: 'Invalid college ID' });
  }

  const generationId = uuidv4();
  generations.set(generationId, {
    steps: [],
    result: null,
    error: null,
    clients: [],
  });

  res.json({ generationId });

  // Run pipeline asynchronously
  runPipeline(generationId, req.user, { collegeId, program, funnelStage, adFormat, additionalContext, referenceAdIds, brand });
});

// SSE stream for generation progress
router.get('/:generationId/stream', (req, res) => {
  const gen = generations.get(req.params.generationId);
  if (!gen) {
    return res.status(404).json({ error: 'Generation not found' });
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });

  // Send any already-completed steps
  for (const step of gen.steps) {
    res.write(`data: ${JSON.stringify(step)}\n\n`);
  }

  if (gen.error) {
    res.write(`data: ${JSON.stringify({ step: 0, status: 'error', message: gen.error })}\n\n`);
    res.end();
    return;
  }

  if (gen.result) {
    res.end();
    return;
  }

  // Add client for future events
  gen.clients.push(res);

  req.on('close', () => {
    const idx = gen.clients.indexOf(res);
    if (idx > -1) gen.clients.splice(idx, 1);
  });
});

function emitStep(generationId, stepData) {
  const gen = generations.get(generationId);
  if (!gen) return;

  gen.steps.push(stepData);
  for (const client of gen.clients) {
    client.write(`data: ${JSON.stringify(stepData)}\n\n`);
  }
}

async function runPipeline(generationId, user, params) {
  const { collegeId, program, funnelStage, adFormat, additionalContext, referenceAdIds, brand } = params;
  const gen = generations.get(generationId);

  try {
    // STEP 1 — Load Context
    let referenceAds = [];
    if (referenceAdIds && referenceAdIds.length > 0) {
      const result = await db.query(
        'SELECT * FROM ad_uploads WHERE id = ANY($1) ORDER BY ctr DESC NULLS LAST',
        [referenceAdIds]
      );
      referenceAds = result.rows;
    }

    const insightsResult = await db.query(
      'SELECT * FROM performance_insights WHERE college_id = $1 AND program = $2',
      [collegeId, program]
    );
    const insights = insightsResult.rows[0] || null;

    emitStep(generationId, { step: 1, status: 'complete', message: 'Brand profile loaded' });

    // STEP 2 — Research Phase
    emitStep(generationId, { step: 2, status: 'in_progress', message: 'Researching market trends...' });

    const funnelObj = FUNNEL_STAGES.find(f => f.value === funnelStage);
    const formatObj = AD_FORMATS.find(f => f.value === adFormat);

    const researchSummary = await runResearch(brand, program, funnelStage, adFormat);

    emitStep(generationId, {
      step: 2, status: 'complete', message: 'Market research complete',
      data: { researchSummary }
    });

    // STEP 3 — Copy Generation
    emitStep(generationId, { step: 3, status: 'in_progress', message: 'Generating ad copy...' });

    let variants = await generateCopy(
      brand, program, funnelStage, funnelObj?.description || '',
      adFormat, researchSummary, referenceAds, insights, additionalContext
    );

    emitStep(generationId, {
      step: 3, status: 'complete', message: 'Ad copy generated',
      data: { variants }
    });

    // STEP 4 — Image Generation
    if (adFormat !== 'video_script') {
      emitStep(generationId, { step: 4, status: 'in_progress', message: 'Generating images...' });

      variants = await generateImages(variants, adFormat, (completed, total) => {
        emitStep(generationId, {
          step: 4, status: 'progress',
          message: `Generating image ${completed} of ${total}...`
        });
      });

      emitStep(generationId, { step: 4, status: 'complete', message: 'Images generated' });
    } else {
      emitStep(generationId, { step: 4, status: 'complete', message: 'Video script — no images needed' });
    }

    // STEP 5 — Save & Return
    const saveResult = await db.query(
      `INSERT INTO generated_ads (user_id, college_id, program, funnel_stage, ad_format, additional_context, research_summary, variants)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      [user.id, collegeId, program, funnelStage, adFormat, additionalContext || null, researchSummary, JSON.stringify(variants)]
    );

    const result = {
      id: saveResult.rows[0].id,
      collegeId, program, funnelStage, adFormat,
      researchSummary,
      variants,
    };

    gen.result = result;

    emitStep(generationId, {
      step: 5, status: 'complete', message: 'Package ready',
      data: { generatedAdId: result.id, ...result }
    });

    // Close all SSE connections
    for (const client of gen.clients) {
      client.end();
    }
    gen.clients = [];

    // Clean up after 10 minutes
    setTimeout(() => generations.delete(generationId), 10 * 60 * 1000);

  } catch (err) {
    console.error('Generation pipeline error:', err);
    gen.error = err.message;
    emitStep(generationId, { step: 0, status: 'error', message: err.message });
    for (const client of gen.clients) {
      client.end();
    }
    gen.clients = [];
  }
}

// Regenerate single variant
router.post('/:id/variant/:variantIndex/regenerate', async (req, res) => {
  try {
    const { id, variantIndex } = req.params;
    const { direction } = req.body;
    const idx = parseInt(variantIndex);

    const adResult = await db.query('SELECT * FROM generated_ads WHERE id = $1', [id]);
    if (adResult.rows.length === 0) {
      return res.status(404).json({ error: 'Generated ad not found' });
    }

    const ad = adResult.rows[0];
    const variants = ad.variants;

    if (idx < 0 || idx >= variants.length) {
      return res.status(400).json({ error: 'Invalid variant index' });
    }

    const brand = BRANDS[ad.college_id];
    const funnelObj = FUNNEL_STAGES.find(f => f.value === ad.funnel_stage);

    // Regenerate copy
    let newVariant = await regenerateVariant(
      brand, ad.program, ad.funnel_stage, funnelObj?.description || '',
      ad.ad_format, ad.research_summary, variants[idx], direction
    );

    // Regenerate images if needed
    if (ad.ad_format !== 'video_script' && newVariant.imagePrompt) {
      const [withImages] = await generateImages([newVariant], ad.ad_format);
      newVariant = withImages;
    }

    // Update in DB
    variants[idx] = newVariant;
    await db.query('UPDATE generated_ads SET variants = $1 WHERE id = $2', [JSON.stringify(variants), id]);

    res.json({ variant: newVariant });
  } catch (err) {
    console.error('Regenerate variant error:', err);
    res.status(500).json({ error: 'Regeneration failed: ' + err.message });
  }
});

export default router;
