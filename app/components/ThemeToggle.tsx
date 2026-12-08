import { useEffect, useState } from "react";
import { ChevronDown, SunMoon } from "lucide-react";

type ThemeChoice = "system" | "light" | "dark";

export function ThemeToggle() {
  const [choice, setChoice] = useState<ThemeChoice>("system");

  useEffect(() => {
    const active = document.documentElement.dataset.theme;
    setChoice(active === "light" || active === "dark" ? active : "system");
  }, []);

  function chooseTheme(next: ThemeChoice) {
    setChoice(next);
    if (next === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = next;

    try {
      if (next === "system") localStorage.removeItem("theme");
      else localStorage.setItem("theme", next);
    } catch {
      // The choice still applies to this document if storage is unavailable.
    }
  }

  return (
    <label className="theme-control" title="Color theme">
      <span className="visually-hidden">Color theme</span>
      <SunMoon className="theme-icon" aria-hidden="true" size={14} />
      <select value={choice} onChange={(event) => chooseTheme(event.target.value as ThemeChoice)}>
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
      <ChevronDown aria-hidden="true" size={13} />
    </label>
  );
}
