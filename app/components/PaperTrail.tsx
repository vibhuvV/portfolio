import {
  ArrowRight,
  CalendarDays,
  ClipboardCheck,
  Cookie,
  Inbox,
  Package,
  Send,
} from "lucide-react";
import { type FormEvent, useState } from "react";
import { SectionHeading } from "~/components/SectionHeading";

const notes = [
  {
    id: "room",
    label: "Room change",
    request: "Can we move Friday’s check-in to another room?",
    field: "New room",
    sample: "the library",
    destination: "Team calendar",
    draft: (detail: string) => `Friday’s check-in is moving to ${detail}.`,
    icon: CalendarDays,
  },
  {
    id: "paper",
    label: "Paper restock",
    request: "The printer needs two more reams of paper.",
    field: "Printer location",
    sample: "the second-floor copy room",
    destination: "Office supplies",
    draft: (detail: string) => `Please deliver two reams of paper to the printer in ${detail}.`,
    icon: Package,
  },
  {
    id: "pretzel",
    label: "Pretzel Day",
    request: "Can someone tell the team when the pretzels are coming?",
    field: "Arrival time",
    sample: "noon",
    destination: "Team bulletin",
    draft: (detail: string) => `Pretzel Day is back. Meet in the lobby at ${detail}. Stanley’s probably in line already.`,
    icon: Cookie,
  },
];

const steps = [
  { label: "Read note", icon: Inbox },
  { label: "Check details", icon: ClipboardCheck },
  { label: "Route note", icon: Send },
];

export function PaperTrail({ revealed }: { revealed: boolean }) {
  const [note, setNote] = useState(notes[0]);
  const [detail, setDetail] = useState(note.sample);
  const [run, setRun] = useState<{ detail: string; revision: number } | null>(null);
  const destination = run?.detail ? note.destination : "Back to sender";

  function pickNote(next: (typeof notes)[number]) {
    setNote(next);
    setDetail(next.sample);
    setRun(null);
  }

  function routeNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRun((previous) => ({ detail: detail.trim(), revision: (previous?.revision ?? 0) + 1 }));
  }

  return (
    <section className="experiment" id="experiment" aria-labelledby="paper-trail-title" data-revealed={revealed} tabIndex={-1}>
      <div className="site-width">
        <SectionHeading id="paper-trail-title">The Paper Trail</SectionHeading>
        <p className="experiment-intro">
          A little experiment in routing office notes. Try sending one with a detail missing and see where it lands.
        </p>

        <div className="paper-trail">
          <form className="paper-trail-form" onSubmit={routeNote}>
            <fieldset>
              <legend>Choose a sample note</legend>
              <div className="paper-trail-options">
                {notes.map((option) => {
                  const { id, label, icon: Icon } = option;
                  return (
                    <label key={id}>
                      <input
                        className="visually-hidden"
                        type="radio"
                        name="sample-note"
                        value={id}
                        checked={note.id === id}
                        onChange={() => pickNote(option)}
                      />
                      <span>
                        <Icon size={16} aria-hidden="true" /> {label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <p className="paper-trail-request">{note.request}</p>
            <label className="paper-trail-detail" htmlFor="note-detail">{note.field}</label>
            <input
              className="paper-trail-input"
              type="text"
              id="note-detail"
              value={detail}
              maxLength={80}
              onChange={(event) => setDetail(event.target.value)}
            />
            <button className="paper-trail-submit" type="submit">
              Route note <ArrowRight size={17} aria-hidden="true" />
            </button>
          </form>

          <div className="paper-trail-output">
            <ol
              className="paper-trail-steps"
              aria-label="Workflow steps"
              role="list"
              data-routed={run !== null}
              key={run?.revision ?? 0}
            >
              {steps.map(({ label, icon: Icon }) => (
                <li key={label}>
                  <span><Icon size={17} aria-hidden="true" /></span>
                  {label}
                </li>
              ))}
            </ol>

            <div className="paper-trail-slip" role="status">
              {run ? (
                <div className="paper-trail-result" key={run.revision}>
                  <p className="paper-trail-stamp">{run.detail ? "Draft ready" : "Needs a detail"}</p>
                  <h3>{destination}</h3>
                  <p>
                    {run.detail
                      ? note.draft(run.detail)
                      : `Before this goes to ${note.destination.toLowerCase()}, add a value for “${note.field}”.`}
                  </p>
                  {run.detail && note.id === "pretzel" && (
                    <a
                      className="paper-trail-cameo"
                      href="https://www.youtube.com/watch?v=Wclm0bykAEE"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      A nod to <cite>The Office</cite>
                      <ArrowRight size={14} aria-hidden="true" />
                    </a>
                  )}
                </div>
              ) : (
                <>
                  <h3>Delivery slip</h3>
                  <p>Route the note to see where it goes and what it says.</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
