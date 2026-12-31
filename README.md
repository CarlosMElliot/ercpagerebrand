# ERC Academy — conversion-focused rebrand (isolated preview)

New static, Spanish-language front end. No changes to the original repository, DNS, or live website. Serve directory via any static host (no build step).

## Preview
Run `python -m http.server 8000` from this repository, then open http://localhost:8000. Use a domain root because course and timeline routes include root-relative links.

## Safety
Every page is marked noindex,follow to prevent duplicate search listings while reviewing. The existing public WhatsApp and Calendar destinations are reused; **do not submit fake leads**. The inquiry form prepares a message; it does not claim an inquiry was received. No GA4 data is sent by default. Email delivery is off; a consent control and optional email field become available only if a verified HTTPS endpoint is configured. Nothing sends automatically on the preview.

## Before launch
- Confirm Conversation Club January 4 date, actual price, level, hours and availability; update both homepage and club page. Date is based on prior ERC enrollment planning, not a live booking record.
- Confirm Full Training format and exact Study Plus session count, plus billing terms. No unsupported price reductions or claims added.
- Verify customer-approved GA4 property and events; enable analyticsId in config.js only after approval. Track booking completion and enrollment through verified reconciliation/integration. Do not send PII to GA4. Test email separately with authorized real details before enabling a service.
- Verify the current Google reviews count/rating, privacy and payment terms with the owner.
- When replacing the live site, add production canonical and og:url tags, publish production sitemap and robots directive, remove noindex only on approved site, connect Search Console and request indexing. Keep the staging site noindex.
- Existing educational library (projects/articles/books) remains linked explicitly to the current live site for now; migrate all long-form legacy resources separately if desired.
- Use Lighthouse and mobile/desktop real-device QA on the deployed preview. Current source image optimization and click-to-load video reduce payload; field performance must be remeasured.

## Events
Local preview events in window.ERC_EVENTS: whatsapp_click, booking_click, view_item, select_item, form_start, lead_message_prepared, quiz_start, quiz_complete, video_load, course_recommendation. generate_lead or lead_submit_error only for enabled email opt-in and verified service response. No completed booking or enrollment claimed. 

## Narrative redesign
- Self-hosted Latin variable WOFF2 fonts (Plus Jakarta Sans and DM Sans) with original OFL license files in assets/fonts. No remote font requests.
- Five-course recommendation UI maps a self-reported goal to the existing course and timeline, not a diagnostic or guaranteed enrollment. All course links remain available without JS.
- Original classroom, course, project and book images are retained as content assets; no AI-generated students or fake reviews. Scroll reveals respect reduced motion.
- General research links in the methodology explain distributed practice and retrieval practice without claiming ERC itself has been validated.
- Email remains disabled until an authorized endpoint and delivery test exist. GA4 remains disabled pending approval for the correct property. Track CTA clicks separately from confirmed leads. Keep noindex until approved domain migration.
