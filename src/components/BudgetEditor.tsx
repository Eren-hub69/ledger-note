'use client';

import React, { useRef, useEffect } from 'react';
import { FileDown, FileUp, Trash2, Sparkles } from 'lucide-react';

interface BudgetEditorProps {
  value: string;
  onChange: (value: string) => void;
  onLoadDemo: () => void;
  onClear: () => void;
  onExport: () => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function BudgetEditor({
  value , onChange, onLoadDemo, onClear,onExport,
  onImport
}:BudgetEditorProps){
  const textareaRef=useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef=useRef<HTMLDivElement>(null);
  const fileInputRef=useRef<HTMLInputElement>(null);

  const lines =value.split('\n');
  const totalLines=Math.max(lines.length,1);
  const handleScroll=()=>{
    if(textareaRef.current&&lineNumbersRef.current){
      lineNumbersRef.current.scrollTop=textareaRef.current.scrollTop;

    }
  };
  useEffect(()=>{
    handleScroll();},[value]);
 
      return (
    <div className="flex flex-col h-full bg-zinc-900/40 border border-white/5 rounded-2xl overflow-hidden backdrop-blur-md">
      {/* ===== TOOLBAR ===== */}
      <div className="flex items-center justify-between px-4 py-3 bg-zinc-950/40 border-b border-white/5">
        {/* Mac-style window dots */}
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-rose-500/80" />
          <span className="w-3 h-3 rounded-full bg-amber-500/80" />
          <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
          <span className="text-xs font-semibold text-zinc-500 ml-2 font-mono">ledger.txt</span>
        </div>
        
        {/* Action buttons */}
        <div className="flex items-center gap-1">
          <button onClick={onLoadDemo} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/5 transition-all" title="Load Demo">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            <span className="hidden sm:inline">Demo</span>
          </button>
          
          <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/5 transition-all" title="Import">
            <FileUp className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Import</span>
          </button>
          <input type="file" ref={fileInputRef} onChange={onImport} accept=".txt,.md" className="hidden" />

          <button onClick={onExport} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/5 transition-all" title="Export">
            <FileDown className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>

          <div className="w-px h-4 bg-white/10 mx-1" />

          <button onClick={onClear} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-400/80 hover:text-rose-400 hover:bg-rose-500/10 transition-all" title="Clear">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ===== EDITOR BODY ===== */}
      <div className="flex flex-1 relative min-h-0">
        {/* Line Numbers Column */}
        <div ref={lineNumbersRef} className="w-11 py-4 bg-zinc-950/20 text-right pr-2.5 select-none text-zinc-600 font-mono text-xs overflow-hidden leading-6 border-r border-white/5">
          {Array.from({ length: totalLines }).map((_, idx) => (
            <div key={idx} className="h-6">{idx + 1}</div>
          ))}
        </div>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleScroll}
          spellCheck="false"
          placeholder={`# Start typing your budget here!\nJune 15, 2026\n+ $3,000 Salary\n- $45 Groceries #food`}
          className="flex-1 p-4 bg-transparent text-zinc-100 font-mono text-xs leading-6 resize-none outline-none overflow-y-auto custom-scrollbar focus:ring-0"
        />
      </div>

      {/* ===== SYNTAX GUIDE FOOTER ===== */}
      <div className="flex items-center gap-4 px-4 py-2 bg-zinc-950/20 border-t border-white/5 text-[10px] text-zinc-500 font-mono">
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          + $100 [income]
        </span>
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
          - $50 [expense]
        </span>
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
          #tag [category]
        </span>
      </div>
    </div>
  );



}