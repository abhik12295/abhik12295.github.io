# Wedding RSVP setup — Google Sheets

The site is ready for a write-only Google Apps Script web app. Guest responses are private in your workbook; the workbook does not need to be shared publicly.

1. Open your Wedding RSVP workbook in Google Sheets. Choose **Extensions → Apps Script**.
2. Replace the default Code.gs with the complete contents of [rsvp-apps-script.gs](rsvp-apps-script.gs) and save.
3. In the function dropdown select `setupWeddingRsvp`, click Run, and authorize the script. This records the bound workbook ID in private script properties and creates a new RSVP Responses tab with headers. Existing tabs and rows are not overwritten.
4. Choose **Deploy → New deployment → Web app**. Execute as: **Me**. Who has access: **Anyone** (if permitted by your Google account). Deploy and copy the URL ending in /exec. If anonymous access is not available, do not enable guest collection until an alternative endpoint is configured.
5. Paste that URL into `rsvp-config.js` as the value of WEDDING_RSVP_ENDPOINT, then commit to main. No credentials or workbook ID are needed in GitHub.
6. After GitHub Pages deploys, submit a clearly marked test RSVP through the live site in a private browser window; verify it appears in the private sheet and that the confirmation page appears only after the saved response. Remove your test row after verifying.

A native HTTPS form POST avoids cross-origin AJAX restrictions. The confirmation page is returned by Apps Script after the row is written. The same request ID is deduplicated; new responses from the same name are recorded separately. Each response includes Michigan local time (America/Detroit, with daylight saving) and UTC from the server, name, attendance, guest count, event-by-event selection and message. The backend validates inputs, escapes spreadsheet formulas, and uses a honeypot and lock; it does not implement CAPTCHA or strong abuse protection. Keep the spreadsheet restricted and share only the wedding website.

Until the endpoint is configured the form remains a draft/copy interface, not a live collection form.
