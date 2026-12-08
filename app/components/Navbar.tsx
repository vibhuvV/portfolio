import { ArrowUpRight } from "lucide-react";
import { Link, NavLink } from "react-router";
import { MY_DETAILS } from "~/lib/constants";
import { ThemeToggle } from "~/components/ThemeToggle";
import mark from "~/assets/favicon.svg?url";

export function Navbar() {
  return (
    <header className="site-header">
      <div className="site-width header-inner">
        <Link to="/" viewTransition className="wordmark" aria-label={`${MY_DETAILS.name} — Home`}>
          <img className="wordmark-mark" src={mark} alt="" width={36} height={36} />
          <span className="wordmark-name">{MY_DETAILS.name}</span>
        </Link>
        <nav className="header-nav" aria-label="Main navigation">
          <NavLink to="/blogs" viewTransition>Writing</NavLink>
          <a href={MY_DETAILS.resumeUrl}>
            Résumé <ArrowUpRight aria-hidden="true" size={14} />
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
