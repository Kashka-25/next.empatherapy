'use client';
import { useState } from 'react';

/**
 * The choice and the note on the answer page. Declining fills the box with a kind note that is ready to send;
 * the Alchemist can edit it. Once they have typed in the box, switching the choice never overwrites their words.
 */
export default function RespondFields({ first, initialChoice, declineText, maxLength }) {
  const [choice, setChoice] = useState(initialChoice);
  const [note, setNote] = useState(initialChoice === 'decline' ? declineText : '');
  const [edited, setEdited] = useState(false);
  const pick = (c) => {
    setChoice(c);
    if (!edited) setNote(c === 'decline' ? declineText : '');
  };
  return (
    <>
      <fieldset className="field">
        <legend>Your answer</legend>
        <label className="check"><input type="radio" name="choice" value="accept" checked={choice === 'accept'} onChange={() => pick('accept')} required /><span><strong>Accept.</strong> {first} hears you would be glad to work with them and will be in touch by email. Their reply reaches you.</span></label>
        <label className="check"><input type="radio" name="choice" value="decline" checked={choice === 'decline'} onChange={() => pick('decline')} required /><span><strong>Decline.</strong> {first} hears you are unavailable for this request, with your note and a link to the other Alchemists.</span></label>
      </fieldset>
      <div className="field">
        <label htmlFor="message">{choice === 'decline' ? `Your note to ${first}` : `A personal message to ${first} (optional)`}</label>
        <span className="hint">{choice === 'decline' ? 'Already written for you. Send it as it is, or change any words you like.' : 'Sent with your answer, in your own words. For example a kind note, or a time you are free.'}</span>
        <textarea id="message" name="message" maxLength={maxLength} rows={6} value={note} onChange={(e) => { setNote(e.target.value); setEdited(true); }} />
      </div>
    </>
  );
}
