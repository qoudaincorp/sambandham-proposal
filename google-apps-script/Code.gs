/* ====== SETTINGS ====== */
const SHEET_ID   = '1v9CyOLexFEAy9GTrs-eDL-HR_LrkNNWZwnGudoDo9XQ';
const SHEET_NAME = 'Proposals';
const ACCOUNT_SHEET_NAME = 'Accounts';

/* ====== HELPERS ====== */
function getSheet_() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
  }
  const headers = ['id','type','country','city','fullName','yob','height','education','university','profession','religion','relocate','contact','isAvailable','postedByEmail','createdAt'];
  const lastColumn = Math.max(sh.getLastColumn(), headers.length);
  const currentHeaders = sh.getRange(1, 1, 1, lastColumn).getValues()[0].map(value => (value || '').toString().trim());
  const hasHeaders = currentHeaders.some(Boolean);

  if (hasHeaders) {
    if (currentHeaders.indexOf('university') === -1) {
      sh.insertColumnAfter(8);
    }
    if (sh.getLastColumn() < headers.length) {
      sh.insertColumnsAfter(sh.getLastColumn(), headers.length - sh.getLastColumn());
    }
  }

  sh.getRange(1,1,1,headers.length).setValues([headers]);
  return sh;
}

function getAccountsSheet_() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(ACCOUNT_SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(ACCOUNT_SHEET_NAME);
  }
  const headers = ['email','passwordHash','name','createdAt'];
  const firstRow = sh.getRange(1,1,1,headers.length).getValues()[0];
  const hasHeaders = firstRow.filter(Boolean).length > 0;
  if (!hasHeaders) {
    sh.getRange(1,1,1,headers.length).setValues([headers]);
  }
  return sh;
}

function respondJson_(obj) {
  const output = ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
  if (output.setHeaders) {
    output.setHeaders({
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
  }
  return output;
}

function normalizeEmail_(email) {
  return (email || '').toString().trim().toLowerCase();
}

function hashPassword_(password) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, password);
  return bytes.map(b => ('0' + ((b + 256) % 256).toString(16)).slice(-2)).join('');
}

/* ====== WEB APP ENTRY POINTS ====== */
function doGet(e) {
  const action = e && e.parameter && e.parameter.action;
  if (action === 'list') {
    return respondJson_({ proposals: list_() });
  }
  if (action === 'adminList') {
    return respondJson_({ proposals: adminList_(e && e.parameter && e.parameter.status) });
  }
  return respondJson_({ ok: true, message: 'Use ?action=list or POST with {op:"createProposal", payload}' });
}

function doPost(e) {
  const raw = e && e.postData && e.postData.contents;
  if (!raw) return respondJson_({ ok:false, error:'No request body' });
  let data;
  try { data = JSON.parse(raw); } catch { return respondJson_({ ok:false, error:'Bad JSON' }); }

  const payload = data.payload || {};

  if (data.op === 'registerAccount') {
    try {
      const user = registerAccount_(payload);
      return respondJson_({ ok:true, user });
    } catch (err) {
      return respondJson_({ ok:false, error:String(err) });
    }
  }

  if (data.op === 'loginAccount') {
    try {
      const user = loginAccount_(payload);
      return respondJson_({ ok:true, user });
    } catch (err) {
      return respondJson_({ ok:false, error:String(err) });
    }
  }

  if (data.op === 'createProposal') {
    try {
      const id = create_(payload);
      return respondJson_({ ok:true, id });
    } catch (err) {
      return respondJson_({ ok:false, error:String(err) });
    }
  }

  if (data.op === 'updateStatus') {
    try {
      const result = updateStatus_(payload);
      return respondJson_({ ok:true, ...result });
    } catch (err) {
      return respondJson_({ ok:false, error:String(err) });
    }
  }

  return respondJson_({ ok:false, error:'Unknown op' });
}

