/**
 * Google Apps Script for Zapach International: stores website enquiries in the Google Sheet.
 *
 * SETUP / UPDATE:
 * 1. Open the Google Sheet that holds the product tabs.
 * 2. Extensions > Apps Script. Replace all existing code with this file and Save.
 * 3. Deploy > Manage deployments > (edit the existing deployment) > Version: New version > Deploy.
 *    For a first-time setup: Deploy > New deployment > Web app,
 *    Execute as: Me, Who has access: Anyone. Copy the Web app URL.
 * 4. Put the URL in wrangler.jsonc as GOOGLE_APPS_SCRIPT_URL and redeploy the website.
 *
 * Enquiries are written to a tab named "Leads" (created automatically).
 */

const LEADS_SHEET = 'Leads'
const HEADERS = [
  'Received (IST)',
  'Reference',
  'Request Type',
  'Name',
  'Company',
  'Country',
  'Email',
  'Phone',
  'Category',
  'Product',
  'Quantity',
  'Unit',
  'Application',
  'Message',
  'Source',
  'Status',
]

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents)
    // 'addLead' is used by the current website; the older actions are still accepted.
    if (payload.action === 'addLead' || payload.action === 'addInquiry' || payload.action === 'addComplaint') {
      addLead(payload.data || {})
      return json({ success: true })
    }
    return json({ success: false, error: 'Unknown action' })
  } catch (error) {
    return json({ success: false, error: String(error) })
  }
}

function doGet() {
  return json({ status: 'ok', message: 'Zapach enquiry handler is running' })
}

function addLead(d) {
  const ss = SpreadsheetApp.getActiveSpreadsheet()
  let sheet = ss.getSheetByName(LEADS_SHEET)
  if (!sheet) {
    sheet = ss.insertSheet(LEADS_SHEET)
    sheet
      .getRange(1, 1, 1, HEADERS.length)
      .setValues([HEADERS])
      .setFontWeight('bold')
      .setBackground('#0c2e22')
      .setFontColor('#ffffff')
    sheet.setFrozenRows(1)
  }

  const received = d.submittedAt ? new Date(d.submittedAt) : new Date()
  // Prefix values starting with = + - @ so they are never treated as formulas
  const safe = (v) => {
    const s = v === undefined || v === null ? '' : String(v)
    return /^[=+\-@]/.test(s) ? "'" + s : s
  }

  sheet.appendRow([
    Utilities.formatDate(received, 'Asia/Kolkata', 'yyyy-MM-dd HH:mm'),
    safe(d.reference),
    safe(d.kind || (d.fullName && d.message && !d.productName ? 'Feedback' : 'Enquiry')),
    safe(d.fullName),
    safe(d.company),
    safe(d.country),
    safe(d.email),
    safe(d.phone),
    safe(d.category),
    safe(d.product || d.productName),
    safe(d.quantity),
    safe(d.unit || d.scale),
    safe(d.application),
    safe(d.message || d.additionalDetails),
    safe(d.source),
    'New',
  ])
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)
}
