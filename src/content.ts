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

/**
 * One book on the shelf per GitHub repository. Every fact below was checked against
 * the repository's own code; every screenshot was taken from the app running locally.
 * `github` is null for private repositories, `demo` is null when no live site exists.
 */
export interface Project {
  /** Shelf key suffix and stable id. */
  id: string;
  /** The GitHub repository name, exactly as on GitHub. */
  repo: string;
  /** Title on the spine and the notebook cover (the repository name, written for reading). */
  title: string;
  /** The product's own name inside the app, when it differs from the repository. */
  product: string;
  /** One line shown on the hover card and the book's cover. */
  subtitle: string;
  /** X: the problem it solves. */
  problem: string;
  /** Z: how it solves it. */
  solution: string;
  /** Google XYZ bullets: accomplished [X], as measured by [Y], by doing [Z]. */
  xyz: string[];
  features: string[];
  stack: string[];
  /** Architecture steps, rendered as a list. */
  architecture: string[];
  github: string | null;
  /** Live, working URL only. */
  demo: string | null;
  /** Optional short code excerpt from the repository. */
  snippet?: { label: string; code: string };
  media: Media[];
  /** Spine colours. */
  color: string;
  accent: string;
  /** Notebook cover colour. */
  cover: 'black' | 'navy' | 'red' | 'green' | 'tan';
}

const GH = 'https://github.com/PreethikaMiryala/';

