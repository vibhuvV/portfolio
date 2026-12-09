import { useInsertionEffect, useRef } from "react";
import { ScrollRestoration, useLocation, useNavigationType } from "react-router";

export function SiteScrollRestoration() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const previous = useRef(location);

  useInsertionEffect(() => {
    const samePage = previous.current.pathname === location.pathname &&
      previous.current.search === location.search;
    previous.current = location;

    if (!samePage || navigationType === "POP" || !location.hash || location.hash === "#main-content") return;

    // Arm smooth scrolling before React Router restores the fragment in its layout effect.
    const root = document.documentElement;
    root.setAttribute("data-scroll-to-fragment", "");
    const frame = requestAnimationFrame(() => root.removeAttribute("data-scroll-to-fragment"));

    return () => {
      cancelAnimationFrame(frame);
      root.removeAttribute("data-scroll-to-fragment");
    };
  }, [location, navigationType]);

  return <ScrollRestoration />;
}
