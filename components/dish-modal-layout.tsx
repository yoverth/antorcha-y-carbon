"use client";

import { DialogContent } from "@/components/ui/dialog";

interface DishModalContentProps {
  media: React.ReactNode;
  header: React.ReactNode;
  details: React.ReactNode;
  actions: React.ReactNode;
}

/**
 * Responsive two-column dish detail dialog shell (92vw on mobile, 80vw x 80vh on desktop).
 */
export default function DishModalContent({
  media,
  header,
  details,
  actions,
}: DishModalContentProps) {
  return (
    <DialogContent className="w-[92vw] max-w-[92vw] sm:max-w-[92vw] lg:w-[80vw] lg:max-w-[80vw] max-h-[90vh] lg:h-[80vh] lg:max-h-[85vh] bg-card border-border text-foreground p-0 overflow-hidden gap-0 flex flex-col">
      <div className="grid grid-cols-1 lg:grid-cols-12 h-full min-h-0 overflow-y-auto lg:overflow-hidden">
        {/* Left Column: Protagonist Photo / Carousel with Inner Click-to-Zoom */}
        <div className="lg:col-span-7 bg-black/40 pt-11 px-4 pb-4 sm:pt-12 sm:px-5 sm:pb-5 lg:p-6 flex items-center justify-center min-h-0 lg:h-full">
          <div className="w-full lg:h-full flex items-center justify-center">
            {media}
          </div>
        </div>

        {/* Right Column: Dish Header, Scrollable Details, and Bottom Action Bar */}
        <div className="lg:col-span-5 flex flex-col justify-between min-h-0 lg:h-full p-5 sm:p-6 lg:p-8 border-t lg:border-t-0 lg:border-l border-border/60">
          <div className="space-y-4 lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:pr-2">
            <div className="lg:pr-8">{header}</div>
            {details}
          </div>

          <div className="pt-4 mt-5 border-t border-border/60 shrink-0">
            {actions}
          </div>
        </div>
      </div>
    </DialogContent>
  );
}
