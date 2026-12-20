// Default site content. Services/FAQ/etc. here are EDITABLE sample copy:
// once you add rows in the admin dashboard, the database versions take over.

export const SERVICES = [
  {
    slug: "meta-ads", title: "Meta Ads Management",
    summary: "Facebook and Instagram campaigns structured around leads and sales, not vanity metrics.",
    description: "We plan, launch and manage paid campaigns across Facebook and Instagram. From audience structure and creative testing to budget pacing and reporting, every campaign is built to be measured against your business goals.",
    benefits: ["Clear campaign structure by funnel stage", "Systematic creative and audience testing", "Conversion tracking set up before launch", "Plain-English reporting on spend and results"],
    process: ["Audit your offer, audience and current account", "Set up tracking, pixels and campaign structure", "Launch and test creatives and audiences", "Optimize weekly and report on results"],
  },
  {
    slug: "google-ads", title: "Google Ads Management",
    summary: "Search, Performance Max and display campaigns that capture high-intent demand.",
    description: "We build and manage Google Ads accounts around the searches your customers actually make. Keyword strategy, ad copy, landing page alignment and conversion tracking work together so budget goes where it earns.",
    benefits: ["Intent-driven keyword and negative-keyword strategy", "Ad copy aligned with landing pages", "Call and form conversion tracking", "Transparent budget and search-term reporting"],
    process: ["Research keywords, competitors and intent", "Build account structure and tracking", "Launch campaigns and monitor search terms", "Refine bids, copy and targeting on a set cadence"],
  },
  {
    slug: "social-media", title: "Social Media Marketing",
    summary: "A consistent, on-brand social presence that builds trust and drives enquiries.",
    description: "We plan content calendars, create on-brand posts and manage community activity so your social channels support your sales goals instead of just filling a feed.",
    benefits: ["Content calendar tied to business goals", "Consistent visual identity across channels", "Community management and engagement", "Monthly performance summaries"],
    process: ["Define voice, audience and content pillars", "Plan a calendar and produce content", "Publish, engage and monitor", "Review performance and adjust the plan"],
  },
  {
    slug: "seo", title: "SEO Optimization",
    summary: "Technical, on-page and content SEO that compounds over time.",
    description: "We improve how your website is found and understood by search engines: technical health, on-page structure, content that matches search intent, and local visibility where it matters.",
    benefits: ["Technical SEO audit and fixes", "Keyword and content roadmap", "On-page optimization for key pages", "Local SEO and profile optimization"],
    process: ["Audit technical health and current rankings", "Prioritize keywords and fix foundations", "Optimize and publish content", "Track rankings, traffic and leads; iterate"],
  },
  {
    slug: "lead-generation", title: "Lead Generation",
    summary: "Offers, funnels and follow-up systems that turn attention into qualified conversations.",
    description: "We combine paid traffic, landing pages and follow-up processes into one lead system, so enquiries are captured, qualified and handed to your team in a form you can act on.",
    benefits: ["Clear offer and funnel design", "Lead capture forms and tracking", "Follow-up sequences and routing", "Cost-per-lead visibility"],
    process: ["Define ideal customer and offer", "Build funnel, forms and tracking", "Drive traffic and capture leads", "Qualify, report and improve"],
  },
  {
    slug: "content-marketing", title: "Content Marketing",
    summary: "Useful content that earns attention, supports sales and strengthens search visibility.",
    description: "Blog articles, guides, email copy and web content planned around the questions your customers ask, written to inform and to move readers toward a next step.",
    benefits: ["Topic strategy based on customer questions", "Search-aware, on-brand writing", "Content that supports ads and email", "Repurposing across channels"],
    process: ["Research audience questions and keywords", "Plan a content roadmap", "Write, edit and publish", "Measure engagement and refresh"],
  },
  {
    slug: "graphic-design", title: "Graphic Design",
    summary: "Clean, consistent visuals for ads, social media, decks and print.",
    description: "We design marketing assets that look professional and work in real placements: ad creatives, social graphics, brochures, presentations and brand collateral.",
    benefits: ["Consistent brand look across assets", "Formats sized for each platform", "Editable source files on request", "Fast, clear revision rounds"],
    process: ["Gather brand assets and goals", "Concept and first drafts", "Revise with your feedback", "Deliver final files in required formats"],
  },
  {
    slug: "video-ads", title: "Video Ad Creation",
    summary: "Short-form video ads built for attention in the first seconds.",
    description: "Scripted, edited video ads for Reels, TikTok, Shorts and Meta placements, structured with a strong hook, a clear message and a direct call to action.",
    benefits: ["Hook-first scripting", "Platform-specific aspect ratios and captions", "Multiple variations for testing", "Edits designed for ad performance review"],
    process: ["Define message and script", "Gather or produce footage and assets", "Edit with captions, motion and sound", "Deliver variants and iterate on results"],
  },
  {
    slug: "landing-pages", title: "Landing Page Design",
    summary: "Fast, focused pages designed to turn visitors into enquiries.",
    description: "We design and build landing pages with one clear goal: persuasive structure, mobile-first layouts, fast load times and tracking so you can see what converts.",
    benefits: ["Single-goal page structure", "Mobile-first, fast-loading design", "Form and call tracking", "Easy A/B variations"],
    process: ["Define offer and audience", "Wireframe and write copy", "Design and build", "Launch, track and improve"],
  },
  {
    slug: "conversion-optimization", title: "Conversion Optimization",
    summary: "Find and fix the friction that stops visitors from becoming customers.",
    description: "We analyze how people move through your site and funnel, then test improvements to messaging, layout, forms and calls to action so more of your existing traffic converts.",
    benefits: ["Funnel and behavior analysis", "Prioritized test backlog", "Structured A/B testing", "Clear documentation of what was learned"],
    process: ["Review analytics and user behavior", "Form hypotheses and prioritize", "Run tests and measure", "Roll out winners and repeat"],
  },
];

