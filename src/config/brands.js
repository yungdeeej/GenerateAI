export const BRANDS = {
  mcg: {
    label: "MCG Career College",
    group: "MCG",
    tone: "Professional, outcome-driven, results-focused",
    audience: "Adults 25–45 across Canada looking to change careers or gain an in-demand credential quickly.",
    voice: "Direct and credible. Lead with employment outcomes, salary ranges, and speed-to-employment.",
    colorPalette: "Navy blue, gold/amber, white",
    colorDot: "#1e3a5f",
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
    tone: "Creative, cinematic, aspirational, bold",
    audience: "Aspiring filmmakers, storytellers, and digital creators aged 18–30 across Canada.",
    voice: "Speak like a creative director, not a recruiter. Inspire first, inform second.",
    colorPalette: "Dark cinematic — deep blacks, charcoals, warm amber/gold accents",
    colorDot: "#d97706",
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
    audience: "Domestic Canadian students exploring private college pathways.",
    voice: "Clear, energetic, outcome-focused.",
    colorPalette: "Vibrant, modern — CICCC brand colors",
    colorDot: "#6366f1",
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
    audience: "Domestic Canadian students and career changers who want a fast, affordable path to employment.",
    voice: "Down-to-earth and practical. No fluff.",
    colorPalette: "AEC brand colors — clean, professional",
    colorDot: "#6366f1",
    programs: [
      "Cybersecurity",
      "Cloud Engineering",
    ],
  },
};

export const FUNNEL_STAGES = [
  { value: "awareness", label: "Awareness", description: "Cold audience — brand introduction, no prior exposure" },
  { value: "consideration", label: "Consideration", description: "Warm audience — has engaged with content or visited site" },
  { value: "lead_gen", label: "Lead Generation", description: "Direct response — drive form fills and inquiries" },
  { value: "retargeting", label: "Retargeting", description: "Website visitors or ad engagers — push to convert" },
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
