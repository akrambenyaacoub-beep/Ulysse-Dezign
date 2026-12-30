// src/components/ImportJournalModal.jsx
import { useState, useRef } from 'react';
import { supabaseErp } from '../lib/supabaseErp';
import Modal from './Modal';
import { showAlert } from './AlertModal';
import { parseJournalArrayBuffer } from '../lib/journalCaisseImport';

const CHUNK_SIZE = 200; // lignes par appel Edge Function

export default function ImportJournalModal({ isOpen, onClose, onSuccess }) {
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [parsed, setParsed] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null);

  const reset = () => {
    setFile(null);
    setParsed(null);
    setResult(null);
    setParsing(false);
    setImporting(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClose = () => { reset(); onClose(); };

  async function handleFileSelect(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setParsed(null);
    setResult(null);
    setParsing(true);
    try {
      const buf = await f.arrayBuffer();
      const data = parseJournalArrayBuffer(buf);
      setParsed(data);
    } catch (err) {
      console.error(err);
      showAlert('error', 'Erreur de lecture : ' + (err.message || 'fichier invalide'));
      setFile(null);
    } finally {
      setParsing(false);
    }
  }

  async function handleImport() {
    if (!parsed || parsed.records.length === 0) return;
    setImporting(true);
    const agg = { inserted: 0, skipped: 0, errors: [], totalSent: 0 };

    try {
      // On retire _line avant envoi
      const payload = parsed.records.map(({ _line, ...r }) => r);

      for (let i = 0; i < payload.length; i += CHUNK_SIZE) {
        const chunk = payload.slice(i, i + CHUNK_SIZE);
        agg.totalSent += chunk.length;

        const { data, error } = await supabaseErp.functions.invoke('super-worker', { body: { records: chunk } });

        if (error) throw error;
        agg.inserted += data.inserted || 0;
        agg.skipped += data.skipped || 0;
        if (Array.isArray(data.errors) && data.errors.length) {
          agg.errors.push(...data.errors);
        }
      }

      setResult(agg);
      showAlert('success', `✅ ${agg.inserted} ligne(s) importée(s)`);
      onSuccess?.();
    } catch (err) {
      console.error(err);
      showAlert('error', 'Erreur import : ' + (err.message || 'inconnue'));
    } finally {
      setImporting(false);
    }
  }

  const preview = parsed?.records?.slice(0, 8) || [];

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="📥 Importer un fichier Excel" size="medium">
      <div className="space-y-4">

        {/* Sélection fichier */}
        {!result && (
          <div>
            <label className="block text-gray-400 text-xs mb-2">
              Fichier Excel (.xlsx) — feuille <b>Feuil1</b>
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileSelect}
              disabled={parsing || importing}
              className="w-full text-sm text-gray-300 file:mr-3 file:py-2 file:px-4
                         file:rounded-lg file:border-0 file:bg-[#1A3A6B] file:text-white
                         hover:file:bg-[#2A4A6B] disabled:opacity-50"
            />
            {parsing && (
              <p className="text-[#F0C75E] text-xs mt-2 flex items-center gap-2">
                <span className="animate-spin inline-block w-3 h-3 border-2 border-[#F0C75E] border-t-transparent rounded-full" />
                Analyse du fichier…
              </p>
            )}
          </div>
        )}

        {/* Résumé parsing */}
        {parsed && !result && (
          <div className="bg-[#0A1628] rounded-xl p-4 border border-[#1A3A6B] space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Revenus</span>
              <span className="text-green-400 font-bold">
                {parsed.records.filter(r => r.type === 'revenue').length}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Dépenses</span>
              <span className="text-red-400 font-bold">
                {parsed.records.filter(r => r.type === 'expense').length}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Total lignes valides</span>
              <span className="text-white font-bold">{parsed.records.length}</span>
            </div>
            {parsed.fondCount > 0 && (
              <p className="text-blue-400 text-xs">
                🏦 {parsed.fondCount} fond de caisse → {parsed.monthStart}
                {parsed.fondCount > 1 && ' (⚠️ plusieurs, seul le 1ᵉʳ sera utilisé)'}
              </p>
            )}
            {parsed.skippedZero.length > 0 && (
              <p className="text-gray-500 text-xs">
                ℹ️ {parsed.skippedZero.length} ligne(s) à montant 0 ignorée(s)
              </p>
            )}
            {parsed.errors.length > 0 && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2 max-h-24 overflow-y-auto">
                <p className="text-red-400 text-xs font-bold mb-1">
                  ⚠️ {parsed.errors.length} ligne(s) rejetée(s) :
                </p>
                {parsed.errors.slice(0, 5).map((e, i) => (
                  <p key={i} className="text-red-400 text-[10px]">• {e}</p>
                ))}
                {parsed.errors.length > 5 && (
                  <p className="text-red-400 text-[10px]">… et {parsed.errors.length - 5} autres</p>
                )}
              </div>
            )}

            {preview.length > 0 && (
              <div className="mt-3 pt-3 border-t border-[#1A3A6B]">
                <p className="text-gray-400 text-xs mb-2">Aperçu (8 premières lignes)</p>
                <div className="space-y-1 max-h-40 overflow-y-auto custom-scrollbar">
                  {preview.map((r, i) => (
                    <div key={i} className="flex items-center justify-between text-[11px] bg-[#071325] rounded px-2 py-1">
                      <span className="text-gray-500">{r.date}</span>
                      <span className={`${r.type === 'revenue' ? 'text-green-400' : 'text-red-400'} truncate mx-2`}>
                        {r.designation}
                      </span>
                      <span className="text-white font-semibold">
                        {r.type === 'revenue' ? '+' : '-'}{r.montant}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Résultat */}
        {result && (
          <div className="bg-green-500/10 rounded-xl p-4 border border-green-500/20 space-y-2">
            <p className="text-green-400 font-bold">✅ Import terminé</p>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Lignes envoyées</span>
              <span className="text-white font-bold">{result.totalSent}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Insérées</span>
              <span className="text-green-400 font-bold">{result.inserted}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Doublons ignorés</span>
              <span className="text-yellow-400 font-bold">{result.skipped}</span>
            </div>
            {result.errors.length > 0 && (
              <div className="bg-red-500/10 rounded-lg p-2 max-h-24 overflow-y-auto">
                <p className="text-red-400 text-xs font-bold mb-1">
                  ⚠️ {result.errors.length} erreur(s) :
                </p>
                {result.errors.slice(0, 5).map((e, i) => (
                  <p key={i} className="text-red-400 text-[10px]">• {e}</p>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-2 border-t border-[#1A3A6B]">
          {result ? (
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-gradient-to-r from-[#F0C75E] to-[#d4aa3a] text-[#071325] rounded-lg font-semibold"
            >
              Fermer
            </button>
          ) : (
            <>
              <button
                onClick={handleClose}
                disabled={importing}
                className="px-4 py-2 bg-[#1A3A6B] text-white rounded-lg hover:bg-[#2A4A6B] transition disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                onClick={handleImport}
                disabled={!parsed || parsed.records.length === 0 || importing || parsing}
                className="px-4 py-2 bg-gradient-to-r from-[#F0C75E] to-[#d4aa3a] text-[#071325] rounded-lg font-semibold
                           hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {importing ? (
                  <>
                    <span className="animate-spin inline-block w-4 h-4 border-2 border-[#071325] border-t-transparent rounded-full" />
                    Import en cours…
                  </>
                ) : (
                  `📥 Importer ${parsed?.records?.length || 0} ligne(s)`
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}