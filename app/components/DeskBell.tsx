import { ArrowDown, BellRing } from "lucide-react";

interface DeskBellProps {
  rings: number;
  open: boolean;
  onPress: () => void;
}

export function DeskBell({ rings, open, onPress }: DeskBellProps) {
  return (
    <span className="desk-bell">
      <button type="button" aria-controls="experiment" aria-expanded={open} onClick={onPress}>
        {open ? (
          <><ArrowDown aria-hidden="true" size={16} /> The Paper Trail</>
        ) : (
          <>
            <BellRing key={rings} data-rang={rings > 0} size={16} aria-hidden="true" />
            {rings === 0 ? "Desk bell" : "Ring again"}
          </>
        )}
      </button>
      <span className="visually-hidden" role="status">
        {!open && rings === 1 && "One ring. Ring again."}
      </span>
    </span>
  );
}
