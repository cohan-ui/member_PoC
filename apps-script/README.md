# Connecting the Google Sheet

One-off setup, about five minutes. Dummy data only: the web app URL lets anyone who has it read and write this sheet, so never put real member data in it.

1. Open the Google Sheet. **File > Import > Upload**, choose `data/cbhs-dummy-data.xlsx`, and pick **Replace spreadsheet**.
2. **File > Settings**: set the time zone to Sydney.
3. **Extensions > Apps Script**. Delete the sample code, paste in the contents of `Code.gs`, and save.
4. **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**. Deploy and authorise when asked.
5. Copy the web app URL (ends in `/exec`).
6. Put it in `.env.local` as `VITE_SHEET_API_URL=<url>` for local work, and add the same variable in the hosting provider's settings.

After changing `Code.gs`, use **Deploy > Manage deployments > Edit > New version** so the URL stays the same.
