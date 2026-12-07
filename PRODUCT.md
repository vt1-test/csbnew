# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Learners** who need to master a defined vocabulary (for example workplace communication) and want practice that is more active than rereading a glossary.
- **Instructors and administrators** who publish courses, import terms, and monitor learner progress and certificates.

## Product Purpose

SkillForge turns one course glossary into six practice formats — glossary review, flash cards, quiz, matching, crossword, and an optional adventure game — and tracks the best score for each. Passing the four core activities issues a certificate with a public verification code and a downloadable PDF. Success means a learner can practise the same material in several formats and prove mastery with a credential anyone can check.

## Positioning

The same glossary powers every activity, so practice, scoring, progress, and certification stay consistent. The certificate is issued automatically from recorded attempts and can be verified publicly without exposing learner data beyond name, course, date, and score.

## Operating Context

- Learners browse a course catalogue, open a course, and work through activities at their own pace.
- Scores and completion are recorded per activity; the best score is retained.
- Instructors and administrators use a staff console to manage courses, terms, learners, and settings.
- Certificates are viewed in-app, downloaded as PDF, and verified through a public code.

## Capabilities and Constraints

- Next.js App Router, React, Tailwind CSS, Supabase Auth/Postgres/RLS.
- Roles: learner, instructor, admin.
- Service-role operations stay server-side only.
- The seeded course uses a non-standard but valid Postgres UUID; validation must continue to accept it.
- Registration auto-confirmation is enabled temporarily until custom SMTP is configured.
- Core certificate activities: flash cards, quiz, matching, crossword. Glossary and adventure are optional practice.
- The app is live at `https://skillforge-eight-eta.vercel.app`.

## Brand Commitments

- Product name: **SkillForge**.
- Voice: direct, practical, encouraging; no hype or invented outcomes.
- The landing headline “Learn the vocabulary. Prove you know it.” is established copy.
- No official logo asset exists; the interface uses a simple SF monogram today.

## Evidence on Hand

- Live production deployment and seeded Workplace Communication course with 41 terms.
- Working certificate issuance, PDF download, and public verification.
- Real feature set and course data only. Do not fabricate testimonials, ratings, learner counts, prices, partner logos, or outcomes.

## Product Principles

1. Practice is the product: every screen should move a learner toward active recall.
2. One glossary, many formats: consistency across activities is the advantage.
3. Proof over promise: progress and certificates reflect recorded attempts.
4. Calm, legible utility: dense information without noise or decorative clutter.
5. Preserve access: the catalogue, activities, and certificates must remain usable on small screens and with keyboard navigation.

## Accessibility & Inclusion

Target WCAG 2.2 AA: visible focus states, semantic headings and landmarks, labeled form controls, sufficient contrast, and no color-only status communication.
