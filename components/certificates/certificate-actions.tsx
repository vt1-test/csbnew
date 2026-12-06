'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function CertificateActions({ verifyUrl }: { verifyUrl: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-2 no-print">
      <Button variant="secondary" onClick={copy}>
        {copied ? 'Link copied' : 'Copy verification link'}
      </Button>
      <Button variant="ghost" onClick={() => window.print()}>
        Print certificate
      </Button>
    </div>
  );
}
