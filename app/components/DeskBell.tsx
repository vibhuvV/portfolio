import { BellRing } from "lucide-react";
import { useState } from "react";

export function DeskBell() {
  const [rings, setRings] = useState(0);

  return (
    <aside className="desk-bell" aria-labelledby="desk-bell-title">
      <div className="desk-bell-top">
        <div>
          <h2 id="desk-bell-title">Desk bell</h2>
          <p>Ring it twice.</p>
        </div>
        <button type="button" aria-label="Ring the desk bell" onClick={() => setRings((count) => count + 1)}>
          <BellRing key={rings} data-rang={rings > 0} size={23} aria-hidden="true" />
        </button>
      </div>
      <p className="desk-bell-ticket" role="status">
        <span>{rings ? "Ticket 001" : "No ticket yet"}</span>
        {rings > 0 && <> <span>{rings} {rings === 1 ? "ring" : "rings"}</span></>}
      </p>
    </aside>
  );
}