/* ====== ACTIONS ====== */
function registerAccount_(p) {
  const email = normalizeEmail_(p.email);
  const password = p.password || '';
  if (!email || !password) throw new Error('Email and password are required');

  const sh = getAccountsSheet_();
  const values = sh.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === email) {
      throw new Error('An account with this email already exists');
    }
  }

  const name = (p.name || '').toString().trim();
  const hash = hashPassword_(password);
  const createdAt = new Date().toISOString();

  sh.appendRow([email, hash, name, createdAt]);
  return { email, name };
}

function loginAccount_(p) {
  const email = normalizeEmail_(p.email);
  const password = p.password || '';
  if (!email || !password) throw new Error('Email and password are required');

  const sh = getAccountsSheet_();
  const values = sh.getDataRange().getValues();
  const hash = hashPassword_(password);

  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === email) {
      if (values[i][1] !== hash) {
        throw new Error('Invalid credentials');
      }
      return { email, name: values[i][2] || '' };
    }
  }

  throw new Error('Invalid credentials');
}

function list_() {
  const sh = getSheet_();
  const lastRow = sh.getLastRow();
  const lastCol = sh.getLastColumn();
  if (lastRow < 2) return [];

  const headers = sh.getRange(1,1,1,lastCol).getValues()[0];
  const rows    = sh.getRange(2,1,lastRow-1,lastCol).getValues();

  return rows.map(r => {
    const obj = {};
    headers.forEach((h,i) => obj[h] = r[i]);
    obj.yob = Number(obj.yob) || null;
    obj.isAvailable = (obj.isAvailable === '' ? true : (obj.isAvailable === true || obj.isAvailable === 'TRUE'));
    return obj;
  }).filter(item => item.isAvailable !== false);
}

function adminList_(status) {
  const wanted = (status || '').toString().toLowerCase();
  const sh = getSheet_();
  const lastRow = sh.getLastRow();
  const lastCol = sh.getLastColumn();
  if (lastRow < 2) return [];

  const headers = sh.getRange(1,1,1,lastCol).getValues()[0];
  const rows    = sh.getRange(2,1,lastRow-1,lastCol).getValues();

  const items = rows.map(r => {
    const obj = {};
    headers.forEach((h,i) => obj[h] = r[i]);
    obj.yob = Number(obj.yob) || null;
    obj.isAvailable = (obj.isAvailable === '' ? true : (obj.isAvailable === true || obj.isAvailable === 'TRUE'));
    obj.status = obj.isAvailable ? 'approved' : 'pending';
    return obj;
  });

  if (wanted === 'all' || wanted === '') return items;
  return items.filter(item => (item.status || 'pending') === wanted);
}

function create_(p) {
  const required = ['type','country','city','fullName','yob','height','education','university','profession','religion','relocate','contact','postedByEmail'];
  required.forEach(k => {
    if (p[k] === undefined || p[k] === '') throw new Error('Missing field: ' + k);
  });

  const id = 'P-' + new Date().getTime().toString().slice(-6) + '-' + Math.floor(Math.random()*1000).toString().padStart(3,'0');
  const createdAt = new Date().toISOString();

  const row = [
    id, p.type, p.country, p.city, p.fullName, Number(p.yob),
    p.height, p.education, p.university, p.profession, p.religion, (p.relocate || '').toString(),
    p.contact, false, p.postedByEmail, createdAt
  ];

  const sh = getSheet_();
  sh.appendRow(row);
  const lastRow = sh.getLastRow();
  sh.getRange(lastRow, 14).setValue(false);
  return id;
}

function updateStatus_(payload) {
  const id = payload.id;
  const action = (payload.action || '').toLowerCase();
  if (!id || !action) throw new Error('Missing id/action');
  const sh = getSheet_();
  const values = sh.getDataRange().getValues();
  const headers = values.shift();
  for (var i = 0; i < values.length; i++) {
    if (values[i][0] === id) {
      if (action === 'approve') {
        values[i][13] = true;
      } else if (action === 'reject') {
        values[i][13] = false;
      } else {
        throw new Error('Unknown action');
      }
      sh.getRange(i+2, 1, 1, headers.length).setValues([values[i]]);
      return { id, action };
    }
  }
  throw new Error('Not found');
}

/* ====== MANUAL ONE-TIME SETUP ====== */
function initSheet() {
  getSheet_();
  getAccountsSheet_();
}
