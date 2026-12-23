'use client';
import { useFormStatus } from 'react-dom';

/** A submit button that says it is working while the form is being sent, so a slow save never looks stuck. */
export default function PendingButton({ children, pendingText = 'Working…', className = '' }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending}>
      {pending ? pendingText : children}
    </button>
  );
}
