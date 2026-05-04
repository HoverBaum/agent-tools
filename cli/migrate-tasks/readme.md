# Task migration

Will migrate open tasks from daily notes. Takes daily folder and searches notes. Always write to old dailies and migrates with `[>]`.

Test using:

```bash
rm -rf data && mkdir data && cp -r test-data/ data && deno run --allow-read --allow-write migrate.ts ./data
```

## Install

```bash
deno install --name migrate-tasks --global --allow-read --allow-write migrate-cli.ts
```
