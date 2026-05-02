import { parse, stringify } from 'jsr:@std/yaml'

export type SplitNote = {
  /** Raw YAML between opening and closing `---`, or null if no block */
  frontmatterYaml: string | null
  /** Markdown body (everything after closing `---`), unchanged */
  body: string
}

/**
 * Splits Obsidian-style YAML frontmatter: leading `---`, YAML, closing `---` on its own line.
 * If the opening block is missing or unclosed, the whole file is the body and frontmatter is null.
 */
function stripBom(s: string): string {
  return s.replace(/^\uFEFF/, '')
}

export function splitObsidianFrontmatter(raw: string): SplitNote {
  const text = raw.replace(/^\uFEFF/, '')
  if (!text.startsWith('---')) {
    return { frontmatterYaml: null, body: stripBom(raw) }
  }
  const afterOpen = text.slice(3).replace(/^\r?\n/, '')
  const close = /\r?\n---\r?\n/
  const m = close.exec(afterOpen)
  if (!m || m.index === undefined) {
    return { frontmatterYaml: null, body: stripBom(raw) }
  }
  const yaml = afterOpen.slice(0, m.index)
  const body = afterOpen.slice(m.index + m[0].length)
  return { frontmatterYaml: yaml, body: stripBom(body) }
}

function parseMeta(yaml: string | null): Record<string, unknown> {
  if (yaml === null || yaml.trim() === '') {
    return {}
  }
  const doc = parse(yaml)
  if (doc === null || typeof doc !== 'object' || Array.isArray(doc)) {
    throw new Error('Frontmatter must parse to a YAML mapping (object)')
  }
  return doc as Record<string, unknown>
}

/**
 * Merges `value` into frontmatter under `property`, serializes YAML, and rebuilds the file.
 */
export function mergeSummaryIntoNote(
  split: SplitNote,
  property: string,
  value: string,
): string {
  const meta = parseMeta(split.frontmatterYaml)
  meta[property] = value
  const yamlOut = stringify(meta).trimEnd()
  const block = `---\n${yamlOut}\n---\n`
  return `${block}${split.body}`
}
