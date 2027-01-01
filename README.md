# ERC Academy — production website

Static Spanish-language website serving the official domain. Original repository retained separately. Serve directory via any static host (no build step).

## Preview
Run `python -m http.server 8000` from this repository, then open http://localhost:8000. Use a domain root because course and timeline routes include root-relative links.

## Safety
Official pages are indexable with production canonicals; the old default Vercel alias redirects and generated preview deployments use Vercel noindex headers. The existing public WhatsApp and Calendar destinations are reused; **do not submit fake leads**. The contact selector opens a message in WhatsApp or email; it does not claim an inquiry was received. GA4 loads only after the visitor opts in on an approved hostname. Email and WhatsApp inquiries are sent by the visitor, not automatically.

## Ongoing launch checks
- Confirm Conversation Club January 4 date, actual price, level, hours and availability; update both homepage and club page. Date is based on prior ERC enrollment planning, not a live booking record.
- Confirm Full Training format and exact Study Plus session count, plus billing terms. No unsupported price reductions or claims added.
- Verify receipt of consented GA4 events and configure real conversion milestones. Track booking completion and enrollment through verified reconciliation/integration. Do not send PII to GA4. Test email separately with authorized real details before enabling a service.
- Verify the current Google reviews count/rating, privacy and payment terms with the owner.
- Production canonical and og:url tags, sitemap and robots directive are committed. Verify the Search Console sitemap and indexing status.
- Original articles, projects and book resources are on the official domain.
- Use Lighthouse and mobile/desktop real-device QA on the deployed preview. Current source image optimization and click-to-load video reduce payload; field performance must be remeasured.

## Events
Local preview events in window.ERC_EVENTS: whatsapp_click, booking_click, view_item, select_item, form_start, lead_message_prepared, quiz_start, quiz_complete, video_load, course_recommendation. No completed booking or enrollment claimed; record confirmed milestones only through verified reconciliation. 

## Narrative redesign
- Self-hosted Latin variable WOFF2 fonts (Plus Jakarta Sans and DM Sans) with original OFL license files in assets/fonts. No remote font requests.
- Five-course recommendation UI maps a self-reported goal to the existing course and timeline, not a diagnostic or guaranteed enrollment. All course links remain available without JS.
- Original classroom, course, project and book images are retained as content assets; no AI-generated students or fake reviews. Scroll reveals respect reduced motion.
- General research links in the methodology explain distributed practice and retrieval practice without claiming ERC itself has been validated.
- Automated email remains disabled until an authorized endpoint and delivery test exist. GA4 loads only with visitor permission on the official domain. Track CTA clicks separately from confirmed leads.


## Lead acquisition workflow
- /evaluacion-ingles/: five questions (three self-reported goals and two illustrative language exercises), dynamically recommends one of five existing courses. Visitors see results without registration; the result includes opt-in WhatsApp and booking links. Responses stay in memory and are not submitted.
- Events: assessment_cta, assessment_start, assessment_complete (coarse profile only), goal_page_click, social_channel_click, erc_video_play. Existing booking/WhatsApp/form events remain. No PII in analytics, no fictitious booking confirmation. A WhatsApp click or a prepared message is an intent, not confirmed lead.
- /ingles-conversacional/ and revised work, interview, call-center pages: unique scenario, examples, methods, CTA. Preserve production canonical URLs.
- For native ERC videos, upload owner-approved MP4 (speech-only/original or appropriately licensed audio), WebP poster and optional captions VTT into assets/videos, and add metadata in video-library.js: {id, title, src, poster, captions, lang}. Videos are click-to-play with preload=none. No external TikTok embed or fabricated video title. TikTok profile links directly; individual video assets must be supplied by owner.
- Publish only student-approved video/stories; the existing genuine Google review excerpts remain as evidence. Never infer individual outcomes or before/after improvement.
- Suggested follow-up: when an actual inquiry is received, log the contact and source securely, reply with the applicable course and booking link, then follow up after 1–2 business days *only with appropriate consent*. Suggested Spanish reply: "¡Hola! Gracias por escribir a ERC Academy. ¿Qué te gustaría mejorar primero? Podemos orientarte y reservar una clase inicial sin costo." After an attended class, share the recommended plan, price and schedule; record enrollment only when confirmed. Automated messages require an authorized service or WhatsApp Business integration and opt-in; none is enabled here.

## Conversion readiness pass
The site now supports optional consent-based GA4, a concise direct inquiry flow (WhatsApp or user-sent email), course links from real classroom examples, clearer enrollment and a Spanish booking guide. No automated mail submission or fake conversion is claimed. Filter production traffic by hostname; see launch/marketing-plan.md for measurement and campaign links. Keep the lead log private. The former project remains available as rollback; the domain has been transferred by the owner.

## Production launch — January 1, 2027
The official ERC domain now serves this project. Canonicals and sitemap reference ercacademynic.com. The former default Vercel alias and www redirect to the official domain; Vercel-generated unique preview URLs remain non-indexable via platform headers. Original articles and projects were restored from ERC-Academy-Preview. The original book-preview route redirects to /libros/. Legacy article comments and unconditional game analytics are disabled; no new backend or submission was invented. Search Console processing and confirmed GA4 event receipt must be checked after launch. The previous production-copy script is historical; production metadata is now committed directly.
