# Contributing to LinkSaaf

For a broken link, give the browser version, a synthetic input on example.org, the expected output and the actual output. Replace all identifying values with placeholders. Never post real account, invitation, reset, login or payment links.

For a new tracking field, explain where it is used and link to public documentation. A generic field such as `id` or `ref` may be essential to a site. Keep the list conservative.

1. Add a regression case to `test/clean.test.js` and update the rule in `clean.js`.
2. Run `node --test`. Verify repeated keys, existing encoding and the fragment are preserved.
3. For UI changes, update both languages in `app.js`. Check a narrow phone layout, keyboard navigation, empty input, mixed valid and invalid URLs and bulk copy.
4. Open a focused pull request with the reason for the change and what you tested. Keep the app free of analytics and network dependencies.
