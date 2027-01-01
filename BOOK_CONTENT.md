# What is written in each book

Everything below is exactly what the notebooks show, taken from the running site. All of it comes from one file, **`src/content.ts`**: send me your changes (edit this file, or just tell me in chat) and I will update it.

How to read it: **headings in small capitals** are the labels above each entry, *“to be added”* boxes are empty placeholders, and a 📷 line is a photo or screenshot on the page.

## Text outside the books

- **Wall title:** Preethika Miryala / Library
- **Top-left tagline:** Building ideas, exploring technology, and turning imagination into reality.
- **Top-left line under it:** Explore the library. Every book has a story.
- **Location / email / phone:** Hyderabad, India · miryalapreethika@gmail.com · +91 9392371176
- **Links:** GitHub https://github.com/PreethikaMiryala · LinkedIn https://www.linkedin.com/in/preethika-miryala-7bb6142a3/ · Medium https://medium.com/@miryalapreethika

## Book list

| Book | Description | Where to find it |
|---|---|---|
| About Me | Who I am and what I build | “About” spine |
| Internship | Case studies from every task I worked on | “Internship” spine |
| SmartRent AI | AI rental and property management | “SmartRent AI” spine |
| ShubhaKarya | Pooja event booking and management | “ShubhaKarya” spine |
| Scan2Order | QR table ordering for restaurants | “Scan2Order” spine |
| Cars | Interactive 3D car showroom | “Cars” spine |
| 4G Website | Online store for Unani and herbal remedies | “4G Website” spine |
| 4G Aruvedic | Ayurveda e-commerce store and admin | “4G Aruvedic” spine |
| Little Wins Book | A diary for good moments | “Little Wins Book” spine |
| Preethika Portfolio | Illustrated library-room portfolio | “Preethika Portfolio” spine |
| Orchard Manager | Spring Boot orchard and fruit-tree records | “Orchard Manager” spine |
| Warehouse | SQL database for global logistics | “Warehouse” spine |
| Technical Skills | Tools and technologies, by category | Not on the shelf (written, not shown on the site) |
| AI & Automation | AI tooling and automation work | Not on the shelf (written, not shown on the site) |
| Certifications | Certificates and AI learning programs | Not on the shelf (written, not shown on the site) |
| Education | Educational background and development | Not on the shelf (written, not shown on the site) |
| Achievements | Recognition and milestones | Not on the shelf (written, not shown on the site) |
| Contact | Let’s build something meaningful | Not on the shelf (written, not shown on the site) |

---

## About Me

*Opened from: “About” spine.*

### about me

- 📷 **Photo:** `/media/photo.jpg` — label: *hyderabad* — caption: “Building ideas, exploring technology, and turning imagination into reality.”

**HELLO**

**i'm preethika**

I am an aspiring technology professional interested in AI, software development, automation, and building practical digital solutions.

**WHAT I ENJOY**

I enjoy exploring new technologies, solving real-world problems, and turning ideas into working applications.

**FOCUS**

- AI & machine learning
- Software development
- Automation
- Practical digital solutions

**FIND ME**

