// src/lib/journalCaisseImport.js
import * as XLSX from 'xlsx';

const COL = {
  DATE_REV: 1, AMT_REV: 2, DES_REV: 3, NOTE_REV: 4,
  DATE_DEP: 5, AMT_DEP: 6, DES_DEP: 7, NOTE_DEP: 8,
};

export function parseDate(v) {
  if (!v) return null;
  if (v instanceof Date) {
    return new Date(v.getTime() - v.getTimezoneOffset() * 60000)
      .toISOString().slice(0, 10);
  }
  if (typeof v === 'number') {
    const d = XLSX.SSF.parse_date_code(v);
    if (d) return `${d.y}-${String(d.m).padStart(2,'0')}-${String(d.d).padStart(2,'0')}`;
  }
  const s = String(v).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;
  const d = new Date(s);
  return isNaN(d) ? null : d.toISOString().slice(0, 10);
}

export function parseNumber(v) {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  const s = String(v).replace(/\s/g, '').replace(',', '.').replace(/[^\d.-]/g, '');
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function mapCategory(designation, note, type) {
  const s = `${designation || ''} ${note || ''}`.toLowerCase().trim();
  if (!s) return 'autre';
  if (/fond\s*caisse/.test(s)) return 'fond_caisse';
  if (/\btransport\b|mazout|deplacement|jerba\s*transport|taxi/.test(s)) return 'transport';

  if (type === 'expense') {
    if (/textil|tissu|tissue|polo|tshirt|t-shirt|casquette/.test(s)) return 'textile';
    if (/encre|papier|vinyl|dtf|alucobon|machine|fourniture|papiers|extra|charge|imprimerie|plexi/.test(s)) return 'achat_materiel';
    return 'autre';
  } else {
    if (/imp\s*textil|\btextil\b|polo|tshirt|t-shirt/.test(s)) return 'textile';
    if (/\bimp\b|impb|tirage|print|invitation|flyer|carnet/.test(s)) return 'impression';
    if (/enseigne|bache|flag|plexi|vinyl|alucobon|signal|plaque\s*nfc/.test(s)) return 'signaletique';
    if (/mug|coffret|goodies|sticker/.test(s)) return 'goodies';
    if (/\bcv\b|design|logo|maquette/.test(s)) return 'design';
    if (/commande|reglement|facture|virement|avance|versement|acompte|tranche/.test(s)) return 'commande';
    return 'autre';
  }
}

/**
 * Parse un fichier Excel (ArrayBuffer) au format "Revenue et depense".
 * Retourne { records, errors, skippedZero, fondCount, monthStart }.
 */
export function parseJournalArrayBuffer(arrayBuffer) {
  const wb = XLSX.read(arrayBuffer, { type: 'array' });
  const ws = wb.Sheets['Feuil1'] || wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null });

  let headerRowIdx = -1;
  for (let i = 0; i < Math.min(20, rows.length); i++) {
    const r = rows[i];
    if (r && String(r[COL.DATE_REV] || '').trim().toUpperCase() === 'DATE') {
      headerRowIdx = i;
      break;
    }
  }
  if (headerRowIdx === -1) {
    throw new Error("En-tête 'DATE' introuvable dans la feuille.");
  }
  const dataStart = headerRowIdx + 1;

  const isFormulaCell = (rowIdx, colIdx) => {
    const cell = ws[XLSX.utils.encode_cell({ r: rowIdx, c: colIdx })];
    return !!(cell && cell.f);
  };

  const records = [];
  const errors = [];
  const skippedZero = [];
  let lastRevDate = null, lastDepDate = null;

  for (let i = dataStart; i < rows.length; i++) {
    const r = rows[i];
    if (!r) continue;
    const excelLine = i + 1;

    // Revenus
    const revDate = parseDate(r[COL.DATE_REV]);
    if (revDate) lastRevDate = revDate;
    const revAmt = parseNumber(r[COL.AMT_REV]);
    const revDes = r[COL.DES_REV];
    const revNote = r[COL.NOTE_REV];
    if (!isFormulaCell(i, COL.AMT_REV) && revAmt !== null && revAmt > 0 && (revDes || revNote)) {
      const designation = String(revDes || revNote || '').trim();
      const note = revDes && revNote ? String(revNote).trim() : null;
      let date = revDate || lastRevDate;
      const isFond = /fond\s*caisse/i.test(designation);
      if (isFond && !revDate) date = '__FOND_CAISSE__';
      if (!date) errors.push(`Ligne ${excelLine} (revenu) : date manquante — "${designation}"`);
      else records.push({
        date, type: 'revenue', montant: revAmt, designation,
        category: mapCategory(designation, note, 'revenue'),
        note: note || null, _line: excelLine,
      });
    }

    // Dépenses
    const depDate = parseDate(r[COL.DATE_DEP]);
    if (depDate) lastDepDate = depDate;
    const depAmt = parseNumber(r[COL.AMT_DEP]);
    const depDes = r[COL.DES_DEP];
    const depNote = r[COL.NOTE_DEP];
    if (!isFormulaCell(i, COL.AMT_DEP) && depAmt !== null && depAmt > 0 && (depDes || depNote)) {
      const designation = String(depDes || depNote || '').trim();
      const note = depDes && depNote ? String(depNote).trim() : null;
      const date = depDate || lastDepDate;
      if (!date) errors.push(`Ligne ${excelLine} (dépense) : date manquante — "${designation}"`);
      else records.push({
        date, type: 'expense', montant: depAmt, designation,
        category: mapCategory(designation, note, 'expense'),
        note: note || null, _line: excelLine,
      });
    } else if (depAmt === 0 && (depDes || depNote)) {
      skippedZero.push({ line: excelLine, designation: String(depDes || '').trim(), note: depNote });
    }
  }

  // Résolution fond de caisse (1ᵉʳ du mois)
  const dated = records.filter(r => r.date !== '__FOND_CAISSE__').sort((a,b) => a.date.localeCompare(b.date));
  const monthStart = dated.length ? dated[0].date.slice(0, 8) + '01' : null;
  const fondCount = records.filter(r => r.date === '__FOND_CAISSE__').length;
  if (monthStart) records.forEach(r => { if (r.date === '__FOND_CAISSE__') r.date = monthStart; });

  return { records, errors, skippedZero, fondCount, monthStart };
}