/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Copy, Check, Terminal, Share2 } from 'lucide-react';

interface PromptBoxProps {
  title: string;
  content: string;
  index?: number;
}

export default function PromptBox({ title, content, index = 1 }: PromptBoxProps) {
  const [copied, setCopied] = useState(false);
  const [focusAnimation, setFocusAnimation] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setFocusAnimation(true);
      setTimeout(() => setCopied(false), 2000);
      setTimeout(() => setFocusAnimation(false), 800);
    } catch (err) {
      console.error('Failed to copy prompt: ', err);
    }
  };

  return (
    <div 
      className={`border border-neutral-200 bg-white rounded-lg shadow-sm overflow-hidden transition-all duration-200 hover:shadow-md ${
        focusAnimation ? 'ring-2 ring-rose-500 border-transparent animate-copy-flash' : ''
      }`}
      id={`prompt-box-${index}`}
    >
      {/* Box Header */}
      <div className="flex items-center justify-between bg-neutral-50 px-4 py-2.5 border-b border-neutral-200">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-rose-100 flex items-center justify-center text-rose-600 font-mono text-xs font-bold">
            {index}
          </div>
          <span className="text-sm font-display font-medium text-neutral-800">
            {title || `AI Prompt #${index}`}
          </span>
        </div>
        
        <button
          type="button"
          onClick={handleCopy}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-mono font-medium transition-all duration-200 cursor-pointer ${
            copied 
              ? 'bg-green-500 text-white shadow-sm' 
              : 'bg-neutral-800 hover:bg-neutral-900 text-white'
          }`}
          title="Copy prompt to clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>COPIED!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>COPY PROMPT</span>
            </>
          )}
        </button>
      </div>

      {/* Editor Content Area */}
      <div className="relative flex max-h-[280px] min-h-[140px] overflow-y-auto bg-neutral-950 font-mono text-[13px] leading-relaxed text-neutral-300 selection:bg-rose-500 selection:text-white">
        {/* Left Margin Line Numbers Sim */}
        <div className="bg-neutral-900 border-r border-neutral-800/80 px-2 py-4 text-right text-neutral-600 font-mono select-none w-10 shrink-0 text-xs text-opacity-80">
          {content.split('\n').map((_, i) => (
            <div key={i} className="leading-6 h-6">{i + 1}</div>
          ))}
        </div>

        {/* Dynamic Prompt Content Box */}
        <pre className="p-4 overflow-x-auto w-full whitespace-pre-wrap break-all select-all focus:outline-none leading-6 h-full font-mono text-neutral-200">
          {content}
        </pre>

        {/* Micro overlay indicators */}
        <div className="absolute bottom-2 right-2 flex items-center gap-2 pointer-events-none opacity-30 group-hover:opacity-100 transition-opacity">
          <Terminal className="w-4 h-4 text-neutral-500" />
        </div>
      </div>
    </div>
  );
}
