import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function runResearch(brand, program, funnelStage, adFormat) {
  const systemPrompt = `You are a senior Meta advertising strategist specializing in Canadian education marketing.
Your job is to research what's currently working for Meta ads in this specific context BEFORE any copy is written.

Research the following using web search:
1. Search Meta Ad Library for active Canadian education ads in this program category
2. Search for: "Meta ads ${program} education Canada 2025 best performing"
3. Look for: effective hooks, emotional angles, CTAs, and visual styles working for this category right now
4. Identify: what competitors are doing and any gaps/opportunities

Return a structured research summary with these sections:
- WHAT'S WORKING: 3–5 bullet points on proven angles and hooks for this program type
- COMPETITOR INTEL: What Canadian education advertisers are running right now
- OPPORTUNITY GAPS: Angles that appear underused or differentiated
- RECOMMENDED ANGLES: Top 4 distinct strategic angles to test (these will become the 4 ad variants)
- VISUAL DIRECTION: What imagery/style is performing well for this category

Be specific and actionable. This feeds directly into copy generation.`;

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-5-20250514',
    max_tokens: 2000,
    tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 5 }],
    system: systemPrompt,
    messages: [{
      role: 'user',
      content: `Research Meta ad landscape for: ${brand.label} | Program: ${program} | Funnel: ${funnelStage} | Format: ${adFormat}`
    }],
  });

  // Extract text from response
  const textBlocks = response.content.filter(b => b.type === 'text');
  return textBlocks.map(b => b.text).join('\n\n');
}

export async function generateCopy(brand, program, funnelStage, funnelDescription, adFormat, researchSummary, referenceAds, insights, additionalContext) {
  const refSection = referenceAds.length > 0
    ? referenceAds.map(ad =>
        `CTR: ${ad.ctr}% | CPL: $${ad.cpl} | Headline: "${ad.headline}" | Primary Text: "${ad.primary_text}" | Performance: ${ad.performance_tag}`
      ).join('\n')
    : 'No reference ads uploaded yet for this college/program.';

  const insightsSection = insights
    ? `Avg CTR: ${insights.avg_ctr}% | Avg CPL: $${insights.avg_cpl} | Top hooks: ${(insights.top_hooks || []).join(', ')}`
    : 'No historical performance data available yet.';

  const systemPrompt = `You are a world-class Meta advertising copywriter specializing in Canadian education marketing.
You write ads that convert — not ads that sound like ads. You are blunt, strategic, and creative.

BRAND CONTEXT:
College: ${brand.label}
Tone: ${brand.tone}
Target Audience: ${brand.audience}
Voice Guidelines: ${brand.voice}
Meta Policy Constraints: ${brand.metaPolicy}
Program: ${program}
Funnel Stage: ${funnelStage} — ${funnelDescription}
Ad Format: ${adFormat}

MARKET RESEARCH (use this to inform your angles):
${researchSummary}

REFERENCE ADS (past performers from this account — ranked by CTR):
${refSection}

PERFORMANCE INSIGHTS (aggregate data from uploaded ads):
${insightsSection}

${additionalContext ? `ADDITIONAL DIRECTION: ${additionalContext}` : ''}

TASK:
Generate exactly 4 ad copy variants. Each must use a COMPLETELY DIFFERENT strategic angle — not 4 versions of the same idea.

STRICT RULES:
- Mobile-first: the first line of primaryText must stop the scroll immediately
- Lead with value and outcomes, never features
- Specificity beats generality — use numbers, timeframes, real outcomes where brand policy allows
- Match tone EXACTLY to voice guidelines — InFocus ads should never sound like MCG ads
- For lead_gen funnel: include urgency or scarcity where authentic and policy-compliant
- For awareness funnel: prioritize intrigue and emotional resonance over direct response
- For retargeting: acknowledge prior awareness, push toward decision
- Image prompts must describe photorealistic scenes — no AI-looking imagery, no cheesy stock photo clichés
- imagePrompt must be optimized for FLUX Pro image generation — highly detailed, cinematic direction
- Carousel format: generate 3 cards, each with its own headline and copy, unified by a theme
- Video script format: write a 15–30 second script with [VISUAL] and [VOICEOVER] direction markers

Return ONLY a valid JSON array of 4 objects. No preamble, no explanation, no markdown code fences. Raw JSON only.

Schema for each variant (single_image / story_reel):
{
  "angle": "Short name for this strategic angle",
  "headline": "Max 40 chars",
  "primaryText": "Main ad body. 2–4 sentences. Conversational. Mobile-first.",
  "description": "Max 30 chars",
  "cta": "One of: Learn More | Apply Now | Get Quote | Sign Up | Contact Us",
  "imageBrief": "Detailed visual direction for a designer.",
  "imagePrompt": "Optimized FLUX Pro prompt. Photorealistic. Cinematic.",
  "imageAspectRatios": ["1:1", "1.91:1"],
  "rationale": "1–2 sentences: why this angle was chosen."
}

For carousel format, add a "cards" array with 3 objects, each containing: { "headline", "primaryText", "imagePrompt" }
For video_script format, replace imagePrompt with "script": "Full 15–30 second script with [VISUAL] and [VOICEOVER] markers"`;

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-5-20250514',
    max_tokens: 4000,
    system: systemPrompt,
    messages: [{
      role: 'user',
      content: `Generate 4 ad copy variants now. Return raw JSON array only.`
    }],
  });

  const text = response.content.filter(b => b.type === 'text').map(b => b.text).join('');

  // Try to parse JSON, stripping any markdown fences if present
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }

  const variants = JSON.parse(cleaned);
  if (!Array.isArray(variants) || variants.length !== 4) {
    throw new Error('Expected exactly 4 variants from copy generation');
  }

  return variants;
}

export async function regenerateVariant(brand, program, funnelStage, funnelDescription, adFormat, researchSummary, originalVariant, direction) {
  const systemPrompt = `You are a world-class Meta advertising copywriter. Regenerate this ad variant with a new direction.

BRAND: ${brand.label} | Tone: ${brand.tone} | Voice: ${brand.voice} | Policy: ${brand.metaPolicy}
Program: ${program} | Funnel: ${funnelStage} — ${funnelDescription} | Format: ${adFormat}

ORIGINAL VARIANT:
${JSON.stringify(originalVariant, null, 2)}

MARKET RESEARCH:
${researchSummary}

${direction ? `NEW DIRECTION: ${direction}` : 'Regenerate with a fresh take on the same angle.'}

Return ONLY a single valid JSON object (not an array). Same schema as the original variant. No markdown fences.`;

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-5-20250514',
    max_tokens: 1500,
    system: systemPrompt,
    messages: [{ role: 'user', content: 'Regenerate this variant now. Raw JSON only.' }],
  });

  const text = response.content.filter(b => b.type === 'text').map(b => b.text).join('');
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }

  return JSON.parse(cleaned);
}
