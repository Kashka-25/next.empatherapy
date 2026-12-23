/** Shown straight away while an admin page loads, so changing pages never looks stuck (Cassidy, 23 Dec 2026). */
export default function AdminLoading() {
  return (
    <p className="admin-loading" role="status" aria-live="polite">Loading…</p>
  );
}
