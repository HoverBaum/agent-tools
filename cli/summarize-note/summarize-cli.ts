/**
 * Summarize an Obsidian markdown note via `pi`, write summary into YAML frontmatter.
 */

import { parseArgs } from 'jsr:@std/cli/parse-args'
import * as path from 'jsr:@std/path'
import { exists } from 'jsr:@std/fs/exists'
import { mergeSummaryIntoNote, splitObsidianFrontmatter } from './lib/frontmatter.ts'
import { buildSummarizePrompt, runPi } from './lib/summarize.ts'

const DEFAULT_MODEL = 'ollama/qwen3-coder'
const DEFAULT_PROPERTY = 'summary'

const args = parseArgs(Deno.args, {
  string: ['property', 'model'],
  boolean: ['help', 'h', 'print-only', 'p'],
  alias: { h: 'help', 'p': 'print-only', m: 'model' },
  default: {
    property: DEFAULT_PROPERTY,
    model: DEFAULT_MODEL,
  },
})

if (args.help || args.h) {
  console.log(`Usage: [options] <file.md>

Summarizes the note body (excluding YAML frontmatter) using pi, then writes the
summary to a frontmatter property.

Options:
  --model, -m       pi model (default: ${DEFAULT_MODEL})
  --property        Frontmatter key for the summary (default: ${DEFAULT_PROPERTY})
  --print-only, -p  Print summary only; do not modify the file
  --help, -h        Show this help

Example:
  deno run --allow-read --allow-write --allow-run summarize-cli.ts ./note.md
`)
  Deno.exit(0)
}

const fileArg = args._[0]
if (!fileArg || typeof fileArg !== 'string') {
  console.error('Please provide a path to a markdown file.')
  Deno.exit(1)
}

const filepath = path.isAbsolute(fileArg)
  ? fileArg
  : path.join(Deno.cwd(), fileArg)

const fileOk = await exists(filepath, { isFile: true })
if (!fileOk) {
  console.error(`File not found: ${filepath}`)
  Deno.exit(1)
}

const model = String(args.model ?? DEFAULT_MODEL)
const property = String(args.property ?? DEFAULT_PROPERTY)
const printOnly = Boolean(args['print-only'] ?? args.p)

const raw = await Deno.readTextFile(filepath)
const split = splitObsidianFrontmatter(raw)
const prompt = buildSummarizePrompt(split.body)

let summary: string
try {
  summary = await runPi(model, prompt)
} catch (e) {
  console.error(e instanceof Error ? e.message : e)
  Deno.exit(1)
}

if (printOnly) {
  console.log(summary)
  Deno.exit(0)
}

try {
  const next = mergeSummaryIntoNote(split, property, summary)
  await Deno.writeTextFile(filepath, next)
} catch (e) {
  console.error(e instanceof Error ? e.message : e)
  Deno.exit(1)
}

console.log(`✅ Updated ${property} in ${filepath}`)
