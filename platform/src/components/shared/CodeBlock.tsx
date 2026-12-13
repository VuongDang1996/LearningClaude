import React, { useMemo, useState } from 'react';
import hljs from 'highlight.js/lib/core';
import python from 'highlight.js/lib/languages/python';
import json from 'highlight.js/lib/languages/json';
import yaml from 'highlight.js/lib/languages/yaml';
import bash from 'highlight.js/lib/languages/bash';
import xml from 'highlight.js/lib/languages/xml';
import typescript from 'highlight.js/lib/languages/typescript';
import markdown from 'highlight.js/lib/languages/markdown';
import { Check, Copy, Terminal } from 'lucide-react';

hljs.registerLanguage('python', python);
hljs.registerLanguage('json', json);
hljs.registerLanguage('yaml', yaml);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('markdown', markdown);

interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  onPracticeLab?: () => void;
  practiceLabel?: string;
  compact?: boolean;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language = 'text',
  filename,
  onPracticeLab,
  practiceLabel = 'Practice in Studio',
  compact = false,
}) => {
  const [copied, setCopied] = useState(false);

  const highlighted = useMemo(() => {
    try {
      if (language && hljs.getLanguage(language)) {
        return hljs.highlight(code, { language }).value;
      }
      return hljs.highlightAuto(code).value;
    } catch {
      return code
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }
  }, [code, language]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-4 rounded-xl overflow-hidden border border-[#2A2A30] bg-[#161619] shadow-sm">
      <div className="flex items-center justify-between px-3.5 py-2 bg-[#1E1E24] border-b border-[#2A2A30] text-xs">
        <div className="flex items-center gap-2 text-zinc-400 font-mono-code">
          <span className="inline-block w-2 h-2 rounded-full bg-[#D97757]/80" />
          <span className="uppercase tracking-wider text-[11px] font-medium text-zinc-300">
            {filename || language}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {onPracticeLab && (
            <button
              type="button"
              onClick={onPracticeLab}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#D97757]/15 text-[#F29D80] hover:bg-[#D97757]/25 transition-colors cursor-pointer"
            >
              <Terminal className="w-3.5 h-3.5" />
              {practiceLabel}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
      <pre
        className={`overflow-x-auto font-mono-code text-zinc-100 leading-relaxed ${
          compact ? 'p-3 text-xs' : 'p-4 text-[13px]'
        }`}
      >
        <code className="hljs" dangerouslySetInnerHTML={{ __html: highlighted }} />
      </pre>
    </div>
  );
};
