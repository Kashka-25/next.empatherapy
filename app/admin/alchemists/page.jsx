import Link from 'next/link';
import { requireAdmin } from '@/lib/admin-auth.mjs';
import { getStore } from '@/lib/store/index.mjs';
import { loadContent } from '@/lib/content-store.mjs';
import { waitingPhotos } from '@/lib/photos.mjs';
import { FOUNDER_ID } from '@/lib/delete-alchemist.mjs';
import DeleteAlchemistForm from '@/components/admin/DeleteAlchemistForm';

export const metadata = { title: 'Alchemists' };

export default async function AlchemistsAdminPage({ searchParams }) {
  await requireAdmin('content');
  const store = getStore();
  const { alchemists, edited } = await loadContent(store);

  return (
    <div className="stack" style={{ gap: '1.6rem' }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: '2.2rem' }}>Alchemists</h1>
        {store ? <Link href="/admin/alchemists/new" className="btn btn--honey">New Alchemist</Link> : null}
      </div>
      {searchParams?.reset ? <p className="admin-flash" role="status">Done.</p> : null}
      {searchParams?.deleted ? <p className="admin-flash" role="status">Deleted {String(searchParams.deleted)}. They are gone from the site.</p> : null}
      {searchParams?.e === 'confirm' ? <p className="error" role="alert">Tick the box to confirm, then press Delete for good.</p> : null}
      {searchParams?.e === 'founder' ? <p className="error" role="alert">Your own founder profile cannot be deleted here.</p> : null}
      {searchParams?.e === 'missing' ? <p className="error" role="alert">That profile no longer exists.</p> : null}
      {!store ? <p className="demo-note"><strong>Storage is switched off,</strong> so profiles can be read but not edited. See <Link href="/admin" className="link-arrow">Overview</Link>.</p> : null}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th scope="col">Name</th><th scope="col">Kind</th><th scope="col">Public?</th><th scope="col">Verification</th><th scope="col">Changes</th>{store ? <th scope="col"><span className="sr-only">Delete</span></th> : null}</tr></thead>
          <tbody>
            {alchemists.map((a) => (
              <tr key={a.id}>
                <th scope="row"><Link href={`/admin/alchemists/${a.id}`} className="link-arrow">{a.name}</Link><br /><small style={{ fontWeight: 400, color: 'var(--muted)' }}>{a.offering_name || a.title}</small></th>
                <td>{a.demo ? 'Fictional example' : a.verification_status === 'founder' ? 'Founder' : 'Alchemist'}</td>
                <td><span className={`status status--${a.publication_status === 'published' ? 'approved' : 'in_review'}`}>{a.publication_status === 'published' ? 'Published' : 'Draft'}</span></td>
                <td>{a.verification_status}</td>
                <td>{edited.alchemists.has(a.id) ? 'Edited here' : 'Built-in'}{a.pending ? <><br /><span className="tag tag--honey">Changes to review</span></> : null}{waitingPhotos(a).length ? <><br /><span className="tag tag--honey">{waitingPhotos(a).length} photo{waitingPhotos(a).length === 1 ? '' : 's'} to review</span></> : null}</td>
                {store ? <td>{a.id === FOUNDER_ID ? null : <DeleteAlchemistForm alchemist={a} />}</td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
