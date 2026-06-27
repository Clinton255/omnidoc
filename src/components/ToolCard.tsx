import React from "react";
import { ToolConfig } from "../types";
import * as Icons from "lucide-react";

interface ToolCardProps {
  tool: ToolConfig;
  onSelect: (tool: ToolConfig) => void;
}

export const ToolCard: React.FC<ToolCardProps> = ({ tool, onSelect }) => {
  // Dynamically resolve Lucide Icon
  const IconComponent = (Icons as any)[tool.iconName] || Icons.FileText;

  return (
    <div
      onClick={() => onSelect(tool)}
      className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col items-start justify-between transition-all duration-200 hover:border-indigo-600 hover:shadow-lg cursor-pointer group relative overflow-hidden"
    >
      {/* Top row */}
      <div className="w-full">
        <div className="flex items-start justify-between mb-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center transition-transform duration-200 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white shadow-xs">
            <IconComponent className="w-6 h-6" />
          </div>

          {tool.badge && (
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              tool.badge === "AI Powered" 
                ? "bg-purple-100 text-purple-700 border border-purple-200"
                : "bg-amber-100 text-amber-800 border border-amber-200"
            }`}>
              {tool.badge}
            </span>
          )}
        </div>

        <h3 className="font-bold text-slate-900 text-base mb-1.5 group-hover:text-indigo-600 transition-colors">
          {tool.title}
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed font-normal">
          {tool.desc}
        </p>
      </div>

      {/* Footer hint */}
      <div className="w-full pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold text-indigo-600 opacity-80 group-hover:opacity-100 transition-opacity">
        <span>{tool.outputFormat.split("(")[0]}</span>
        <span className="flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
          Start &rarr;
        </span>
      </div>
    </div>
  );
};