export const CONTENT_DEFAULTS = {
  hero_headline: "We Build Marketing Systems That Move Businesses Forward.",
  hero_subheadline: "Paid ads, SEO, content, creative and conversion-focused websites — planned as one connected system and tracked against the numbers that matter to your business.",
  intro_title: "A marketing partner built around structure.",
  intro_text: "Strutline Media is a digital marketing agency that helps small businesses, startups and growing brands in the USA turn scattered marketing activity into a clear, measurable system. We start with your goals, set up proper tracking, and improve week by week based on data.",
  final_cta_title: "Ready to build a marketing system that works?",
  final_cta_text: "Request a free audit and we'll review your current marketing, point out the biggest opportunities, and outline a practical plan.",
};

// Default social links (editable later in Admin → Homepage & site content → Social links).
export const DEFAULT_SOCIALS = [
  { label: "Facebook", value: "https://www.facebook.com/profile.php?id=61597184925231" },
  { label: "Instagram", value: "https://www.instagram.com/strutlinemedia2.o/" },
  { label: "YouTube", value: "https://youtube.com/@strutlinemedia" },
];

export const FAQS = [
  { q: "What does a free audit include?", a: "We review your website, ads, search presence and tracking setup, then share the biggest opportunities and a suggested plan. There's no obligation to continue." },
  { q: "How much do your services cost?", a: "Pricing depends on scope, channels and ad spend. After the free audit we send a clear proposal so you know exactly what's included." },
  { q: "Do you guarantee results?", a: "No honest agency can guarantee specific outcomes. What we commit to is a structured process, proper tracking and transparent reporting so decisions are based on data." },
  { q: "Who do you work with?", a: "Small businesses, startups, entrepreneurs and growing brands, primarily in the USA." },
  { q: "How do we communicate?", a: "By email, WhatsApp and scheduled calls. You'll always know who is working on your account and what's next." },
  { q: "Can I advertise my business with you?", a: "Yes. Use the Advertise With Us page to submit a Featured Business, Sponsored Listing or Business Spotlight. Submissions are reviewed before they are published." },
];

// Shown ONLY in demo mode (Supabase not configured). Clearly labeled placeholders — no invented results.
export const SAMPLE_PROJECTS = [
  { slug: "sample-local-services", title: "Sample Project — Local Services Lead Generation", client_name: "Sample Client", industry: "Local Services", category: "Lead Generation", is_sample: true, thumbnail_url: "", gallery: [], services_provided: ["Meta Ads Management", "Landing Page Design"], results: [], results_verified: false, description: "This is placeholder content so you can preview the portfolio layout.\n\nAdd real projects from the admin dashboard (Portfolio tab). Results are only displayed when you mark them as verified." },
  { slug: "sample-ecommerce", title: "Sample Project — E-commerce Growth", client_name: "Sample Store", industry: "E-commerce", category: "Paid Advertising", is_sample: true, thumbnail_url: "", gallery: [], services_provided: ["Google Ads Management", "Conversion Optimization"], results: [], results_verified: false, description: "Placeholder case study. Replace this from the admin dashboard once you have real client work to showcase." },
  { slug: "sample-brand-launch", title: "Sample Project — Brand Launch", client_name: "Sample Startup", industry: "Startups", category: "Branding & Content", is_sample: true, thumbnail_url: "", gallery: [], services_provided: ["Graphic Design", "Social Media Marketing"], results: [], results_verified: false, description: "Placeholder case study for layout preview only." },
];

CONTENT_DEFAULTS.socials = DEFAULT_SOCIALS;
