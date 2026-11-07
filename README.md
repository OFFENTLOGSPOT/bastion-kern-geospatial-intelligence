# BASTION-KERN GIS

Cross-platform starter for real-time location, navigation, and geospatial intelligence. The web app is the first runnable surface; native iOS and Android shells live beside it and share the product palette and event schema.

## Included

- `apps/web`: Mapbox GL JS web application with live location, routing, GeoJSON import, area measurement, layers, and an official-event provider adapter interface.
- `apps/ios`: SwiftUI starter using Mapbox Maps SDK for iOS and optional PostHog initialization.
- `apps/android`: Kotlin + Jetpack Compose starter using Mapbox Maps SDK for Android and optional PostHog initialization.
- `apps/api`: dependency-free Node event feed proxy with per-provider HTTPS host allowlists and field mapping.
- `docs`: provider contract, privacy boundaries, and implementation notes.

## Web quick start

1. Install Node.js 20+.
2. In `apps/web`, run `npm install` then `npm run dev`.
3. Copy `config.local.example.js` to `config.local.js` and add a Mapbox **public** token with `styles:read` and `styles:tiles` access. Place autocomplete uses the Search Box API; add `search:read` to that token or configure a separate `searchToken`. Never put a secret token in browser code.
4. The private custom style is `mapbox://styles/alfredobernal2004/cmw5u5scy010401qpeu7n9yut`. It opens over Andorra la Vella at neighborhood scale with 3D buildings, a faded daytime Standard theme, and the BASTION-KERN sky/stone palette. The editable style specification is in `docs/map-style.json`. If the private style is unavailable to your token, use the public Standard fallback in `src/config.js`.

The global search box supports Mapbox Search Box place suggestions, Andorra event title matching, and latitude/longitude input. Mapbox Search JS manages suggest/retrieve sessions and debouncing; place results are used in memory to fly to the Mapbox map and are not stored or sent to PostHog. The default route adapter uses OSRM's public demo server and is marked as a demo without an SLA. Configure a Mapbox token with `directions:read` before using Mapbox Directions in production. Browser geolocation is requested only after the user selects **Locate me** and requires HTTPS or localhost.

## Events

Event adapters accept official machine-readable JSON/GeoJSON feeds through a same-origin backend endpoint. The app does not scrape calendar HTML or present sample data as live. Agenda.ad publishes RSS channels, but its legal notice reserves rights and limits downloaded content to personal use. Keep this provider disabled and unverified for commercial or public production until the publisher confirms reuse and the feed schema is inspected. See `docs/event-providers.md`.

Run the API from `apps/api` with `npm start`. Copy `providers.example.json` to the ignored `providers.json` and replace the example endpoint with a publisher-approved HTTPS feed, exact JSON field mapping, and publisher hostname allowlist. Keep `verified: false` until the source and data relationship have been confirmed. Configure the web app with a provider adapter pointing to `/api/events?provider=<id>` and the matching provenance metadata. The API rejects non-HTTPS endpoints, unapproved hostnames, redirects, and responses that fail normalization.

## PostHog

PostHog is opt-in on all three surfaces. On web, set `posthogKey` and `posthogHost` in the ignored local config or matching environment variables. Native hosts call `BastionAnalytics.configure(projectToken:host:consentGranted:)` on iOS or `BastionAnalytics.configure(context, projectToken, host, consentGranted)` on Android after the user grants consent. Feature events are allowlisted; screen/lifecycle capture is disabled and precise location, searches, addresses, and route geometry are never captured.

## Native setup

- iOS: open `apps/ios/Package.swift` with Xcode 16+; supply `MBXAccessToken` locally and do not commit credentials.
- Android: open `apps/android` in Android Studio; add `MAPBOX_DOWNLOADS_TOKEN` to your user Gradle properties or environment and `MAPBOX_ACCESS_TOKEN` to the ignored `apps/android/local.properties` file.

The Figma screen and tokens are in [BASTION-KERN · Geospatial Intelligence](https://www.figma.com/design/gqmpiugkCZ7OecQNRk0HkN). The private Mapbox Standard style is `mapbox://styles/alfredobernal2004/cmw5u5scy010401qpeu7n9yut`.

Current Mapbox SDK versions are pinned from official docs as of November 2026: GL JS 3.33.0, iOS 11.34.2, Android 11.34.2. Review SDK releases before production and keep the lockfiles current.

## Status

This is a starter, not a production navigation service. Official event feeds, Mapbox Directions credentials, platform signing, production token URL restrictions, and PostHog project keys must be configured for deployment.


