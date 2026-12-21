'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface CopyReportLinkButtonProps {
  url?: string;
  className?: string;
}

export function CopyReportLinkButton({ url, className }: CopyReportLinkButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const resetTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (resetTimeout.current) clearTimeout(resetTimeout.current);
    },
    []
  );

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url ?? window.location.href);
      setStatus('copied');
    } catch {
      setStatus('error');
    }

    if (resetTimeout.current) clearTimeout(resetTimeout.current);
    resetTimeout.current = setTimeout(() => setStatus('idle'), 2000);
  };

  return (
    <Button
      type="button"
      variant="secondary"
      onClick={copyLink}
      className={className}
      aria-live="polite"
      title={status === 'error' ? 'Copy the address from your browser.' : undefined}
    >
      {status === 'copied' ? (
        <>
          <Check className="h-4 w-4" />
          Copied!
        </>
      ) : status === 'error' ? (
        'Copy failed'
      ) : (
        <>
          <Copy className="h-4 w-4" />
          Copy share link
        </>
      )}
    </Button>
  );
}
