'use client';
import { useState } from 'react';

/** A button that copies some text, and says so. */
export default function CopyText({ text, label = 'Copy', done = 'Copied', className = 'btn btn--soft btn--sm' }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    catch { setCopied(false); }
  };
  return <button type="button" className={className} onClick={copy} aria-live="polite">{copied ? done : label}</button>;
}
