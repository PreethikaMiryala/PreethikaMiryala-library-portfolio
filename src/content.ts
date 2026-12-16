/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  CONTENT — every word and link on the site lives in this file.
 *
 *  • Anything set to `null`, or an empty list, renders as a dashed
 *    "to be added" slot so nothing fabricated appears on the site.
 *  • Add an internship task: push a new object into `internship.tasks`.
 *  • Add a project: push a new object into `projects`.
 *  • Add a screenshot: put the file in /public/media and reference it as
 *    { src: '/media/your-file.png', caption: '...' }.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const profile = {
  name: 'Preethika Miryala',
  nameUpper: 'PREETHIKA MIRYALA',
  tagline: 'Building ideas, exploring technology, and turning imagination into reality.',
  instruction: 'Explore the library. Every book has a story.',
  location: 'Hyderabad, India',
  email: 'miryalapreethika@gmail.com',
  phone: '+91 9392371176',
  website: 'https://niliya-shree.netlify.app/',
  github: 'https://github.com/PreethikaMiryala',
  linkedin: 'https://www.linkedin.com/in/preethika-miryala-7bb6142a3/',
  medium: 'https://medium.com/@miryalapreethika',
  photo: '/media/photo.jpg', // PLACEHOLDER — drop your photograph at public/media/photo.jpg
};

/** Book identifiers, in shelf order. Each one is a functional section. */
export type BookId =
  | 'about'
  | 'internship'
  | 'projects'
  | 'skills'
  | 'ai'
  | 'certifications'
  | 'education'
  | 'achievements'
  | 'contact';

export interface BookMeta {
  id: BookId;
  title: string;
  /** Short line shown under the title in the tooltip and index. */
  blurb: string;
  /** Spine colour (hex). Kept within the walnut / gold / cream palette. */
  color: string;
  /** Accent colour used for the spine lettering and reader details. */
  accent: string;
}

export const books: BookMeta[] = [
  { id: 'about', title: 'About Me', blurb: 'Who I am and what I build', color: '#6b3b26', accent: '#e8c98a' },
  { id: 'internship', title: 'Internship', blurb: 'Case studies from every task I worked on', color: '#2d3a2e', accent: '#d9b874' },
  { id: 'projects', title: 'Projects', blurb: 'Visual case studies of what I have built', color: '#4a2320', accent: '#efdcb4' },
  { id: 'skills', title: 'Technical Skills', blurb: 'Tools and technologies, by category', color: '#3a2a1d', accent: '#d8b06a' },
  { id: 'ai', title: 'AI & Automation', blurb: 'AI tooling and automation work', color: '#22302c', accent: '#e4cf9b' },
  { id: 'certifications', title: 'Certifications', blurb: 'Certificates and AI learning programs', color: '#5b4330', accent: '#f1e2c0' },
  { id: 'education', title: 'Education', blurb: 'Educational background and development', color: '#1f1915', accent: '#c9a25e' },
  { id: 'achievements', title: 'Achievements', blurb: 'Recognition and milestones', color: '#6e5a2e', accent: '#f6e7bf' },
  { id: 'contact', title: 'Contact', blurb: 'Let’s build something meaningful', color: '#7a4a2e', accent: '#f3e3c2' },
];

/* ───────────────────────────── ABOUT ME ───────────────────────────── */

export const about = {
  paragraphs: [
    'I am an aspiring technology professional interested in AI, software development, automation, and building practical digital solutions.',
    'I enjoy exploring new technologies, solving real-world problems, and turning ideas into working applications.',
  ],
  focus: ['AI & machine learning', 'Software development', 'Automation', 'Practical digital solutions'],
  links: [
    { label: 'GitHub', href: profile.github },
    { label: 'LinkedIn', href: profile.linkedin },
    { label: 'Medium', href: profile.medium },
    { label: 'Portfolio website', href: profile.website },
  ],
};

/* ───────────────────────────── INTERNSHIP ─────────────────────────── */

export interface Media {
  src: string;
  caption: string;
}

export type InternshipGroup =
  | 'Easyecom Operations'
  | 'API Testing and Automation'
  | 'Development and Automation'
  | 'Dashboard and Reporting'
  | 'Documentation and Coordination';

export interface InternshipTask {
  id: string;
  group: InternshipGroup;
  title: string;
  businessProblem: string;
  responsibility: string[];
  tools: string[];
  approach: string[];
  /** `null` renders as an "Outcome to be added" slot. Only add facts you can stand behind. */
  outcome: string | null;
  /** Screenshots, workflow diagrams or supporting documents. */
  media?: Media[];
  /** Optional code snippet shown in a monospace block. */
  snippet?: { label: string; code: string };
}

