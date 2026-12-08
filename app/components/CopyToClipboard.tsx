import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

type CopyStatus = "idle" | "copied" | "failed";

export function CopyClipboardButton({ content }: { content: string }) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timeout.current);
    };
  }, []);

  async function copy() {
    let next: CopyStatus;
    try {
      await navigator.clipboard.writeText(content);
      next = "copied";
    } catch {
      next = "failed";
    }
    if (!mounted.current) return;
    clearTimeout(timeout.current);
    setStatus(next);
    timeout.current = setTimeout(() => setStatus("idle"), 2500);
  }

  return (
    <>
      <button className="copy-button" type="button" onClick={copy} aria-label="Copy code">
        {status === "copied" ? <Check aria-hidden="true" size={15} /> : <Copy aria-hidden="true" size={15} />}
        {status === "copied" ? "Copied" : status === "failed" ? "Try again" : "Copy code"}
      </button>
      <span className="visually-hidden" role="status">
        {status === "copied" ? "Code copied" : status === "failed" ? "Could not copy code" : ""}
      </span>
    </>
  );
}
