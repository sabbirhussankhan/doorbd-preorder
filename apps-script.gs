// DoorBD — UNIFIED backend v6 (one spreadsheet, two tabs)
// Bound to the "DoorBD Pre-Order Leads" spreadsheet. Routes by data.type:
//   type 'order'   → "Orders" tab (regular orders, delivery-charge advance)
//   anything else  → "Leads" tab  (pre-orders)
// One row per Lead ID; LockService serialises concurrent saves.
// Payment proofs → Drive folder "DoorBD Receipts" (Receipt URL column).
// v6: the receipt copy WE give the customer (PNG) is also saved to Drive
//     and linked in the LAST column, "Our Receipt URL", on the same row.

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var isOrder = data.type === 'order';
    var sheetName = isOrder ? 'Orders' : 'Leads';
    var headers = isOrder
      ? ['Time', 'Lead ID', 'Status', 'Full Name', 'Phone', 'Email', 'Products', 'Address', 'Payment Method', 'Receipt URL', 'Page URL', 'Last Number', 'Delivery Charge', 'Delivery Area', 'Our Receipt URL']
      : ['Time', 'Lead ID', 'Status', 'Full Name', 'Phone', 'Email', 'Products', 'Address', 'Payment Method', 'Receipt URL', 'Page URL', 'Last Number', 'Our Receipt URL'];
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      sheet.appendRow(headers);
    }
    for (var c = 0; c < headers.length; c++) {
      if (sheet.getRange(1, c + 1).getValue() !== headers[c]) {
        sheet.getRange(1, c + 1).setValue(headers[c]);
      }
    }
    var ourCol = headers.length; // "Our Receipt URL" is the last column

    function findRow(leadId) {
      if (!leadId) return 0;
      var last = sheet.getLastRow();
      if (last > 1) {
        var ids = sheet.getRange(2, 2, last - 1, 1).getValues();
        for (var i = 0; i < ids.length; i++) {
          if (ids[i][0] === leadId) return i + 2;
        }
      }
      return 0;
    }
    function getFolder() {
      var folders = DriveApp.getFoldersByName('DoorBD Receipts');
      return folders.hasNext() ? folders.next() : DriveApp.createFolder('DoorBD Receipts');
    }

    // --- Our receipt copy (PNG from the page): save + link, touch nothing else ---
    if (data.our_receipt_data) {
      var bytes2 = Utilities.base64Decode(data.our_receipt_data);
      var blob2 = Utilities.newBlob(bytes2, 'image/png',
        data.our_receipt_name || ('receipt-' + (data.lead_id || 'x') + '.png'));
      var ourUrl = getFolder().createFile(blob2).getUrl();
      var r2 = findRow(data.lead_id);
      if (!r2) {
        r2 = Math.max(sheet.getLastRow(), 1) + 1;
        sheet.getRange(r2, 1).setValue(new Date());
        sheet.getRange(r2, 2).setValue(data.lead_id || '');
        sheet.getRange(r2, 3).setValue('Receipt');
      }
      sheet.getRange(r2, ourCol).setValue(ourUrl);
      return ContentService.createTextOutput(JSON.stringify({ ok: true, receipt: true })).setMimeType(ContentService.MimeType.JSON);
    }

    // --- Normal lead/order save ---
    var receiptUrl = '';
    if (data.receipt_data) {
      var bytes = Utilities.base64Decode(data.receipt_data);
      var blob = Utilities.newBlob(bytes, data.receipt_type || 'application/octet-stream',
        (data.lead_id || 'receipt') + '_' + (data.receipt_name || 'receipt'));
      receiptUrl = getFolder().createFile(blob).getUrl();
    }

    var row = findRow(data.lead_id);
    if (!row) { row = Math.max(sheet.getLastRow(), 1) + 1; }

    if (!receiptUrl) receiptUrl = sheet.getRange(row, 10).getValue() || '';
    var ourExisting = sheet.getRange(row, ourCol).getValue() || '';

    var values = [[
      new Date(), data.lead_id || '', data.status || '', data.full_name || '', '',
      data.email || '', data.products || '', data.address || '', data.payment_method || '',
      receiptUrl, data.page_url || '', data.wallet_last_number || ''
    ]];
    if (isOrder) { values[0].push(data.delivery_charge || '', data.delivery_area || ''); }
    values[0].push(ourExisting);
    sheet.getRange(row, 1, 1, values[0].length).setValues(values);

    var phoneCell = sheet.getRange(row, 5);
    phoneCell.setNumberFormat('@');
    phoneCell.setValue(data.phone || '');
    var lastCell = sheet.getRange(row, 12);
    lastCell.setNumberFormat('@');
    lastCell.setValue(data.wallet_last_number || '');

    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
