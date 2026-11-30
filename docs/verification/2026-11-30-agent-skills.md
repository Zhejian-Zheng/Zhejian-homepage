# Agent Skills page

Date: 2026-11-30

## Result

Added `/skills`, an Agent Skills section between selected projects and the notebook
on Home, and an active navigation entry on desktop and mobile. Both languages keep
the name "Agent Skills" and use localized descriptions and actions.

The page reuses the shared backdrop, 1200px content width, IBM Plex Sans and
JetBrains Mono, cyan accent, panels, buttons and footer. It renders its content on
the server; command copying is a small client component.

The owner has not supplied a published skill list or repository yet. The collection
therefore starts empty. No third-party skills are presented as the owner's work.
Adding entries to `app/skills/data.ts` renders use cases, usage examples, source
links and copyable installation commands. Clipboard errors are logged and produce
an accessible manual-copy message.

## Files

- `app/skills/page.tsx`: bilingual page and metadata, collection, empty state and guide.
- `app/skills/data.ts`: typed collection for the owner's published skills.
- `app/skills/SkillInstall.tsx`: copy command and success/error feedback.
- `app/components/SiteNav.tsx`: desktop/mobile entry and active state.
- `app/home-client.tsx`: homepage section and links.
- `app/globals.css`: styles using existing design tokens and responsive breakpoints.
- `scripts/check_ui.py`: page, language, navigation and empty-state browser coverage.
- `scripts/README.md`: content maintenance instructions.

## Verification

- `npm run check`: passed, including all 6 existing tests, Lint, bilingual content
  validation for all 27 posts and the production build. `/skills` appears in the
  production route table.
- `npm run typecheck`: passed.
- `git diff --check`: passed.
- Chrome/Playwright regression: English and Chinese Home, About, Blog, Skills,
  Contact and the Sidecar article passed. Skip link, route focus, language cookies,
  canonical URLs, article language switching, mobile menus, Escape focus and
  reduced motion passed. No page runtime errors.
- Agent Skills: both languages at 1440, 1024, 768, 390 and 320px; no horizontal
  overflow. In-page anchors resolve. Heading font and content width match About.
- Temporary fixture: populated cards at 1440, 390 and 320px in both languages;
  clipboard contents, success feedback, failure fallback, Chinese feedback and
  external source link attributes passed. The fixture was removed before the final
  production build; the final source contains an empty array.
- Inspected English desktop, Chinese mobile and homepage screenshots.

Screenshots captured locally:

- `/private/tmp/agent-skills-en-1440.png`
- `/private/tmp/agent-skills-zh-1440.png`
- `/private/tmp/agent-skills-en-390.png`
- `/private/tmp/agent-skills-zh-390.png`
- `/private/tmp/site-home-en.png`

## Reproduce

```sh
cd /Volumes/Work/github/Zhejian-homepage
npm run check
npm run typecheck
npm run start -- --port 3000
```

Visit `http://localhost:3000/skills?lang=en` and
`http://localhost:3000/skills?lang=zh`. For the browser regression, in another terminal:

```sh
python3 -m venv /tmp/zhejian-ui-test
/tmp/zhejian-ui-test/bin/pip install playwright
SITE_TEST_URL=http://localhost:3000 /tmp/zhejian-ui-test/bin/python scripts/check_ui.py
```

The browser script uses an installed Google Chrome. Actual installation of the
owner's skills can be verified once their source repositories and commands exist.
