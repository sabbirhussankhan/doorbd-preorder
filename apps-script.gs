/**
 * DOOR BD Skincare — Pre-Order Lead Backend
 * Paste this into the Apps Script editor of the "DoorBD Pre-Order Leads" Google Sheet
 * (Extensions → Apps Script), then Deploy → Manage deployments → Edit →
 * Version: New version → Deploy (the Web app URL stays the same).
 *
 * One row per visitor: Partial auto-saves UPDATE the same row (matched by
 * Lead ID); the final submit updates that row's Status to Complete.
 * Phone numbers are written as text so the leading 0 is kept.
 */
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('Leads');
    if (!sheet) {
      sheet = ss.insertSheet('Leads');
      sheet.appendRow(['Time', 'Lead ID', 'Status', 'Full Name', 'Phone', 'Email',
                       'Products', 'Address', 'Payment Method', 'Receipt URL', 'Page URL',
                       'Last Number']);
    }
    // Add the Last Number header to sheets created before this column existed
    if (sheet.getRange(1, 12).getValue() !== 'Last Number') {
      sheet.getRange(1, 12).setValue('Last Number');
    }

    var receiptUrl = '';
    if (data.receipt_data) {
      var folderName = 'DoorBD Receipts';
      var folders = DriveApp.getFoldersByName(folderName);
      var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(folderName);
      var bytes = Utilities.base64Decode(data.receipt_data);
      var blob = Utilities.newBlob(bytes, data.receipt_type || 'application/octet-stream',
                                   (data.lead_id || 'receipt') + '_' + (data.receipt_name || 'receipt'));
      var file = folder.createFile(blob);
      receiptUrl = file.getUrl();
    }

    // Find this visitor's existing row by Lead ID (column B)
    var row = 0;
    if (data.lead_id) {
      var ids = sheet.getRange(2, 2, Math.max(sheet.getLastRow() - 1, 1), 1).getValues();
      for (var i = 0; i < ids.length; i++) {
        if (ids[i][0] === data.lead_id) { row = i + 2; break; }
      }
    }
    if (!row) {
      sheet.appendRow(['', '', '', '', '', '', '', '', '', '', '', '']);
      row = sheet.getLastRow();
    }
    // Keep an earlier receipt link if this save has no new receipt
    if (!receiptUrl && row) {
      receiptUrl = sheet.getRange(row, 10).getValue() || '';
    }

    var values = [[
      new Date(),
      data.lead_id || '',
      data.status || '',
      data.full_name || '',
      '', // phone written separately as text below
      data.email || '',
      data.products || '',
      data.address || '',
      data.payment_method || '',
      receiptUrl,
      data.page_url || '',
      data.wallet_last_number || ''
    ]];
    sheet.getRange(row, 1, 1, values[0].length).setValues(values);

    // Phone as plain text, so 0199... keeps its leading zero
    var phoneCell = sheet.getRange(row, 5);
    phoneCell.setNumberFormat('@');
    phoneCell.setValue(data.phone || '');

    // Last Number also as text (it can start with 0)
    var lastCell = sheet.getRange(row, 12);
    lastCell.setNumberFormat('@');
    lastCell.setValue(data.wallet_last_number || '');

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
