import React, { useState, FC } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ExportPdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: (selectedSections: string[]) => void;
  sections: { id: string; title: string; icon: React.ReactNode }[];
}

export const ExportPdfModal: FC<ExportPdfModalProps> = ({ isOpen, onClose, onExport, sections }) => {
  const [selected, setSelected] = useState<string[]>(sections.map((s) => s.id));

  const handleToggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 w-full max-w-lg p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-white">Export PDF Options</h2>
          <button type="button" onClick={onClose} className="text-gray-500 hover:text-white">
            <X size={24} />
          </button>
        </div>
        <p className="text-gray-400 mb-4">
          Select the sections you want to include in your PDF report.
        </p>

        <div className="flex items-center gap-4 mb-4">
          <button
            type="button"
            onClick={() => setSelected(sections.map((s) => s.id))}
            className="text-sm text-indigo-400 hover:underline"
          >
            Select All
          </button>
          <button
            type="button"
            onClick={() => setSelected([])}
            className="text-sm text-indigo-400 hover:underline"
          >
            Deselect All
          </button>
        </div>

        <div className="max-h-64 overflow-y-auto space-y-2 pr-2">
          {sections.map((section) => (
            <label
              key={section.id}
              className="flex items-center gap-3 p-3 bg-gray-900 rounded-lg cursor-pointer hover:bg-gray-700/50"
            >
              <input
                type="checkbox"
                checked={selected.includes(section.id)}
                onChange={() => handleToggle(section.id)}
                className="h-5 w-5 rounded bg-gray-700 border-gray-600 text-indigo-600 focus:ring-indigo-500"
              />
              <div className="flex items-center gap-2 text-gray-300">
                {section.icon}
                <span>{section.title}</span>
              </div>
            </label>
          ))}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm font-bold text-gray-300 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onExport(selected)}
            disabled={selected.length === 0}
            className="px-5 py-2 text-sm font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
          >
            Export PDF
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
