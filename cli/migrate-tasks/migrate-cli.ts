/**
 * Migrate Tasks to a new Note.
 */

import { parseArgs } from 'jsr:@std/cli/parse-args'
import * as path from 'jsr:@std/path'
import { exists } from 'jsr:@std/fs/exists'
import { migrateTasks } from './lib/migrate.ts'

const args = parseArgs(Deno.args)

const DEFAULT_THRESHOLD = 7

if (args.help || args.h) {
  console.log(`Usage: [options] <directory>

Collects open tasks and migrates them to todays daily note.

Options:
  --threshold, -t   Days threshold for migrating tasks
  --print-only, -p  Only print the found tasks, don't write them to a new file.
  --help, -h        Show this help message

Example:
  deno run --allow-read --allow-write main.ts ./daily-notes
`)
  Deno.exit(0)
}

// ensure user provided dir to work in.
const dirArg = args._[0]
if (!dirArg || typeof dirArg !== 'string') {
  console.error('Please provide a directory to work in.')
  Deno.exit(1)
}

// Let user configure how many days to look back for tasks to migrate. Default to 7 days.
const daysThreshold = args.threshold ?? args.t ?? DEFAULT_THRESHOLD
if (typeof daysThreshold !== 'number' || daysThreshold < 0) {
  console.error('Please provide a valid number of days for the threshold.')
  Deno.exit(1)
}

// Ensure directory exists.
const directory = path.join(Deno.cwd(), dirArg)
const dirExists = await exists(directory, { isDirectory: true })
if (!dirExists) {
  console.error(`Directory not found: ${directory}`)
  Deno.exit(1)
}

// Check if user wants to print-only or write to file
const printOnly = args['print-only'] ?? args.p ?? false
const writeFiles = !printOnly

const { foundTasks, newNoteContent } = await migrateTasks(
  directory,
  daysThreshold,
  writeFiles,
)

if (printOnly) {
  console.log(newNoteContent)
} else {
  console.log('Found Tasks:', foundTasks)
  console.log('New Note Content:', newNoteContent)
  console.log('✅ Tasks migrated and files updated.')
}
