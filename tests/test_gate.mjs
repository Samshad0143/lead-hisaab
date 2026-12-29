// LeadHisaab gate + report + parity tests. Run: node tests/test_gate.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const core = require(path.join(root, 'core.js'));

let failures = 0;
const check = (name, ok, detail='') => { console.log(`${ok?'PASS':'FAIL'} ${name}${detail?' — '+detail:''}`); if(!ok) failures++; };

// ---- Reconciliation gate on planted datasets ----
const truth = JSON.parse(fs.readFileSync(path.join(root,'samples/truth.json'),'utf8'));
let planted=0, caught=0, falseMerges=0, falsePositives=0;
const results = {};
for (const t of truth) {
  const meta = core.parseCSV(fs.readFileSync(path.join(root,`samples/${t.dataset}-meta.csv`),'utf8')).records;
  const crm  = core.parseCSV(fs.readFileSync(path.join(root,`samples/${t.dataset}-crm.csv`),'utf8')).records;
  const r = core.reconcile(meta, crm); results[t.dataset]=r;
  const miss = new Set(r.missing.map(m=>m.lead.phone.national));
  const dup  = new Set(r.duplicates.map(d=>d.lead.phone.national));
  const mHit = t.missing_phones.filter(p=>miss.has(p)).length;
  const dHit = t.duplicate_phones.filter(p=>dup.has(p)).length;
  const jHit = Math.min(r.junk.length, t.junk_rows);
  const fm = r.matched.filter(m=>t.missing_phones.includes(m.lead.phone.national)).length;
  const fp = Math.max(0,r.missing.length-t.missing_phones.length)
           + Math.max(0,r.duplicates.length-t.duplicate_phones.length)
           + Math.max(0,r.junk.length-t.junk_rows);
  planted += t.missing_phones.length + t.duplicate_phones.length + t.junk_rows;
  caught += mHit+dHit+jHit; falseMerges += fm; falsePositives += fp;
  console.log(`${t.dataset}: meta=${r.totals.meta} crm=${r.totals.crm} matched=${r.totals.matched} missing=${r.totals.missing}/${t.missing_phones.length} dup=${r.totals.duplicates}/${t.duplicate_phones.length} junk=${r.totals.junk}/${t.junk_rows} crmOnly=${r.totals.crmOnly} falseMerge=${fm} falsePos=${fp}`);
}
const pct = Math.round(1000*caught/planted)/10;
check('gate planted caught >=90%', pct>=90, `${caught}/${planted} = ${pct}%`);
check('zero false merges', falseMerges===0, String(falseMerges));
check('zero false positives', falsePositives===0, String(falsePositives));

// ---- Phone normalisation spot checks ----
for (const [raw, want] of [['+91 98765 43211','9876543211'],['09876543211','9876543211'],['91-98765-43211','9876543211']])
  check(`normalize ${raw}`, core.normalizePhone(raw).national===want);
for (const raw of ['1234567890','9999999999','5876543210','9.8765E+09',''])
  check(`reject ${raw||'(blank)'}`, core.normalizePhone(raw).ok===false);

// ---- Landing fixture bands ----
const bands = {'landing1-perfect.html':[90,100],'landing2-no-pixel.html':[10,45],
  'landing3-click-event.html':[30,65],'landing4-broken.html':[0,20],'landing5-good-no-utm.html':[70,95]};
let landingOk=0;
for (const [f,[lo,hi]] of Object.entries(bands)) {
  const a = core.auditHTML(fs.readFileSync(path.join(root,'fixtures',f),'utf8'), 'https://example.in/'+f);
  const ok = a.score>=lo && a.score<=hi; if(ok) landingOk++;
  console.log(`${f}: score=${a.score}/100 (${a.passed}/${a.total}) band=${lo}-${hi} ${ok?'OK':'OUT'}`);
}
check('landing bands 5/5', landingOk===5, `${landingOk}/5`);

