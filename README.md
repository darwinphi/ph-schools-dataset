# ph-schools-dataset

Canonical dataset repository for `ph-schools` and other language libraries.

## Dataset

- File: `schools_masterlist_2020_2021.json`
- School year: `2020-2021`
- Source organization: `gov.ph`
- Records: `60,924`

## Tagged Raw Download URL

Use a pinned tag for reproducible builds:

`https://raw.githubusercontent.com/darwinphi/ph-schools-dataset/<tag>/schools_masterlist_2020_2021.json`

Example (`v1.0.0`):

`https://raw.githubusercontent.com/darwinphi/ph-schools-dataset/v1.0.0/schools_masterlist_2020_2021.json`

## Metadata

See `dataset-meta.json` for checksum and version metadata.

## Update Metadata

This repo includes a helper script to update metadata automatically from the JSON file:

```bash
npm run meta:update -- v1.0.1
```

What it updates in `dataset-meta.json`:

- `recordCount` (from parsed JSON length)
- `sha256` (file checksum)
- `publishedDate` (today)
- `dataVersion` (from argument; keeps current value if omitted)

Example release flow:

```bash
# after editing schools_masterlist_2020_2021.json
npm run meta:update -- v1.0.1
git add .
git commit -m "chore: dataset release v1.0.1"
git tag v1.0.1
git push
git push --tags
```
