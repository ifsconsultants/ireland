# Send enquiries to Google Sheets

Each booking on the site becomes one row in a Google Sheet, with the sheet's **Leads** tab as the default destination.

## One-time setup (about 10 minutes, IFS account)

1. **Create the sheet.** In Google Drive, create a new Google Sheet named `IFS Ireland Leads`. Copy its ID from the URL: `https://docs.google.com/spreadsheets/d/<SHEET_ID>/edit`.
2. **Create the script.** In the sheet, go to **Extensions → Apps Script**. Delete the default code and paste in the contents of `Code.gs`.
3. **Set the sheet ID.** In Apps Script, go to **Project Settings → Script properties → Add script property**:
   - `SHEET_ID` = the ID from step 1
   - (optional) `SHEET_TAB` = `Leads`
4. **Test it.** In the editor, pick the function `testWrite` and click **Run**. Approve the permissions when asked. A row called "Test Lead" should appear on the **Leads** tab. Delete that row afterwards.
5. **Deploy the web app.** Click **Deploy → New deployment → Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy**, then copy the **Web app URL** (it ends in `/exec`).
6. **Connect the site.** In `ireland-landing/site/assets/script.js`, set:
   ```js
   var FORM_ENDPOINT = 'PASTE_WEB_APP_URL_HERE';
   ```
   Commit and publish the site.

## What the sheet gets

| Column | Content |
|---|---|
| Received (IST) | Time the server received the enquiry |
| Name, Email, Phone | As typed by the visitor (email lowercased) |
| Consent, Consent text | Consent must be ticked; the text shows what was agreed to |
| Source, Page, Referrer | Where the enquiry came from |
| Submitted (browser) | Time the visitor pressed the button |
| Status, Notes | Set `Status` to `New`, `Contacted`, `Booked` or `Closed`. Notes are free text for the team |

Invalid submissions (missing name, bad email, short phone, no consent) are rejected and do not create rows.

## Things to know

- **Changing the script later** needs a new version. Go to **Deploy → Manage deployments → Edit → New version**. The URL stays the same.
- **Spam.** The web app URL is public, so a bot could post fake rows. The site has a hidden honeypot field, which stops simple bots. For more protection, add a reCAPTCHA check or an emailed notification. Review the sheet regularly.
- **Privacy.** Leads are personal data. Limit sheet access to the IFS team, and set a retention rule that matches the privacy notice (`site/privacy.html`, which is a draft that needs legal review).
- **Email alerts.** To get an email for each new lead, use **Tools → Notification settings** in the sheet, or add a time-based trigger in Apps Script that emails the rows marked `New`.
