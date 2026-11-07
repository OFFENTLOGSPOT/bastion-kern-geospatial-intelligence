// Copy to config.local.js for a local prototype. config.local.js is gitignored.
window.BASTION_CONFIG = {
  mapboxToken: "",
  posthogKey: "",
  posthogHost: "https://us.i.posthog.com",
  // Add a provider only after apps/api/providers.json has a publisher-approved feed.
  // Example: { name: 'Publisher', endpoint: '/api/events?provider=publisher-id', sourceUrl: 'https://publisher.example/events', verified: false }
  eventProviders: []
};

