# ERC launch and acquisition plan
This is a separate preview. Do not connect the custom domain or remove noindex until the launch checklist is approved.

## Funnel and reporting
- GA4 measurement ID: G-8W5N2QYDJF; use hostname to separate ercpagerebrand.vercel.app from ercacademynic.com. Consent is optional; declined sessions will not be measured by GA4.
- Existing events: whatsapp_click, booking_click, assessment_start, assessment_complete, quiz_start, quiz_complete, listening_result_view, listening_result_booking_click, listening_result_whatsapp_click, lead_intent_select, email_inquiry_click, classroom_course_click, goal_page_click, plan_finder_select.
- WhatsApp and booking clicks are expressions of intent, not confirmed leads. Never mark purchase or generate_lead from a click. Record actual inbound conversations, appointments booked/attended and paid enrollment in a private lead log.
- GA4 Admin: create key events for genuine confirmed milestones only after a verified CRM or booking reconciliation. Optional micro-conversion reports can use click events without calling them sales. Register event-scoped erc_environment, placement, program if needed. No names, email or telephone in GA event parameters.
- Email inquiry opens the user's mail app. Direct WhatsApp remains primary. Automated email capture requires a verified endpoint, delivery test using authorized details and consent.

## Organic campaign links (switch origin only after launch)
| Channel | Intended audience | URL |
|---|---|---|
| TikTok | Listening practice | https://ercpagerebrand.vercel.app/listening-challenge/?utm_source=tiktok&utm_medium=organic_social&utm_campaign=listening_jan |
| Instagram | People who understand but freeze | https://ercpagerebrand.vercel.app/ingles-conversacional/?utm_source=instagram&utm_medium=organic_social&utm_campaign=habla_jan |
| Facebook | Career-focused learners | https://ercpagerebrand.vercel.app/ingles-para-call-center/?utm_source=facebook&utm_medium=organic_social&utm_campaign=trabajo_jan |
| YouTube | Practice with ERC | https://ercpagerebrand.vercel.app/evaluacion-ingles/?utm_source=youtube&utm_medium=organic_social&utm_campaign=perfil_jan |
| TikTok | Interview candidates | https://ercpagerebrand.vercel.app/ingles-para-entrevistas/?utm_source=tiktok&utm_medium=organic_social&utm_campaign=entrevistas_jan |

No campaign posted or paid ad launched by this change. WhatsApp links include a fixed campaign-source label when arriving from a recognized UTM source.

## First 30 days
1. Confirm facts: Club price, schedule, eligibility and cohort start; Full Training format; Study Plus sessions/month; review date/rating.
2. Finish measurement QA with a consenting visit, review DebugView, confirm enrollment process and authorize production cutover.
3. Distribute existing short videos with one matching page and CTA per post. Publish 3–4 useful clips each week; no promised job placements or fluency.
4. Review weekly: qualified inquiries, free classes booked, attended, paid enrollments; compare acquisition source and landing page. Only increase marketing spend if the funnel works.
5. Request honest reviews from actual students; do not incentivize positive reviews.

## Migration gate
- Export current indexed URL inventory; preserve existing paths and approve exact 301 mappings, including old book route if verified.
- /articulos/ and /proyectos/ remain on the existing domain and MUST be migrated or hosted separately before cutover. Do not redirect them to an empty page.
- Run scripts/prepare-production.py from a complete checkout with a new external output folder and verified legacy origin if needed. This creates canonical tags, production sitemap and robots.txt; preview remains noindex.
- Confirm DNS, HTTPS, domain and existing search console property, redirects, canonical URLs, sitemap and noindex removal on production only.
- Submit sitemap and request indexing after verification. Track mobile Core Web Vitals on the production host.
