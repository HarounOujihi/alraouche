"use client";

import { Check, Share2 } from "lucide-react";
import { useEffect, useState } from "react";

/** Native share sheet when available (phones, Capacitor), otherwise copies the link. */
export function ShareButton({ title, text, labels }: { title: string; text: string; labels: { share: string; copied: string } }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch {
        // Dismissed share sheet: nothing to do.
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
  };

  return (
    <button type="button" onClick={share} className="btn btn-ghost btn-sm" aria-live="polite">
      {copied ? <Check className="size-4 text-cedar" aria-hidden /> : <Share2 className="size-4" aria-hidden />}
      {copied ? labels.copied : labels.share}
    </button>
  );
}
