import React, { useState } from 'react';
import { ChevronDown, HelpCircle, Mail, ExternalLink, Sparkles, ShieldCheck, Zap } from 'lucide-react';
import { SUPPORT_EMAIL, createSupportMailto } from '../supportConfig';

export interface FAQItem {
  question: string;
  answer: React.ReactNode;
}

export const FAQ_ITEMS: FAQItem[] = [
  {
    question: "What is StratIQ?",
    answer: "StratIQ is your AI Co-Founder for building a business. From idea to launch, StratIQ helps founders understand, build, launch, sell, and grow their ventures through real market intelligence, step-by-step startup architecture, and persistent venture memory."
  },
  {
    question: "How do I start building my business?",
    answer: "Begin with our 5-step interactive onboarding or click 'Build My Business' in the navigation. StratIQ guides you sequentially through Strategy, Validation, MVP Architecture, Customer Personas, Brand Positioning, Website Planning, Marketing Engine, Sales CRM, and Legal Documents."
  },
  {
    question: "How does Business Analysis work?",
    answer: "Our AI Strategy Engine analyzes your venture idea across market dynamics, customer pains, competitive moats, unit economics, SWOT vectors, and 3-year financial forecasts. You can input an idea directly or follow our guided Wizard for structured evaluation."
  },
  {
    question: "How does the AI Co-Founder use my business context?",
    answer: "StratIQ maintains a persistent Business Memory across your session and Firestore account. When you define your customer personas, brand voice, or MVP scope, your AI Advisor automatically grounds all subsequent answers, marketing copy, and launch tasks in that exact context."
  },
  {
    question: "How do I upgrade to Founder Pro?",
    answer: "Navigate to the 'Pricing' tab or click 'Get Pro' ($29/month) on any feature banner. You will be guided through a secure Razorpay checkout. Once the payment signature is verified by our backend, your account is immediately entitled to unlimited analyses and deep-dive planning."
  },
  {
    question: "When does Pro access become active?",
    answer: "Pro access activates the moment your payment is verified by our backend server and recorded in your Firestore account. We never grant Pro based on client flags or URL query parameters; real server entitlement verification guarantees immediate and tamper-proof access."
  },
  {
    question: "What happens if my payment fails?",
    answer: (
      <span>
        If a payment attempt is declined or interrupted, your card is not charged, and temporary authorizations are refunded. Your workspace remains safely on the Starter tier. You can retry with an alternative card or contact support at{' '}
        <a 
          href={createSupportMailto('payment')}
          className="text-indigo-400 hover:text-indigo-300 font-semibold underline underline-offset-2"
        >
          {SUPPORT_EMAIL}
        </a>.
      </span>
    )
  },
  {
    question: "How can I export my strategy?",
    answer: "You can download a complete PDF report directly from any strategy results view, or navigate to Settings → Data & Privacy to download a complete, structured JSON export of your startup records, customer discoveries, and execution plans."
  },
  {
    question: "How do I contact support?",
    answer: (
      <span>
        You can email our dedicated team directly at{' '}
        <a 
          href={createSupportMailto('general')}
          className="text-indigo-400 hover:text-indigo-300 font-semibold underline underline-offset-2"
        >
          {SUPPORT_EMAIL}
        </a>{' '}
        or click 'Report a Problem' in the footer. We typically reply within 24 hours.
      </span>
    )
  }
];

interface FAQSectionProps {
  id?: string;
  className?: string;
  showTitle?: boolean;
}

export const FAQSection: React.FC<FAQSectionProps> = ({ 
  id = "faq", 
  className = "",
  showTitle = true 
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleItem = (index: number) => {
    setOpenIndex(prev => prev === index ? null : index);
  };

  return (
    <section id={id} className={`py-12 relative ${className}`}>
      <div className="container mx-auto px-4 max-w-4xl">
        {showTitle && (
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-3.5 py-1.5 mb-3 text-xs font-semibold text-indigo-400">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Founder Help & Knowledge Base</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-slate-400 text-xs md:text-sm max-w-xl mx-auto">
              Everything you need to know about StratIQ, Founder Pro entitlements, and building your business.
            </p>
          </div>
        )}

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className="bg-slate-900/70 border border-slate-800 rounded-2xl overflow-hidden transition-all duration-200 hover:border-slate-700 shadow-sm"
              >
                <button
                  onClick={() => toggleItem(index)}
                  className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 group"
                  aria-expanded={isOpen}
                  id={`faq-toggle-${index}`}
                >
                  <span className="font-semibold text-slate-100 text-sm md:text-base group-hover:text-indigo-300 transition-colors">
                    {item.question}
                  </span>
                  <div className={`p-1.5 rounded-lg bg-slate-800 text-slate-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-indigo-400 bg-indigo-950/40' : ''}`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-slate-300 text-xs sm:text-sm leading-relaxed border-t border-slate-800/50">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