export const internship = {
  company: 'Quiklee',
  role: 'Product support intern',
  period: 'Aug 2026 – Present',
  summary:
    'Product support and platform management across FYND and EasyEcom: user and brand configuration, inventory, purchase orders, order processing and shipments, plus API testing, data-discrepancy analysis and Google Sheets automation.',
  tasks: [
    /* ── Easyecom Operations ── */
    {
      id: 'awb-issues',
      group: 'Easyecom Operations',
      title: 'Resolving already-created AWB number issues',
      businessProblem: 'Shipments that already had an AWB (airway bill) number could not move cleanly through the fulfilment flow, which left orders stuck.',
      responsibility: ['Diagnosed AWB generation issues, including AWB numbers that were already created.', 'Worked through the resolution so the affected orders could continue.'],
      tools: ['EasyEcom', 'FYND'],
      approach: ['Reviewed affected orders and the AWB state recorded in EasyEcom.', 'Resolved the pre-created AWB condition and confirmed the order could progress.'],
      outcome: null,
    },
    {
      id: 'users',
      group: 'Easyecom Operations',
      title: 'Creating and managing users in EasyEcom',
      businessProblem: 'Team members needed the right EasyEcom access to do their operational work, and access had to be set up and maintained correctly.',
      responsibility: ['Created and managed user accounts in EasyEcom.'],
      tools: ['EasyEcom'],
      approach: ['Set up each user account with the access their role required.', 'Kept user records up to date as responsibilities changed.'],
      outcome: null,
    },
    {
      id: 'hub-lane',
      group: 'Easyecom Operations',
      title: 'Hub and lane setup',
      businessProblem: 'Shipments needed hubs and lanes configured correctly before orders could be routed and shipped.',
      responsibility: ['Set up hubs and lanes as part of product and platform configuration.'],
      tools: ['EasyEcom', 'FYND'],
      approach: ['Configured hubs and lanes for the relevant brands and checked them against the shipping flow.'],
      outcome: null,
    },
    {
      id: 'fynd-mismatch',
      group: 'Easyecom Operations',
      title: 'Investigating FYND–EasyEcom data mismatches',
      businessProblem: 'Order and inventory data did not always match between FYND and EasyEcom, which made downstream operations unreliable.',
      responsibility: ['Analysed discrepancies between FYND and EasyEcom and documented the differences.'],
      tools: ['FYND', 'EasyEcom', 'Data comparison'],
      approach: ['Traced individual orders across both systems to find where the records diverged.', 'Grouped the findings into a clear list for follow-up.'],
      outcome: null,
    },
    {
      id: 'purchase-orders',
      group: 'Easyecom Operations',
      title: 'Creating purchase orders',
      businessProblem: 'Stock needed to be replenished through purchase orders that matched the requirement and were recorded correctly in the system.',
      responsibility: ['Created purchase orders in EasyEcom.'],
      tools: ['EasyEcom', 'Purchase orders'],
      approach: ['Entered purchase orders from the requirements I was given and checked the entries before submission.'],
      outcome: null,
    },
    {
      id: 'inventory',
      group: 'Easyecom Operations',
      title: 'Managing inventory',
      businessProblem: 'Inventory records had to stay accurate so that orders could be fulfilled from the stock that was actually available.',
      responsibility: ['Managed inventory in EasyEcom.'],
      tools: ['EasyEcom', 'Inventory management'],
      approach: ['Updated and checked inventory entries as stock information changed.'],
      outcome: null,
    },
    {
      id: 'orders',
      group: 'Easyecom Operations',
      title: 'Creating and processing orders',
      businessProblem: 'Incoming orders needed to be created and moved through processing without delay.',
      responsibility: ['Created orders and processed them through order processing and shipment operations.'],
      tools: ['EasyEcom', 'Order processing'],
      approach: ['Worked each order through its stages and checked that it reached the next step.'],
      outcome: null,
    },
    {
      id: 'outbound-errors',
      group: 'Easyecom Operations',
      title: 'Resolving outbound errors',
      businessProblem: 'Outbound errors stopped orders from being dispatched, so each error had to be found and cleared.',
      responsibility: ['Investigated outbound errors and worked through their resolution.'],
      tools: ['EasyEcom', 'Outbound workflow'],
      approach: ['Checked the error state for each affected order and applied the fix that unblocked it.'],
      outcome: null,
    },
    {
      id: 'scanned-brand-moved',
      group: 'Easyecom Operations',
      title: 'Investigating already-scanned orders and brand-moved orders',
      businessProblem: 'Orders that were already scanned, or that had moved between brands, did not follow the normal path and needed investigation.',
      responsibility: ['Looked into already-scanned orders and brand-moved orders to understand their status.'],
      tools: ['EasyEcom', 'FYND'],
      approach: ['Checked the scan and brand history of each order to explain its current state.'],
      outcome: null,
    },

    /* ── API Testing and Automation ── */
    {
      id: 'postman-status-api',
      group: 'API Testing and Automation',
      title: 'Testing order-status APIs using Postman',
      businessProblem: 'Order-status APIs had to return the correct status for each order, and that behaviour needed to be verified by testing rather than assumed.',
      responsibility: ['Performed functional and API testing of order-status endpoints using Postman.'],
      tools: ['Postman', 'REST APIs', 'Order-status APIs'],
      approach: ['Built requests for order-status endpoints and compared each response against the expected status.'],
      outcome: null,
    },
    {
      id: 'python-postman',
      group: 'API Testing and Automation',
      title: 'Developing Python scripts for Postman automation',
      businessProblem: 'Running the same Postman checks by hand was slow and easy to get wrong, especially across many orders.',
      responsibility: ['Wrote Python scripts that automate the Postman checks.'],
      tools: ['Python', 'Postman', 'Automation scripts'],
      approach: ['Scripted the repeated requests and checks so they could run in one pass.'],
      outcome: null,
      snippet: {
        label: 'Illustrative structure (replace with your script)',
        code: `import requests

def check_order_status(base_url, token, order_id, expected):
    resp = requests.get(f"{base_url}/orders/{order_id}/status",
                        headers={"Authorization": f"Bearer {token}"}, timeout=30)
    actual = resp.json().get("status")
    return {"order_id": order_id, "expected": expected,
            "actual": actual, "match": actual == expected}`,
      },
    },
    {
      id: 'status-mismatch',
      group: 'API Testing and Automation',
      title: 'Investigating order-status mismatches',
      businessProblem: 'Some orders showed a status in one place that did not match the status returned by the API.',
      responsibility: ['Investigated order-status mismatches and traced the root cause.'],
      tools: ['Postman', 'Order-status APIs', 'FYND', 'EasyEcom'],
      approach: ['Compared the API response with the status shown in the system for each mismatched order.'],
      outcome: null,
    },
    {
      id: 'delivered-status',
      group: 'API Testing and Automation',
      title: 'Working with order-status updates and validating delivered statuses',
      businessProblem: 'Delivered status updates had to be accurate, because they drive what is reported to the business.',
      responsibility: ['Validated delivered statuses across platforms.'],
      tools: ['Order-status APIs', 'Postman'],
      approach: ['Checked delivered orders against the status updates received and flagged any that did not match.'],
      outcome: null,
    },

    /* ── Development and Automation ── */
    {
      id: 'sheets-automation',
      group: 'Development and Automation',
      title: 'Google Sheets automation with FYND and EasyEcom APIs',
      businessProblem: 'AWB-based shipment tracking and date-range sales reporting were repetitive manual work in spreadsheets.',
      responsibility: ['Developed automated Google Sheets solutions using Google Apps Script.', 'Integrated the FYND and EasyEcom APIs for AWB-based shipment tracking and date-range sales reporting.'],
      tools: ['Google Apps Script', 'Google Sheets', 'FYND API', 'EasyEcom API'],
      approach: ['Automated data retrieval from both APIs into the sheets.', 'Applied formulas and data processing automatically.', 'Added a 30-minute refresh so the reports stay current.'],
      outcome: 'Reduced repetitive manual reporting.',
    },

    /* ── Dashboard and Reporting ── */
    {
      id: 'finance-dashboard',
      group: 'Dashboard and Reporting',
      title: 'Building a dashboard for the finance team',
      businessProblem: 'The finance team needed a clear view of the figures they work with, rather than assembling them by hand.',
      responsibility: ['Built a dashboard for the finance team.'],
      tools: ['Dashboard', 'Reporting'],
      approach: ['Structured the dashboard around the figures the finance team asked for.'],
      outcome: null,
    },
    {
      id: 'live-brand-dashboard',
      group: 'Dashboard and Reporting',
      title: 'Working with brand details in the new live dashboard',
      businessProblem: 'Brand details had to appear correctly in the new live dashboard so that each brand’s data was read in the right context.',
      responsibility: ['Worked with brand details within the new live dashboard.', 'Investigated dashboard inconsistencies.'],
      tools: ['Live dashboard', 'FYND dashboards'],
      approach: ['Checked the brand information shown in the dashboard against the source records.'],
      outcome: null,
    },
    {
      id: 'location-keys',
      group: 'Dashboard and Reporting',
      title: 'Managing brand location keys',
      businessProblem: 'Each brand needed the correct location key so that its records linked to the right location.',
      responsibility: ['Managed brand location keys.'],
      tools: ['Location keys', 'Brand configuration'],
      approach: ['Reviewed and maintained the location key assigned to each brand.'],
      outcome: null,
    },

    /* ── Documentation and Coordination ── */
    {
      id: 'fynd-easyecom-docs',
      group: 'Documentation and Coordination',
      title: 'Preparing FYND–EasyEcom documentation',
      businessProblem: 'The FYND–EasyEcom workflow needed written documentation so the team could follow it consistently.',
      responsibility: ['Prepared documentation for the FYND–EasyEcom workflow.'],
      tools: ['Documentation', 'FYND', 'EasyEcom'],
      approach: ['Wrote the documentation step by step, following the workflow as it actually ran.'],
      outcome: null,
    },
    {
      id: 'fynd-meetings',
      group: 'Documentation and Coordination',
      title: 'Participating in FYND meetings and preparing follow-up reports',
      businessProblem: 'Decisions and open issues from meetings had to be captured and followed up.',
      responsibility: ['Took part in FYND meetings and prepared the follow-up reports.'],
      tools: ['Meeting follow-ups', 'Reporting'],
      approach: ['Recorded the points discussed and turned them into a follow-up report.'],
      outcome: null,
    },
    {
      id: 'onboarding',
      group: 'Documentation and Coordination',
      title: 'Supporting account creation and onboarding communications',
      businessProblem: 'New accounts needed to be created and the people receiving them needed clear onboarding communication.',
      responsibility: ['Supported account creation and the onboarding messages around it.'],
      tools: ['Onboarding', 'Email communication'],
      approach: ['Helped set up accounts and wrote the communication that explained the next steps.'],
      outcome: null,
    },
    {
      id: 'printer-issues',
      group: 'Documentation and Coordination',
      title: 'Following up on printer-related issues',
      businessProblem: 'Printer problems affected the operational flow, so they needed to be tracked until they were resolved.',
      responsibility: ['Followed up on printer-related issues.'],
      tools: ['Issue follow-up'],
      approach: ['Tracked each reported printer issue and chased it to resolution.'],
      outcome: null,
    },
    {
      id: 'fynd-dashboard-learning',
      group: 'Documentation and Coordination',
      title: 'Learning and supporting FYND dashboard workflows',
      businessProblem: 'The team needed support using the FYND dashboard workflows, and I needed to learn them.',
      responsibility: ['Learned the FYND dashboard workflows and supported colleagues using them.'],
      tools: ['FYND dashboard'],
      approach: ['Worked through the dashboard workflows and shared what I learned with the team.'],
      outcome: null,
    },
    {
      id: 'easyecom-scheduled-trips',
      group: 'Documentation and Coordination',
      title: 'Learning EasyEcom workflows and scheduled-trip processes',
      businessProblem: 'Scheduled trips are part of the EasyEcom workflow, and they had to be understood before they could be supported.',
      responsibility: ['Learned the EasyEcom workflows and the scheduled-trip process.'],
      tools: ['EasyEcom', 'Scheduled trips'],
      approach: ['Studied how scheduled trips move through EasyEcom and how they connect to the other workflows.'],
      outcome: null,
    },
  ] as InternshipTask[],
};

