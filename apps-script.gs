/**
 * DOOR BD Skincare — Pre-Order Lead Backend
 * Paste this into the Apps Script editor of the "DoorBD Pre-Order Leads" Google Sheet
 * (Extensions → Apps Script), then Deploy → Web app:
 *   Execute as: Me | Who has access: Anyone
 * Every save from the landing page (Partial auto-save + Complete submit)
 * becomes one row in the "Leads" tab.
 */
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('Leads');
    if (!sheet) {
      sheet = ss.insertSheet('Leads');
      sheet.appendRow(['Time', 'Lead ID', 'Status', 'Full Name', 'Phone', 'Email',
                       'Products', 'Address', 'Payment Method', 'Receipt URL', 'Page URL']);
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

    sheet.appendRow([
      new Date(),
      data.lead_id || '',
      data.status || '',
      data.full_name || '',
      data.phone || '',
      data.email || '',
      data.products || '',
      data.address || '',
      data.payment_method || '',
      receiptUrl,
      data.page_url || ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
