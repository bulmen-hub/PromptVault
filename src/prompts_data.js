const DEFAULT_PROMPTS = [
  // --- CHATGPT / GEMINI MARKETING & COPYWRITING (15) ---
  {
    id: "p1",
    title: "High-Converting Landing Page Headline Generator",
    category: "chatgpt",
    tags: ["marketing", "copywriting", "landing-page"],
    favorite: true,
    content: "Act as an elite conversion copywriter. Write 10 compelling, high-converting headlines and subheadlines for a product called '{product_name}' that solves this main pain point: '{pain_point}'. Target audience: {target_audience}. Tone: {select:Punchy & Bold|Professional & Trustworthy|Urgent & Scarcity-driven}."
  },
  {
    id: "p2",
    title: "AIDA Sales Copy Framework",
    category: "chatgpt",
    tags: ["sales", "copywriting", "aida"],
    favorite: true,
    content: "Write a high-converting sales pitch using the AIDA (Attention, Interest, Desire, Action) framework for {product_or_service}. Main benefit: {main_benefit}. Customer objections to address: {objections}."
  },
  {
    id: "p3",
    title: "Viral LinkedIn Post Structure",
    category: "chatgpt",
    tags: ["social-media", "linkedin", "viral"],
    favorite: false,
    content: "Draft a viral LinkedIn post about '{topic}'. Structure: 1) Hook line (under 10 words), 2) Short relatable story/lesson, 3) 5 bullet points with key takeaways, 4) Call-to-action asking readers for their input. Tone: {select:Inspirational|Analytical|Storytelling}."
  },
  {
    id: "p4",
    title: "SEO Meta Description & Title Optimizer",
    category: "chatgpt",
    tags: ["seo", "marketing"],
    favorite: false,
    content: "Generate 5 SEO-optimized Title Tags (under 60 chars) and Meta Descriptions (under 155 chars) for a page about '{page_topic}'. Target keyword: '{target_keyword}'. Include a clear CTA in each meta description."
  },
  {
    id: "p5",
    title: "10 YouTube Video Ideas + Viral Hooks",
    category: "chatgpt",
    tags: ["youtube", "content", "hooks"],
    favorite: false,
    content: "Give me 10 high-CTR YouTube video concepts for a channel in the '{niche}' niche. For each concept, provide: 1) Click-worthy Title, 2) Thumbnail Concept description, 3) First 15-second opening hook script."
  },
  {
    id: "p6",
    title: "PAS (Problem-Agitate-Solve) Ad Copy",
    category: "chatgpt",
    tags: ["ads", "facebook", "copywriting"],
    favorite: false,
    content: "Write 3 variations of Facebook/Instagram ad copy for {product_name} using the PAS formula. Problem: {customer_problem}. Agitation: {emotional_frustration}. Solution: {product_solution}."
  },
  {
    id: "p7",
    title: "Newsletter Opening Lead & Hook",
    category: "chatgpt",
    tags: ["newsletter", "email"],
    favorite: false,
    content: "Write a captivating email newsletter opening about {topic}. Start with an intriguing personal story or surprising stat, connect it to {key_lesson}, and transition smoothly into the main issue."
  },
  {
    id: "p8",
    title: "Catchy Brand Name & Slogan Generator",
    category: "chatgpt",
    tags: ["branding", "naming"],
    favorite: false,
    content: "Brainstorm 15 unique, memorable brand names and catchy taglines for a {business_type} targeting {target_market}. Style preference: {select:Modern & Minimalist|Playful & Clever|Premium & Luxurious}."
  },
  {
    id: "p9",
    title: "Product Description (Ecommerce)",
    category: "chatgpt",
    tags: ["ecommerce", "shopify", "copywriting"],
    favorite: false,
    content: "Write a sensory-rich product description for {product_title}. Features: {features_list}. Include bullet points for key specs and a section explaining why the customer needs this today."
  },
  {
    id: "p10",
    title: "Expert Blog Outline (Comprehensive SEO)",
    category: "chatgpt",
    tags: ["seo", "blog", "content-strategy"],
    favorite: true,
    content: "Create a detailed H2/H3 blog post outline for the article titled '{article_title}'. Primary Keyword: '{primary_keyword}'. Secondary Keywords: {secondary_keywords}. Include FAQ section based on People Also Ask."
  },
  {
    id: "p11",
    title: "Product Hunt Launch Post Script",
    category: "chatgpt",
    tags: ["launch", "product-hunt", "maker"],
    favorite: false,
    content: "Draft the Maker's First Comment for Product Hunt launch of {app_name}. Explain: 1) Why we built it, 2) Key features, 3) Exclusive offer for PH community: {ph_offer}."
  },
  {
    id: "p12",
    title: "Twitter/X Thread Master",
    category: "chatgpt",
    tags: ["twitter", "social-media"],
    favorite: false,
    content: "Convert the following concept into a 7-tweet viral thread: '{thread_concept}'. Tweet 1 must be a powerful hook. Tweet 7 must be a summary + retweet request."
  },
  {
    id: "p13",
    title: "TikTok / Reels Short Script (30 sec)",
    category: "chatgpt",
    tags: ["video", "reels", "tiktok"],
    favorite: false,
    content: "Write a 30-second TikTok script explaining '{concept}'. Visual directions in [brackets]. Hook (0-3s): '{hook_line}'. CTA at end: '{cta}'."
  },
  {
    id: "p14",
    title: "Brand Voice & Tone Persona Prompt",
    category: "chatgpt",
    tags: ["system-prompt", "persona"],
    favorite: false,
    content: "From now on, adopt the brand voice of {brand_name}. Attributes: {voice_attributes} (e.g. witty, authoritative, empathetic). Avoid words like: {words_to_avoid}. Always format output with short paragraphs."
  },
  {
    id: "p15",
    title: "Abandoned Cart Recovery Sequence",
    category: "chatgpt",
    tags: ["email", "ecommerce"],
    favorite: false,
    content: "Write a 3-email abandoned cart email recovery flow for {store_name}. Email 1 (1 hr after): Helpful reminder. Email 2 (24 hr after): Social proof & reviews. Email 3 (48 hr after): Discount code {discount_code}."
  },

  // --- MIDJOURNEY & DALL-E PROMPTS (10) ---
  {
    id: "p16",
    title: "Photorealistic Product Photography",
    category: "midjourney",
    tags: ["photography", "product", "studio"],
    favorite: true,
    content: "Studio product photography of {product_description}, minimalist setup, soft cinematic lighting, pastel background, sharp focus, 8k resolution, shot on Hasselblad 50mm --ar 16:9 --v 6.0 --style raw"
  },
  {
    id: "p17",
    title: "Sleek SaaS UI/UX Landing Page Mockup",
    category: "midjourney",
    tags: ["ui-ux", "web-design", "saas"],
    favorite: true,
    content: "Modern UI UX desktop landing page mockup for a {app_type} web application, dark mode, vibrant purple gradient accents, clean typography, glassmorphism UI elements, Figma style --ar 16:9 --v 6.0"
  },
  {
    id: "p18",
    title: "Futuristic Cyberpunk Portrait",
    category: "midjourney",
    tags: ["portrait", "cyberpunk", "art"],
    favorite: false,
    content: "Cinematic portrait of {character_description}, neon lighted background, cyberpunk city street at night, rain reflections, highly detailed facial features, octane render, 8k --ar 4:5 --v 6.0"
  },
  {
    id: "p19",
    title: "Minimalist Vector Logo Design",
    category: "midjourney",
    tags: ["logo", "vector", "branding"],
    favorite: false,
    content: "Flat minimalist vector logo for {company_type}, representing {icon_concept}, clean geometric lines, white background, trending on Dribbble, simple elegance --no shading, realistic, photo --v 6.0"
  },
  {
    id: "p20",
    title: "Isometric 3D App Icon",
    category: "midjourney",
    tags: ["3d", "icon", "isometric"],
    favorite: false,
    content: "Isometric 3D glossy icon of {subject}, smooth clay style, vibrant colors {color_palette}, soft shadow beneath, clean isolated grey background, 8k, Blender render --ar 1:1"
  },
  {
    id: "p21",
    title: "Cinematic Architecture & Interior",
    category: "midjourney",
    tags: ["interior", "architecture"],
    favorite: false,
    content: "Architectural interior photo of a modern luxury {room_type}, large floor-to-ceiling windows with view of {outside_view}, warm ambient lighting, Scandinavian design, architectural digest photography --ar 16:9"
  },
  {
    id: "p22",
    title: "Retro 80s Synthwave Poster",
    category: "midjourney",
    tags: ["synthwave", "retro", "poster"],
    favorite: false,
    content: "80s synthwave retro poster, glowing neon grid background, chrome text reading '{poster_text}', retro sports car, sunset sun grid, high contrast vivid purple and cyan --ar 2:3"
  },
  {
    id: "p23",
    title: "3D Character Mascot Design",
    category: "midjourney",
    tags: ["mascot", "character", "3d"],
    favorite: false,
    content: "Cute 3D Pixar style character mascot of a {animal_or_creature} wearing {clothing_item}, friendly smile, expressive eyes, studio lighting, clean background --ar 1:1"
  },
  {
    id: "p24",
    title: "Watercolor Botanical Illustration",
    category: "midjourney",
    tags: ["illustration", "watercolor"],
    favorite: false,
    content: "Delicate watercolor painting of {plant_or_flower}, soft pastel splatter background, artistic brush strokes, fine art print style, white background --ar 3:4"
  },
  {
    id: "p25",
    title: "Vintage 35mm Street Photography",
    category: "midjourney",
    tags: ["vintage", "street", "35mm"],
    favorite: false,
    content: "Candid 35mm film street photograph of {subject_scene} in {city_location}, Kodak Portra 400 grain, golden hour light, shallow depth of field --ar 3:2"
  },

  // --- CLAUDE & REASONING PROMPTS (10) ---
  {
    id: "p26",
    title: "Code Architecture Review & Refactoring",
    category: "claude",
    tags: ["code", "refactoring", "architecture"],
    favorite: true,
    content: "Review the following {language} code. Analyze it for: 1) Performance bottlenecks, 2) Security flaws, 3) Clean Code principles. Then provide the refactored code with inline comments explaining key improvements:\n\n```\n{code_snippet}\n```"
  },
  {
    id: "p27",
    title: "Document Summarizer & Executive Brief",
    category: "claude",
    tags: ["summary", "business", "brief"],
    favorite: true,
    content: "Read the text below and generate: 1) Executive Summary (3 sentences), 2) Key Takeaways (bulleted), 3) Action Items & Deadlines, 4) Potential Risks.\n\nText:\n{document_text}"
  },
  {
    id: "p28",
    title: "Technical Bug Root-Cause Analysis",
    category: "claude",
    tags: ["debugging", "troubleshooting"],
    favorite: false,
    content: "Here is an error log and context:\n\nError Log:\n{error_log}\n\nContext/Tech Stack: {tech_stack}\n\nStep 1: Explain why this error happened in plain English.\nStep 2: Provide 2 potential root causes.\nStep 3: Write the exact code fix."
  },
  {
    id: "p29",
    title: "Contract & Agreement Clause Checker",
    category: "claude",
    tags: ["legal", "contract", "review"],
    favorite: false,
    content: "Act as a legal contract analyst. Review this contract clause for a {type_of_agreement}: '{clause_text}'. Identify any red flags, non-standard terms, or risks for {party_side}."
  },
  {
    id: "p30",
    title: "Complex Concept Explainer (Feynman Technique)",
    category: "claude",
    tags: ["learning", "feynman", "education"],
    favorite: false,
    content: "Explain the concept of '{complex_topic}' to a {target_level} (e.g. 10-year-old / non-technical manager). Use simple analogies, avoid jargon, and provide 1 practical real-world example."
  },
  {
    id: "p31",
    title: "Data Extraction to JSON Schema",
    category: "claude",
    tags: ["json", "data", "parsing"],
    favorite: false,
    content: "Extract structured data from the unorganized text below and return ONLY valid JSON matching this schema: {json_schema}.\n\nSource Text:\n{raw_text}"
  },
  {
    id: "p32",
    title: "Customer Support Conflict Resolver",
    category: "claude",
    tags: ["support", "email", "customer-service"],
    favorite: false,
    content: "An angry customer sent this message: '{customer_message}'. Write a highly professional, empathetic response that de-escalates the situation, acknowledges their issue, and proposes this solution: {solution_offered}."
  },
  {
    id: "p33",
    title: "Write Comprehensive Unit Tests",
    category: "claude",
    tags: ["testing", "unit-tests", "qa"],
    favorite: false,
    content: "Write exhaustive unit tests for the following {language} function using {test_framework} framework. Include happy path cases, edge cases (null/undefined/boundary values), and error throwing cases.\n\nCode:\n{function_code}"
  },
  {
    id: "p34",
    title: "API Documentation Generator",
    category: "claude",
    tags: ["api", "documentation", "dev"],
    favorite: false,
    content: "Generate clean Markdown API documentation for the following endpoint code. Include: Description, Headers, Request Body Params, Response Examples (200 OK, 400 Bad Request, 500 Error).\n\nCode:\n{endpoint_code}"
  },
  {
    id: "p35",
    title: "Competitor SWOT Analysis",
    category: "claude",
    tags: ["strategy", "swot", "business"],
    favorite: false,
    content: "Perform a detailed SWOT (Strengths, Weaknesses, Opportunities, Threats) analysis for {my_company} relative to main competitor {competitor_name} in the {industry} market."
  },

  // --- EMAIL & OUTREACH TEMPLATES (8) ---
  {
    id: "p36",
    title: "Cold Email Pitch (Problem-Solution)",
    category: "emails",
    tags: ["cold-email", "outreach", "b2b"],
    favorite: true,
    content: "Subject: Quick question regarding {recipient_company}'s {department}\n\nHi {first_name},\n\nI noticed {recipient_company} is currently using {current_tool_or_process}. Many {job_title}s we speak with experience {common_pain_point}.\n\nWe helped {similar_case_study} achieve {specific_metric_result} in just {timeframe} by {unique_angle}.\n\nAre you open to a brief 5-minute chat this {day_of_week} to see if this makes sense for you?\n\nBest,\n{sender_name}"
  },
  {
    id: "p37",
    title: "Gentle Follow-Up Email (3 Days Later)",
    category: "emails",
    tags: ["follow-up", "sales"],
    favorite: false,
    content: "Subject: Re: {original_subject}\n\nHi {first_name},\n\nFollowing up on my previous note. I know how busy things get! Here is a quick 1-minute video breakdown of how we solve {pain_point}: {video_link}.\n\nWould {day_1} or {day_2} work better for a 10-min call?\n\nBest,\n{sender_name}"
  },
  {
    id: "p38",
    title: "Partnership & Co-Marketing Outreach",
    category: "emails",
    tags: ["partnership", "networking"],
    favorite: false,
    content: "Subject: Collaboration proposal: {sender_company} x {recipient_company}\n\nHi {first_name},\n\nI’ve been following your work at {recipient_company} and loved your recent launch of {recent_project}.\n\nWe built {sender_product} and our audience of {audience_size} overlaps heavily with your users. I’d love to explore a joint webinar / co-marketing opportunity around {collaboration_topic}.\n\nLet me know if you're open to exploring this!\n\nCheers,\n{sender_name}"
  },
  {
    id: "p39",
    title: "Client Invoice & Payment Reminder",
    category: "emails",
    tags: ["finance", "invoicing", "client"],
    favorite: false,
    content: "Subject: Reminder: Invoice #{invoice_number} for {project_name}\n\nHi {client_name},\n\nHope you're having a great week! This is a friendly reminder that Invoice #{invoice_number} for {amount} was due on {due_date}.\n\nYou can process payment here: {payment_link}.\n\nPlease let me know if you have any questions.\n\nBest regards,\n{sender_name}"
  },
  {
    id: "p40",
    title: "Request for Testimonial / Review",
    category: "emails",
    tags: ["reviews", "social-proof"],
    favorite: false,
    content: "Subject: How was your experience with {product_name}?\n\nHi {first_name},\n\nThank you for being a valued customer of {product_name}! It’s been great working together.\n\nCould you spare 60 seconds to share a quick 2-sentence review here: {review_link}?\n\nAs a thank you, I’d love to send you a {reward_offer}.\n\nAppreciate your time!\n{sender_name}"
  },
  {
    id: "p41",
    title: "Onboarding Welcome Email",
    category: "emails",
    tags: ["onboarding", "welcome"],
    favorite: false,
    content: "Subject: Welcome to {app_name}, {first_name}! Here’s how to get started\n\nHi {first_name},\n\nWelcome aboard! We’re thrilled to have you.\n\nHere are your first 3 steps:\n1. Complete your profile: {link_1}\n2. Watch the 2-min quickstart: {link_2}\n3. Join our community: {link_3}\n\nIf you get stuck, reply to this email anytime!\n\nBest,\n{founder_name}"
  },
  {
    id: "p42",
    title: "Formal Contract Termination Notice",
    category: "emails",
    tags: ["legal", "contract", "business"],
    favorite: false,
    content: "Subject: Notice of Contract Termination - {contract_name}\n\nDear {recipient_name},\n\nPlease accept this letter as formal notice that we are terminating agreement {contract_number} effective {effective_date}, in accordance with clause {clause_number}.\n\nThank you for your services to date.\n\nSincerely,\n{sender_name}"
  },
  {
    id: "p43",
    title: "Product Feature Announcement Email",
    category: "emails",
    tags: ["announcement", "updates"],
    favorite: false,
    content: "Subject: New Feature: Introducing {feature_name}\n\nHi {first_name},\n\nYou asked, we listened! Today we're excited to launch {feature_name}.\n\nWhat it does: {feature_benefit}.\n\nTry it now in your dashboard: {dashboard_link}.\n\nLet us know what you think!\n\nBest,\n{company_team}"
  },

  // --- CODE SNIPPETS (7) ---
  {
    id: "p44",
    title: "JS Debounce Function Utility",
    category: "code",
    tags: ["javascript", "utility", "performance"],
    favorite: true,
    content: "function debounce(fn, delay = 300) {\n  let timeoutId;\n  return function (...args) {\n    clearTimeout(timeoutId);\n    timeoutId = setTimeout(() => fn.apply(this, args), delay);\n  };\n}"
  },
  {
    id: "p45",
    title: "Fetch API Wrapper with Timeout & Error Handling",
    category: "code",
    tags: ["javascript", "fetch", "api"],
    favorite: true,
    content: "async function fetchWithTimeout(resource, options = {}) {\n  const { timeout = 8000 } = options;\n  const controller = new AbortController();\n  const id = setTimeout(() => controller.abort(), timeout);\n  try {\n    const response = await fetch(resource, { ...options, signal: controller.signal });\n    clearTimeout(id);\n    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);\n    return await response.json();\n  } catch (err) {\n    clearTimeout(id);\n    throw err;\n  }\n}"
  },
  {
    id: "p46",
    title: "CSS Glassmorphic Card Container",
    category: "code",
    tags: ["css", "glassmorphism", "styling"],
    favorite: false,
    content: ".glass-card {\n  background: rgba(255, 255, 255, 0.05);\n  backdrop-filter: blur(12px);\n  -webkit-backdrop-filter: blur(12px);\n  border: 1px solid rgba(255, 255, 255, 0.1);\n  border-radius: 16px;\n  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);\n}"
  },
  {
    id: "p47",
    title: "Node.js Password Hashing (bcrypt)",
    category: "code",
    tags: ["nodejs", "security", "bcrypt"],
    favorite: false,
    content: "const bcrypt = require('bcrypt');\nconst SALT_ROUNDS = 10;\n\nasync function hashPassword(plainPassword) {\n  return await bcrypt.hash(plainPassword, SALT_ROUNDS);\n}\n\nasync function verifyPassword(plainPassword, hash) {\n  return await bcrypt.compare(plainPassword, hash);\n}"
  },
  {
    id: "p48",
    title: "Python Async HTTP GET Request (aiohttp)",
    category: "code",
    tags: ["python", "async", "requests"],
    favorite: false,
    content: "import aiohttp\nimport asyncio\n\nasync function fetch_json(url):\n    async with aiohttp.ClientSession() as session:\n        async with session.get(url) as response:\n            return await response.json()"
  },
  {
    id: "p49",
    title: "SQL Query: Find Duplicate Emails in Database",
    category: "code",
    tags: ["sql", "database", "query"],
    favorite: false,
    content: "SELECT email, COUNT(email) as count\nFROM users\nGROUP BY email\nHAVING COUNT(email) > 1\nORDER BY count DESC;"
  },
  {
    id: "p50",
    title: "React Custom Hook: useLocalStorage",
    category: "code",
    tags: ["react", "hooks", "javascript"],
    favorite: false,
    content: "import { useState, useEffect } from 'react';\n\nexport function useLocalStorage(key, initialValue) {\n  const [value, setValue] = useState(() => {\n    const saved = localStorage.getItem(key);\n    return saved !== null ? JSON.parse(saved) : initialValue;\n  });\n\n  useEffect(() => {\n    localStorage.setItem(key, JSON.stringify(value));\n  }, [key, value]);\n\n  return [value, setValue];\n}"
  }
];

if (typeof module !== 'undefined') {
  module.exports = { DEFAULT_PROMPTS };
}
