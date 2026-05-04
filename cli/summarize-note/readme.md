# Summarize note (Obsidian frontmatter + pi)

Reads a markdown file, sends **only the body** (not YAML frontmatter) to `pi` for a short summary, then writes the result to a frontmatter property (default `summary`).

Requires [`pi`](https://github.com/badlogic/pi) (or compatible CLI) on your `PATH` and a working model (e.g. Ollama + `qwen3-coder`).

## Usage

```bash
deno run --allow-read --allow-write --allow-run summarize-cli.ts ./path/to/note.md
```

Print summary without modifying the file:

```bash
deno run --allow-read --allow-write --allow-run summarize-cli.ts -p ./path/to/note.md
```

Custom model and property:

```bash
deno run --allow-read --allow-write --allow-run summarize-cli.ts \
  --model "ollama/qwen3-coder" \
  --property summary \
  ./note.md
```

## Install

```bash
cd cli/summarize-note
deno install --name summarize-note --global --allow-read --allow-write --allow-run summarize-cli.ts
```

After install: `summarize-note ./note.md`

## Test fixtures

Sample notes live under `test-data/` for manual runs (`-p` recommended first).