/* ───────────────────────────── PROJECTS ───────────────────────────── */

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  features: string[];
  stack: string[];
  /** Architecture steps, rendered as a flow diagram. `null` shows a placeholder. */
  architecture: string[] | null;
  github: string | null;
  /** Deployment link. Keep `null` unless a real, working URL exists. */
  demo: string | null;
  media: Media[];
  accent: string;
}

export const projects: Project[] = [
  {
    id: 'smartrent-ai',
    title: 'SmartRent AI',
    subtitle: 'AI-powered rental management platform',
    summary:
      'A rental management platform that brings tenant management, rent tracking, AI room inspection and maintenance into one application, with an AI chatbot for rental questions.',
    features: [
      'Tenant management',
      'Rent and payment tracking',
      'AI room inspection',
      'Cleanliness-based reward system',
      'Property damage detection',
      'Maintenance requests',
      'AI rental chatbot',
    ],
    stack: ['Python', 'Streamlit', 'SQLite', 'Groq API'],
    architecture: ['Streamlit interface', 'Python application logic', 'SQLite data store', 'Groq API (chatbot)'],
    github: 'https://github.com/PreethikaMiryala/smartrent-ai',
    demo: null,
    media: [],
    accent: '#c9a25e',
  },
  {
    id: 'shubhakarya',
    title: 'ShubhaKarya',
    subtitle: 'Ganesh Pooja ticket booking platform',
    summary:
      'A booking platform for Ganesh Pooja events, covering registration, secure payment, seat allocation, QR-based kit redemption and administration.',
    features: [
      'Event registration and booking',
      'Secure payment integration',
      'Automated seat allocation',
      'QR-based kit redemption',
      'Admin management',
      'Email notifications',
      'AI chatbot',
    ],
    stack: [],
    architecture: null,
    github: null,
    demo: null,
    media: [],
    accent: '#e0b96b',
  },
];

