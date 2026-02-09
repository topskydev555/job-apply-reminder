# Job Apply Tracker

Chrome extension to track job applications and sync with Google Sheets.

## Setup

1. Open Chrome and go to `chrome://extensions`
2. Enable "Developer mode"
3. Click "Load unpacked" and select this folder
4. Go to extension Options and set your Google Script API URLs

## Google Apps Script

Deploy the sample in `google-script-sample/Code.gs` as a Web App:

1. Create a new Google Sheet
2. Extensions → Apps Script
3. Paste the code and deploy as Web app (Anyone can access)
4. Copy the exec URL to Settings → My Google Script API URL

**API contract:**
- `GET ?action=read` → returns JSON array of jobs
- `POST` with `{action:'write', jobs:[...]}` → writes jobs to sheet

Job object: `{url, title, appliedAt, jobType}` where `jobType` is `contract` or `permanent`.

## Usage

- **Save Job**: Click the floating button on any job page
- **Contract only**: Check before saving to tag jobs as contract
- **Import**: Load jobs from your Google Sheet
- **Export**: Save jobs to Google Sheet (do before ending session)
- **Get Recommendations**: Fetch from others sheet, filtered by unapplied and contract-only if checked
