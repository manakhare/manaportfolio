# Security risk register

Every known security and privacy risk for this site, in one place. Last reviewed: 27 December 2026, branch `scrapbook`, including uncommitted changes.

**How to use it:** when a risk is fixed, change its status and add the date. Add new risks at the bottom with the next number. Don't write phone numbers, keys or passwords in this file: the repo is public.

**Re-check** before each launch, after adding a dependency, and whenever the site gains a form, login, database or API. Run `pnpm audit` and `/security-review`.

## Open risks

| # | Risk | Level | Status | What to do |
|---|------|-------|--------|------------|
| R1 | The résumé PDF contains a personal phone number, and the file is already in the public GitHub repo. It will also be on the live site, and the Hire page and `/llms.txt` now link to it too. | Medium (privacy) | Open, needs a decision | Replace `public/resume.pdf` with a version without the number. The old file stays in git history unless that is rewritten too. |
| R2 | Uncropped originals of the 9 photos on the site are in `art/scrapbook/src/photos`. Pushing `scrapbook` makes them public, along with the cropped copies. | Low (privacy) | Open, looks intentional: the photos are on the site | Nothing, if you're happy for the uncropped versions to be public. |
| R6 | The email address is in plain text on the pages, in `/llms.txt` and in the structured data, so spam bots can collect it. | Low | Open, looks intentional: it is the site's contact | Consider an address used only for the site. |
| R9 | The Medium clone's recording and its poster show the first name "sejal" as the author of a post. | Low (privacy) | Open, needs a decision | Nothing if it is a made-up or agreed name. Otherwise blur it in `medium.mp4` and `medium-poster.webp`. |

## Fixed risks

| # | Risk | Fixed | How |
|---|------|-------|-----|
| R2a | 11 personal photos that aren't on the site were committed on `scrapbook`. | 19 Dec 2026 | Deleted, and taken out of the commits before they were ever pushed. |
| R3 | The site called itself `https://manakhare.com` before the domain was bought, so its links could have sent people to a stranger. | 27 Dec 2026 | The domain is registered (GoDaddy, 19 Dec 2026). Keep auto-renew on: if it lapses, someone else can take it. |
| R4 | No security headers were sent. | 19 Dec 2026 | `next.config.ts` sends a Content-Security-Policy, `X-Frame-Options`, `X-Content-Type-Options`, Referrer-Policy and Permissions-Policy on every page. The policy still allows inline scripts, because the pages are prerendered. |
| R5 | `pnpm dev` was open to other devices on the same Wi-Fi. | 19 Dec 2026 | The script now uses `-H 127.0.0.1`. To test on a real phone, run `pnpm exec next dev` instead. |
| R7 | Every response said `X-Powered-By: Next.js`. | 19 Dec 2026 | `poweredByHeader: false` in `next.config.ts`. |
| R8 | Building the site downloaded fonts from Google. | 19 Dec 2026 | The font files are in `app/fonts` and loaded by `app/fonts.ts` with `next/font/local`. |
| R10 | Screen recordings showed email addresses: an account address in Commitment Tracker, and addresses typed into the sign-up forms in Whizz and the Medium clone. The original Let Us Chat recording also showed a Google account chooser, a window switcher with open code files, and a desktop switcher with a personal window. | 27 Dec 2026 | Blurred in the clips before they were committed. Nothing is cut out: all seven recordings are complete. The full Whizz clip also shows payment (UPI) IDs, a Postman request, a terminal log and a Gmail inbox: the IDs, email addresses and every unrelated email are blurred, checked frame by frame where the picture changes. |
| R11 | Browsers weren't told to always use HTTPS, and other sites' windows could keep a link to this one. | 27 Dec 2026 | `next.config.ts` also sends `Strict-Transport-Security` (two years) and `Cross-Origin-Opener-Policy: same-origin`. |

## Checked and clear

| Area | Result |
|------|--------|
| Google Fonts | Not contacted by visitors or by the build. Pages make requests only to the site itself, and the built files contain no Google Fonts address. |
| Third-party scripts, trackers, cookies | None. The only thing stored is the wave-sound on/off choice, in the visitor's own browser. |
| Dependencies | `pnpm audit`: 0 known vulnerabilities. Every package comes from the official npm registry. |
| Passwords and keys | No `.env` or key files are tracked, and a search of the git history for common key formats found none. |
| Photo metadata | None of the 89 images in the git history contains GPS data. |
| Image optimizer | Refuses images from other sites (tested, 400). |
| Private paths | `/.env`, `/.git/config`, path tricks and a script in a case-study address all return 404. |
| Source maps | Not published in the production build. |
| Write-to-me postcard | Subject and message are URL-encoded and go to the visitor's own email app or Gmail. Nothing is sent to or stored by this site. |
| Code review of the branch | No exploitable vulnerabilities. Every path from visitor input (form fields, page address, saved sound setting) to the page or a link was traced, in the current files including uncommitted changes. |

## Not covered

- The hosting account, DNS and HTTPS: the site isn't deployed yet.
- GitHub account security, such as two-factor login.
- The key search matched common formats only, so an unusual one could be missed.