/* ───────────────────────────── SKILLS ─────────────────────────────── */

export interface SkillGroup {
  category: string;
  /** Each skill lists where it was used, so every entry is backed by real work. */
  items: { name: string; evidence: string }[];
}

export const skills: SkillGroup[] = [
  {
    category: 'Programming Languages',
    items: [
      { name: 'Python', evidence: 'SmartRent AI, Postman automation, AI applications' },
      { name: 'TypeScript', evidence: 'Technical skills' },
      { name: 'Google Apps Script', evidence: 'Quiklee: Google Sheets automation' },
    ],
  },
  {
    category: 'Frontend Development',
    items: [
      { name: 'React.js', evidence: 'Technical skills' },
      { name: 'Next.js', evidence: 'Technical skills' },
      { name: 'Redux', evidence: 'Technical skills' },
      { name: 'Tailwind CSS', evidence: 'Technical skills' },
      { name: 'Streamlit', evidence: 'SmartRent AI, AI applications' },
      { name: 'Gradio', evidence: 'AI applications' },
    ],
  },
  {
    category: 'Backend Development',
    items: [
      { name: 'Node.js', evidence: 'Technical skills' },
      { name: 'Express.js', evidence: 'Technical skills' },
      { name: 'Python', evidence: 'SmartRent AI' },
      { name: 'FastAPI', evidence: 'Technical skills' },
      { name: 'REST APIs', evidence: 'Postman testing, FYND and EasyEcom integrations' },
      { name: 'Webhooks', evidence: 'Technical skills' },
    ],
  },
  {
    category: 'Databases',
    items: [
      { name: 'MySQL', evidence: 'Technical skills' },
      { name: 'MongoDB (Mongoose)', evidence: 'Technical skills' },
      { name: 'SQLite', evidence: 'SmartRent AI' },
    ],
  },
  {
    category: 'AI and Machine Learning',
    items: [
      { name: 'Large Language Models (LLMs)', evidence: 'AI-ML programme (Only AI)' },
      { name: 'Prompt and context engineering', evidence: 'AI-ML programme (Only AI)' },
      { name: 'Retrieval-Augmented Generation (RAG)', evidence: 'AI-ML programme (Only AI)' },
      { name: 'Groq API', evidence: 'SmartRent AI' },
      { name: 'Sarvam AI and ElevenLabs (voice agents)', evidence: 'AI-ML programme (Only AI)' },
    ],
  },
  {
    category: 'Automation and API Testing',
    items: [
      { name: 'Postman', evidence: 'Quiklee: order-status API testing' },
      { name: 'Python scripts for Postman automation', evidence: 'Quiklee' },
      { name: 'Google Apps Script automation', evidence: 'Quiklee: FYND and EasyEcom API sheets' },
      { name: 'n8n workflow automation', evidence: 'AI-ML programme (Only AI)' },
    ],
  },
  {
    category: 'Developer Tools',
    items: [
      { name: 'Git', evidence: 'Technical skills' },
      { name: 'GitHub', evidence: 'Project repositories' },
      { name: 'FYND & EasyEcom workflows', evidence: 'Quiklee' },
    ],
  },
  {
    category: 'Deployment and Cloud',
    items: [
      { name: 'Docker', evidence: 'Technical skills' },
      { name: 'GitHub Actions', evidence: 'Technical skills' },
      { name: 'AWS', evidence: 'Technical skills' },
      { name: 'GCP', evidence: 'Technical skills' },
    ],
  },
  {
    category: 'E-commerce and Integrations',
    items: [
      { name: 'Inventory management', evidence: 'Quiklee, technical skills' },
      { name: 'Cart and checkout workflows', evidence: 'Technical skills' },
      { name: 'Payment gateway integration (Razorpay)', evidence: 'Technical skills' },
      { name: 'Order processing and product catalogue', evidence: 'Quiklee, technical skills' },
      { name: 'CRM APIs and WhatsApp Business API', evidence: 'Technical skills' },
    ],
  },
];

