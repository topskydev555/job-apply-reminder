# Job Application Tracker

Chrome extension that detects job listings, extracts identifiers, compares against your applied jobs, and notifies on duplicates. Integrates with Google Sheets for import/export.

## Setup

### 1. Google Sheet

1. Create a Google Sheet.
2. Add headers in row 1: `jobUrl`, `company`, `jobTitle`, `location`, `platform`, `appliedAt`
3. Extensions → Apps Script.
4. Replace the default code with `google-apps-script/Code.gs`.
5. Save, then Deploy → New deployment → Web app.
6. Execute as: **Me**, Who has access: **Anyone**.
7. Copy the deployment URL.

### 2. Extension

1. Open `chrome://extensions`
2. Enable Developer mode, click Load unpacked.
3. Select this project folder.
4. Click the extension icon → Options.
5. Paste **My Sheet URL** (your applied jobs).
6. Paste **Other Sheet URLs** (one per line) – recruiter lists, shared job boards, etc.

### 3. Flow

- **Import**: Extension startup and "Import from Sheet" load jobs from your sheet into local storage.
- **Use**: On job pages, the extension checks for duplicates and shows "Mark as Applied" or a duplicate warning.
- **Export**: Before closing the browser, click "Export to Sheet" to upload local jobs to your sheet.
- **Recommendations**: Compares your local storage with Other Sheets and lists job URLs you haven't applied to yet.

## Supported Sites

Works on any job platform. Uses JSON-LD (JobPosting schema), meta tags, and common DOM patterns to extract job data. Examples: LinkedIn, Indeed, Glassdoor, Greenhouse, Lever, Gem, Workable, Ashby, etc.

## Permissions

- `storage`: Save applied jobs locally.
- `activeTab`, `scripting`: Run on job pages.
- `host_permissions`: Access job sites and Google Sheets.
