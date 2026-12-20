# LinkSaaf

Clean links before sharing them in a chat, document or post. LinkSaaf removes common tracking parameters in your browser. It works offline in English and Hinglish, without an account, dependencies or a backend.

## Try it

1. Download the source ZIP and extract it. Keep `index.html`, `clean.js` and `app.js` together.
2. Open `index.html` in a modern browser. Click **Try an example** or paste a full HTTP or HTTPS link on each line.
3. Select **Clean links** or press Ctrl/⌘ + Enter. Check the results, then copy one link or all valid links. If clipboard access is unavailable, select the result and copy it manually.

**Hinglish** — ZIP extract karke `index.html` kholo. Upar **Hinglish** chuno. Har line par ek link paste karo, **Links saaf karo** dabao aur result check karke copy karo.

| Input | Result |
| --- | --- |
| `https://example.org/watch?v=123&utm_source=chat&t=30#part2` | `https://example.org/watch?v=123&t=30#part2` |
| `https://example.org/?fbclid=demo` | `https://example.org/` |
| `https://example.org/?signature=demo&utm_id=one` | Skipped as a possible signed link |

## What the tool does

- Accepts up to 100 lines and 100,000 characters per batch.
- Removes `utm_*` and a specific list of identifiers including `fbclid`, `gclid` and `msclkid`. See [clean.js](clean.js) for the complete list.
- Keeps unrecognized fields in order, including duplicates, query encoding and fragments. Treats a Markdown-escaped `\&` before a query key and equals sign as a separator.
- Shows which tags were removed. Skips invalid inputs, URLs containing credentials and some possible signed or login URLs. Skipped rows are excluded from bulk copy.

## Privacy and limitations

The page does not send links to a server, load third-party libraries, save a history or follow redirects. Copying uses your device clipboard, which may sync between devices. Avoid private, payment and sign-in links. Detection of sensitive fields is incomplete.

Tracking can still occur through paths, other parameters, redirects, cookies or site activity. A cleaned link can still be unsafe or stop working. Verify the destination and retained parameters before sharing.

## Development

Open the HTML directly or run `python3 -m http.server 3000 --bind 127.0.0.1` and visit `http://127.0.0.1:3000`. Run `node --test` with Node.js 20 or newer. No package installation is required.

To create a portable single-file page, run `node build.cjs`. The output is `dist/LinkSaaf.html`.

See [CONTRIBUTING.md](CONTRIBUTING.md) for test and reporting guidelines.

## License

[MIT](LICENSE)
