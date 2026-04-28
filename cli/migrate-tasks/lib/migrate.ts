import * as path from 'jsr:@std/path'
import { exists } from 'jsr:@std/fs/exists'

/**
 * Migrates open todos from daily notes to a new note.
 * Expects daily notes tof ollow naming convention of: YYYY-MM-DD.md.
 * Migrated todos are marked with "[>]".
 * @param directory Where to find daily notes to gather todos from.
 * @param daysThreshold How many days to look back.
 * @param writeFiles Whether to write changes to disk. Default: true.
 * @returns
 */
export const migrateTodos = async (
  directory: string,
  daysThreshold: number,
  writeFiles: boolean = true,
) => {
  type FoundTodo = {
    filepath: string
    todo: string
  }

  const dailyFilenameRegex = /\d\d\d\d-\d\d-\d\d\.md/
  const openTodoRegex = /- \[ \] .+/g
  const dayInMilliseconds = 1000 * 60 * 60 * 24

  let newNoteContent = '\n### ▶️  Migrated Todos\n\n'
  const foundTodos: FoundTodo[] = []

  // Today, based on the same format as daily files.
  const today = new Date(new Date().toISOString().split('T')[0])

  for await (const dirEntry of Deno.readDir(directory)) {
    const filenameWithExtension = dirEntry.name
    if (!dirEntry.isFile || path.extname(filenameWithExtension) !== '.md') {
      continue
    }

    const filename = path.parse(filenameWithExtension).name
    // expect daily notes to follow format of YYYY-MM-DD.md
    const hasExpectedName = dailyFilenameRegex.test(filenameWithExtension)
    if (!hasExpectedName) {
      console.warn(`Unexpected daily file name: ${filenameWithExtension}`)
      continue
    }

    const fileDate = new Date(filename)
    const diffTime = Math.abs(today.valueOf() - fileDate.valueOf())
    const diffDays = Math.floor(diffTime / dayInMilliseconds)

    // Check files younger than the specified threshold for todos to migrate.
    if (diffDays > daysThreshold || diffDays <= 0) {
      continue
    }

    const filepath = path.join(directory, filenameWithExtension)
    const fileContents = await Deno.readTextFile(filepath)
    const todos = fileContents.match(openTodoRegex) ?? []
    if (todos.length === 0) {
      continue
    }

    // Add each todo to the new notes contents.
    newNoteContent += `#### Todos from [[${filename}]]\n\n`
    for (const todo of todos) {
      newNoteContent += `${todo}\n`
      foundTodos.push({
        filepath,
        todo,
      })
    }
    newNoteContent += '\n'

    // Mark all todos as migrated in the original file.
    const updatedFileContents = fileContents.replace(openTodoRegex, (match) => {
      return match.replace('- [ ]', '- [>]')
    })
    await Deno.writeTextFile(filepath, updatedFileContents)
  }

  // Write content to todays file.
  const todayFilename = `${today.toISOString().split('T')[0]}.md`
  const newNotePath = path.join(directory, todayFilename)

  // Check if the new note already exists, if so append to it, otherwise create it.
  if (writeFiles) {
    if (await exists(newNotePath, { isFile: true })) {
      const existingContent = await Deno.readTextFile(newNotePath)
      await Deno.writeTextFile(newNotePath, existingContent + newNoteContent)
    } else {
      await Deno.writeTextFile(newNotePath, newNoteContent)
    }
  }

  return {
    foundTodos,
    newNoteContent,
  }
}
