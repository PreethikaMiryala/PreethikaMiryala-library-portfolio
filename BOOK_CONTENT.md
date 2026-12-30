# What is written in each book

Everything below is exactly what the notebooks show, taken from the running site. All of it comes from one file, **`src/content.ts`**: send me your changes (edit this file, or just tell me in chat) and I will update it.

How to read it: **headings in small capitals** are the labels above each entry, *“to be added”* boxes are empty placeholders, and a 📷 line is a photo or screenshot on the page.

## Text outside the books

- **Wall title:** Preethika Miryala / Library
- **Top-left tagline:** Building ideas, exploring technology, and turning imagination into reality.
- **Top-left line under it:** Explore the library. Every book has a story.
- **Location / email / phone:** Hyderabad, India · miryalapreethika@gmail.com · +91 9392371176
- **Links:** GitHub https://github.com/PreethikaMiryala · LinkedIn https://www.linkedin.com/in/preethika-miryala-7bb6142a3/ · Medium https://medium.com/@miryalapreethika

## Book list (shown in the Index menu)

| Book | Index description | Where to find it |
|---|---|---|
| About Me | Who I am and what I build | “About” spine |
| Internship | Case studies from every task I worked on | “Internship” spine |
| Projects | Visual case studies of what I have built | “Project 1” to “Project 5” spines (all five open this same book) |
| Technical Skills | Tools and technologies, by category | Index menu only |
| AI & Automation | AI tooling and automation work | Index menu only |
| Certifications | Certificates and AI learning programs | Index menu only |
| Education | Educational background and development | Index menu only |
| Achievements | Recognition and milestones | Index menu only |
| Contact | Let’s build something meaningful | Index menu only |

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

## Projects

*Opened from: “Project 1” to “Project 5” spines (all five open this same book).*

### smartrent ai

**AI-POWERED RENTAL MANAGEMENT PLATFORM**

A rental management platform that brings tenant management, rent tracking, AI room inspection and maintenance into one application, with an AI chatbot for rental questions.

**WHAT IT DOES**

- Tenant management
- Rent and payment tracking
- AI room inspection
- Cleanliness-based reward system
- Property damage detection
- Maintenance requests
- AI rental chatbot

**BUILT WITH**

**Python · Streamlit · SQLite · Groq API**

Links: github (https://github.com/PreethikaMiryala/smartrent-ai) · live demo (no link yet)

**HOW IT FITS TOGETHER**

- Streamlit interface
- Python application logic
- SQLite data store
- Groq API (chatbot)

- *To be added:* screenshots

### shubhakarya

**GANESH POOJA TICKET BOOKING PLATFORM**

A booking platform for Ganesh Pooja events, covering registration, secure payment, seat allocation, QR-based kit redemption and administration.

**WHAT IT DOES**

- Event registration and booking
- Secure payment integration
- Automated seat allocation
- QR-based kit redemption
- Admin management
- Email notifications
- AI chatbot

**BUILT WITH**

stack to be added

Links: github (no link yet) · live demo (no link yet)

- *To be added:* screenshots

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
