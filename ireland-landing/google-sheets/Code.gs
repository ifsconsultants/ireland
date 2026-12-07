/**
 * IFS Consultants: enquiry form -> Google Sheet.
 *
 * Deploy as a Web App (see README.md). The site POSTs JSON as text/plain
 * to the Web App URL. Each valid enquiry becomes one row.
 *
 * Script property required:
 *   SHEET_ID  the ID from the Google Sheet URL (between /d/ and /edit)
 *   Optional: SHEET_TAB (defaults to "Leads")
 */

var HEADERS = [
  'Received (IST)', 'Name', 'Email', 'Phone', 'Consent', 'Consent text',
  'Source', 'Page', 'Referrer', 'Submitted (browser)', 'Status', 'Notes'
];

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    var data = parsePayload_(e);
    var error = validate_(data);
    if (error) return json_({ ok: false, error: error });

    var sheet = getLeadsSheet_();
    sheet.appendRow([
      Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss'),
      clean_(data.name),
      clean_(data.email).toLowerCase(),
      clean_(data.phone),
      data.consent === true ? 'Yes' : 'No',
      clean_(data.consentText),
      clean_(data.source) || 'ireland-landing',
      clean_(data.page),
      clean_(data.referrer),
      clean_(data.submittedAt),
      'New',
      [
        ['University', data.university], ['Help requested', data.help],
        ['Country of residence', data.residence], ['Preferred intake', data.intake],
        ['Qualification', data.qualification], ['Year completed', data.completionYear],
        ['Course', data.course], ['Contact method', data.contactMethod],
        ['Contact time', data.contactTime],
        ['Updates consent', typeof data.updates === 'boolean' ? (data.updates ? 'Yes' : 'No') : '']
      ].filter(function (entry) { return clean_(entry[1]); })
        .map(function (entry) { return entry[0] + ': ' + clean_(entry[1]); }).join('\n')
    ]);
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  } finally {
    lock.releaseLock();
  }
}

// Quick browser check that the deployment is live.
function doGet() {
  return json_({ ok: true, service: 'ifs-leads' });
}

function parsePayload_(e) {
  var raw = (e && e.postData && e.postData.contents) || '{}';
  return JSON.parse(raw);
}

function validate_(d) {
  if (!d || typeof d !== 'object') return 'bad-request';
  if (!clean_(d.name)) return 'name-required';
  var email = clean_(d.email);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return 'email-invalid';
  if (clean_(d.phone).replace(/\D/g, '').length < 7) return 'phone-invalid';
  if (d.consent !== true) return 'consent-required';
  return null;
}

// Trim and cap length, and stop spreadsheet formula injection.
function clean_(value) {
  var s = String(value == null ? '' : value).trim().slice(0, 500);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function getLeadsSheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID');
  if (!id) throw new Error('SHEET_ID script property is not set');
  var ss = SpreadsheetApp.openById(id);
  var name = props.getProperty('SHEET_TAB') || 'Leads';
  var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Run once from the editor to confirm the sheet is wired up. */
function testWrite() {
  var result = doPost({
    postData: {
      contents: JSON.stringify({
        name: 'Test Lead', email: 'test@example.com', phone: '+910000000000',
        consent: true, consentText: 'test', source: 'manual-test', page: '/test',
        referrer: '', submittedAt: new Date().toISOString()
      })
    }
  });
  Logger.log(result.getContent());
}
