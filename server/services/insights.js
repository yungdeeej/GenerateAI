import db from '../db.js';

function average(arr) {
  if (arr.length === 0) return null;
  return arr.reduce((sum, v) => sum + Number(v), 0) / arr.length;
}

export async function recalculateInsights(collegeId, program) {
  const uploads = await db.query(
    `SELECT ctr, cpl, headline, performance_tag FROM ad_uploads
     WHERE college_id = $1 AND program = $2 AND ctr IS NOT NULL`,
    [collegeId, program]
  );

  if (uploads.rows.length === 0) return;

  const avgCtr = average(uploads.rows.map(r => r.ctr));
  const avgCpl = average(uploads.rows.map(r => r.cpl).filter(Boolean));

  const highPerformers = uploads.rows
    .filter(r => r.performance_tag === 'high' || r.ctr > avgCtr * 1.2)
    .map(r => r.headline)
    .filter(Boolean)
    .slice(0, 5);

  await db.query(`
    INSERT INTO performance_insights (college_id, program, avg_ctr, avg_cpl, top_hooks, upload_count, last_updated)
    VALUES ($1, $2, $3, $4, $5, $6, NOW())
    ON CONFLICT (college_id, program) DO UPDATE SET
      avg_ctr = $3, avg_cpl = $4, top_hooks = $5, upload_count = $6, last_updated = NOW()
  `, [collegeId, program, avgCtr, avgCpl, highPerformers, uploads.rows.length]);
}
