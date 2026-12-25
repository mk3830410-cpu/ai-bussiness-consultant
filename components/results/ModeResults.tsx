import React from 'react';
import {
  Globe,
  TrendingUp,
  Users,
  Link as LinkIcon,
  ExternalLink,
  Zap,
  Lightbulb,
  Eye,
} from 'lucide-react';
import { MarketPulseResponse, QuickResponse, VisualAnalysisResponse } from '../../types';

export const formatValidationScore = (score?: number): string => {
  if (typeof score !== 'number' || Number.isNaN(score)) return '—';
  return score > 10 ? `${score}/100` : `${score}/10`;
};

export const MarketPulseResults: React.FC<{ report: MarketPulseResponse; isPrintable?: boolean }> = ({
  report,
  isPrintable,
}) => {
  return (
    <div className="space-y-6">
      <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 shadow-lg">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Globe className="text-indigo-400" /> Market Summary
        </h3>
        <p className="text-gray-300 leading-relaxed">{report.marketSummary}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="text-green-400" /> Emerging Trends
          </h3>
          <ul className="space-y-2">
            {(report.emergingTrends || []).map((trend, i) => (
              <li key={i} className="flex items-start gap-2 text-gray-300">
                <span className="text-green-400 mt-1">•</span>
                <span>{trend}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Users className="text-blue-400" /> Competitors
          </h3>
          <div className="space-y-4 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
            {(report.competitors || []).map((comp, i) => (
              <div key={i} className="bg-gray-900/50 p-3 rounded-lg">
                <h4 className="font-bold text-white">{comp.name}</h4>
                <p className="text-xs text-gray-400 mt-1 mb-2">{comp.analysis}</p>
                <p className="text-xs text-indigo-300">
                  <span className="font-semibold text-indigo-400">Positioning:</span>{' '}
                  {comp.positioning}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {report.sources && report.sources.length > 0 && !isPrintable && (
        <div className="bg-gray-800/30 border border-gray-700 rounded-xl p-4">
          <h4 className="text-sm font-bold text-gray-400 mb-2 flex items-center gap-2">
            <LinkIcon size={14} /> Sources
          </h4>
          <div className="flex flex-wrap gap-2">
            {report.sources
              .filter((s) => /^https?:\/\//i.test(s.uri))
              .map((source, i) => (
                <a
                  key={i}
                  href={source.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-indigo-400 bg-indigo-900/20 px-2.5 py-1 rounded-lg hover:bg-indigo-900/40 transition-colors flex items-center gap-1"
                >
                  <ExternalLink size={10} />
                  {source.title}
                </a>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const QuickBrainstormResults: React.FC<{ result: QuickResponse; isPrintable?: boolean }> = ({
  result,
}) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 shadow-lg flex flex-col justify-center text-center">
          <h3 className="text-lg font-bold text-gray-400 mb-2">Idea Validation Score</h3>
          <div className="text-6xl font-extrabold font-mono tabular-nums text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
            {formatValidationScore(result.ideaValidation?.score)}
          </div>
          <p className="text-gray-300 mt-4 text-sm">{result.ideaValidation?.justification}</p>
        </div>

        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Zap className="text-yellow-400" /> Quick Branding
          </h3>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-gray-400 text-sm mb-2">Company Names</h4>
              <div className="flex flex-wrap gap-2">
                {(result.branding?.companyNameSuggestions || []).map((name, i) => (
                  <span
                    key={i}
                    className="bg-gray-700 text-white px-3 py-1 rounded-lg text-sm font-medium"
                  >
                    {name}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-400 text-sm mb-2">Slogans</h4>
              <ul className="space-y-1">
                {(result.branding?.sloganSuggestions || []).map((slogan, i) => (
                  <li key={i} className="text-gray-300 text-sm italic">
                    "{slogan}"
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 shadow-lg">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Lightbulb className="text-indigo-400" /> Key Strategies
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(result.keyStrategies || []).map((strat, i) => (
            <div key={i} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700/50">
              <div className="text-indigo-400 font-mono tabular-nums font-bold text-lg mb-2">
                {String(i + 1).padStart(2, '0')}
              </div>
              <p className="text-gray-300 text-sm">{strat}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const VisualAnalysisResults: React.FC<{
  result: VisualAnalysisResponse;
  isPrintable?: boolean;
}> = ({ result }) => {
  return (
    <div className="space-y-6">
      <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 shadow-lg">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Eye className="text-indigo-400" /> Visual Analysis
        </h3>
        <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{result.analysis}</p>
      </div>

      <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 shadow-lg">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Lightbulb className="text-yellow-400" /> Actionable Suggestions
        </h3>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(result.suggestions || []).map((suggestion, i) => (
            <li key={i} className="flex items-start gap-3 bg-gray-900/50 p-3 rounded-lg">
              <div className="mt-0.5 min-w-[22px] h-5.5 px-1.5 rounded-md bg-indigo-900/80 text-indigo-300 flex items-center justify-center text-xs font-mono tabular-nums font-bold">
                {i + 1}
              </div>
              <span className="text-gray-300 text-sm">{suggestion}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export const ResultsSkeletonLoader: React.FC = () => (
  <div className="space-y-6 mt-12 animate-pulse">
    <div className="h-8 w-64 bg-gray-700 rounded mx-auto mb-8" />
    <div className="bg-gray-800 rounded-xl p-6 h-40 border border-gray-700">
      <div className="h-6 w-1/3 bg-gray-700 rounded mb-4" />
      <div className="space-y-2">
        <div className="h-4 w-full bg-gray-700 rounded" />
        <div className="h-4 w-5/6 bg-gray-700 rounded" />
        <div className="h-4 w-4/6 bg-gray-700 rounded" />
      </div>
    </div>
    <div className="bg-gray-800 rounded-xl p-6 h-64 border border-gray-700">
      <div className="h-6 w-1/4 bg-gray-700 rounded mb-4" />
      <div className="grid grid-cols-2 gap-4">
        <div className="h-40 bg-gray-700 rounded" />
        <div className="h-40 bg-gray-700 rounded" />
      </div>
    </div>
  </div>
);
