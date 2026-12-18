# Security

This document describes the security posture of `@whykusanagi/corrupted-theme` as an **npm package** and of the **live example site** at <https://corrupted.whykusanagi.xyz>.

## Reporting a vulnerability

Email **contact@whykusanagi.xyz** with subject line `[corrupted-theme security]`. Please do **not** open a public GitHub issue for security-sensitive reports. Include:
- Affected file path + version (or URL path if it's a site issue)
- Reproduction steps
- Observed vs. expected behavior
- Your proposed severity

Acknowledgement within 72 hours; fixes usually within 7 days for high/critical issues.

---

## Scope and runtime safety

The package contains browser CSS, JavaScript and examples. It ships no Node.js
runtime, HTTP server or authentication service. The host application chooses
the runtime, config sources and WebSocket peers.

**Node.js 26 users should upgrade to 26.15.1 or later** before processing
external JSON. [CVE-2026-143945](https://nodejs.org/en/blog/vulnerability/december-2026-json-parse-vulnerability)
affects the engine before that fix. Node 22 and 24 are unaffected by this
specific advisory. Installing the theme does not update a host's engine.

- `WebSocketManager` parses text frames as JSON. Only connect to trusted
  endpoints over secure WebSockets. Validate received objects against your
  application's schema. Peer messages can have the same shape as connection
  notifications. Use `getStatus()` for the local connection state.
- The countdown widget loads JSON for named events. Keep the configuration
  path and its contents under your control, or use inline configuration.
- A JavaScript exception handler cannot contain memory corruption in the
  engine. In a browser, keep the browser engine up to date separately.

## Trust boundaries

- Treat `TerminalBoot.lines` and `SystemDiagnostic.lines` as trusted HTML.
  Never pass external text to these options. Use text nodes to show raw data.
- Keep resource URLs, CSS settings and renderer callbacks under application
  control. Escaping visible text does not validate a destination or a style.
- The package has no required runtime dependencies. PNG export optionally
  uses html2canvas. The standalone demo uses a versioned script with an
  integrity check. Only supply a renderer you trust.
- Demo controls do not authenticate users or restrict access to content.
  Applications that need access restrictions must enforce them server-side.
- The public echo demo sends data to a third party after you connect.
  Only send synthetic data. Do not include credentials in URLs or payloads.

## Example site policy

The example site uses Cloudflare Workers Static Assets. Matching files use
`_headers`, and responses produced by the Worker use `worker/headers.js`.
The policy in this version applies after deployment. Verify the actual
response when assessing a particular deployment.

The policy limits framing to the same origin so the animation gallery can
embed local demos. It disables object embeds, restricts form submissions and
base URLs to this origin, and includes MIME, referrer, transport and sensor
protections. Scripts can load from this origin and the pinned PNG renderer
path. The icon stylesheet and renderer have integrity checks. Fonts and
images may still make requests to third parties.

**Residual risk.** Inline scripts, event attributes and styles remain
permitted on the example site for existing standalone demos. This reduces
protection against injected markup. Applications using the library should
set their own content security policy and avoid inline scripts when possible.

---

## Secret-handling policy

This is a **public OSS package**. The repository must never contain:

- API keys, tokens, passwords
- Private URLs (staging/prod endpoints not meant for public access)
- `.env` files
- OAuth credentials

If a secret is accidentally committed:

1. **Revoke the secret immediately** in its source-of-truth (DigitalOcean dashboard, npm, etc.)
2. Generate a new secret
3. Force-push the rewrite *only* if the secret hasn't left the local machine (rare) — otherwise treat it as compromised even post-rewrite
4. Audit git history for the old secret and any derived work

### Current state

- No `.env` or env-template files remain in the tree. `examples/.env.example` configured the Celeste widget and was removed with it in 0.3.4.
- No real secrets detected by `grep` sweep across git-tracked files.

---

## Build-time supply chain

The package depends on three dev-only packages:

- `cssnano` ^7.1.2
- `postcss` ^8.4.0
- `postcss-cli` ^11.0.1

**Zero runtime dependencies.** The built `dist/theme.min.css` has no transitive JS.

CI runs `npm install` + `npm run build` on every PR. `npm audit` is run locally before release and any HIGH/CRITICAL findings are remediated or explicitly accepted in `CHANGELOG.md`.

---

## Version history of security-relevant changes

| Version | Change |
|---|---|
| 0.1.7 | XSS hardening pass — `celeste-widget.js` (removed in 0.3.4), `countdown-widget.js`, `components.js` rebuilt to use `textContent`/`createElement` instead of `innerHTML` |
| 0.1.8 | Added `corrupted-particles.js` and `corrupted-vortex.js` following same `textContent`-only DOM pattern |
| 0.1.9 | `TypingAnimation` rewrite preserves the XSS hardening (zero `innerHTML`); new `destroy()` method on `CorruptedText` and `TypingAnimation` for clean teardown of DOM + timers |
| 0.1.9 | Added `.github/workflows/checks.yml` with build + syntax check gating on PRs |
| 0.1.9 | Added `.assetsignore` so `node_modules/`, internal specs, and dev-only files are never served on the live site |
| 0.1.9 | Added `worker/index.js` + `wrangler.jsonc` with security headers on all live-site responses |
| 0.2.0 | CDN distribution threat model (this document); `escapeHtml` on all interpolated `innerHTML` templates in widgets |
| 0.3.0 | Per-occurrence `innerHTML` audit of `src/lib` + `src/core`; hardened `TerminalPrompt` (typed command text now rendered via `textContent` + cursor element) and `GlitchPulse` (`color` option validated against a safe CSS-color charset, regression-tested); documented the two raw-HTML-by-contract options (`TerminalBoot.lines`, `SystemDiagnostic.lines`) |

---

## CDN Distribution Threat Model (0.2.0+)

Starting with 0.2.0, corrupted-theme is served from a Cloudflare R2-backed
CDN at `cdn.whykusanagi.xyz` and `cdn.nikkers.cc`. This section documents
the threat surface introduced by CDN distribution.

### Trust Boundaries

| Boundary | Trust Level | Notes |
|---|---|---|
| Maintainer → R2 bucket | Trusted (auth via wrangler) | Only the maintainer holds R2 write credentials |
| R2 bucket → Consumer browsers | Untrusted reader | All consumers are anonymous; content is public |
| Worker → KV namespace | Trusted (binding) | KV write requires Worker-level auth |
| Consumer browsers → Worker | Untrusted | Worker validates path, no user input parsing |

### Threats and Mitigations

| Threat | Likelihood | Mitigation |
|---|---|---|
| Content tampering at R2 layer | Low | Only maintainer can write; SRI hashes available for consumers (see `docs/CDN_CONSUMPTION.md`) |
| Supply-chain via stale/malicious JS in `@latest` | Low | Versioned paths immutable; `@latest` is a maintainer-controlled pointer; consumers can pin instead |
| PII/secret leakage in published JSON | None | JSON contents are public MIT-licensed phrase/charset/color data; no secrets in package |
| Cross-origin exfiltration via curated CORS allowlist | Low | Existing allowlist limits cross-origin embedders (`whykusanagi.xyz`, `nikkers.cc`, github mirrors, etc.). No wildcard. Same-origin loads don't trigger CORS. |
| Torn state on partial publish failure | Low | Publish script uploads files first, bumps KV pointer last; if upload fails, `@latest` still resolves to last good version |
| KV vs R2 propagation lag | Low | KV is eventually consistent (~60s globally); some edges resolve `@latest` to old version for up to a minute after publish — acceptable |
| Worker downtime | Medium | Only `@latest` consumers affected; pinned-version consumers continue working via R2 direct |
| Shared-bucket cross-contamination | Low | `corrupted-theme/` prefix scopes uploads; doesn't collide with `optimized_assets/` or other existing content on the shared `whykusanagi` bucket |

### Consumer Recommendations

- **Production sites:** pin a specific version (`@0.3.0`, not `@latest`). Add SRI hashes per `docs/CDN_CONSUMPTION.md`.
- **Sites the maintainer controls and updates together:** `@latest` is acceptable.
- **Don't pass user input to corrupted-theme APIs that build phrase pools.** The XSS-hardening in `src/**` assumes upstream-controlled content.
- **CSP recommendation:** consumer sites should list `https://cdn.{matching-root-domain}` in `script-src` and `style-src` if they're loading from the CDN. Same-origin loads still benefit from explicit CSP.

### Operational Notes

- Publish flow: `npm publish --access public` (npm) → `npm run publish-cdn` (R2 + KV pointer bump)
- The publish script REQUIRES `wrangler login` to be current; tokens are not embedded in the script
- KV pointer is the single source of truth for `@latest` — bumping it is atomic
- Worker route bindings: `cdn.{whykusanagi.xyz,nikkers.cc}/corrupted-theme/@latest/*`. Non-`@latest` requests pass through to R2 directly.

### Reporting

Same channels as the rest of this document. See top of SECURITY.md.

---

## References

- [Cloudflare Workers Static Assets — security features](https://developers.cloudflare.com/workers/static-assets/)
- [OWASP Secure Headers Project](https://owasp.org/www-project-secure-headers/)
- [MDN — Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)
- Project CLAUDE.md §10 (Secrets & Sensitive Files)
- Project CLAUDE.md §11 (Publishing Workflow)
