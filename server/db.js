import pg from 'pg';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        full_name TEXT NOT NULL,
        role TEXT CHECK (role IN ('admin', 'member')) DEFAULT 'member',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS ad_uploads (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        college_id TEXT NOT NULL,
        program TEXT NOT NULL,
        image_data TEXT,
        image_mime TEXT,
        headline TEXT,
        primary_text TEXT,
        cta TEXT,
        ctr NUMERIC,
        cpl NUMERIC,
        performance_tag TEXT CHECK (performance_tag IN ('high', 'medium', 'low')),
        notes TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS generated_ads (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        college_id TEXT NOT NULL,
        program TEXT NOT NULL,
        funnel_stage TEXT NOT NULL,
        ad_format TEXT NOT NULL,
        additional_context TEXT,
        research_summary TEXT,
        variants JSONB NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS performance_insights (
        id SERIAL PRIMARY KEY,
        college_id TEXT NOT NULL,
        program TEXT NOT NULL,
        avg_ctr NUMERIC,
        avg_cpl NUMERIC,
        best_angle TEXT,
        top_hooks TEXT[],
        upload_count INTEGER DEFAULT 0,
        last_updated TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(college_id, program)
      );
    `);
    console.log('Database tables initialized');
  } finally {
    client.release();
  }
}

export default pool;
