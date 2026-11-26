import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function KPICard({ title, value, changePct, isPositive, subtitle, icon: Icon, color = "teal" }) {
  const colorMap = {
    teal: {
      bg: "bg-teal-50",
      text: "text-teal-600",
      border: "border-teal-100",
      glow: "hover:border-teal-300",
      iconBg: "bg-teal-600 text-white"
    },
    blue: {
      bg: "bg-blue-50",
      text: "text-blue-600",
      border: "border-blue-100",
      glow: "hover:border-blue-300",
      iconBg: "bg-blue-600 text-white"
    },
    indigo: {
      bg: "bg-indigo-50",
      text: "text-indigo-600",
      border: "border-indigo-100",
      glow: "hover:border-indigo-300",
      iconBg: "bg-indigo-600 text-white"
    },
    emerald: {
      bg: "bg-emerald-50",
      text: "text-emerald-600",
      border: "border-emerald-100",
      glow: "hover:border-emerald-300",
      iconBg: "bg-emerald-600 text-white"
    },
    purple: {
      bg: "bg-purple-50",
      text: "text-purple-600",
      border: "border-purple-100",
      glow: "hover:border-purple-300",
      iconBg: "bg-purple-600 text-white"
    },
    amber: {
      bg: "bg-amber-50",
      text: "text-amber-600",
      border: "border-amber-100",
      glow: "hover:border-amber-300",
      iconBg: "bg-amber-600 text-white"
    },
    rose: {
      bg: "bg-rose-50",
      text: "text-rose-600",
      border: "border-rose-100",
      glow: "hover:border-rose-300",
      iconBg: "bg-rose-600 text-white"
    },
    cyan: {
      bg: "bg-cyan-50",
      text: "text-cyan-600",
      border: "border-cyan-100",
      glow: "hover:border-cyan-300",
      iconBg: "bg-cyan-600 text-white"
    }
  };

  const scheme = colorMap[color] || colorMap.teal;

  return (
    <div className={`bg-white rounded-2xl p-5 border ${scheme.border} ${scheme.glow} shadow-sm transition-all duration-200 hover:shadow-md flex flex-col justify-between`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wider uppercase text-slate-500">{title}</span>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${scheme.iconBg} shadow-sm`}>
          {Icon && <Icon className="w-5 h-5" />}
        </div>
      </div>

      <div className="my-3">
        <h3 className="text-2xl font-extrabold text-slate-800 tracking-tight">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </h3>
      </div>

      <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
        <div className="flex items-center gap-1">
          <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full font-semibold ${
            isPositive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
          }`}>
            {isPositive ? <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />}
            {Math.abs(changePct)}%
          </span>
        </div>
        <span className="text-slate-400 truncate ml-2 text-[11px]">{subtitle}</span>
      </div>
    </div>
  );
}
