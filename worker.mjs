const CANONICAL_HOST = 'mandoubzain5g.com';
const PUBLIC_HOSTS = new Set([CANONICAL_HOST, `www.${CANONICAL_HOST}`]);
const LEGACY_PATHS = new Map([
  ['/contactط', '/contact'],
  ['/تواصل-معنا.html', '/contact'],
  ['/mandoub1', '/mandoub1/'],
  ['/mandoub1/index.html', '/mandoub1/'],
  ['/mandoub2', '/mandoub2/'],
  ['/mandoub2/index.html', '/mandoub2/'],
]);

function safeDecodePath(pathname) {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}

export default {
  async fetch(request, env) {
    const incoming = new URL(request.url);
    if (PUBLIC_HOSTS.has(incoming.hostname)) {
      const canonical = new URL(incoming);
      canonical.protocol = 'https:';
      canonical.hostname = CANONICAL_HOST;
      canonical.port = '';
      const legacyDestination = LEGACY_PATHS.get(safeDecodePath(incoming.pathname));
      if (legacyDestination) canonical.pathname = legacyDestination;
      if (incoming.href !== canonical.href) {
        // Preserve encoded Arabic paths and the complete query string.
        // This runs before static assets, whose relative links would otherwise
        // cause crawlers to keep discovering pages on the alternate port.
        return Response.redirect(canonical.href, 301);
      }
    }
    return env.ASSETS.fetch(request);
  },
};
