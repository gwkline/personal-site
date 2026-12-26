import { useEffect, useState } from "react";

const RESET_MS = 1500;

/** Copies text and remembers which value was last copied, briefly. */
export const useCopy = () => {
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (copied === null) {
      return;
    }
    const timeout = window.setTimeout(() => setCopied(null), RESET_MS);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
    } catch {
      setCopied(null);
    }
  };

  return { copied, copy };
};
