const PROMPT_PREFIX =
  `Summarize the following note in one short paragraph at most (plain prose only).
Return only the summary: no title line, no preamble, no markdown fences, no meta-commentary.

Note content:

`

const PROMPT_SUFFIX = '\n'

export function buildSummarizePrompt(body: string): string {
  return `${PROMPT_PREFIX}${body}${PROMPT_SUFFIX}`
}

export async function runPi(model: string, prompt: string): Promise<string> {
  const cmd = new Deno.Command('pi', {
    args: ['--model', model, '-p', prompt],
    stdout: 'piped',
    stderr: 'piped',
  })
  const out = await cmd.output()
  const stderr = new TextDecoder().decode(out.stderr)
  if (!out.success) {
    const msg = stderr.trim() || `pi exited with code ${out.code}`
    throw new Error(msg)
  }
  return new TextDecoder().decode(out.stdout).trim()
}
