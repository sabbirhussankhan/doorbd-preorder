// DoorBD — UNIFIED backend (one spreadsheet, two tabs)
// Bound to the "DoorBD Pre-Order Leads" spreadsheet. Routes by data.type:
//   type 'order'   → "Orders" tab (regular orders, delivery-charge advance)
//   anything else  → "Leads" tab  (pre-orders)
// One row per Lead ID; LockService serialises concurrent saves.
// Receipts/screenshots → Drive folder "DoorBD Receipts".

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var isOrder = data.type === 'order';
    var sheetName = isOrder ? 'Orders' : 'Leads';
    var headers = isOrder
      ? ['Time', 'Lead ID', 'Status', 'Full Name', 'Phone', 'Email', 'Products', 'Address', 'Payment Method', 'Receipt URL', 'Page URL', 'Last Number', 'Delivery Charge', 'Delivery Area']
      : ['Time', 'Lead ID', 'Status', 'Full Name', 'Phone', 'Email', 'Products', 'Address', 'Payment Method', 'Receipt URL', 'Page URL', 'Last Number'];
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

    var receiptUrl = '';
    if (data.receipt_data) {
      var folders = DriveApp.getFoldersByName('DoorBD Receipts');
      var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder('DoorBD Receipts');
      var bytes = Utilities.base64Decode(data.receipt_data);
      var blob = Utilities.newBlob(bytes, data.receipt_type || 'application/octet-stream',
        (data.lead_id || 'receipt') + '_' + (data.receipt_name || 'receipt'));
      receiptUrl = folder.createFile(blob).getUrl();
    }

    var row = 0;
    if (data.lead_id) {
      var last = sheet.getLastRow();
      if (last > 1) {
        var ids = sheet.getRange(2, 2, last - 1, 1).getValues();
        for (var i = 0; i < ids.length; i++) {
          if (ids[i][0] === data.lead_id) { row = i + 2; break; }
        }
      }
    }
    if (!row) {
      var blank = [];
      for (var b = 0; b < headers.length; b++) blank.push('');
      sheet.appendRow(blank);
      row = sheet.getLastRow();
    }

    if (!receiptUrl) receiptUrl = sheet.getRange(row, 10).getValue() || '';

    var values = [[
      new Date(), data.lead_id || '', data.status || '', data.full_name || '', '',
      data.email || '', data.products || '', data.address || '', data.payment_method || '',
      receiptUrl, data.page_url || '', data.wallet_last_number || ''
    ]];
    if (isOrder) { values[0].push(data.delivery_charge || '', data.delivery_area || ''); }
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
