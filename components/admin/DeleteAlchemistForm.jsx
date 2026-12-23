import { deleteAlchemistAction } from '@/app/admin/actions';

/** A Delete button that opens to a confirm tick, so nothing is deleted with one stray click. */
export default function DeleteAlchemistForm({ alchemist, from = 'list' }) {
  const fictional = alchemist.demo === true;
  return (
    <details className="admin-delete">
      <summary className="btn btn--soft btn--sm admin-delete__open">Delete</summary>
      <form action={deleteAlchemistAction} className="admin-delete__panel stack">
        <input type="hidden" name="id" value={alchemist.id} />
        <input type="hidden" name="from" value={from} />
        <p>
          {fictional ? 'Deletes this fictional example for good.' : 'Deletes this profile for good, with its photos, writing and any login for it.'} It cannot be undone.
        </p>
        <label className="check"><input type="checkbox" name="confirm" required /><span>Yes, delete {alchemist.name}.</span></label>
        <button type="submit" className="btn btn--soft btn--sm admin-delete__go">Delete for good</button>
      </form>
    </details>
  );
}
