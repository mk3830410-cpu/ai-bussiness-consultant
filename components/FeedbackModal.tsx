import React, { useState, useEffect } from 'react';
import { 
  X, 
  MessageSquareHeart, 
  Star, 
  Send, 
  Copy, 
  Check, 
  Sparkles, 
  Mail, 
  Bug, 
  Lightbulb, 
  CreditCard, 
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { SUPPORT_EMAIL, createSupportMailto } from '../supportConfig';
import { submitFeedback } from '../services/feedbackService';
import { trackProductEvent } from '../services/analytics';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  strategyName?: string;
  initialMode?: 'feedback' | 'problem';
}

const CATEGORIES = [
  { id: 'feature_request', label: 'Feature Request', icon: Lightbulb },
  { id: 'bug', label: 'Bug / Defect', icon: Bug },
  { id: 'usability', label: 'Usability / UX', icon: Sparkles },
  { id: 'ai_feedback', label: 'AI Strategy Quality', icon: MessageSquareHeart },
  { id: 'payment', label: 'Payment / Subscription', icon: CreditCard },
  { id: 'other', label: 'Other Feedback', icon: AlertCircle },
];

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  strategyName = '',
  initialMode = 'feedback',
}) => {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [category, setCategory] = useState<string>(initialMode === 'problem' ? 'bug' : 'feature_request');
  const [businessName, setBusinessName] = useState<string>(strategyName);
  const [feedbackText, setFeedbackText] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  useEffect(() => {
    if (strategyName) {
      setBusinessName(strategyName);
    }
  }, [strategyName]);

  useEffect(() => {
    if (initialMode === 'problem') {
      setCategory('bug');
    }
  }, [initialMode]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const buildFeedbackBody = () => {
    const selectedCategoryLabel = CATEGORIES.find((c) => c.id === category)?.label || category;
    return `StratIQ Feedback Report
----------------------------------------
Rating: ${rating} / 5 Stars
Category: ${selectedCategoryLabel}
${businessName ? `Strategy / Business: ${businessName}` : ''}

User Feedback:
${feedbackText || '(No additional comments)'}
----------------------------------------
Submitted via StratIQ App`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;

    setIsSubmitting(true);
    try {
      const selectedCategoryLabel = CATEGORIES.find((c) => c.id === category)?.label || category;
      await submitFeedback({
        rating,
        category: selectedCategoryLabel,
        comment: feedbackText.trim(),
        businessName: businessName.trim() || undefined,
      });

      trackProductEvent('task_completed', {
        label: `feedback_${category}`,
        value: rating,
      });

      setIsSubmitted(true);
    } catch (err) {
      console.warn('Feedback submit error:', err);
      setIsSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendViaEmail = () => {
    const body = buildFeedbackBody();
    const mailto = createSupportMailto('feedback', body);
    window.location.href = mailto;
    setIsSubmitted(true);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildFeedbackBody());
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2500);
    } catch (err) {
      console.warn('Clipboard copy failed:', err);
    }
  };

  return (
    <div
      id="feedback-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-7 text-slate-100 animate-scaleUp overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Background glow accent */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800/80 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center">
              <MessageSquareHeart size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                {initialMode === 'problem' ? 'Report a Problem' : 'Founder Feedback & Suggestions'}
              </h2>
              <p className="text-xs text-slate-400">
                Help us make StratIQ the best AI co-founder experience.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {isSubmitted ? (
          <div className="py-8 text-center space-y-4 animate-fadeIn">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle size={24} />
            </div>
            <h3 className="text-lg font-bold text-white">Thank You for Your Feedback!</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Our engineering and product team reviews every submission. Need immediate assistance? Reach us directly at{' '}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="text-indigo-400 underline font-medium">
                {SUPPORT_EMAIL}
              </a>.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
            >
              Close Window
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {/* Rating Stars */}
            <div>
              <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Overall Experience Rating
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(null)}
                    className="p-1 text-slate-600 hover:scale-110 transition-transform focus:outline-none"
                  >
                    <Star
                      size={24}
                      className={`${
                        (hoverRating !== null ? hoverRating >= star : rating >= star)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-700'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-semibold text-amber-400">
                  {rating === 5 ? 'Exceptional' : rating === 4 ? 'Good' : rating === 3 ? 'Average' : 'Needs Work'}
                </span>
              </div>
            </div>

            {/* Category selection */}
            <div>
              <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Feedback Category
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`p-2 rounded-xl border text-left flex items-center gap-2 transition ${
                        category === cat.id
                          ? 'bg-indigo-600/20 border-indigo-500 text-white font-semibold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Icon size={14} className="shrink-0 text-indigo-400" />
                      <span className="truncate">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Feedback details */}
            <div>
              <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Your Comments / What happened?
              </label>
              <textarea
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="What went well? What can be improved? If reporting an issue, describe what you were trying to do..."
                rows={4}
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
              <button
                type="button"
                onClick={handleSendViaEmail}
                className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition"
                title="Send directly using your email client"
              >
                <Mail size={13} />
                <span>Send via Email Client</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-2 rounded-xl border border-slate-800 text-slate-400 hover:text-white transition"
                >
                  {isCopied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !feedbackText.trim()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition disabled:opacity-50 shadow-lg shadow-indigo-600/20"
                >
                  <Send size={13} />
                  <span>{isSubmitting ? 'Sending...' : 'Submit Feedback'}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
