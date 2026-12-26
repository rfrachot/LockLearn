# Development

## Prerequisites

- Python compatible with the target HA lane (development currently uses Python 3.14;
  minimum compatibility lane uses Python 3.13);
- Node/npm for the Lit frontend;
- a Home Assistant development/test instance for real integration qualification.

## Bootstrap

```bash
./scripts/bootstrap-dev.sh
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
cd frontend && npm install && cd ..
```

See `PROJECT.md` for verified environment facts.

## Backend workflow

```bash
python -m ruff format --check .
python -m ruff check .
python -m mypy custom_components datasets tests
python datasets/tools/validate_resources.py
python datasets/tools/validate_schemas.py
python -m pytest -q --tb=short
```

Do not run blocking SQLite work on the HA event loop. Use injectable Clock for
time-sensitive domain logic and preserve `state.db != content.db`.

## Home Assistant development instance

Development branches are deployed by copying the complete
`custom_components/locklearn/` directory to the HA config integration directory,
preferably staging/renaming on the same filesystem. Never deploy only the frontend
bundle against a mismatched backend.

HACS is the release installation path, not the development-branch deployment path.

## Frontend workflow

```bash
cd frontend
npm run lint
npm run typecheck
npm test
npm run check:no-polling
npm run dev
npm run build
npm run check:bundle
npm run test:e2e
```

## Drawing engine playground

Development only. It lets a finger, a stylus or a mouse try the stroke evaluator
and the free recognition without Home Assistant:

```bash
cd frontend && npm run playground
```

This one command starts the evaluator API on `127.0.0.1:8765` and the page on
<http://127.0.0.1:4180/playground/>, and Ctrl+C stops both. The page needs the
evaluator: without it there is no character and no stroke model to show, and
the page says so.

The evaluator runs with the repository's `.venv` when there is one, otherwise
with `python3`; set `LOCKLEARN_PYTHON` to choose another interpreter. It needs
Python 3.11 or newer and nothing else: Home Assistant does not have to be
installed.

Both listen on the local machine only. To try from a tablet on a trusted
network, run `npm run playground -- --host 0.0.0.0` and open
`http://<this machine>:4180/playground/`; the evaluator stays local because the
page reaches it through the dev server.

It uses the 21 characters of `tests/fixtures/kanjivg/`. To try more, build a
models file from a KanjiVG `main` release archive with
`python -m datasets.tools.stroke_models` into the ignored `datasets/staging/`
folder and pass it with `npm run playground -- --models <file>`. Such a file is
CC BY-SA 3.0 material and must not be committed.

Never start the playground on port 4173: the CI runners share this machine and
use that port.

## Dataset build

Official data builds are offline/CI workflows. Runtime HA never parses the large
raw upstream corpora.

Relevant commands:

```bash
python datasets/tools/validate_resources.py
python datasets/tools/validate_schemas.py
python datasets/tools/build_dataset.py --help
```

See `DATA_UPDATES.md`.

## Generated documentation

```bash
python scripts/generate_docs_contracts.py
python scripts/generate_docs_contracts.py --check
```

Generated files under `docs/generated/` must be committed with the runtime source
change that caused them to change.

## Agent/contributor rules

Read `AGENTS.md` first. Structural work must consult `SPEC_V1.md` and relevant
ADRs. Never bypass ACL, silently alter released schemas or expose private learning
data through HA entities by default.