/* ───────────────────────────── AI & AUTOMATION ────────────────────── */

export const aiAutomation = {
  intro:
    'Where I apply AI and automation: LLM applications with retrieval, voice and chat agents, workflow automation in n8n, and the AI features of SmartRent AI.',
  entries: [
    {
      title: 'LLMs, prompt engineering and RAG',
      body: 'Practical knowledge of large language models, prompt and context engineering, and Retrieval-Augmented Generation over custom knowledge bases. Learned in the AI-ML programme with Only AI.',
      tags: ['LLMs', 'Prompt engineering', 'RAG'],
    },
    {
      title: 'AI applications and agents',
      body: 'Built AI-powered applications in Python with Streamlit and Gradio, integrated LLM APIs, and explored conversational chatbots and voice-calling agents with Sarvam AI and ElevenLabs.',
      tags: ['Python', 'Streamlit', 'Gradio', 'Sarvam AI', 'ElevenLabs'],
    },
    {
      title: 'Workflow automation with n8n',
      body: 'Designed AI-driven automation workflows in n8n that connect APIs and external applications, orchestrate multi-agent systems, and automate repetitive business processes.',
      tags: ['n8n', 'APIs', 'Multi-agent systems'],
    },
    {
      title: 'SmartRent AI: chatbot and inspection',
      body: 'AI rental chatbot, AI room inspection and property damage detection, built into the SmartRent AI platform.',
      tags: ['Groq API', 'SmartRent AI'],
    },
  ],
};

