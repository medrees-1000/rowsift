# rowsift

A command-line tool that checks a CSV or JSONL file against a schema, splits good rows from bad ones, and reports on each column. Plain Node.js streams, no dependencies.

> Status: in progress. The functions are being built milestone by milestone.

## Usage

```bash
node bin/rowsift.js examples/users.csv --schema examples/schema.json --out out
```

| Output | Contents |
|--------|----------|
| `out/clean.jsonl` | rows that passed |
| `out/quarantine.jsonl` | rows that failed, with line number and reasons |
| `out/report.json` | totals, null rate and distinct count per schema field |

## Schema

```json
{ "id": { "type": "integer", "required": true } }
```

Types: `string`, `integer`, `number`, `boolean`, `date` (YYYY-MM-DD).

## Limits

- A quoted CSV field cannot span several lines.
- Distinct values are counted up to 10,000 per field; `capped: true` means there are more.

## Milestones

- [ ] 1. Line parsing (`src/parse.js`)
- [ ] 2. Row validation (`src/validate.js`)
- [ ] 3. Column profiling (`src/profile.js`)
- [ ] 4. Streaming pipeline (`src/pipeline.js`)

## Development

Needs Node 22 or newer. Run `npm test`. Each file in `test/` has a `todo` flag: set it to `false` when you start that milestone.