Links: GitHub (https://github.com/PreethikaMiryala) · LinkedIn (https://www.linkedin.com/in/preethika-miryala-7bb6142a3/) · Medium (https://medium.com/@miryalapreethika)

*Last page:* “more soon” box.

---

## Internship

*Opened from: “Internship” spine.*

### internship

**AUG 2026 – PRESENT**

**Quiklee · Product support intern**

Product support and platform management across FYND and EasyEcom: user and brand configuration, inventory, purchase orders, order processing and shipments, plus API testing, data-discrepancy analysis and Google Sheets automation.

### easyecom operations

**EASYECOM · FYND**

**resolving already-created awb number issues**

Shipments that already had an AWB (airway bill) number could not move cleanly through the fulfilment flow, which left orders stuck.

- Diagnosed AWB generation issues, including AWB numbers that were already created.
- Worked through the resolution so the affected orders could continue.
- Reviewed affected orders and the AWB state recorded in EasyEcom.
- Resolved the pre-created AWB condition and confirmed the order could progress.

**EASYECOM**

**creating and managing users in easyecom**

Team members needed the right EasyEcom access to do their operational work, and access had to be set up and maintained correctly.

- Created and managed user accounts in EasyEcom.
- Set up each user account with the access their role required.
- Kept user records up to date as responsibilities changed.

**EASYECOM · FYND**

**hub and lane setup**

Shipments needed hubs and lanes configured correctly before orders could be routed and shipped.

- Set up hubs and lanes as part of product and platform configuration.
- Configured hubs and lanes for the relevant brands and checked them against the shipping flow.

**FYND · EASYECOM · DATA COMPARISON**

**investigating fynd–easyecom data mismatches**

Order and inventory data did not always match between FYND and EasyEcom, which made downstream operations unreliable.

- Analysed discrepancies between FYND and EasyEcom and documented the differences.
- Traced individual orders across both systems to find where the records diverged.
- Grouped the findings into a clear list for follow-up.

**EASYECOM · PURCHASE ORDERS**

**creating purchase orders**

Stock needed to be replenished through purchase orders that matched the requirement and were recorded correctly in the system.

- Created purchase orders in EasyEcom.
- Entered purchase orders from the requirements I was given and checked the entries before submission.

**EASYECOM · INVENTORY MANAGEMENT**

**managing inventory**

Inventory records had to stay accurate so that orders could be fulfilled from the stock that was actually available.

- Managed inventory in EasyEcom.
- Updated and checked inventory entries as stock information changed.

**EASYECOM · ORDER PROCESSING**

**creating and processing orders**

Incoming orders needed to be created and moved through processing without delay.

- Created orders and processed them through order processing and shipment operations.
- Worked each order through its stages and checked that it reached the next step.

**EASYECOM · OUTBOUND WORKFLOW**

**resolving outbound errors**

Outbound errors stopped orders from being dispatched, so each error had to be found and cleared.

- Investigated outbound errors and worked through their resolution.
- Checked the error state for each affected order and applied the fix that unblocked it.

**EASYECOM · FYND**

**investigating already-scanned orders and brand-moved orders**

Orders that were already scanned, or that had moved between brands, did not follow the normal path and needed investigation.

- Looked into already-scanned orders and brand-moved orders to understand their status.
- Checked the scan and brand history of each order to explain its current state.

### api testing and automation

**POSTMAN · REST APIS · ORDER-STATUS APIS**

**testing order-status apis using postman**

Order-status APIs had to return the correct status for each order, and that behaviour needed to be verified by testing rather than assumed.

- Performed functional and API testing of order-status endpoints using Postman.
- Built requests for order-status endpoints and compared each response against the expected status.

**PYTHON · POSTMAN · AUTOMATION SCRIPTS**

**developing python scripts for postman automation**

Running the same Postman checks by hand was slow and easy to get wrong, especially across many orders.

- Wrote Python scripts that automate the Postman checks.
- Scripted the repeated requests and checks so they could run in one pass.

```
# Illustrative structure (replace with your script)
import requests

def check_order_status(base_url, token, order_id, expected):
    resp = requests.get(f"{base_url}/orders/{order_id}/status",
                        headers={"Authorization": f"Bearer {token}"}, timeout=30)
    actual = resp.json().get("status")
    return {"order_id": order_id, "expected": expected,
            "actual": actual, "match": actual == expected}
```

**POSTMAN · ORDER-STATUS APIS · FYND · EASYECOM**

**investigating order-status mismatches**

Some orders showed a status in one place that did not match the status returned by the API.

- Investigated order-status mismatches and traced the root cause.
- Compared the API response with the status shown in the system for each mismatched order.

**ORDER-STATUS APIS · POSTMAN**

**working with order-status updates and validating delivered statuses**

Delivered status updates had to be accurate, because they drive what is reported to the business.

- Validated delivered statuses across platforms.
- Checked delivered orders against the status updates received and flagged any that did not match.

### development and automation

**GOOGLE APPS SCRIPT · GOOGLE SHEETS · FYND API · EASYECOM API**

**google sheets automation with fynd and easyecom apis**

AWB-based shipment tracking and date-range sales reporting were repetitive manual work in spreadsheets.

- Developed automated Google Sheets solutions using Google Apps Script.
- Integrated the FYND and EasyEcom APIs for AWB-based shipment tracking and date-range sales reporting.
- Automated data retrieval from both APIs into the sheets.
- Applied formulas and data processing automatically.
- Added a 30-minute refresh so the reports stay current.

**OUTCOME**

**reduced repetitive manual reporting.**

### dashboard and reporting

**DASHBOARD · REPORTING**

**building a dashboard for the finance team**

The finance team needed a clear view of the figures they work with, rather than assembling them by hand.

- Built a dashboard for the finance team.
- Structured the dashboard around the figures the finance team asked for.

**LIVE DASHBOARD · FYND DASHBOARDS**

**working with brand details in the new live dashboard**

Brand details had to appear correctly in the new live dashboard so that each brand’s data was read in the right context.

- Worked with brand details within the new live dashboard.
- Investigated dashboard inconsistencies.
- Checked the brand information shown in the dashboard against the source records.

**LOCATION KEYS · BRAND CONFIGURATION**

**managing brand location keys**

Each brand needed the correct location key so that its records linked to the right location.

- Managed brand location keys.
- Reviewed and maintained the location key assigned to each brand.

### documentation and coordination

**DOCUMENTATION · FYND · EASYECOM**

**preparing fynd–easyecom documentation**

The FYND–EasyEcom workflow needed written documentation so the team could follow it consistently.

- Prepared documentation for the FYND–EasyEcom workflow.
- Wrote the documentation step by step, following the workflow as it actually ran.

**MEETING FOLLOW-UPS · REPORTING**

**participating in fynd meetings and preparing follow-up reports**

Decisions and open issues from meetings had to be captured and followed up.

- Took part in FYND meetings and prepared the follow-up reports.
- Recorded the points discussed and turned them into a follow-up report.

**ONBOARDING · EMAIL COMMUNICATION**

**supporting account creation and onboarding communications**

New accounts needed to be created and the people receiving them needed clear onboarding communication.

- Supported account creation and the onboarding messages around it.
- Helped set up accounts and wrote the communication that explained the next steps.

**ISSUE FOLLOW-UP**

**following up on printer-related issues**

Printer problems affected the operational flow, so they needed to be tracked until they were resolved.

- Followed up on printer-related issues.
- Tracked each reported printer issue and chased it to resolution.

**FYND DASHBOARD**

**learning and supporting fynd dashboard workflows**

The team needed support using the FYND dashboard workflows, and I needed to learn them.

- Learned the FYND dashboard workflows and supported colleagues using them.
- Worked through the dashboard workflows and shared what I learned with the team.

**EASYECOM · SCHEDULED TRIPS**

**learning easyecom workflows and scheduled-trip processes**

Scheduled trips are part of the EasyEcom workflow, and they had to be understood before they could be supported.

- Learned the EasyEcom workflows and the scheduled-trip process.
- Studied how scheduled trips move through EasyEcom and how they connect to the other workflows.

*Last page:* “more soon” box.

---

## Project books (one per GitHub repository)

Each project has its own book, named after its repository. Every book follows the same order: the problem (X) and how I solved it (Z) with the project links, screenshots taken from the running app, results written in Google’s XYZ form (“Accomplished [X], as measured by [Y], by doing [Z]”), what it does, what it is built with, how it fits together, and a last page with the links again. Every number comes from the repository’s own code.

Not included: the **ecommerce** repository is empty, and this library’s own repository is the site you are reading.

---

## SmartRent AI

*Opened from: “SmartRent AI” spine. Hover card: “AI rental and property management”.*

### smartrent ai

**AI RENTAL AND PROPERTY MANAGEMENT · ON GITHUB**

**smartrent ai**

The problem (X): Small landlords track rent, room condition and repairs across notebooks and chats, and have no fair, consistent way to reward tenants who keep their rooms clean.

How I solved it (Z): One Streamlit app with separate owner and tenant portals. Tenants upload monthly room photos, an AI vision model scores them, and the score becomes a rent discount the owner approves.

Links: github · smartrent-ai (https://github.com/PreethikaMiryala/smartrent-ai)

- 📷 **Screenshot:** `/media/projects/smartrent-dashboard.jpg` — caption: “Tenant dashboard: rent, invoice, cleanliness score and the latest AI inspection feedback”

- 📷 **Screenshot:** `/media/projects/smartrent-rewards.jpg` — caption: “Rewards page: the four discount tiers and the approved discount history”

**WHAT I ACHIEVED · GOOGLE XYZ**

Accomplished [X], as measured by [Y], by doing [Z].

- Replaced manual room checks with AI cleanliness scoring, measured by a 0–100 score across up to seven areas for every inspection, by sending room photos to a Groq-hosted vision model and turning its reply into a structured report.
- Turned cleanliness into a fair reward, measured by four discount tiers (10%, 5%, 2%, 0%) that can never be applied twice to one invoice, by building a reward engine with an owner-approval queue and a duplicate check.

**WHAT I ACHIEVED · CONTINUED**

- Kept every tenant’s data private, measured by portals where a tenant sees only their own room, invoices and inspections, by hashing passwords with PBKDF2-SHA-256 (100,000 rounds) and scoping every query to the signed-in user.
- Gave owners answers from their own records instead of guesses, measured by a chatbot grounded in a 13-table SQLite database, by building a context engine that reads rooms, rent, inspections, damage and repairs before each reply.

**WHAT IT DOES**

- Owner dashboard with Plotly charts for occupancy, income and cleanliness
- Monthly invoices with partial payments (UPI, bank transfer, cash, cheque) and overdue tracking
- AI damage detection (cracks, damp walls, broken tiles) with low, medium and high severity
- One click turns a damage alert into a maintenance work order
- Tenant maintenance requests and reward history
- CSV exports for accounting
- Groq API key set in the app and kept only in session memory

**BUILT WITH**

**Python · Streamlit · SQLite · Groq API (vision + chat) · Pillow · Pandas · Plotly**

**HOW IT FITS TOGETHER**

- 12 Streamlit pages for owners and tenants
- Service layer: Groq client, image analysis, chatbot context, rent and rewards
- SQLite database with 13 tables
- Groq vision and chat models

**OPEN THE PROJECT**

The code is on GitHub; there is no live site yet.

Links: github · smartrent-ai (https://github.com/PreethikaMiryala/smartrent-ai)

*Last page:* “more soon” box.

---

## ShubhaKarya

*Opened from: “ShubhaKarya” spine. Hover card: “Pooja event booking and management”.*

### shubhakarya

**POOJA EVENT BOOKING AND MANAGEMENT · PRIVATE REPOSITORY**

**shubhakarya**

The problem (X): Ganesh Pooja festivals run bookings, payments, seating, kit handouts and donations on paper and spreadsheets, which leads to double-booked seats, long queues and money that is hard to trace.

How I solved it (Z): A full-stack platform: families book several poojas in one order, pay through Razorpay, get one QR ticket per person that is scanned at three separate counters, and every rupee is tracked with an audit trail.

- 📷 **Screenshot:** `/media/projects/shubhakarya-home.jpg` — caption: “Home page: book pooja tickets or donate for the Ganesh Pooja Mahotsav”

- 📷 **Screenshot:** `/media/projects/shubhakarya-sessions.jpg` — caption: “Pooja sessions with price, time, venue and the kits each one includes”

**WHAT I ACHIEVED · GOOGLE XYZ**

Accomplished [X], as measured by [Y], by doing [Z].

- Prevented double-booked seats and lost payments, measured by seat, order and payment rows locked during each booking, unpaid orders that expire on their own, and automatic refunds when seats run out mid-payment or a payment is duplicated, by writing a transactional booking service in FastAPI and SQLAlchemy.
- Secured online payments, measured by every Razorpay checkout and webhook verified with an HMAC-SHA256 signature compared in constant time, by building a payment gateway service that rejects unsigned or tampered callbacks.

**WHAT I ACHIEVED · CONTINUED**

- Made festival entry and kit handouts fast and fraud-proof, measured by one QR ticket per attendee redeemed once at each of three independent scanners (entry, pooja kit, dress kit), by issuing 256-bit random tokens stored only as SHA-256 hashes.
- Built a platform that can be trusted with money and personal data, measured by 67 API endpoints over 38 database tables, role-based staff access, a full audit log and 49 automated tests, by designing the backend around RBAC, Supabase row-level security and pytest suites for payments, booking and privacy.

**WHAT IT DOES**

- Group booking for several attendees across different poojas in one order
- Automatic seat allocation and digital tickets with a unique QR code each
- Separate scanners for entry, pooja kit and dress kit
- Donations, pledges and receipts
- Budgets, expenses, vendors and outstanding amounts
- Booking confirmations and session reminders by email (Resend)
- PDF tickets and receipts with the QR code embedded
- AI help chat for devotees (Groq)

**BUILT WITH**

**Next.js 16 · React · TypeScript · Tailwind CSS · Python · FastAPI · SQLAlchemy · Alembic · PostgreSQL (Supabase) · Razorpay · Resend · Groq**

**HOW IT FITS TOGETHER**

- Next.js app on Vercel: booking, dashboard, scanners, AI chat
- Supabase Auth for email and password sign-in
- FastAPI backend on Railway: Razorpay, Resend email, Groq AI, QR engine
- Supabase PostgreSQL with row-level security

**OPEN THE PROJECT**

**private for now**

The code lives in a private repository. Ask me for a walkthrough.

*Last page:* “more soon” box.

---

## Scan2Order

*Opened from: “Scan2Order” spine. Hover card: “QR table ordering for restaurants”.*

### scan2order

**QR TABLE ORDERING FOR RESTAURANTS · LIVE**

**scan2order**

The problem (X): In busy restaurants, guests wait for a waiter to take their order, and the kitchen loses track of table orders written on paper slips.

How I solved it (Z): Every table gets its own QR code. Guests scan it, order from the menu on their phone, and the order appears instantly on the staff dashboard, which updates the guest’s tracking page live.

Links: open the live project (https://scan2order.vercel.app) · github · scan2order (https://github.com/PreethikaMiryala/scan2order)

- 📷 **Screenshot:** `/media/projects/scan2order-features.jpg` — caption: “Landing page: table QR menus, live order flow and a calm, premium look”

- 📷 **Screenshot:** `/media/projects/scan2order-admin.jpg` — caption: “Private restaurant console: sign in to run orders, menus and table QR codes”

**WHAT I ACHIEVED · GOOGLE XYZ**

Accomplished [X], as measured by [Y], by doing [Z].

- Removed the wait for a waiter, measured by guests ordering straight from a menu opened by scanning their table’s QR code, by generating a QR code per table in the admin console that links to that restaurant’s menu.
- Made the kitchen queue live, measured by new orders and status changes reaching staff and guests instantly with no page refresh, by broadcasting new-order and order-status-updated events over Socket.IO from the Express API.

**WHAT I ACHIEVED · CONTINUED**

- Kept order handling consistent, measured by every order following one six-step flow (new, accepted, preparing, ready, delivered, cancelled), by validating and normalising each status on the server before saving it to Supabase.
- Protected the restaurant console, measured by bcrypt-hashed passwords, JWT sessions, protected admin routes and Google sign-in, by building the auth API in Express behind Helmet security headers.

**WHAT IT DOES**

- Restaurant menu per table, with cart and checkout
- Table number filled in from the QR code, plus special instructions
- Live order tracking page for the guest
- Admin orders board: accept, preparing, ready, delivered
- Menu management and QR code management
- Admin dashboard

**BUILT WITH**

**React 19 · Vite · Tailwind CSS · shadcn/ui · Framer Motion · GSAP · Node.js · Express 5 · Socket.IO · Supabase · JWT · bcrypt**

**HOW IT FITS TOGETHER**

- Guest scans the table QR code
- React menu app (Vite, on Vercel)
- Express API with REST routes for auth, menu and orders
- Supabase PostgreSQL stores menus and orders
- Socket.IO pushes live events to the admin board and tracking page

**OPEN THE PROJECT**

Try it live, or read the code on GitHub.

Links: open the live project (https://scan2order.vercel.app) · github · scan2order (https://github.com/PreethikaMiryala/scan2order)

*Last page:* “more soon” box.

---

## Cars

*Opened from: “Cars” spine. Hover card: “Interactive 3D car showroom”.*

### cars

**INTERACTIVE 3D CAR SHOWROOM · LIVE**

**rotunda**

The problem (X): Car pages online show flat photos: you cannot walk around a car, see its paint under real light, or open its doors before visiting a showroom.

How I solved it (Z): Rotunda, a 3D showroom in the browser: a round hall with a turning platform where visitors spin each car, change its paint, switch on the lights and open the doors and lids.

Links: open the live project (https://rotunda-ten.vercel.app) · github · Cars (https://github.com/PreethikaMiryala/Cars)

- 📷 **Screenshot:** `/media/projects/rotunda-showroom.jpg` — caption: “The Halvard on the turning platform, with paint swatches, toggles and specs”

- 📷 **Screenshot:** `/media/projects/rotunda-reveal.jpg` — caption: “The opening reveal: the car appears as a silhouette before the hall lights up”

**WHAT I ACHIEVED · GOOGLE XYZ**

Accomplished [X], as measured by [Y], by doing [Z].

- Let visitors explore cars as they would in a showroom, measured by 3 cars on a turning platform with 6 paints each and 3–4 moving parts per car (lights, doors, rear wing, front trunk, rear lid), by building the hall, the cars and the camera moves in three.js with React 19 and strict TypeScript.
- Made the paint look real, measured by reflections baked from the hall itself plus a studio HDRI under neutral tone mapping, by generating a PMREM environment map when the page loads.

**WHAT I ACHIEVED · CONTINUED**

- Kept a heavy 3D page quick to load, measured by meshopt-compressed models with WebP textures and only three runtime dependencies (React, React DOM, three.js), by compressing every model and writing plain CSS instead of UI libraries.
- Respected the artists’ work, measured by every model credited with its Creative Commons licence on the page and in CREDITS.md, by removing maker badges and renaming the cars for a made-up brand.

**WHAT IT DOES**

- Each car first appears as a silhouette, then the hall lights up
- Drag to turn the car; scroll or use arrows to change car
- Paint swatches that update the car’s material live
- Toggles for lights, doors, rear wing and lids
- Spec panel with power, 0–60 time and top speed
- Menu with full model and asset credits

**BUILT WITH**

**React 19 · TypeScript (strict) · Vite · three.js · GLTF + meshopt · HDRI lighting · Plain CSS**

**HOW IT FITS TOGETHER**

- content.ts: cars, paints, specs and toggles
- hall.ts: the round hall, arches, ring lamp and dotted floor
- cars.ts: loads each model and wires paint and moving parts
- showroom.ts: renderer, camera moves and interface

**OPEN THE PROJECT**

Try it live, or read the code on GitHub.

Links: open the live project (https://rotunda-ten.vercel.app) · github · Cars (https://github.com/PreethikaMiryala/Cars)

*Last page:* “more soon” box.

---

## 4G Website

*Opened from: “4G Website” spine. Hover card: “Online store for Unani and herbal remedies”.*

### 4g website

**ONLINE STORE FOR UNANI AND HERBAL REMEDIES · ON GITHUB**

**g4 naturals**

The problem (X): G4 Naturals, a maker of Unani and natural remedies, sold mostly by word of mouth and needed a real online store with customer accounts, orders and an admin portal.

How I solved it (Z): A full-stack Next.js store on PostgreSQL: customers browse by category, sign in, keep a cart that survives reloads and check out in three steps, while the owner manages products from an admin portal.

Links: github · 4G-Website (https://github.com/PreethikaMiryala/4G-Website)

- 📷 **Screenshot:** `/media/projects/g4naturals-shop.jpg` — caption: “Shop page: “The Art of Natural Healing” collection with search and sorting”

- 📷 **Screenshot:** `/media/projects/g4naturals-categories.jpg` — caption: “Shop by category: eight categories of natural remedies”

**WHAT I ACHIEVED · GOOGLE XYZ**

Accomplished [X], as measured by [Y], by doing [Z].

- Put the brand’s catalogue online, measured by 19 pages covering shop, categories, product details, cart, checkout, account, FAQ and policy pages, by building a Next.js App Router storefront with separate store and admin sections.
- Modelled the whole business in one schema, measured by 11 Prisma models (users, sessions, addresses, products, orders, order items, reviews, settings, FAQ and more) on PostgreSQL, by designing the relational data with Prisma ORM.

**WHAT I ACHIEVED · CONTINUED**

- Let customers keep their cart and sign in safely, measured by a cart and wishlist that survive page reloads and email or Google sign-in with bcrypt-hashed passwords, by using Zustand with persistent storage and NextAuth.js.
- Kept checkout short, measured by a 3-step flow (shipping, payment, confirmation) that saves each order through an API route, by writing an orders endpoint that records items, address and payment method.

**WHAT IT DOES**

- Shop with search and sorting, and categories such as pain relief, vitality and skin care
- Product detail pages with add to cart
- Accounts with saved addresses
- Three-step checkout
- Admin dashboard and product management
- About, contact, FAQ, shipping, privacy and terms pages

**BUILT WITH**

**Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Zustand · Prisma · PostgreSQL · NextAuth.js · Framer Motion**

**HOW IT FITS TOGETHER**

- Next.js App Router: store and admin route groups
- API routes for sign-up, sign-in and orders
- Prisma ORM over PostgreSQL
- Zustand store for the cart and wishlist

**OPEN THE PROJECT**

The code is on GitHub; there is no live site yet.

Links: github · 4G-Website (https://github.com/PreethikaMiryala/4G-Website)

*Last page:* “more soon” box.

---

## 4G Aruvedic

*Opened from: “4G Aruvedic” spine. Hover card: “Ayurveda e-commerce store and admin”.*

### 4g aruvedic

**AYURVEDA E-COMMERCE STORE AND ADMIN · ON GITHUB**

**aruvedic**

The problem (X): A small Ayurvedic wellness brand needed an online store as calm as its products, and a back office to run orders, stock, coupons and reviews without a developer.

How I solved it (Z): A React storefront and admin panel on an Express REST API, built without any third-party UI library.

Links: github · 4G-Aruvedic- (https://github.com/PreethikaMiryala/4G-Aruvedic-)

- 📷 **Screenshot:** `/media/projects/aruvedic-home.jpg` — caption: “Storefront: “Ritual over routine.” with the monsoon collection”

- 📷 **Screenshot:** `/media/projects/aruvedic-admin.jpg` — caption: “Admin dashboard: revenue, orders, best sellers and low stock”

**WHAT I ACHIEVED · GOOGLE XYZ**

Accomplished [X], as measured by [Y], by doing [Z].

- Built a complete shopping journey, measured by 17 routes from the home page to a 3-step checkout (address, payment, review) and order confirmation, by writing a React Router app with a shared cart, wishlist and account context.
- Gave the brand a self-serve back office, measured by 6 admin screens (dashboard, orders, products, customers, coupons, reviews) backed by 14 REST endpoints, by building an Express API that includes a 14-day sales dashboard.

**WHAT I ACHIEVED · CONTINUED**

- Kept the look distinctive and the app light, measured by zero UI libraries, 35+ hand-drawn SVG icons and botanical SVG product art, by building a small component kit and a theme system with 3 colour palettes and 3 font pairings.

**WHAT IT DOES**

- Hero slider, category strip and featured products
- Shop with category filters, price and rating sort, search, grid or list view
- Product page with pack sizes and tabs for use, ingredients and reviews
- Cart with coupon codes, wishlist, sign in and profile
- Admin: revenue chart, best sellers, low-stock alerts
- Admin: create and pause coupons, approve or reject reviews

**BUILT WITH**

**React · Vite · React Router · Axios · CSS variables · Node.js · Express**

**HOW IT FITS TOGETHER**

- React single-page app built with Vite
- /api requests proxied to the server
- Express REST API: products, orders, customers, coupons, reviews, dashboard
- In-memory data store

**OPEN THE PROJECT**

The code is on GitHub; there is no live site yet.

Links: github · 4G-Aruvedic- (https://github.com/PreethikaMiryala/4G-Aruvedic-)

*Last page:* “more soon” box.

---

## Little Wins Book

*Opened from: “Little Wins Book” spine. Hover card: “A diary for good moments”.*

### little wins book

**A DIARY FOR GOOD MOMENTS · PRIVATE REPOSITORY**

**little wins**

The problem (X): Good moments — a kind message, a green build, a finished run — get lost in chats and screenshot folders, and are hard to find on a bad day.

How I solved it (Z): A private diary that looks and behaves like a real pocket notebook. Drop or paste a screenshot on it and it gets taped onto the next page.

- 📷 **Screenshot:** `/media/projects/littlewins-welcome.jpg` — caption: “The shut notebook and the welcome card: name it, pick a cover and a handwriting”

- 📷 **Screenshot:** `/media/projects/littlewins-open.jpg` — caption: “The open diary: a taped screenshot and the “add a win” frame”

**WHAT I ACHIEVED · GOOGLE XYZ**

Accomplished [X], as measured by [Y], by doing [Z].

- Made saving a win effortless, measured by a single drag-and-drop or paste to tape a screenshot onto the next page, by handling drop and paste events and storing each win in the browser’s IndexedDB.
- Made a web page feel like a real notebook, measured by a book that lifts off the desk through 20 rendered frames and pages that fold along a true crease, by computing the fold line and clipping the page with the Sutherland–Hodgman algorithm and CSS clip-path.

**WHAT I ACHIEVED · CONTINUED**

- Kept the diary private and safe, measured by nothing ever uploaded or synced and a one-file backup and restore, by keeping all data on the device and validating every backup before it is restored.
- Let each person make it their own, measured by 5 cover colours and a choice of handwriting, by rendering every cover and mapping the notebook’s name onto it with a matrix3d homography.

**WHAT IT DOES**

- Welcome card to name the diary and pick a cover and handwriting
- Drag, drop or paste screenshots to add a win
- Realistic page turns by click, drag or arrow keys
- Click a picture to zoom in
- Backup and restore as a JSON file
- The notebook reader in this library is built from it

**BUILT WITH**

**HTML · CSS · JavaScript (ES modules) · IndexedDB · Pre-rendered WebP art**

**HOW IT FITS TOGETHER**

- book.js: lift-off animation, cover swing and title
- turn.js: fold geometry, clip paths and shadows
- pages.js: what goes on each page
- storage.js: wins saved in IndexedDB

**OPEN THE PROJECT**

**private for now**

The code lives in a private repository. Ask me for a walkthrough.

*Last page:* “more soon” box.

---

## Preethika Portfolio

*Opened from: “Preethika Portfolio” spine. Hover card: “Illustrated library-room portfolio”.*

### preethika portfolio

**ILLUSTRATED LIBRARY-ROOM PORTFOLIO · LIVE**

**portfolio 2026**

The problem (X): A plain résumé page does not show personality, and recruiters rarely explore past the first screen.

How I solved it (Z): An illustrated library room: pull the cord to switch on the light, hover a book to preview it, and click it to open that part of my story.

Links: open the live project (https://preethika-portfolio-bice.vercel.app) · github · preethika-portfolio (https://github.com/PreethikaMiryala/preethika-portfolio)

- 📷 **Screenshot:** `/media/projects/portfolio-room.jpg` — caption: “The room with the light on: the shelf of books, the lamp and the portrait frame”

**WHAT I ACHIEVED · GOOGLE XYZ**

Accomplished [X], as measured by [Y], by doing [Z].

- Turned a résumé into a place to explore, measured by one illustrated room where each book opens a section (about, skills, education, certification, contact, internship, projects), by building the room and the book viewer as React components in Next.js.
- Kept the content easy to change, measured by every word living in typed data files that become book pages automatically, by writing a shelf builder that turns the data into pages.

**WHAT I ACHIEVED · CONTINUED**

- Shipped with confidence, measured by 30 automated tests over the data, the shelf and the scene logic, by writing tests with Vitest and Testing Library.
- Made it fast and considerate, measured by a static site that any host can serve and motion switched off for visitors who ask for reduced motion, by using Next.js static export and a reduced-motion hook.

**WHAT IT DOES**

- Pull-cord lamp that lights the room
- Hover cards and zoom-in book viewer
- Pages generated from typed data files
- Reduced-motion support

**BUILT WITH**

**Next.js (static export) · React 19 · TypeScript · Tailwind CSS · Framer Motion · GSAP · Lenis · Vitest**

**HOW IT FITS TOGETHER**

- data/: about, internship, projects, skills, education
- data/shelf.ts turns the data into book pages
- components/library: room, books, hover card and book viewer
- Static export served from Vercel

**OPEN THE PROJECT**

Try it live, or read the code on GitHub.

Links: open the live project (https://preethika-portfolio-bice.vercel.app) · github · preethika-portfolio (https://github.com/PreethikaMiryala/preethika-portfolio)

*Last page:* “more soon” box.

---

## Orchard Manager

*Opened from: “Orchard Manager” spine. Hover card: “Spring Boot orchard and fruit-tree records”.*

### orchard manager

**SPRING BOOT ORCHARD AND FRUIT-TREE RECORDS · ON GITHUB**

**orchard manager**

The problem (X): Orchard owners need to know which trees grow in which orchard, when each was planted and what variety it is, and paper records make that slow to look up.

How I solved it (Z): A Spring Boot web app with pages to add, list and edit orchards and their fruit trees, built in clean controller, service and repository layers.

Links: github · orchard-manager (https://github.com/PreethikaMiryala/orchard-manager)

- 📷 **Screenshot:** `/media/projects/orchard-trees.jpg` — caption: “All fruit trees, each shown with its orchard through one join query”

- 📷 **Screenshot:** `/media/projects/orchard-add.jpg` — caption: “Add a new fruit tree and assign it to an orchard”

**WHAT I ACHIEVED · GOOGLE XYZ**

Accomplished [X], as measured by [Y], by doing [Z].

- Organised orchard records, measured by full create, read and update flows for two related entities (an orchard has many fruit trees) seeded with 20 records at start-up, by building controller, service and repository layers with Spring Data JPA.
- Made the tree list load in one database call, measured by a single JOIN FETCH query instead of one query per tree (the N+1 problem), by writing a custom JPQL query in the repository.

**WHAT I ACHIEVED · CONTINUED**

- Proved the code works, measured by 9 passing JUnit 5 tests across the service and repository layers, by mocking repositories with Mockito and testing the join query with @DataJpaTest.
- Handled bad input gracefully, measured by clear error pages instead of stack traces when data rules are broken, by adding a global @ControllerAdvice exception handler.

**WHAT IT DOES**

- Lists of orchards and of fruit trees with their orchard
- Add and edit forms for orchards and trees
- Sample data loaded automatically on start-up
- Friendly error page for integrity violations

**BUILT WITH**

**Java 17 · Spring Boot 3.2 · Spring Data JPA · Hibernate · H2 · JSP · JSTL · JUnit 5 · Mockito · Maven**

**HOW IT FITS TOGETHER**

- JSP views with JSTL
- Controllers for home, orchards and trees
- Services with the business rules
- Spring Data JPA repositories over H2

**OPEN THE PROJECT**

The code is on GitHub; there is no live site yet.

Links: github · orchard-manager (https://github.com/PreethikaMiryala/orchard-manager)

*Last page:* “more soon” box.

---

## Warehouse

*Opened from: “Warehouse” spine. Hover card: “SQL database for global logistics”.*

### warehouse

**SQL DATABASE FOR GLOBAL LOGISTICS · ON GITHUB**

**global logistics and supply chain management system**

The problem (X): A global logistics company has to know where every shipment is, who carries each leg of its journey, which warehouse holds it and whether customs has cleared it.

How I solved it (Z): A relational MySQL database that links clients, carriers, warehouses, staff and shipments, and records every route leg, warehouse stay, customs check and cross-dock transfer.

Links: github · WAREHOUSE (https://github.com/PreethikaMiryala/WAREHOUSE)

- 📷 **Screenshot:** `/media/projects/warehouse-er.jpg` — caption: “The entity-relationship diagram of all nine tables”

**WHAT I ACHIEVED · GOOGLE XYZ**

Accomplished [X], as measured by [Y], by doing [Z].

- Tracked every shipment from end to end, measured by 9 linked tables for clients, carriers, warehouses, employees, shipments, route legs, storage history, customs and cross-docking, by designing a normalised MySQL schema.
- Kept the data consistent by design, measured by 14 foreign keys, ENUM types for carrier mode and customs status, and a CHECK rule so each employee belongs to a warehouse or a carrier but never both, by writing the rules into the schema itself.

**WHAT I ACHIEVED · CONTINUED**

- Modelled journeys with several legs, measured by a Shanghai-to-London shipment stored as two route legs via Hong Kong with a cross-dock transfer between them, by linking the route and cross-docking tables to each shipment.

**WHAT IT DOES**

- Clients as senders and receivers of shipments
- Air, land and sea carriers with their staff
- Warehouse capacity and storage history
- Customs clearance status per country
- Cross-docking between incoming and outgoing routes
- Sample data for three clients, carriers and warehouses

**BUILT WITH**

**MySQL · SQL (DDL and DML) · ER modelling**

**HOW IT FITS TOGETHER**

- Core: clients, carriers, warehouses, employees
- Shipments linked to sender, receiver and current warehouse
- Journey: route legs, storage history, cross-docking
- Compliance: customs clearance

**FROM THE CODE**

From the schema: every employee works for a warehouse or a carrier, never both

```sql
CREATE TABLE Employees (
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
);
```

**OPEN THE PROJECT**

The code is on GitHub; there is no live site yet.

Links: github · WAREHOUSE (https://github.com/PreethikaMiryala/WAREHOUSE)

*Last page:* “more soon” box.

---
## Technical Skills

*Opened from: the Index menu.*

### skills

**PROGRAMMING LANGUAGES**

- Python — *smartrent ai, postman automation, ai applications*
- TypeScript — *technical skills*
- Google Apps Script — *quiklee: google sheets automation*

**FRONTEND DEVELOPMENT**

- React.js — *technical skills*
- Next.js — *technical skills*
- Redux — *technical skills*
- Tailwind CSS — *technical skills*
- Streamlit — *smartrent ai, ai applications*
- Gradio — *ai applications*

**BACKEND DEVELOPMENT**

- Node.js — *technical skills*
- Express.js — *technical skills*
- Python — *smartrent ai*
- FastAPI — *technical skills*
- REST APIs — *postman testing, fynd and easyecom integrations*
- Webhooks — *technical skills*

**DATABASES**

- MySQL — *technical skills*
- MongoDB (Mongoose) — *technical skills*
- SQLite — *smartrent ai*

**AI AND MACHINE LEARNING**

- Large Language Models (LLMs) — *ai-ml programme (only ai)*
- Prompt and context engineering — *ai-ml programme (only ai)*
- Retrieval-Augmented Generation (RAG) — *ai-ml programme (only ai)*
- Groq API — *smartrent ai*
- Sarvam AI and ElevenLabs (voice agents) — *ai-ml programme (only ai)*

**AUTOMATION AND API TESTING**

- Postman — *quiklee: order-status api testing*
- Python scripts for Postman automation — *quiklee*
- Google Apps Script automation — *quiklee: fynd and easyecom api sheets*
- n8n workflow automation — *ai-ml programme (only ai)*

**DEVELOPER TOOLS**

- Git — *technical skills*
- GitHub — *project repositories*
- FYND & EasyEcom workflows — *quiklee*

**DEPLOYMENT AND CLOUD**

- Docker — *technical skills*
- GitHub Actions — *technical skills*
- AWS — *technical skills*
- GCP — *technical skills*

**E-COMMERCE AND INTEGRATIONS**

- Inventory management — *quiklee, technical skills*
- Cart and checkout workflows — *technical skills*
- Payment gateway integration (Razorpay) — *technical skills*
- Order processing and product catalogue — *quiklee, technical skills*
- CRM APIs and WhatsApp Business API — *technical skills*

*Last page:* “more soon” box.

---

## AI & Automation

*Opened from: the Index menu.*

### ai & automation

**WHERE I USE IT**

Where I apply AI and automation: LLM applications with retrieval, voice and chat agents, workflow automation in n8n, and the AI features of SmartRent AI.

**LLMS · PROMPT ENGINEERING · RAG**

**llms, prompt engineering and rag**

Practical knowledge of large language models, prompt and context engineering, and Retrieval-Augmented Generation over custom knowledge bases. Learned in the AI-ML programme with Only AI.

**PYTHON · STREAMLIT · GRADIO · SARVAM AI · ELEVENLABS**

**ai applications and agents**

Built AI-powered applications in Python with Streamlit and Gradio, integrated LLM APIs, and explored conversational chatbots and voice-calling agents with Sarvam AI and ElevenLabs.

**N8N · APIS · MULTI-AGENT SYSTEMS**

**workflow automation with n8n**

Designed AI-driven automation workflows in n8n that connect APIs and external applications, orchestrate multi-agent systems, and automate repetitive business processes.

**GROQ API · SMARTRENT AI**

**smartrent ai: chatbot and inspection**

AI rental chatbot, AI room inspection and property damage detection, built into the SmartRent AI platform.

*Last page:* “more soon” box.

---

## Certifications

*Opened from: the Index menu.*

### certificates

- 📷 **Photo:** `/media/cert-onlyai.jpg` — label: *26 Oct – 25 Nov 2026* — caption: “AI-ML · Offline AI Program (Cohort 04)”

**ONLYAI ACADEMY · 26 OCT – 25 NOV 2026**

**ai-ml · offline ai program (cohort 04)**

- Generative AI and LLM engineering: large language models, advanced prompt engineering, context engineering and Retrieval-Augmented Generation (RAG) over custom knowledge bases.
- AI application and agent development with Python, Streamlit and Gradio, LLM APIs, conversational chatbots and voice-calling agents using Sarvam AI and ElevenLabs.
- Intelligent automation and workflow orchestration with n8n, connecting APIs and external applications and orchestrating multi-agent systems.

### programmes

- *To be added:* more ai learning programmes

- *To be added:* workshops and courses

*Last page:* “more soon” box.

---

## Education

*Opened from: the Index menu.*

### education

**JULY 2024 – AUG 2027**

**b.sc in computer science**

BITS Pilani – NxtWave of Innovation in Advanced Technologies

GPA 8.39

*Last page:* “more soon” box.

---

## Achievements

*Opened from: the Index menu.*

### achievements

- *To be added:* achievements i can document

*Last page:* “more soon” box.

---

## Contact

*Opened from: the Index menu.*

### say hello

**every great journey begins with an idea. let’s build something meaningful.**

**WRITE TO ME**

miryalapreethika@gmail.com

+91 9392371176

Hyderabad, India

Links: email (mailto:miryalapreethika@gmail.com) · phone (tel:+919392371176)

**ELSEWHERE**

Links: github (https://github.com/PreethikaMiryala) · linkedin (https://www.linkedin.com/in/preethika-miryala-7bb6142a3/) · medium (https://medium.com/@miryalapreethika)

*Last page:* “more soon” box.
