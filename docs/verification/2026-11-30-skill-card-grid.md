# Compact skill grid and expandable details

Date: 2026-11-30.

## Result

Replaced the long two-column cards in AI Agent Engineering with a compact,
connected grid inspired by the supplied screenshot. The website's existing
blue-black surfaces, cyan accent, IBM Plex Sans and JetBrains Mono remain in use.
There are three columns on desktop, two on tablet and one on phones. The final
desktop card spans the remaining columns so eight entries do not leave an empty tile.

Each card shows its name, short description and a copyable installation command
in the footer, in place of the reference's GitHub star count. The card body is a
separate keyboard-accessible button; copying a command does not open the details.

Clicking the body opens a native modal dialog, animating from the card's position
and scale to the detail panel. It shows the complete description, use case, usage
example, installation command and source link. Close button, Escape and backdrop
clicks close it with a reverse zoom and return focus to the triggering card.

The modal locks page scrolling, contains forward/reverse Tab navigation and skips
the zoom and backdrop animation for reduced-motion users. No dependency was added.

## Files

- `app/skills/SkillGrid.tsx`: compact cards, modal state, zoom animation, focus and close handling.
- `app/skills/SkillInstall.tsx`: optional compact footer with copy/check icons and accessible status.
- `app/skills/page.tsx`: use the grid in the existing collection.
- `app/globals.css`: grid, footer, modal, breakpoints and reduced-motion styles.
- `scripts/check_ui.py`: card, clipboard, keyboard/focus, close and reduced-motion regression.
- `scripts/README.md`: interaction and maintenance notes.

## Verification

- All six existing tests passed; Lint and TypeScript passed.
- Production build passed in `/private/tmp/agent-skills-site-build-uln9094r`, without
  stopping or rebuilding the user's running port 3000 development server.
- Development full-site browser regression passed in both languages, including all
  sixteen localized source pages, navigation, locale switching, clipboard success
  and failure, modal close paths, forward Tab containment, focus return, scroll
  restoration and reduced motion. No runtime errors.
- Targeted browser checks passed in both languages at 1440/1024/768/390/320px:
  expected column counts, all eight entries, correct detail content and command,
  modal fit, focus return and no horizontal overflow.
- All eight dialogs were opened and closed against their actual source links.
- The final production server on isolated port 3101 passed the same ten localized
  layout/dialog cases, forward and reverse Tab wrapping, and all eight source-link
  checks, with zero runtime errors. It was stopped after testing.
- Initial Chrome testing found that native Tab navigation passed briefly through
  the document body at the modal boundary. Explicit first/last focus handling was
  added, and the regression then passed.
- Skill package checks and whitespace checks passed. Skill content and commands
  were not changed by this layout work.

Inspected the final production Chinese desktop grid and expanded panel, plus the
mobile expanded panel. Evidence files:

- `/private/tmp/skill-grid-results.json`
- `/private/tmp/skill-grid-preview-desktop.png`
- `/private/tmp/skill-expanded-preview-desktop.png`
- `/private/tmp/skill-expanded-preview-mobile.png`

The previews use ordinary viewport captures; long-page stitching can otherwise
place the fixed navigation in the middle of the image.

## Reproduce

```bash
cd /Volumes/Work/github/Zhejian-homepage
npm run test
npm run lint
npm run typecheck
```

With Playwright, Google Chrome and the local development server available:

```bash
SITE_TEST_URL=http://127.0.0.1:3000 python3 scripts/check_ui.py
```

Open `http://localhost:3000/skills?lang=zh#ai-agent-engineering`. Click a card body
to expand it, copy its command separately, and check Escape, close button,
backdrop, Tab/Shift+Tab and reduced-motion behavior.

Build production in a separate checkout, or stop dev before `npm run build`, since
both otherwise write `.next`.
