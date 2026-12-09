import { ArrowRight, ArrowUpRight, Keyboard, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { SectionLink } from "~/components/SectionLink";
import { MY_DETAILS, SOURCE_URL } from "~/lib/constants";

export function SiteShortcuts() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
    if (import.meta.env.PROD) console.info("Curious how this site is built?", SOURCE_URL);

    function handleShortcut(event: KeyboardEvent) {
      if (
        event.defaultPrevented || event.repeat || !event.altKey ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.code !== "KeyK" ||
        !(event.target instanceof Element) ||
        event.target.closest("input, textarea, select, [contenteditable], dialog")
      ) {
        return;
      }

      event.preventDefault();
      dialog.current?.showModal();
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  return (
    <>
      {ready && (
        <button
          type="button"
          className="shortcuts-trigger"
          aria-haspopup="dialog"
          aria-keyshortcuts="Alt+K"
          onClick={() => dialog.current?.showModal()}
        >
          <Keyboard aria-hidden="true" size={16} /> Shortcuts
        </button>
      )}
      <dialog className="shortcuts-dialog" ref={dialog} aria-labelledby="shortcuts-title">
        <header>
          <h2 id="shortcuts-title">Shortcuts</h2>
          <form method="dialog">
            <button aria-label="Close shortcuts" autoFocus>
              <X aria-hidden="true" size={20} />
            </button>
          </form>
        </header>
        <ul role="list">
          <li>
            <SectionLink pathname="/" hash="#experience" onClick={() => dialog.current?.close()}>
              Experience <ArrowRight aria-hidden="true" size={16} />
            </SectionLink>
          </li>
          <li>
            <Link to="/blogs" viewTransition onClick={() => dialog.current?.close()}>
              Writing <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </li>
          <li><a href={MY_DETAILS.resumeUrl}>Résumé <ArrowUpRight aria-hidden="true" size={16} /></a></li>
          <li><a href={SOURCE_URL}>View source <ArrowUpRight aria-hidden="true" size={16} /></a></li>
        </ul>
        <p><kbd>Alt</kbd> + <kbd>K</kbd> to open from anywhere on this site.</p>
      </dialog>
    </>
  );
}
