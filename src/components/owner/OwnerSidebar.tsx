import React from 'react';
import { Link } from 'react-router-dom';
import {
  Coffee,
  Layers,
  PlusCircle,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Flame,
} from 'lucide-react';
import { CatalogStats } from '../../types/menu';

interface OwnerSidebarProps {
  onAddNewProduct: () => void;
  stats: CatalogStats;
}

export const OwnerSidebar: React.FC<OwnerSidebarProps> = ({
  onAddNewProduct,
  stats,
}) => {
  const kpiCards = [
    {
      label: 'Total Catalog Items',
      value: stats.total,
      icon: <Layers className="w-4 h-4 text-secondary" />,
      valueClass: 'text-[#ffdbcc]',
    },
    {
      label: 'In Stock',
      value: stats.inStock,
      icon: <CheckCircle2 className="w-4 h-4 text-tertiary" />,
      valueClass: 'text-surface',
    },
    {
      label: 'Sold Out',
      value: stats.soldOut,
      icon: <XCircle className="w-4 h-4 text-error" />,
      valueClass: 'text-[#ffdbcc]',
    },
    {
      label: 'Active Daily Specials',
      value: stats.activeSpecials,
      icon: <Flame className="w-4 h-4 text-secondary" />,
      valueClass: 'text-[#ffdbcc]',
    },
  ];

  return (
    <aside className="bg-primary text-surface rounded-3xl p-6 space-y-7 shadow-raised border border-oat/20">
      <div className="space-y-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs text-oat hover:text-[#ffdbcc] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Storefront</span>
        </Link>

        <div className="flex items-center gap-3 border-b border-surface/15 pb-4">
          <div className="w-10 h-10 rounded-2xl bg-secondary text-surface flex items-center justify-center shrink-0">
            <Coffee className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold font-display text-surface">
              Owner Portal
            </h2>
            <span className="text-[11px] text-[#ffdbcc] font-semibold uppercase tracking-wider block">
              Menu Catalog Manager
            </span>
          </div>
        </div>
      </div>

      {/* Primary Action Button */}
      <button
        type="button"
        onClick={onAddNewProduct}
        className="w-full py-3.5 px-4 rounded-2xl bg-secondary hover:bg-secondary/90 text-surface font-bold text-sm shadow-raised flex items-center justify-center gap-2 transition-all cursor-pointer"
      >
        <PlusCircle className="w-5 h-5" />
        <span>Add New Menu Item</span>
      </button>

      {/* Live Dashboard KPIs */}
      <div className="space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-oat/80 block">
          Live Catalog KPIs
        </span>
        <div className="space-y-2.5">
          {kpiCards.map((kpi) => (
            <div
              key={kpi.label}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-surface/10 border border-surface/15 text-xs"
            >
              <div className="flex items-center gap-2.5 text-oat">
                {kpi.icon}
                <span className="font-medium">{kpi.label}</span>
              </div>
              <span className={`font-bold font-mono text-sm ${kpi.valueClass}`}>
                {kpi.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-surface/15 space-y-2 text-xs text-oat/85">
        <div className="flex items-center gap-2 text-[#ffdbcc] font-semibold">
          <ShieldCheck className="w-4 h-4 text-secondary" />
          <span>Live Catalog Sync</span>
        </div>
        <p className="text-[11px] leading-relaxed text-oat/80">
          Updates here persist to the Brew &amp; Bite server and immediately reflect on the public customer menu.
        </p>
      </div>
    </aside>
  );
};
