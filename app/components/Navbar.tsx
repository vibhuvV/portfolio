import { Link, NavLink } from "react-router";
import { SectionLink } from "~/components/SectionLink";
import { MY_DETAILS } from "~/lib/constants";

export function Navbar() {
  return (
    <header className="site-header">
      <div className="site-width header-inner">
        <Link to="/" viewTransition className="wordmark" aria-label={`${MY_DETAILS.name} — Home`}>
          {MY_DETAILS.name}
        </Link>
        <nav className="header-nav" aria-label="Main navigation">
          <SectionLink pathname="/" hash="#experience">Career</SectionLink>
          <SectionLink pathname="/" hash="#experiment">Experiment</SectionLink>
          <NavLink to="/blogs" viewTransition prefetch="intent">Writing</NavLink>
          <SectionLink hash="#contact">Contact</SectionLink>
        </nav>
      </div>
    </header>
  );
}
