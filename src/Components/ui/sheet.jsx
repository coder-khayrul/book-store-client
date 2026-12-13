import * as React from 'react';
import { LuX } from "react-icons/lu";

import { cn } from '@/lib/utils';

const Sheet = ({ open, onOpenChange, children }) => {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isOpen = open ?? internalOpen;

  const handleOpenChange = (nextOpen) => {
    if (onOpenChange) onOpenChange(nextOpen);
    if (open === undefined) setInternalOpen(nextOpen);
  };

  return (
    <>
      {React.Children.map(children, (child) => {
        if (!React.isValidElement(child)) return child;

        return React.cloneElement(child, {
          open: isOpen,
          onOpenChange: handleOpenChange,
        });
      })}
    </>
  );
};

const SheetTrigger = ({ children, onClick, ...props }) => (
  <button type="button" onClick={onClick} {...props}>
    {children}
  </button>
);

const SheetContent = ({ open, onOpenChange, side = 'right', className, children }) => {
  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={`fixed inset-0 z-50 flex overflow-x-clip transition-opacity duration-300 ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
    >
      <div className="absolute inset-0 bg-slate-950/40" onClick={() => onOpenChange?.(false)} />
      <div
        className={cn(
          'relative flex h-full w-full max-w-sm flex-col border-l bg-background p-6 shadow-xl transition-transform duration-300 ease-out',
          side === 'right'
            ? `ml-auto ${open ? 'translate-x-0' : 'translate-x-full'}`
            : `mr-auto ${open ? 'translate-x-0' : '-translate-x-full'}`,
          className
        )}
      >
        <button
          type="button"
          className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          onClick={() => onOpenChange?.(false)}
        >
          <LuX className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </button>
        {children}
      </div>
    </div>
  );
};

export { Sheet, SheetTrigger, SheetContent };
