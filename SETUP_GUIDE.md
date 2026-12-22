# Invoice Master Pro - Multi-Page Edition (Google Sheets + Drive Backend)

## 1. Google Sheets & Apps Script Setup (2 Minutes)
1. Create a new Google Sheet in your Google Drive.
2. Go to **Extensions → Apps Script**.
3. Delete any default code and paste the entire contents of `backend/Code.gs`.
4. Click **Deploy → New deployment**.
5. Select type: **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Click **Deploy** and authorize permissions (Sheets + Drive).
7. Copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).

## 2. Connect Frontend
1. Open `app.js`.
2. Replace `YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE` with your Web app URL.
3. Upload all files to GitHub Pages (or any static host).

## 3. Default Super Admin Login
- **Mobile:** `7031618889`
- **Password:** `admin123`
*(Change this password in the Google Sheet `Users` tab or inside `Code.gs` before going live.)*

## 4. Drive Photo Uploads
Uploaded photos from **Sanction Scanner (`customers.html`)** are automatically compressed in the browser and saved into a Google Drive folder named `InvoiceMasterPro_Uploads/SanctionDocs`. The file link is stored in the `Customers` sheet tab.