/* ───────────────────────────── CERTIFICATIONS & AI PROGRAMS ───────── */

export interface Credential {
  title: string;
  issuer: string | null;
  date: string | null;
  /** Bullet points describing what was covered. */
  details?: string[];
  /** Certificate image. Put the file in /public/media and set its path. */
  image: string | null;
}

export const certifications: Credential[] = [
  {
    title: 'AI-ML · Offline AI Program (Cohort 04)',
    issuer: 'OnlyAI Academy',
    date: '26 Oct – 25 Nov 2026',
    details: [
      'Generative AI and LLM engineering: large language models, advanced prompt engineering, context engineering and Retrieval-Augmented Generation (RAG) over custom knowledge bases.',
      'AI application and agent development with Python, Streamlit and Gradio, LLM APIs, conversational chatbots and voice-calling agents using Sarvam AI and ElevenLabs.',
      'Intelligent automation and workflow orchestration with n8n, connecting APIs and external applications and orchestrating multi-agent systems.',
    ],
    image: '/media/cert-onlyai.jpg',
  },
];

export const aiPrograms: Credential[] = [
  // PLACEHOLDER — add further AI learning programmes you completed (the AI-ML programme above is listed under Certifications).
];

export const professionalDevelopment: Credential[] = [
  // PLACEHOLDER — workshops, courses and professional development.
];

/* ───────────────────────────── EDUCATION ──────────────────────────── */

export interface EducationEntry {
  institution: string | null;
  degree: string | null;
  period: string | null;
  details: string | null;
}

export const education: EducationEntry[] = [
  {
    institution: 'BITS Pilani – NxtWave of Innovation in Advanced Technologies',
    degree: 'B.Sc in Computer Science',
    period: 'July 2024 – Aug 2027',
    details: 'GPA 8.39',
  },
];

/* ───────────────────────────── ACHIEVEMENTS ───────────────────────── */

export interface Achievement {
  title: string;
  detail: string | null;
}

export const achievements: Achievement[] = [
  // PLACEHOLDER — add achievements you can document.
];

/* ───────────────────────────── CONTACT ────────────────────────────── */

export const contact = {
  closing: 'Every great journey begins with an idea. Let’s build something meaningful.',
  formRecipientName: 'Preethika',
};
