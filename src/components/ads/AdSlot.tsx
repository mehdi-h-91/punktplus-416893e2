import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { ADSENSE_CLIENT, AD_SLOTS, adsEnabled, type AdPlacement } from "@/lib/ads";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const PLACEHOLDER_HEIGHT: Record<AdPlacement, string> = {
  top: "min-h-[90px]",
  feed: "min-h-[120px]",
  sidebar: "min-h-[250px]",
  article: "min-h-[250px]",
};

/**
 * One ad spot. With a publisher ID and a unit ID it renders a responsive AdSense unit;
 * without a publisher ID it shows a dashed "Anzeige" frame in the preview only, so the
 * published site never shows empty boxes.
 */
export function AdSlot({ placement, className }: { placement: AdPlacement; className?: string }) {
  const slot = AD_SLOTS[placement];
  const pushed = useRef(false);

  useEffect(() => {
    if (!adsEnabled || !slot || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense not loaded (blocked or offline) – leave the spot empty.
    }
  }, [slot]);

  if (!adsEnabled) {
    if (!import.meta.env.DEV) return null;
    return (
      <aside
        aria-label="Werbefläche"
        className={cn(
          "flex items-center justify-center border border-dashed border-border bg-muted/50",
          PLACEHOLDER_HEIGHT[placement],
          className,
        )}
      >
        <span className="meta uppercase tracking-[0.2em]">Anzeige</span>
      </aside>
    );
  }

  if (!slot) return null;

  return (
    <aside aria-label="Anzeige" className={cn("overflow-hidden", className)}>
      <span className="meta mb-1 block text-[10px] uppercase tracking-[0.2em]">Anzeige</span>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
