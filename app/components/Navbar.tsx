import { Link, NavLink } from "react-router";
import { SectionLink } from "~/components/SectionLink";
import { MY_DETAILS } from "~/lib/constants";

export function Navbar() {
  return (
    <header className="site-header">
      <div className="site-width header-inner">
        <Link to="/" viewTransition className="wordmark" aria-label={`${MY_DETAILS.name} — Home`}>
          <img className="wordmark-icon" src="/favicon.svg" alt="" width={30} height={30} />
          {MY_DETAILS.name}
        </Link>
        <nav className="header-nav" aria-label="Main navigation">
          <NavLink to="/blogs" viewTransition prefetch="intent">Writing</NavLink>
          <SectionLink pathname="/" hash="#experience">Work</SectionLink>
          <SectionLink hash="#contact">Contact</SectionLink>
        </nav>
      </div>
    </header>
  );
}
