import Directory from '@/components/alchemists/Directory';
import Eyebrow from '@/components/ui/Eyebrow';
import { publicContent } from '@/lib/content-store.mjs';

export const revalidate = 60;

export const metadata = {
  title: 'Discover Alchemists',
  description: 'Meet the practitioners of Empatherapy: their stories, philosophies, training and what a session with them is like.',
};

const locations = [
  { value: 'sydney', label: 'Sydney' }, { value: 'melbourne', label: 'Melbourne' }, { value: 'brisbane', label: 'Brisbane' },
  { value: 'perth', label: 'Perth' }, { value: 'blue mountains', label: 'Blue Mountains' },
];

export default async function AlchemistsPage() {
  const { alchemists, modalities } = await publicContent();
  const hasExamples = alchemists.some((a) => a.demo);
  const just = alchemists.length; // with only one or two people, search and filters add nothing, so they are tucked away
  return (
    <>
      <section className="page-head">
        <div className="container">
          <Eyebrow>Discover Alchemists</Eyebrow>
          <h1>People, not listings</h1>
          <p className="lede">Each Alchemist shares their story, their philosophy and what brought them to their practice, so you can find someone who feels right, not just someone who fits a category.</p>
          {hasExamples ? (
            <p className="demo-note" style={{ maxWidth: '44rem' }}>
              Profiles marked <strong>Example</strong> are fictional people created to show how Empatherapy will work. They are not real practitioners and nothing can be booked yet.
            </p>
          ) : null}
          {just < 3 && !hasExamples ? (
            <p className="demo-note" style={{ maxWidth: '44rem' }}>
              Empatherapy is just beginning. {just === 1 ? 'Cassidy is the first Alchemist' : 'A small first circle of Alchemists is here'}, and more will join as they are welcomed, one by one. If you practise and would like to be part of it, you can <a href="/become-an-alchemist">tell us about yourself</a>.
            </p>
          ) : null}
        </div>
      </section>
      <section className="section" style={{ paddingTop: '2.5rem' }}>
        <div className="container">
          <Directory alchemists={alchemists} modalities={modalities} locations={locations} showFilters={just > 2} />
        </div>
      </section>
    </>
  );
}
