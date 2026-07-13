import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface TooltipProps {
  content: string;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

export const Tooltip: React.FC<TooltipProps> = ({ content, children, position = 'top' }) => {
  const [active, setActive] = useState(false);

  let positionClass = '';
  switch (position) {
    case 'top':
      positionClass = 'bottom-full left-1/2 -translate-x-1/2 mb-2.5';
      break;
    case 'bottom':
      positionClass = 'top-full left-1/2 -translate-x-1/2 mt-2.5';
      break;
    case 'left':
      positionClass = 'right-full top-1/2 -translate-y-1/2 mr-2.5';
      break;
    case 'right':
      positionClass = 'left-full top-1/2 -translate-y-1/2 ml-2.5';
      break;
  }

  return (
    <div 
      className="relative inline-block"
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
    >
      {children}
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: position === 'top' ? 4 : position === 'bottom' ? -4 : 0 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: position === 'top' ? 4 : position === 'bottom' ? -4 : 0 }}
            transition={{ duration: 0.12, ease: 'easeOut' }}
            className={`absolute z-[9999] whitespace-nowrap bg-slate-900/95 dark:bg-slate-950 text-white text-[10.5px] px-2.5 py-1.5 rounded-lg shadow-xl pointer-events-none font-extrabold tracking-wide border border-slate-700/50 ${positionClass}`}
          >
            {content}
            <div className={`absolute w-1.5 h-1.5 bg-slate-900/95 dark:bg-slate-950 rotate-45 border-slate-700/50 ${
              position === 'top' ? 'top-full left-1/2 -translate-x-1/2 -translate-y-[4.5px] border-b border-r' :
              position === 'bottom' ? 'bottom-full left-1/2 -translate-x-1/2 translate-y-[4.5px] border-t border-l' :
              position === 'left' ? 'left-full top-1/2 -translate-y-1/2 -translate-x-[4.5px] border-t border-r' :
              'right-full top-1/2 -translate-y-1/2 translate-x-[4.5px] border-b border-l'
            }`} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Tooltip;
