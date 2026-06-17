"use client";
import React from 'react';
import { ExternalLink } from 'lucide-react';

interface ToolProps {
  tool: {
    name: string;
    category: string;
    description: string;
    url: string;
    tags: string[];
  };
}

export default function ToolCard({ tool }: ToolProps) {
  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-lg transition-all duration-300 group hover:border-[#2563eb]/60 hover:-translate-y-1 shadow-xl">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-[#2563eb]/10 rounded-lg text-[#60a5fa] group-hover:bg-[#2563eb] group-hover:text-white transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
        </div>
        <a href={tool.url} target="_blank" className="text-slate-500 hover:text-[#93c5fd] transition">
          <ExternalLink className="w-5 h-5" />
        </a>
      </div>
      <h3 className="text-xl font-bold mb-2 text-white">{tool.name}</h3>
      <p className="text-slate-400 text-sm mb-4 leading-relaxed">{tool.description}</p>
      <div className="flex flex-wrap gap-2">
        <span className="text-xs font-semibold px-2 py-1 bg-[#2563eb]/10 text-[#93c5fd] rounded-md border border-[#2563eb]/30">
          {tool.category}
        </span>
        {tool.tags.map(tag => (
          <span key={tag} className="text-xs font-medium px-2 py-1 bg-slate-800 text-slate-400 rounded-md">
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
