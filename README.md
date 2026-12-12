# NEF'S FINDS — Website Bundle Concept

This repository stores a website bundle as a Base64-encoded ZIP archive and includes a Node.js script to extract the bundle into a local `site/` directory.

## Repository contents

- `nefs-site.zip.b64` — the intentional Base64-encoded ZIP archive.
- `build.js` — reads the archive, decodes it, extracts the files and checks that `site/index.html` was created.
- The archive contains the website's `index.html`, `styles.css` and `app.js` files.

## Requirements

- Node.js (for the extraction script)
- Python 3 (optional, for the simple local preview server)

The build script uses Node.js built-in modules only; no package installation is required.

## Build the site bundle

Run these commands from the repository root:

```bash
node build.js
```

The script creates a `site/` directory and extracts the website files into it. It accepts either files stored at the archive root or files under the `nefs-finds-concept/` folder prefix.

## Preview locally

After building, serve the generated directory:

```bash
python -m http.server 3000 --directory site
```

Then open `http://localhost:3000`.

## Implementation notes

- The archive is intentionally stored as Base64 text rather than as an expanded directory.
- The extraction script supports ZIP compression methods 0 (stored) and 8 (deflate).
- The script rejects absolute paths and parent-directory traversal paths before writing extracted files.
- The script verifies that at least one file was extracted and that `site/index.html` exists.
- The generated `site/` directory is a build output; the original encoded archive remains the source bundle.