export const projects: Project[] = [
  {
    id: 'smartrent-ai',
    repo: 'smartrent-ai',
    title: 'SmartRent AI',
    product: 'SmartRent AI',
    subtitle: 'AI rental and property management',
    problem:
      'Small landlords track rent, room condition and repairs across notebooks and chats, and have no fair, consistent way to reward tenants who keep their rooms clean.',
    solution:
      'One Streamlit app with separate owner and tenant portals. Tenants upload monthly room photos, an AI vision model scores them, and the score becomes a rent discount the owner approves.',
    xyz: [
      'Replaced manual room checks with AI cleanliness scoring, measured by a 0–100 score across up to seven areas for every inspection, by sending room photos to a Groq-hosted vision model and turning its reply into a structured report.',
      'Turned cleanliness into a fair reward, measured by four discount tiers (10%, 5%, 2%, 0%) that can never be applied twice to one invoice, by building a reward engine with an owner-approval queue and a duplicate check.',
      'Kept every tenant’s data private, measured by portals where a tenant sees only their own room, invoices and inspections, by hashing passwords with PBKDF2-SHA-256 (100,000 rounds) and scoping every query to the signed-in user.',
      'Gave owners answers from their own records instead of guesses, measured by a chatbot grounded in a 13-table SQLite database, by building a context engine that reads rooms, rent, inspections, damage and repairs before each reply.',
    ],
    features: [
      'Owner dashboard with Plotly charts for occupancy, income and cleanliness',
      'Monthly invoices with partial payments (UPI, bank transfer, cash, cheque) and overdue tracking',
      'AI damage detection (cracks, damp walls, broken tiles) with low, medium and high severity',
      'One click turns a damage alert into a maintenance work order',
      'Tenant maintenance requests and reward history',
      'CSV exports for accounting',
      'Groq API key set in the app and kept only in session memory',
    ],
    stack: ['Python', 'Streamlit', 'SQLite', 'Groq API (vision + chat)', 'Pillow', 'Pandas', 'Plotly'],
    architecture: [
      '12 Streamlit pages for owners and tenants',
      'Service layer: Groq client, image analysis, chatbot context, rent and rewards',
      'SQLite database with 13 tables',
      'Groq vision and chat models',
    ],
    github: `${GH}smartrent-ai`,
    demo: null,
    media: [
      { src: '/media/projects/smartrent-dashboard.jpg', caption: 'Tenant dashboard: rent, invoice, cleanliness score and the latest AI inspection feedback' },
      { src: '/media/projects/smartrent-rewards.jpg', caption: 'Rewards page: the four discount tiers and the approved discount history' },
    ],
    color: '#e9dfc9',
    accent: '#8a6a3a',
    cover: 'tan',
  },
  {
    id: 'shubhakarya',
    repo: 'shubhakarya',
    title: 'ShubhaKarya',
    product: 'ShubhaKarya',
    subtitle: 'Pooja event booking and management',
    problem:
      'Ganesh Pooja festivals run bookings, payments, seating, kit handouts and donations on paper and spreadsheets, which leads to double-booked seats, long queues and money that is hard to trace.',
    solution:
      'A full-stack platform: families book several poojas in one order, pay through Razorpay, get one QR ticket per person that is scanned at three separate counters, and every rupee is tracked with an audit trail.',
    xyz: [
      'Prevented double-booked seats and lost payments, measured by seat, order and payment rows locked during each booking, unpaid orders that expire on their own, and automatic refunds when seats run out mid-payment or a payment is duplicated, by writing a transactional booking service in FastAPI and SQLAlchemy.',
      'Secured online payments, measured by every Razorpay checkout and webhook verified with an HMAC-SHA256 signature compared in constant time, by building a payment gateway service that rejects unsigned or tampered callbacks.',
      'Made festival entry and kit handouts fast and fraud-proof, measured by one QR ticket per attendee redeemed once at each of three independent scanners (entry, pooja kit, dress kit), by issuing 256-bit random tokens stored only as SHA-256 hashes.',
      'Built a platform that can be trusted with money and personal data, measured by 67 API endpoints over 38 database tables, role-based staff access, a full audit log and 49 automated tests, by designing the backend around RBAC, Supabase row-level security and pytest suites for payments, booking and privacy.',
    ],
    features: [
      'Group booking for several attendees across different poojas in one order',
      'Automatic seat allocation and digital tickets with a unique QR code each',
      'Separate scanners for entry, pooja kit and dress kit',
      'Donations, pledges and receipts',
      'Budgets, expenses, vendors and outstanding amounts',
      'Booking confirmations and session reminders by email (Resend)',
      'PDF tickets and receipts with the QR code embedded',
      'AI help chat for devotees (Groq)',
    ],
    stack: ['Next.js 16', 'React', 'TypeScript', 'Tailwind CSS', 'Python', 'FastAPI', 'SQLAlchemy', 'Alembic', 'PostgreSQL (Supabase)', 'Razorpay', 'Resend', 'Groq'],
    architecture: [
      'Next.js app on Vercel: booking, dashboard, scanners, AI chat',
      'Supabase Auth for email and password sign-in',
      'FastAPI backend on Railway: Razorpay, Resend email, Groq AI, QR engine',
      'Supabase PostgreSQL with row-level security',
    ],
    github: null,
    demo: null,
    media: [
      { src: '/media/projects/shubhakarya-home.jpg', caption: 'Home page: book pooja tickets or donate for the Ganesh Pooja Mahotsav' },
      { src: '/media/projects/shubhakarya-sessions.jpg', caption: 'Pooja sessions with price, time, venue and the kits each one includes' },
    ],
    color: '#2f5a44',
    accent: '#e4cf9b',
    cover: 'green',
  },
  {
    id: 'scan2order',
    repo: 'scan2order',
    title: 'Scan2Order',
    product: 'Scan2Order',
    subtitle: 'QR table ordering for restaurants',
    problem:
      'In busy restaurants, guests wait for a waiter to take their order, and the kitchen loses track of table orders written on paper slips.',
    solution:
      'Every table gets its own QR code. Guests scan it, order from the menu on their phone, and the order appears instantly on the staff dashboard, which updates the guest’s tracking page live.',
    xyz: [
      'Removed the wait for a waiter, measured by guests ordering straight from a menu opened by scanning their table’s QR code, by generating a QR code per table in the admin console that links to that restaurant’s menu.',
      'Made the kitchen queue live, measured by new orders and status changes reaching staff and guests instantly with no page refresh, by broadcasting new-order and order-status-updated events over Socket.IO from the Express API.',
      'Kept order handling consistent, measured by every order following one six-step flow (new, accepted, preparing, ready, delivered, cancelled), by validating and normalising each status on the server before saving it to Supabase.',
      'Protected the restaurant console, measured by bcrypt-hashed passwords, JWT sessions, protected admin routes and Google sign-in, by building the auth API in Express behind Helmet security headers.',
    ],
    features: [
      'Restaurant menu per table, with cart and checkout',
      'Table number filled in from the QR code, plus special instructions',
      'Live order tracking page for the guest',
      'Admin orders board: accept, preparing, ready, delivered',
      'Menu management and QR code management',
      'Admin dashboard',
    ],
    stack: ['React 19', 'Vite', 'Tailwind CSS', 'shadcn/ui', 'Framer Motion', 'GSAP', 'Node.js', 'Express 5', 'Socket.IO', 'Supabase', 'JWT', 'bcrypt'],
    architecture: [
      'Guest scans the table QR code',
      'React menu app (Vite, on Vercel)',
      'Express API with REST routes for auth, menu and orders',
      'Supabase PostgreSQL stores menus and orders',
      'Socket.IO pushes live events to the admin board and tracking page',
    ],
    github: `${GH}scan2order`,
    demo: 'https://scan2order.vercel.app',
    media: [
      { src: '/media/projects/scan2order-features.jpg', caption: 'Landing page: table QR menus, live order flow and a calm, premium look' },
      { src: '/media/projects/scan2order-admin.jpg', caption: 'Private restaurant console: sign in to run orders, menus and table QR codes' },
    ],
    color: '#c48a50',
    accent: '#3d2412',
    cover: 'red',
  },
  {
    id: 'cars',
    repo: 'Cars',
    title: 'Cars',
    product: 'Rotunda',
    subtitle: 'Interactive 3D car showroom',
    problem:
      'Car pages online show flat photos: you cannot walk around a car, see its paint under real light, or open its doors before visiting a showroom.',
    solution:
      'Rotunda, a 3D showroom in the browser: a round hall with a turning platform where visitors spin each car, change its paint, switch on the lights and open the doors and lids.',
    xyz: [
      'Let visitors explore cars as they would in a showroom, measured by 3 cars on a turning platform with 6 paints each and 3–4 moving parts per car (lights, doors, rear wing, front trunk, rear lid), by building the hall, the cars and the camera moves in three.js with React 19 and strict TypeScript.',
      'Made the paint look real, measured by reflections baked from the hall itself plus a studio HDRI under neutral tone mapping, by generating a PMREM environment map when the page loads.',
      'Kept a heavy 3D page quick to load, measured by meshopt-compressed models with WebP textures and only three runtime dependencies (React, React DOM, three.js), by compressing every model and writing plain CSS instead of UI libraries.',
      'Respected the artists’ work, measured by every model credited with its Creative Commons licence on the page and in CREDITS.md, by removing maker badges and renaming the cars for a made-up brand.',
    ],
    features: [
      'Each car first appears as a silhouette, then the hall lights up',
      'Drag to turn the car; scroll or use arrows to change car',
      'Paint swatches that update the car’s material live',
      'Toggles for lights, doors, rear wing and lids',
      'Spec panel with power, 0–60 time and top speed',
      'Menu with full model and asset credits',
    ],
    stack: ['React 19', 'TypeScript (strict)', 'Vite', 'three.js', 'GLTF + meshopt', 'HDRI lighting', 'Plain CSS'],
    architecture: [
      'content.ts: cars, paints, specs and toggles',
      'hall.ts: the round hall, arches, ring lamp and dotted floor',
      'cars.ts: loads each model and wires paint and moving parts',
      'showroom.ts: renderer, camera moves and interface',
    ],
    github: `${GH}Cars`,
    demo: 'https://rotunda-ten.vercel.app',
    media: [
      { src: '/media/projects/rotunda-showroom.jpg', caption: 'The Halvard on the turning platform, with paint swatches, toggles and specs' },
      { src: '/media/projects/rotunda-reveal.jpg', caption: 'The opening reveal: the car appears as a silhouette before the hall lights up' },
    ],
    color: '#2b2b2e',
    accent: '#e3bb6e',
    cover: 'black',
  },
  {
    id: '4g-website',
    repo: '4G-Website',
    title: '4G Website',
    product: 'G4 Naturals',
    subtitle: 'Online store for Unani and herbal remedies',
    problem:
      'G4 Naturals, a maker of Unani and natural remedies, sold mostly by word of mouth and needed a real online store with customer accounts, orders and an admin portal.',
    solution:
      'A full-stack Next.js store on PostgreSQL: customers browse by category, sign in, keep a cart that survives reloads and check out in three steps, while the owner manages products from an admin portal.',
    xyz: [
      'Put the brand’s catalogue online, measured by 19 pages covering shop, categories, product details, cart, checkout, account, FAQ and policy pages, by building a Next.js App Router storefront with separate store and admin sections.',
      'Modelled the whole business in one schema, measured by 11 Prisma models (users, sessions, addresses, products, orders, order items, reviews, settings, FAQ and more) on PostgreSQL, by designing the relational data with Prisma ORM.',
      'Let customers keep their cart and sign in safely, measured by a cart and wishlist that survive page reloads and email or Google sign-in with bcrypt-hashed passwords, by using Zustand with persistent storage and NextAuth.js.',
      'Kept checkout short, measured by a 3-step flow (shipping, payment, confirmation) that saves each order through an API route, by writing an orders endpoint that records items, address and payment method.',
    ],
    features: [
      'Shop with search and sorting, and categories such as pain relief, vitality and skin care',
      'Product detail pages with add to cart',
      'Accounts with saved addresses',
      'Three-step checkout',
      'Admin dashboard and product management',
      'About, contact, FAQ, shipping, privacy and terms pages',
    ],
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS v4', 'Zustand', 'Prisma', 'PostgreSQL', 'NextAuth.js', 'Framer Motion'],
    architecture: [
      'Next.js App Router: store and admin route groups',
      'API routes for sign-up, sign-in and orders',
      'Prisma ORM over PostgreSQL',
      'Zustand store for the cart and wishlist',
    ],
    github: `${GH}4G-Website`,
    demo: null,
    media: [
      { src: '/media/projects/g4naturals-shop.jpg', caption: 'Shop page: “The Art of Natural Healing” collection with search and sorting' },
      { src: '/media/projects/g4naturals-categories.jpg', caption: 'Shop by category: eight categories of natural remedies' },
    ],
    color: '#b4533b',
    accent: '#f1dcb0',
    cover: 'red',
  },
  {
    id: '4g-aruvedic',
    repo: '4G-Aruvedic-',
    title: '4G Aruvedic',
    product: 'Aruvedic',
    subtitle: 'Ayurveda e-commerce store and admin',
    problem:
      'A small Ayurvedic wellness brand needed an online store as calm as its products, and a back office to run orders, stock, coupons and reviews without a developer.',
    solution:
      'A React storefront and admin panel on an Express REST API, built without any third-party UI library.',
    xyz: [
      'Built a complete shopping journey, measured by 17 routes from the home page to a 3-step checkout (address, payment, review) and order confirmation, by writing a React Router app with a shared cart, wishlist and account context.',
      'Gave the brand a self-serve back office, measured by 6 admin screens (dashboard, orders, products, customers, coupons, reviews) backed by 14 REST endpoints, by building an Express API that includes a 14-day sales dashboard.',
      'Kept the look distinctive and the app light, measured by zero UI libraries, 35+ hand-drawn SVG icons and botanical SVG product art, by building a small component kit and a theme system with 3 colour palettes and 3 font pairings.',
    ],
    features: [
      'Hero slider, category strip and featured products',
      'Shop with category filters, price and rating sort, search, grid or list view',
      'Product page with pack sizes and tabs for use, ingredients and reviews',
      'Cart with coupon codes, wishlist, sign in and profile',
      'Admin: revenue chart, best sellers, low-stock alerts',
      'Admin: create and pause coupons, approve or reject reviews',
    ],
    stack: ['React', 'Vite', 'React Router', 'Axios', 'CSS variables', 'Node.js', 'Express'],
    architecture: [
      'React single-page app built with Vite',
      '/api requests proxied to the server',
      'Express REST API: products, orders, customers, coupons, reviews, dashboard',
      'In-memory data store',
    ],
    github: `${GH}4G-Aruvedic-`,
    demo: null,
    media: [
      { src: '/media/projects/aruvedic-home.jpg', caption: 'Storefront: “Ritual over routine.” with the monsoon collection' },
      { src: '/media/projects/aruvedic-admin.jpg', caption: 'Admin dashboard: revenue, orders, best sellers and low stock' },
    ],
    color: '#d4a03a',
    accent: '#3b2410',
    cover: 'tan',
  },
  {
    id: 'little-wins-book',
    repo: 'little-wins-book',
    title: 'Little Wins Book',
    product: 'Little Wins',
    subtitle: 'A diary for good moments',
    problem:
      'Good moments — a kind message, a green build, a finished run — get lost in chats and screenshot folders, and are hard to find on a bad day.',
    solution:
      'A private diary that looks and behaves like a real pocket notebook. Drop or paste a screenshot on it and it gets taped onto the next page.',
    xyz: [
      'Made saving a win effortless, measured by a single drag-and-drop or paste to tape a screenshot onto the next page, by handling drop and paste events and storing each win in the browser’s IndexedDB.',
      'Made a web page feel like a real notebook, measured by a book that lifts off the desk through 20 rendered frames and pages that fold along a true crease, by computing the fold line and clipping the page with the Sutherland–Hodgman algorithm and CSS clip-path.',
      'Kept the diary private and safe, measured by nothing ever uploaded or synced and a one-file backup and restore, by keeping all data on the device and validating every backup before it is restored.',
      'Let each person make it their own, measured by 5 cover colours and a choice of handwriting, by rendering every cover and mapping the notebook’s name onto it with a matrix3d homography.',
    ],
    features: [
      'Welcome card to name the diary and pick a cover and handwriting',
      'Drag, drop or paste screenshots to add a win',
      'Realistic page turns by click, drag or arrow keys',
      'Click a picture to zoom in',
      'Backup and restore as a JSON file',
      'The notebook reader in this library is built from it',
    ],
    stack: ['HTML', 'CSS', 'JavaScript (ES modules)', 'IndexedDB', 'Pre-rendered WebP art'],
    architecture: [
      'book.js: lift-off animation, cover swing and title',
      'turn.js: fold geometry, clip paths and shadows',
      'pages.js: what goes on each page',
      'storage.js: wins saved in IndexedDB',
    ],
    github: null,
    demo: null,
    media: [
      { src: '/media/projects/littlewins-welcome.jpg', caption: 'The shut notebook and the welcome card: name it, pick a cover and a handwriting' },
      { src: '/media/projects/littlewins-open.jpg', caption: 'The open diary: a taped screenshot and the “add a win” frame' },
    ],
    color: '#3b4a6b',
    accent: '#f1e2c0',
    cover: 'navy',
  },
  {
    id: 'preethika-portfolio',
    repo: 'preethika-portfolio',
    title: 'Preethika Portfolio',
    product: 'Portfolio 2026',
    subtitle: 'Illustrated library-room portfolio',
    problem:
      'A plain résumé page does not show personality, and recruiters rarely explore past the first screen.',
    solution:
      'An illustrated library room: pull the cord to switch on the light, hover a book to preview it, and click it to open that part of my story.',
    xyz: [
      'Turned a résumé into a place to explore, measured by one illustrated room where each book opens a section (about, skills, education, certification, contact, internship, projects), by building the room and the book viewer as React components in Next.js.',
      'Kept the content easy to change, measured by every word living in typed data files that become book pages automatically, by writing a shelf builder that turns the data into pages.',
      'Shipped with confidence, measured by 30 automated tests over the data, the shelf and the scene logic, by writing tests with Vitest and Testing Library.',
      'Made it fast and considerate, measured by a static site that any host can serve and motion switched off for visitors who ask for reduced motion, by using Next.js static export and a reduced-motion hook.',
    ],
    features: [
      'Pull-cord lamp that lights the room',
      'Hover cards and zoom-in book viewer',
      'Pages generated from typed data files',
      'Reduced-motion support',
    ],
    stack: ['Next.js (static export)', 'React 19', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'GSAP', 'Lenis', 'Vitest'],
    architecture: [
      'data/: about, internship, projects, skills, education',
      'data/shelf.ts turns the data into book pages',
      'components/library: room, books, hover card and book viewer',
      'Static export served from Vercel',
    ],
    github: `${GH}preethika-portfolio`,
    demo: 'https://preethika-portfolio-bice.vercel.app',
    media: [{ src: '/media/projects/portfolio-room.jpg', caption: 'The room with the light on: the shelf of books, the lamp and the portrait frame' }],
    color: '#5a2f3c',
    accent: '#ecd3a6',
    cover: 'red',
  },
  {
    id: 'orchard-manager',
    repo: 'orchard-manager',
    title: 'Orchard Manager',
    product: 'Orchard Manager',
    subtitle: 'Spring Boot orchard and fruit-tree records',
    problem:
      'Orchard owners need to know which trees grow in which orchard, when each was planted and what variety it is, and paper records make that slow to look up.',
    solution:
      'A Spring Boot web app with pages to add, list and edit orchards and their fruit trees, built in clean controller, service and repository layers.',
    xyz: [
      'Organised orchard records, measured by full create, read and update flows for two related entities (an orchard has many fruit trees) seeded with 20 records at start-up, by building controller, service and repository layers with Spring Data JPA.',
      'Made the tree list load in one database call, measured by a single JOIN FETCH query instead of one query per tree (the N+1 problem), by writing a custom JPQL query in the repository.',
      'Proved the code works, measured by 9 passing JUnit 5 tests across the service and repository layers, by mocking repositories with Mockito and testing the join query with @DataJpaTest.',
      'Handled bad input gracefully, measured by clear error pages instead of stack traces when data rules are broken, by adding a global @ControllerAdvice exception handler.',
    ],
    features: [
      'Lists of orchards and of fruit trees with their orchard',
      'Add and edit forms for orchards and trees',
      'Sample data loaded automatically on start-up',
      'Friendly error page for integrity violations',
    ],
    stack: ['Java 17', 'Spring Boot 3.2', 'Spring Data JPA', 'Hibernate', 'H2', 'JSP', 'JSTL', 'JUnit 5', 'Mockito', 'Maven'],
    architecture: [
      'JSP views with JSTL',
      'Controllers for home, orchards and trees',
      'Services with the business rules',
      'Spring Data JPA repositories over H2',
    ],
    github: `${GH}orchard-manager`,
    demo: null,
    media: [
      { src: '/media/projects/orchard-trees.jpg', caption: 'All fruit trees, each shown with its orchard through one join query' },
      { src: '/media/projects/orchard-add.jpg', caption: 'Add a new fruit tree and assign it to an orchard' },
    ],
    color: '#7a8a6a',
    accent: '#2a2a1c',
    cover: 'green',
  },
  {
    id: 'warehouse',
    repo: 'WAREHOUSE',
    title: 'Warehouse',
    product: 'Global Logistics and Supply Chain Management System',
    subtitle: 'SQL database for global logistics',
    problem:
      'A global logistics company has to know where every shipment is, who carries each leg of its journey, which warehouse holds it and whether customs has cleared it.',
    solution:
      'A relational MySQL database that links clients, carriers, warehouses, staff and shipments, and records every route leg, warehouse stay, customs check and cross-dock transfer.',
    xyz: [
      'Tracked every shipment from end to end, measured by 9 linked tables for clients, carriers, warehouses, employees, shipments, route legs, storage history, customs and cross-docking, by designing a normalised MySQL schema.',
      'Kept the data consistent by design, measured by 14 foreign keys, ENUM types for carrier mode and customs status, and a CHECK rule so each employee belongs to a warehouse or a carrier but never both, by writing the rules into the schema itself.',
      'Modelled journeys with several legs, measured by a Shanghai-to-London shipment stored as two route legs via Hong Kong with a cross-dock transfer between them, by linking the route and cross-docking tables to each shipment.',
    ],
    features: [
      'Clients as senders and receivers of shipments',
      'Air, land and sea carriers with their staff',
      'Warehouse capacity and storage history',
      'Customs clearance status per country',
      'Cross-docking between incoming and outgoing routes',
      'Sample data for three clients, carriers and warehouses',
    ],
    stack: ['MySQL', 'SQL (DDL and DML)', 'ER modelling'],
    architecture: [
      'Core: clients, carriers, warehouses, employees',
      'Shipments linked to sender, receiver and current warehouse',
      'Journey: route legs, storage history, cross-docking',
      'Compliance: customs clearance',
    ],
    github: `${GH}WAREHOUSE`,
    demo: null,
    snippet: {
      label: 'From the schema: every employee works for a warehouse or a carrier, never both',
      code: `CREATE TABLE Employees (
  EmployeeID  INT PRIMARY KEY,
  Name        VARCHAR(100) NOT NULL,
  Role        VARCHAR(50) NOT NULL,
  WarehouseID INT,
  CarrierID   INT,
  FOREIGN KEY (WarehouseID)
    REFERENCES Warehouses(WarehouseID),
  FOREIGN KEY (CarrierID)
    REFERENCES Carriers(CarrierID),
  CHECK (
    (WarehouseID IS NOT NULL
       AND CarrierID IS NULL)
    OR (WarehouseID IS NULL
       AND CarrierID IS NOT NULL))
);`,
    },
    media: [{ src: '/media/projects/warehouse-er.jpg', caption: 'The entity-relationship diagram of all nine tables' }],
    color: '#8c6a52',
    accent: '#f3e3c2',
    cover: 'black',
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
