import React, { useState } from 'react';
import { motion } from 'framer-motion';

export interface FolderPaperItem {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
}

export interface InteractiveFolderProps {
  color?: '#ffe17c' | '#b7c6c2' | '#171e19';
  label: string;
  badge?: string;
  items?: FolderPaperItem[];
  onOpenModal?: () => void;
  className?: string;
}

export default function InteractiveFolder({
  color = '#ffe17c',
  label,
  badge,
  items = [],
  onOpenModal,
  className = '',
}: InteractiveFolderProps) {
  const [open, setOpen] = useState(false);
  const [paperOffsets, setPaperOffsets] = useState<{ x: number; y: number }[]>([
    { x: 0, y: 0 },
    { x: 0, y: 0 },
    { x: 0, y: 0 },
  ]);

  const isDark = color === '#171e19';
  const paperItems = [
    items[0] || { title: 'Record 01', subtitle: 'Synced' },
    items[1] || { title: 'Record 02', subtitle: 'Active' },
    items[2] || { title: 'Record 03', subtitle: 'Verified' },
  ];

  const handleClick = () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (!nextOpen) {
      setPaperOffsets([
        { x: 0, y: 0 },
        { x: 0, y: 0 },
        { x: 0, y: 0 },
      ]);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>, index: number) => {
    if (!open) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const offsetX = (e.clientX - centerX) * 0.16;
    const offsetY = (e.clientY - centerY) * 0.16;
    setPaperOffsets((prev) => {
      const next = [...prev];
      next[index] = { x: offsetX, y: offsetY };
      return next;
    });
  };

  const handleMouseLeave = (index: number) => {
    setPaperOffsets((prev) => {
      const next = [...prev];
      next[index] = { x: 0, y: 0 };
      return next;
    });
  };

  const getPaperTransform = (index: number) => {
    if (!open) {
      return { x: 0, y: index * -2, rotate: 0, scale: 1 };
    }
    const baseTransforms = [
      { x: -34, y: -58, rotate: -10 },
      { x: 34, y: -56, rotate: 10 },
      { x: 0, y: -74, rotate: 0 },
    ];
    const base = baseTransforms[index] || { x: 0, y: -60, rotate: 0 };
    const drift = paperOffsets[index] || { x: 0, y: 0 };
    return {
      x: base.x + drift.x,
      y: base.y + drift.y,
      rotate: base.rotate,
      scale: 1.02,
    };
  };

  return (
    <div className={`flex flex-col items-center gap-4 ${className}`.trim()}>
      <div
        onClick={handleClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
          }
        }}
        className="relative w-52 h-40 mt-14 cursor-pointer select-none group"
        aria-label={`Toggle ${label} folder`}
      >
        {/* Folder Back + Top Tab */}
        <div
          className="absolute inset-0 rounded-xl border-2 border-black shadow-[6px_6px_0px_0px_#000000]"
          style={{ backgroundColor: color }}
        >
          <div
            className="absolute -top-5 left-4 h-5 w-20 rounded-t-xl border-2 border-b-0 border-black flex items-center justify-center text-[10px] font-heading font-extrabold uppercase tracking-wider"
            style={{
              backgroundColor: color,
              color: isDark ? '#ffe17c' : '#000000',
            }}
          >
            {badge || 'VAULT'}
          </div>
        </div>

        {/* 3 Rising Drifting Papers */}
        {paperItems.map((paper, idx) => {
          const target = getPaperTransform(idx);
          const paperBg = idx === 2 ? '#ffffff' : idx === 1 ? '#f4f4f5' : '#ffe17c';
          return (
            <motion.div
              key={idx}
              onMouseMove={(e) => handleMouseMove(e, idx)}
              onMouseLeave={() => handleMouseLeave(idx)}
              animate={target}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              style={{
                backgroundColor: paperBg,
                zIndex: open ? 15 + idx : 5 + idx,
              }}
              className="absolute left-3 right-3 top-3 h-24 rounded-xl border-2 border-black p-2.5 flex flex-col justify-between shadow-[3px_3px_0px_0px_#000000]"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-heading font-extrabold text-black truncate">
                  {paper.title}
                </span>
                <span className="text-black shrink-0">{paper.icon}</span>
              </div>
              {paper.subtitle && (
                <span className="text-[10px] font-body text-black/75 truncate">
                  {paper.subtitle}
                </span>
              )}
            </motion.div>
          );
        })}

        {/* Front Folder Flap */}
        <motion.div
          animate={{
            rotateX: open ? -34 : 0,
            y: open ? 6 : 0,
          }}
          transition={{ type: 'spring', stiffness: 240, damping: 20 }}
          style={{
            backgroundColor: color,
            transformOrigin: 'bottom center',
            zIndex: 30,
          }}
          className="absolute inset-x-0 bottom-0 h-28 rounded-xl border-2 border-black p-4 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span
              className={`font-heading font-extrabold text-base tracking-tighter ${
                isDark ? 'text-white' : 'text-black'
              }`}
            >
              {label}
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-xl border-2 border-black ${
                isDark ? 'bg-nb-yellow text-black' : 'bg-white text-black'
              }`}
            >
              {open ? 'OPEN' : 'CLICK'}
            </span>
          </div>
          <div
            className={`text-[11px] font-medium ${
              isDark ? 'text-white/75' : 'text-black/75'
            }`}
          >
            {open ? 'Hover papers to inspect' : 'Click to pop open register'}
          </div>
        </motion.div>
      </div>

      {onOpenModal && (
        <button
          type="button"
          onClick={onOpenModal}
          className="px-4 py-2 rounded-xl border-2 border-black bg-white hover:bg-nb-yellow text-xs font-heading font-extrabold shadow-[3px_3px_0px_0px_#000000] transition-colors"
        >
          Open {label}
        </button>
      )}
    </div>
  );
}
