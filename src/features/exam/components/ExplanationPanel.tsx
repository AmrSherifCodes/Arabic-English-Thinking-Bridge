/**
 * CC0 1.0 Universal - Public Domain
 * Pedagogy inspired by Mihalis Eleftheriou & Language Transfer. Built in Alexandria. CC0.
 */

import React from 'react';
import { HelpCircle, ChevronDown } from 'lucide-react';

interface ExplanationPanelProps {
  explanationArz: string;
  tags?: string[];
  isOpen: boolean;
  onToggle: () => void;
}

export const ExplanationPanel: React.FC<ExplanationPanelProps> = ({
  explanationArz,
  tags,
  isOpen,
  onToggle,
}) => {
  return (
    <div className="w-full mt-3 font-arabic">
      {!isOpen ? (
        <button
          type="button"
          onClick={onToggle}
          className="min-h-[48px] flex items-center gap-1.5 text-xs font-black py-2 px-4 rounded-xl border transition-all cursor-pointer tb-pressable"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--accent)',
            color: 'var(--accent)',
          }}
        >
          <HelpCircle className="w-4 h-4" />
          <span>ليه الإجابة دي؟</span>
        </button>
      ) : (
        <div
          className="border rounded-2xl p-4 text-right shadow-sm animate-fadeIn"
          style={{
            backgroundColor: 'var(--surface-2)',
            borderColor: 'var(--accent)',
            color: 'var(--ink)',
          }}
        >
          <div className="flex items-center justify-between border-b pb-2 mb-3" style={{ borderColor: 'var(--border)' }}>
            <button
              type="button"
              onClick={onToggle}
              className="p-2 rounded-lg cursor-pointer"
              style={{ color: 'var(--ink-muted)' }}
            >
              <ChevronDown className="w-5 h-5" />
            </button>
            <span className="text-xs font-black flex items-center gap-1" style={{ color: 'var(--accent)' }}>
              <HelpCircle className="w-4 h-4" /> التوضيح بالمصري
            </span>
          </div>

          <p className="text-sm leading-relaxed font-arabic" style={{ color: 'var(--ink)' }}>
            {explanationArz}
          </p>

          {tags && tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] px-2 py-0.5 rounded-full border font-bold"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink-muted)',
                  }}
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
