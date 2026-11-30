# Agent Skills collection integration

Date: 2026-11-30.

## Cause and result

The authored files existed under `skills/`, but `/skills` rendered only the empty
`agentSkills` array in `app/skills/data.ts`. Before the fix, the local page returned
HTTP 200 with the empty-state message and zero skill cards.

Connected all eight authored skills to that registry, with bilingual names,
descriptions, use cases and usage examples. The collection now shows eight available
skills. Source links open `/skills/[slug]`, which reads the actual SKILL.md,
references, JSON assets and UI metadata from the repository. Unknown slugs return
404, and source text is rendered as escaped text, not executable MDX.

Commands use `npx skills add . --skill <slug>` with an explicit repository-root
instruction. The current official CLI source parser supports `.` as a local source:
[source parser](https://github.com/vercel-labs/skills/blob/main/src/source-parser.ts).
No global skills were installed and no remote publication was performed. Remote
installation links are not advertised before the files are published and verified.

## Changed files

- `app/skills/data.ts`: eight localized entries and local install/source URLs.
- `app/skills/page.tsx`: available count, localized names and repository-root note.
- `app/skills/source.ts`: allowlisted skill lookup and supporting-file reads with error logging.
- `app/skills/[slug]/page.tsx`: bilingual source page and metadata.
- `app/components/SiteNav.tsx`: preserve the Skills active state on source pages.
- `app/globals.css`: source-file presentation and installation note using existing tokens.
- `app/home-client.tsx`: describe the available collection without claiming remote publication.
- `next.config.mjs`: include skill files in the source-page deployment trace.
- `scripts/check_ui.py`: compare displayed entries against authored directories,
  inspect every source page, and test clipboard success/failure and responsive layouts.
- `scripts/README.md`: current collection and maintenance instructions.

## Verification

- `npm run test`: all six existing tests passed.
- `npm run lint`: no warnings or errors.
- `npm run typecheck`: passed.
- Production build passed in an isolated copy at
  `/private/tmp/agent-skills-site-build-uln9094r`, preserving the user's running dev server.
- Production tracing includes all eight SKILL.md files and supporting skill directories.
- Development Chrome/Playwright regression passed: bilingual Home, About, Blog,
  Skills, Contact and article; all sixteen localized source-page visits; clipboard
  success and simulated failure; navigation, focus, language changes and reduced motion.
- Development responsive checks passed at 1024, 768, 390 and 320px, including the
  collection and a source page. Desktop screenshots were inspected at 1440px.
- An isolated production server on port 3101 passed: eight cards in both languages;
  all sixteen source-page visits matched actual file contents; source-page active
  navigation; unknown and encoded traversal-like slugs returned 404; English and
  Chinese collection/source layouts at 1440, 390 and 320px; no runtime errors.
- The temporary production server was stopped. The user's port 3000 dev service
  was not stopped or restarted.
- `python3 scripts/validate_agent_skills.py`: eight skill packages still pass.
- `git diff --check`: passed.

Evidence files:

- `/private/tmp/skills-connected-production-results.json`
- `/private/tmp/skills-connected-collection-zh-1440.png`
- `/private/tmp/skills-connected-collection-zh-390.png`
- `/private/tmp/skills-connected-source-zh-390.png`

## Reproduce

```bash
cd /Volumes/Work/github/Zhejian-homepage
npm run test
npm run lint
npm run typecheck
```

With the dev server running, open `http://localhost:3000/skills?lang=zh` and a source
page such as `http://localhost:3000/skills/agent-rag-design?lang=zh`.

Browser regression, with Playwright and Google Chrome available:

```bash
SITE_TEST_URL=http://127.0.0.1:3000 python3 scripts/check_ui.py
```

To reproduce the production build, run `npm run build` in a separate checkout or
after stopping the dev server, since both otherwise write `.next`.

## AI Agent Engineering section

The eight skills now appear under the named `AI Agent Engineering` section at
`/skills#ai-agent-engineering`. The homepage teaser and source-page back links point
to that section. English and Chinese section descriptions identify the content as
writing prepared for this project from Hello Agents, official documentation and
research papers, with sources retained in each skill's references.

The skill README explains the installation command: npx runs the public CLI;
`.` selects the current local repository; `--skill` selects the authored skill by
its name. The installer and the skill contents have different sources. Installing
does not publish the skill to npm or start a RAG service. No installation or remote
publication was performed as part of this section change.

Fresh checks after the section change:

- All six existing tests, Lint, TypeScript and skill-package validation passed.
- Production build passed in the isolated build workspace.
- Targeted Chrome checks passed in English and Chinese: eight cards inside the
  named region, homepage anchor navigation, source-page return navigation,
  provenance copy, collection/source layouts at 1440/768/390/320px, no horizontal
  overflow and no runtime errors.
- Inspected the Chinese mobile screenshot. Existing colors, typography and cards
  were retained; skill slugs, directories and installation commands were unchanged.

Evidence: `/private/tmp/ai-agent-engineering-results.json`,
`/private/tmp/ai-agent-engineering-zh-1440.png`, and
`/private/tmp/ai-agent-engineering-zh-390.png`.
