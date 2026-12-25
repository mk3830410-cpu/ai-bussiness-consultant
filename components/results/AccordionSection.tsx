import React, { useState } from 'react';
import { ChevronDown, Copy, MessageSquare, Edit2, Save } from 'lucide-react';
import { Comment } from '../../types';

export interface ResultsRenderContext {
  isCollaborative: boolean;
  onCommentClick: (id: string) => void;
  activeComments: string | null;
  allComments: Comment[];
  onOpenPitchDeck?: () => void;
}

interface AccordionSectionProps {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  isPrintable?: boolean;
  sectionId?: string;
  onCopySection?: () => void;
  context?: ResultsRenderContext;
}

export const AccordionSection: React.FC<AccordionSectionProps> = ({
  icon,
  title,
  children,
  defaultOpen = false,
  isPrintable = false,
  sectionId,
  onCopySection,
  context,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [isEditing, setIsEditing] = useState(false);

  const commentCount = context?.allComments.filter((c) => c.sectionId === sectionId).length || 0;

  if (isPrintable) {
    return (
      <div
        className="bg-gray-800/50 border border-gray-700 rounded-xl shadow-lg overflow-hidden my-4 accordion-section"
        data-section-id={sectionId}
      >
        <div className="w-full p-4 bg-gray-800 flex items-center gap-3 border-b border-gray-700">
          <span className="text-indigo-400">{icon}</span>
          <h3 className="text-lg font-bold text-white">{title}</h3>
        </div>
        <div className="p-5 text-gray-300 text-sm leading-relaxed accordion-content">{children}</div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl shadow-lg overflow-hidden">
      <div className="w-full p-4 bg-gray-800 flex items-center justify-between gap-3 border-b border-gray-700 accordion-button">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-3 flex-1 text-left"
        >
          <span className="text-indigo-400">{icon}</span>
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <ChevronDown
            className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
            size={16}
          />
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          {onCopySection && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onCopySection();
              }}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
              title="Copy section to clipboard"
              aria-label={`Copy ${title}`}
            >
              <Copy size={16} />
            </button>
          )}

          {sectionId && (
            <>
              {context?.isCollaborative && (
                <button
                  type="button"
                  onClick={() => setIsEditing(!isEditing)}
                  className={`p-1.5 rounded-lg transition-colors ${
                    isEditing
                      ? 'bg-indigo-600 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-gray-700'
                  }`}
                  title="Edit Section"
                >
                  {isEditing ? <Save size={16} /> : <Edit2 size={16} />}
                </button>
              )}
              <button
                type="button"
                onClick={() => context?.onCommentClick(sectionId)}
                className={`p-1.5 rounded-lg transition-colors relative ${
                  context?.activeComments === sectionId
                    ? 'bg-gray-700 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
                title="Comments"
              >
                <MessageSquare size={16} />
                {commentCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] w-3.5 h-3.5 flex items-center justify-center rounded-full tabular-nums">
                    {commentCount}
                  </span>
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {isOpen && (
        <div className="p-5 text-gray-300 text-sm leading-relaxed accordion-content relative">
          {isEditing ? (
            <div className="relative">
              <div className="absolute inset-0 bg-yellow-500/5 rounded-lg pointer-events-none border border-yellow-500/20" />
              <div className="p-2">
                <p className="text-xs text-yellow-500 mb-2 font-mono uppercase tracking-wider">
                  Editing Mode Active
                </p>
                <div className="opacity-90">{children}</div>
              </div>
            </div>
          ) : (
            children
          )}
        </div>
      )}
    </div>
  );
};
