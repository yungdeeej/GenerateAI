export const BRANDS = {
  mcg: {
    label: "MCG Career College",
    group: "MCG",
    tone: "Professional, outcome-driven, results-focused",
    audience: "Adults 25–45 across Canada looking to change careers or gain an in-demand credential quickly. Often have some work history but no formal credential in their target field. Motivated by job security, income growth, and a faster path than a 4-year degree.",
    voice: "Direct and credible. Lead with employment outcomes, salary ranges, and speed-to-employment. Use social proof from graduates. Avoid overly academic or corporate language. Numbers and stats are your best friend — be specific.",
    colorPalette: "Navy blue, gold/amber, white",
    adStyle: "Clean, professional. Stat-forward headlines. Real graduate outcomes. Benefit-driven body copy.",
    metaPolicy: "Do not guarantee specific income. Do not use before/after framing. Avoid superlatives like 'best' without substantiation.",
    programs: [
      "Architectural Technology",
      "Medical Office Assistant & Unit Clerk",
      "Global Operations & Supply Chain",
      "Basic & Advanced Massage Therapy",
      "Diagnostic Medical Sonography",
    ],
  },

  infocus: {
    label: "InFocus Film School",
    group: "InFocus",
    tone: "Creative, cinematic, aspirational, bold — never corporate",
    audience: "Aspiring filmmakers, storytellers, and digital creators aged 18–30 across Canada. Artistic, intrinsically motivated, looking for a real launchpad into the film and content industry. They want craft, community, and industry connection — not just a diploma.",
    voice: "Speak like a creative director, not a recruiter. Inspire first, inform second. Use cinematic language. Reference the craft, the industry, storytelling as a career. Avoid any corporate or institutional tone entirely. Short punchy sentences. Emotional resonance over feature lists.",
    colorPalette: "Dark cinematic — deep blacks, charcoals, warm amber/gold accents",
    adStyle: "Cinematic stills, moody lighting, behind-the-scenes feel. Strong visual storytelling. Vertical formats preferred for Reels/Stories. UGC-style or documentary-feel imagery. Avoid stock photo look entirely.",
    metaPolicy: "Do not guarantee employment outcomes. Avoid income claims. Creative/aspirational language is fine.",
    programs: [
      "Film Production",
      "Graphic & Digital Design",
      "Game Design",
      "Cinematography",
      "3D Animation",
      "Writing for Film & TV",
    ],
  },

  cornerstone: {
    label: "Cornerstone International College (CICCC)",
    group: "College Admissions CA",
    tone: "Modern, opportunity-forward, ambitious",
    audience: "Domestic Canadian students exploring private college pathways. Interested in business, technology, or hospitality. Want strong career outcomes and industry connections without a 4-year university timeline. Savvy, goal-oriented.",
    voice: "Clear, energetic, outcome-focused. Emphasize career outcomes, co-op placements, and industry connections. Professional but human. Avoid institutional jargon.",
    colorPalette: "Vibrant, modern — CICCC brand colors",
    adStyle: "Urban, modern. Campus energy + career destination imagery. Outcome-driven stats. Mix of aspirational and practical.",
    metaPolicy: "Do not guarantee employment. Avoid income claims. Co-op and industry connection language is permissible.",
    programs: [
      "Strategic & Digital Marketing",
      "Hospitality & Tourism Management",
      "IT & Cybersecurity",
    ],
  },

  aec: {
    label: "AEC — Alberta Education Centre",
    group: "College Admissions CA",
    tone: "Accessible, practical, no-nonsense",
    audience: "Domestic Canadian students and career changers who want a fast, affordable path to employment. Budget-conscious. Pragmatic. Want clear ROI on their education investment without a long timeline.",
    voice: "Down-to-earth and practical. No fluff. Lead with affordability, speed, and real job demand. Speak to the pragmatic student who wants to get to work, not spend years in school.",
    colorPalette: "AEC brand colors — clean, professional",
    adStyle: "Clean, clear, benefit-forward. Less lifestyle, more outcomes. Straightforward and honest.",
    metaPolicy: "Do not guarantee income. Avoid before/after claims. Affordability and speed framing is fine.",
    programs: [
      "Cybersecurity",
      "Cloud Engineering",
    ],
  },
};

export const FUNNEL_STAGES = [
  {
    value: "awareness",
    label: "Awareness",
    description: "Cold audience — brand introduction, no prior exposure",
  },
  {
    value: "consideration",
    label: "Consideration",
    description: "Warm audience — has engaged with content or visited site",
  },
  {
    value: "lead_gen",
    label: "Lead Generation",
    description: "Direct response — drive form fills and inquiries",
  },
  {
    value: "retargeting",
    label: "Retargeting",
    description: "Website visitors or ad engagers — push to convert",
  },
];

export const AD_FORMATS = [
  { value: "single_image", label: "Single Image Ad", description: "Generates 1:1 + 1.91:1 versions" },
  { value: "carousel", label: "Carousel Ad", description: "3-card carousel with individual copy per card" },
  { value: "story_reel", label: "Story / Reel", description: "9:16 vertical format for Stories and Reels" },
  { value: "video_script", label: "Video Ad Script", description: "15–30 second video script concept with visual direction" },
];

export const META_LIMITS = {
  headline: 40,
  primaryText: 125,
  description: 30,
  linkTitle: 25,
};
