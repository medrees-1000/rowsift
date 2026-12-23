# rowsift

Check a CSV or JSONL file against a schema, split the good rows from the bad ones, and get a per-column report. Built on Node.js streams, so it handles files bigger than memory. No dependencies.

**Live demo:** <https://medrees-1000.github.io/rowsift/demo.html>

## Why

Bad rows in a data file usually surface late, as a crash halfway through an import. rowsift reads the file once, line by line, and tells you up front which rows are broken and why. Bad rows never stop the run; they are set aside with their line number and reasons.

## Quick start

Needs Node 22 or newer.

```bash
node bin/rowsift.js examples/users.csv --schema examples/schema.json --out out
```

This writes three files into `out/` and prints the report:

| Output | Contents |
|--------|----------|
| `clean.jsonl` | rows that passed, one per line |
| `quarantine.jsonl` | rows that failed: `{ line, errors, raw }` |
| `report.json` | totals, plus null rate and distinct count per field |

### Example

Input (`examples/users.csv`, 7 rows) produces 4 clean and 3 quarantined rows. The quarantine file explains each one:

```json
{"line":4,"errors":["name: required"],"raw":"3,,29,true,2024-03-09"}
{"line":5,"errors":["age: expected integer"],"raw":"4,Linus,abc,true,2022-07-30"}
{"line":7,"errors":["active: expected boolean","joined: expected date"],"raw":"6,Alan,41,maybe,2024-02-30"}
```

`report.json`:

```json
{
  "total": 7,
  "clean": 4,
  "quarantined": 3,
  "fields": {
    "name": { "nullRate": 0.1428, "distinct": 6, "capped": false }
  }
}
```

(Shortened to one field. The real report has every field in the schema.)

## Schema

A JSON object with one entry per field:

```json
{
  "id":     { "type": "integer", "required": true },
  "name":   { "type": "string",  "required": true },
  "age":    { "type": "integer" },
  "joined": { "type": "date" }
}
```

| Type | Accepts |
|------|---------|
| `string` | any text |
| `integer` | `36`, `"36"`, `"-2"`; not `"3.5"` |
| `number` | `3.5`, `"3.5"`; not `"abc"` or `Infinity` |
| `boolean` | `true`, `"false"`; not `"maybe"` or `1` |
| `date` | `YYYY-MM-DD` that exists on the calendar (`2024-02-30` is rejected) |

An empty optional field is fine. An empty required field is a problem. An unknown type name throws an error, so typos in a schema are caught.

## How it works

Each line goes through the same steps:

```
line -> parse (CSV or JSONL) -> validate against schema -> clean.jsonl or quarantine.jsonl
                                     \-> update column statistics
```

- `src/parse.js`: splits a CSV line (quoted commas, `""` escapes) or parses a JSONL line.
- `src/validate.js`: type checks and row validation.
- `src/profile.js`: null counts and capped distinct-value sets per column, without keeping rows in memory.
- `src/pipeline.js`: ties it together with a line reader and write streams, with backpressure so output never piles up in memory.

Handled: UTF-8 BOM, Windows line endings, blank lines, rows with the wrong number of fields, and lines that are not valid JSON.

## Browser demo

`demo.html` runs the same parse, validate and profile code in the browser on pasted text. Browsers block module imports from `file://`, so serve the folder:

```bash
python3 -m http.server 8000
```

then open <http://localhost:8000/demo.html>. (Any static server works, including GitHub Pages.)

## Limits

- A quoted CSV field cannot span several lines.
- Distinct values are counted up to 10,000 per field; `capped: true` means there are more.
- Column statistics include rows that parsed but failed validation. Lines that failed to parse are counted in `total` but not in the statistics.

## Development

```bash
npm test
```

Tests live in `test/`, one file per module. CI runs them on every push.

## License

MIT
