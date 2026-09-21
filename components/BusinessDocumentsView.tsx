import React, { useState, useEffect } from 'react';
import { 
  FileCheck, 
  Printer, 
  Copy, 
  Download, 
  ShieldAlert, 
  Check, 
  Edit3, 
  Save, 
  ArrowRight,
  Sparkles,
  FileText
} from 'lucide-react';
import { BusinessDocument, BusinessMemory } from '../types';
import { loadBusinessDocuments, saveBusinessDocuments, generateInitialDocuments } from '../services/phase2Service';
import { SharedBusinessContextBanner } from './SharedBusinessContextBanner';
import { useToast } from './Toast';

interface BusinessDocumentsViewProps {
  userId: string;
  businessMemory: BusinessMemory;
  onMemoryUpdated?: (updated: BusinessMemory) => void;
  onNavigate?: (tab: string) => void;
}

export const BusinessDocumentsView: React.FC<BusinessDocumentsViewProps> = ({
  userId,
  businessMemory,
  onMemoryUpdated,
  onNavigate
}) => {
  const { showToast } = useToast();
  const [docs, setDocs] = useState<BusinessDocument[]>([]);
  const [activeDocId, setActiveDocId] = useState<string>('nda');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function init() {
      setLoading(true);
      const existing = await loadBusinessDocuments(userId);
      if (mounted) {
        if (existing && existing.length > 0) {
          setDocs(existing);
          setActiveDocId(existing[0].id);
        } else {
          const generated = generateInitialDocuments(businessMemory);
          setDocs(generated);
          if (generated.length > 0) setActiveDocId(generated[0].id);
          await saveBusinessDocuments(userId, generated);
        }
        setLoading(false);
      }
    }
    init();
    return () => { mounted = false; };
  }, [userId, businessMemory.businessName]);

  const activeDoc = docs.find(d => d.id === activeDocId) || docs[0];

  const handleSaveDocContent = async (newContent: string) => {
    if (!activeDoc) return;
    setSaving(true);
    const updated = docs.map(d => d.id === activeDoc.id ? { ...d, content: newContent, updatedAt: Date.now() } : d);
    setDocs(updated);
    await saveBusinessDocuments(userId, updated);
    setSaving(false);
    showToast('Document saved!', 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = () => {
    if (!activeDoc) return;
    navigator.clipboard.writeText(activeDoc.content);
    showToast(`${activeDoc.title} copied to clipboard!`, 'success');
  };

  const handleDownloadTxt = () => {
    if (!activeDoc) return;
    const blob = new Blob([activeDoc.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeDoc.title.toLowerCase().replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Document downloaded!', 'success');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <FileCheck className="w-8 h-8 text-indigo-400 animate-bounce" />
          <p className="text-sm font-medium text-slate-400">Assembling Legal & Business Documents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 print:p-0 print:max-w-none">
      <div className="print:hidden">
        <SharedBusinessContextBanner
          businessMemory={businessMemory}
          onMemoryUpdated={onMemoryUpdated}
          toolName="Business Documents"
        />

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                <FileCheck className="w-6 h-6" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
                Business & Legal Document Generator
              </h1>
            </div>
            <p className="text-sm text-slate-400">
              Customized standard agreements, compliance templates, and commercial frameworks.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              id="btn-print-doc"
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / PDF
            </button>

            <button
              id="btn-download-doc"
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download .txt
            </button>

            <button
              id="btn-copy-doc"
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy Text
            </button>
          </div>
        </div>

        {/* Legal Disclaimer Box */}
        <div className="rounded-xl border border-amber-500/20 bg-amber-950/10 p-4 mb-6 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-300 leading-relaxed">
            <strong>Important Legal Notice:</strong> These templates are drafted to reflect standard startup best practices for informational and operational planning purposes. They do not constitute formal legal counsel. Always have localized counsel review binding agreements.
          </p>
        </div>

        {/* Document Selector Pills */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-6 overflow-x-auto">
          {docs.map(doc => (
            <button
              key={doc.id}
              type="button"
              onClick={() => setActiveDocId(doc.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeDoc?.id === doc.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {doc.title}
            </button>
          ))}
        </div>
      </div>

      {/* Editor / Viewer Card */}
      {activeDoc && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 md:p-8 space-y-4 print:border-none print:p-0 print:bg-transparent">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4 print:hidden">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                {activeDoc.type} Document
              </span>
              <h2 className="text-xl font-bold text-slate-100">{activeDoc.title}</h2>
            </div>
            <span className="text-xs text-slate-500">
              Auto-filled for: {businessMemory.businessName}
            </span>
          </div>

          <textarea
            value={activeDoc.content}
            onChange={(e) => handleSaveDocContent(e.target.value)}
            rows={22}
            className="w-full p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 leading-relaxed focus:outline-none focus:border-indigo-500 resize-y print:border-none print:bg-transparent print:text-black print:text-sm"
          />

          <div className="flex items-center justify-between pt-3 border-t border-slate-800 print:hidden">
            <span className="text-xs text-slate-500">
              Edits are preserved in your secure workspace storage.
            </span>
            <button
              type="button"
              onClick={() => handleSaveDocContent(activeDoc.content)}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Document'}
            </button>
          </div>
        </div>
      )}

      {/* No Dead Ends Navigation Footer */}
      <div className="mt-12 pt-6 border-t border-slate-800 print:hidden flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Founder Journey:
          </span>
          <p className="text-sm text-slate-200 font-medium">
            Review your 12-Stage Founder Roadmap and Launch Checklist progress.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onNavigate && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition-colors"
              >
                12-Stage Roadmap
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('checklist')}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
              >
                Launch Checklist
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
