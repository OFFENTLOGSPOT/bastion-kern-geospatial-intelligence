import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const port = Number(process.env.PORT || 8787);
const configPath = process.env.EVENT_PROVIDER_CONFIG || new URL('./providers.json', import.meta.url);

async function loadProviders() {
  try { return JSON.parse(await readFile(configPath, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return []; throw error; }
}

const field = (object, path) => String(path || '').split('.').filter(Boolean).reduce((value, key) => value?.[key], object);

function decodeXml(value) {
  return String(value || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16))).replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec))).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&amp;/g, '&');
}

function xmlTag(xml, tagName) {
  if (!tagName) return '';
  const local = String(tagName).split(':').pop().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const opening = new RegExp(`<(?:(?:[\\w.-]+):)?${local}\\b[^>]*>([\\s\\S]*?)<\\/(?:(?:[\\w.-]+):)?${local}\\s*>`, 'i');
  const match = String(xml).match(opening);
  return match ? decodeXml(match[1].replace(/<br\s*\/?\s*>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()) : '';
}

function parseRss(xml, provider) {
  if (!/<(?:[\w.-]+:)?(?:rss|feed)\b/i.test(xml)) throw new Error('Publisher response is not an RSS or Atom feed');
  const items = [...xml.matchAll(/<(?:[\w.-]+:)?item\b[^>]*>([\s\S]*?)<\/(?:[\w.-]+:)?item\s*>/gi)].map(match => match[1]);
  const atomEntries = [...xml.matchAll(/<(?:[\w.-]+:)?entry\b[^>]*>([\s\S]*?)<\/(?:[\w.-]+:)?entry\s*>/gi)].map(match => match[1]);
  const records = items.length ? items : atomEntries;
  const m = provider.mapping || {};
  return records.slice(0, 5000).map(item => {
    const values = {
      id: xmlTag(item, m.id || 'guid') || xmlTag(item, 'id') || xmlTag(item, 'link'),
      title: xmlTag(item, m.title || 'title'),
      start: xmlTag(item, m.start),
      end: xmlTag(item, m.end),
      category: xmlTag(item, m.category || 'category') || 'Other',
      url: xmlTag(item, m.url || 'link'),
      longitude: xmlTag(item, m.longitude),
      latitude: xmlTag(item, m.latitude),
      point: xmlTag(item, m.point || 'georss:point')
    };
    let coordinates;
    if (values.point) {
      const nums = values.point.trim().split(/[\s,]+/).map(Number);
      if (nums.length >= 2 && nums.every(Number.isFinite)) coordinates = m.pointOrder === 'lng-lat' ? [nums[0], nums[1]] : [nums[1], nums[0]];
    }
    if (!coordinates && values.longitude && values.latitude) coordinates = [Number(values.longitude), Number(values.latitude)];
    const props = {};
    for (const [key, value] of Object.entries({
      [m.id || 'id']: values.id,
      [m.title || 'title']: values.title,
      [m.start || 'startsAt']: values.start,
      [m.end || 'endsAt']: values.end,
      [m.category || 'category']: values.category,
      [m.url || 'sourceUrl']: values.url || provider.sourceUrl,
      [m.longitude || 'longitude']: values.longitude,
      [m.latitude || 'latitude']: values.latitude
    })) if (value !== '') props[key] = value;
    return { type:'Feature', id:values.id || undefined, properties:props, geometry:coordinates ? {type:'Point',coordinates} : null };
  });
}

function normalize(record, provider, allowedHosts) {
  const map = provider.mapping || {};
  const props = record?.properties || record || {};
  const coords = record?.geometry?.type === 'Point' ? record.geometry.coordinates : [field(props, map.longitude), field(props, map.latitude)];
  const id = record?.id ?? field(props, map.id);
  const title = field(props, map.title);
  const startsAt = field(props, map.start);
  const sourceUrl = field(props, map.url) || provider.sourceUrl;
  const [lng, lat] = Array.isArray(coords) ? coords.map(Number) : [];
  let sourceHost;
  try { const parsed = new URL(sourceUrl); if (parsed.protocol !== 'https:') return null; sourceHost = parsed.hostname; } catch { return null; }
  if (!id || !title || !startsAt || !Number.isFinite(Date.parse(startsAt)) || !Number.isFinite(lng) || !Number.isFinite(lat) || Math.abs(lng)>180 || Math.abs(lat)>90 || !allowedHosts.has(sourceHost)) return null;
  return { type:'Feature', id:String(id), geometry:{type:'Point',coordinates:[lng,lat]}, properties:{ eventId:String(id), title:String(title), category:String(field(props,map.category)||'Other'), startsAt:new Date(startsAt).toISOString(), endsAt:field(props,map.end)||'', sourceName:provider.name, sourceUrl, verified:provider.verified === true } };
}

async function fetchProvider(provider) {
  const endpoint = new URL(provider.endpoint);
  const source = new URL(provider.sourceUrl);
  const allowedHosts = new Set([source.hostname, ...(Array.isArray(provider.allowedHosts) ? provider.allowedHosts : [])]);
  if (endpoint.protocol !== 'https:' || !allowedHosts.has(endpoint.hostname)) throw new Error('Feed host is not in the provider allowlist');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(endpoint, { headers: { Accept: 'application/geo+json, application/json, application/rss+xml, application/atom+xml, application/xml, text/xml' }, redirect: 'error', signal: controller.signal });
    if (!response.ok) throw new Error(`Feed returned HTTP ${response.status}`);
    const contentLength = Number(response.headers.get('content-length') || 0);
    if (contentLength > 5_000_000) throw new Error('Feed response exceeds 5 MB');
    const raw = await response.text();
    if (raw.length > 5_000_000) throw new Error('Feed response exceeds 5 MB');
    let records;
    const contentType = response.headers.get('content-type') || '';
    if (provider.format === 'rss' || /(?:rss|atom|xml)/i.test(contentType)) records = parseRss(raw, provider);
    else {
      const body = JSON.parse(raw);
      records = body.type === 'FeatureCollection' ? body.features : Array.isArray(body.events) ? body.events : Array.isArray(body.features) ? body.features : [];
    }
    const features = records.slice(0, 5000).map(record => normalize(record, provider, allowedHosts)).filter(Boolean);
    return { type:'FeatureCollection', features, provider:{ id:provider.id, name:provider.name, status:'connected', count:features.length, fetchedAt:new Date().toISOString(), sourceUrl:provider.sourceUrl, verified:provider.verified === true } };
  } finally { clearTimeout(timer); }
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
  response.setHeader('Content-Type','application/json; charset=utf-8');
  response.setHeader('Cache-Control','no-store');
  response.setHeader('Access-Control-Allow-Origin', process.env.APP_ORIGIN || 'http://localhost:4173');
  if (request.method !== 'GET' || !['/health','/api/events'].includes(url.pathname)) { response.writeHead(404).end(JSON.stringify({error:'Not found'})); return; }
  if (url.pathname === '/health') { response.writeHead(200).end(JSON.stringify({ok:true})); return; }
  try {
    const providers = await loadProviders();
    if (!Array.isArray(providers) || providers.length > 20) throw new Error('Invalid provider configuration');
    const selected = providers.filter(item => item && (!url.searchParams.has('provider') || item.id === url.searchParams.get('provider')));
    const results = await Promise.all(selected.map(async provider => {
      try { return await fetchProvider(provider); }
      catch (error) { return { type:'FeatureCollection', features:[], provider:{ id:provider.id, name:provider.name, status:'error', count:0, error:String(error.message).slice(0,160), sourceUrl:provider.sourceUrl, verified:false } }; }
    }));
    response.writeHead(200).end(JSON.stringify({ type:'FeatureCollection', features:results.flatMap(item=>item.features), providers:results.map(item=>item.provider) }));
  } catch (error) { response.writeHead(500).end(JSON.stringify({error:'Provider configuration could not be loaded'})); }
});

server.listen(port, () => console.log(`BASTION-KERN GIS event API listening on ${port}`));
