'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FAQ { id: string; question: string; answer: string }
interface FAQAccordionProps { faqs: FAQ[] }

export function FAQAccordion({ faqs }: FAQAccordionProps) {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="space-y-2">
      {faqs.map((faq) => {
        const isOpen = open === faq.id;
        return (
          <div
            key={faq.id}
            className={cn(
              'bg-white dark:bg-slate-800 rounded-xl border transition-colors overflow-hidden',
              isOpen
                ? 'border-blue-200 dark:border-blue-800'
                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
            )}
          >
            <button
              onClick={() => setOpen(isOpen ? null : faq.id)}
              className="w-full flex items-center justify-between px-5 py-4 text-left gap-4"
              aria-expanded={isOpen}
            >
              <span className={cn(
                'text-sm font-semibold transition-colors',
                isOpen ? 'text-blue-700 dark:text-blue-400' : 'text-slate-900 dark:text-white'
              )}>
                {faq.question}
              </span>
              {isOpen
                ? <ChevronUp size={16} className="text-blue-500 flex-shrink-0" />
                : <ChevronDown size={16} className="text-slate-400 flex-shrink-0" />}
            </button>
            {isOpen && (
              <div className="px-5 pb-4">
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{faq.answer}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