// ---- Report generation ----
const r1 = results['dataset1-real-estate'];
const rep = core.buildReport(r1, {client:'Sample Project', period:'Dec 2026'});
check('report totals match reconcile', rep.totals.missing===r1.totals.missing && rep.validUnique===r1.totals.matched+r1.totals.missing);
check('report pct sums ~100', Math.abs(rep.matchedPct+rep.missingPct-100) < 0.2, `${rep.matchedPct}+${rep.missingPct}`);
check('whatsapp text has brand+counts+wa links',
  rep.whatsappText.includes('LeadHisaab — every paid lead, accounted for') &&
  rep.whatsappText.includes('Missing from CRM: '+r1.totals.missing) &&
  rep.whatsappText.includes('https://wa.me/91'));
const clean = core.buildReport(core.reconcile(
  [{full_name:'Asha Verma',phone_number:'9876543211'}],
  [{Name:'Asha Verma',Mobile:'+91 98765 43211'}]), {});
check('clean pair report says all accounted for', clean.whatsappText.includes('All accounted for') && clean.totals.missing===0);
check('missing CSV rows = missing+header', core.missingCSV(r1).trim().split('\n').length===r1.totals.missing+1);
check('junk CSV rows = junk+header', core.junkCSV(r1).trim().split('\n').length===r1.totals.junk+1);
check('duplicates CSV rows = dup+header', core.duplicatesCSV(r1).trim().split('\n').length===r1.totals.duplicates+1);
check('CSV escaping', core.toCSV(['a'],[['x,"y"']]).includes('"x,""y"""'));

// ---- Privacy / self-containment ----
const coreSrc = fs.readFileSync(path.join(root,'core.js'),'utf8');
check('core zero network calls', !/(fetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon)/.test(coreSrc));
const indexHtml = fs.readFileSync(path.join(root,'index.html'),'utf8');
// Only exceptions: user-initiated links (wa.me, GitHub) and the Inter font
// stylesheet (Google Fonts, system-ui fallback). No data ever leaves the page.
const scrubExternal = h => h
  .replace(/href="https:\/\/(wa\.me|github\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)[^"]*"/g,'');
check('web zero external resource loads (font + user links excepted)', !/(src|href)\s*=\s*["']https?:\/\//.test(scrubExternal(indexHtml)) && !/@import|url\(https?:/.test(indexHtml));
const guideHtml = fs.readFileSync(path.join(root,'guide.html'),'utf8');
check('guide zero external resource loads (font + user links excepted)', !/(src|href)\s*=\s*["']https?:\/\//.test(scrubExternal(guideHtml)));

// ---- Parity: embedded core in index.html behaves identically ----
const coreStart = indexHtml.indexOf('// LeadHisaab core');
const coreEnd = indexHtml.indexOf('</script>', coreStart);
check('embedded core found in index.html', coreStart>0 && coreEnd>coreStart);
const embedded = indexHtml.slice(coreStart, coreEnd);
check('embedded core is verbatim core.js', embedded.trim()===coreSrc.trim());
const sandbox = {};
new Function('window','globalThis', embedded)(sandbox, sandbox);
const webCore = sandbox.LeadHisaab;
check('embedded core exposes LeadHisaab', !!webCore);
if (webCore) {
  for (const t of truth) {
    const meta = core.parseCSV(fs.readFileSync(path.join(root,`samples/${t.dataset}-meta.csv`),'utf8')).records;
    const crm  = core.parseCSV(fs.readFileSync(path.join(root,`samples/${t.dataset}-crm.csv`),'utf8')).records;
    const a = core.reconcile(meta,crm).totals, b = webCore.reconcile(meta,crm).totals;
    check(`parity totals ${t.dataset}`, JSON.stringify(a)===JSON.stringify(b));
  }
  const html = fs.readFileSync(path.join(root,'fixtures/landing1-perfect.html'),'utf8');
  check('parity landing score', core.auditHTML(html,'').score===webCore.auditHTML(html,'').score);
}

console.log(`\n${failures===0?'ALL PASS':'FAILURES: '+failures} · planted ${caught}/${planted} (${pct}%) · false merges ${falseMerges} · false positives ${falsePositives} · landing ${landingOk}/5`);
process.exit(failures===0?0:1);
