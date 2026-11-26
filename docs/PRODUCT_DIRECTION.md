# Product direction and visual references

## Status of the supplied screenshots

The user supplied four mobile UI screenshots as **design references** for a possible global hazards experience. They show a dark map-first interface, global/local map modes, clustered incident markers, a bottom-sheet event summary, a severe earthquake card, a weather advisory card, and bottom navigation.

These images are not evidence that the pictured app, live data, totals, severity classifications, alerts, or deployment currently exist in BASTION-KERN. The screenshots are not copied into this repository because the supplied image attachments are not available here as repository-ready image files, and their source/ownership and redistribution rights have not been established. If the rights holder provides approved image files and confirms rights, they can be added under `docs/assets/` with source and license attribution. Until then, this document records the concepts in words only.

## Product opportunity

The reference points toward a compelling product direction: a cross-platform, source-transparent geospatial situation map that helps users explore public hazard/event information and understand where each record came from. This could be valuable to GIS practitioners, civic resilience teams, researchers, and organizations that need a configurable map interface. That is a product hypothesis to validate with real users, not a claim of market demand, endorsement, or organizational support.

### Design concepts worth evaluating

- A global map with a clear way to switch between globe, regional, and navigation-focused views.
- Clustered event markers that remain readable at different zoom levels.
- A concise, accessible incident summary panel with event type, source, timestamp, and a link to the publisher.
- A separate advisory state for official weather alerts, with geography and validity period made explicit.
- Filters for event category, time window, source, and severity only when the source provides a documented basis for those values.
- Responsive mobile navigation and map controls, with keyboard, screen-reader, contrast, and reduced-motion behavior tested.

## Important gaps between the references and the current application

The current repository is an early-stage starter. The web app is centered on Andorra and configures the USGS all-earthquakes past-hour feed as its example source. It does not currently implement the screenshot's worldwide incident totals, “500 loaded” pagination, severe impact estimates, MeteoAlarm alerts, user profile, global operations dashboard, or emergency response workflow. Some of these labels in the supplied images are illustrative and must not be copied as live facts.

The web client, API, iOS package, and Android shell are not yet a unified deployed product: the native clients have separate integrations, and the repository documents no public production endpoint or verified operating service. Do not label the project “live,” “deployed,” “verified,” or “production-ready” until the specific environment and checks have evidence.

## Evidence-driven implementation path

### 1. Validate the use case

Interview GIS practitioners, emergency-management professionals, researchers, and potential data providers. Establish whether the primary use case is public awareness, research exploration, internal operations, or something else. Keep safety-critical dispatch/evacuation use out of scope unless there is a separate, qualified engineering, operational, and legal program.

### 2. Establish trustworthy event records

- Define a versioned event schema with stable IDs, event type, geometry/uncertainty, publisher, publisher URL, observation/issue time, valid time, last-updated time, and provenance.
- Keep publisher-provided values separate from application-derived display values. Never invent severity, impact estimates, event counts, or confidence.
- Record source-specific freshness and failures; distinguish `live`, `stale`, `unavailable`, and “no matching records.”
- Evaluate every proposed feed (including weather-alert feeds) for official source, machine-readable endpoint, license/reuse permissions, attribution, coverage, freshness, and operational limits before implementation.
- Use synthetic fixtures for UI and automated tests. Mark synthetic data as simulated and never mix it with active feeds.

### 3. Build the map experience incrementally

- Add a small, tested global camera/view mode and event clustering before implementing screenshot-style dashboards.
- Design an event detail sheet that always displays its source and timestamps and links to the publisher.
- Add category/time/source filters from the versioned schema; show the basis for any severity labels.
- Test empty, malformed, duplicate, stale, very large, and unavailable datasets.
- Validate mobile layouts, keyboard navigation, screen-reader names, contrast, and reduced motion.

### 4. Verify an actual deployment

A public demo requires an approved domain and HTTPS hosting for both the web app and API, separate restricted Mapbox public tokens per environment, explicit API origin configuration, edge rate limiting, provider-host controls, error monitoring that avoids sensitive coordinates, operational ownership, and a rollback plan. Record a staging URL and deployment date only after the maintainer actually deploys it.

For each candidate release, publish evidence rather than adjectives:

- CI run URL and commit SHA for passing web/API checks.
- Dependency audit date and summary, with accepted risk documented.
- Successful native build/test evidence for each platform claimed as supported.
- Feed health and freshness checks that do not imply source endorsement.
- Accessibility test coverage and known limitations.
- Deployment environment, service owner, uptime/incident expectations, and data-processing disclosures.

## How organizations can evaluate or support the project

Organizations can evaluate a focused pilot by proposing a documented user workflow, a legally usable data source, a test region, acceptance criteria, a data/privacy review, and an owner for deployment and operations. Useful early contributions include schema/provider tests, accessibility work, deployment automation, threat modeling, and validated user research. Do not display organization logos or claim sponsorship, endorsement, or partnership without written permission.

See [`ROADMAP.md`](../ROADMAP.md), [`docs/ARCHITECTURE.md`](ARCHITECTURE.md), [`docs/PUBLIC_RELEASE_CHECKLIST.md`](PUBLIC_RELEASE_CHECKLIST.md), and [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md).
