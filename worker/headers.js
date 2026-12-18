export const SECURITY_HEADERS = {
  // Keep the static asset revalidation policy. Prevent the edge from
  // injecting analytics scripts that the example site's CSP blocks.
  'Cache-Control': 'public, max-age=0, must-revalidate, no-transform',

  // HSTS — one year, include subdomains. Safe because this Worker routes the
  // whole corrupted.whykusanagi.xyz host (no http-only subdomains under it).
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',

  // Prevent MIME sniffing
  'X-Content-Type-Options': 'nosniff',

  // Clickjacking defense
  'X-Frame-Options': 'SAMEORIGIN',

  // Limit referrer leakage to cross-origin requests
  'Referrer-Policy': 'strict-origin-when-cross-origin',

  // No browser-sensor APIs needed for demo pages
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=(), payment=(), usb=(), accelerometer=(), gyroscope=(), magnetometer=()',

  // Existing standalone examples use inline scripts, handlers and styles.
  // The PNG demo pins its renderer with SRI and the socket demo is opt-in.
  // The animation index embeds demos from this origin only.
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
    "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com",
    "img-src 'self' data: https:",
    "font-src 'self' https://cdnjs.cloudflare.com data:",
    "connect-src 'self' wss://echo.websocket.org",
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join('; '),
};
