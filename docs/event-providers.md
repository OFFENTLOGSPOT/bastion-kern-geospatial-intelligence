# Official event provider contract

The browser consumes only same-origin endpoints. Each configured provider entry has a display name, endpoint, canonical HTTPS source URL, and an explicit `verified: true` declaration maintained by the server configuration. Feed records must preserve their source URL and stable event ID.

## Endpoint response

Return GeoJSON `FeatureCollection` (preferred) or `{ "events": [...] }` using this minimum schema:

```json
{
  "type": "Feature",
  "id": "stable-provider-id",
  "geometry": { "type": "Point", "coordinates": [1.5218, 42.5063] },
  "properties": {
    "title": "Event title",
    "category": "Culture",
    "startsAt": "2026-11-06T18:30:00+01:00",
    "endsAt": "2026-11-06T21:00:00+01:00",
    "sourceUrl": "https://official.example/event"
  }
}
```

The browser validates HTTPS source URLs, coordinates, titles, IDs, and timestamps, deduplicates per provider, and links each event to the official page. The server adapter must additionally verify provider ownership/domain, normalize timezone-aware dates, rate limit, cache with `ETag`/`Last-Modified`, expose CORS only to the app origin, and reject redirects to untrusted hosts. Do not label a provider verified just because a URL is HTTPS.

## Provider rollout

Agenda.ad publishes official RSS channels for “What are we doing today?” and “This week”: [`/rss/que-fem-avui`](https://www.agenda.ad/rss/que-fem-avui) and [`/rss/que-fem-aquesta-setmana`](https://www.agenda.ad/rss/que-fem-aquesta-setmana). Its [RSS page](https://www.agenda.ad/rss) describes the feeds as a way to receive updated content through aggregators, and its [legal notice](https://www.agenda.ad/avis-legal) identifies the shared Government of Andorra and parish ownership. The API now parses RSS/Atom XML when `format` is `rss` (or XML is reported by the server) and supports explicit `mapping` for IDs, titles, dates, URLs, and GeoRSS points. The sample configuration uses placeholder tag names for event start/end because the feed's actual event schema has not been confirmed. Replace those after inspecting an authorized feed response; do not map `pubDate` as event start unless the publisher defines it that way. Events without a valid event time or coordinates are omitted. Review reuse terms before enabling the provider or setting `verified: true`.

VisitAndorra publishes an [events calendar](https://visitandorra.com/en/agenda/), but no supported machine-readable feed/API has been confirmed. Before using either publisher's event data in production, confirm API/feed terms and any location-data rights with the publisher. Do not scrape calendar HTML. The empty state is intentional until an approved integration is configured.

## Refresh and errors

Configured providers are polled every 60 seconds and on demand. A provider failure is isolated from other providers; retain the last successful dataset only if the backend marks it stale and the UI clearly shows its last-updated time. The current browser adapter does not keep stale results in memory after a failed refresh.
