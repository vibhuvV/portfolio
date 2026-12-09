import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { SocialHandleList } from "~/components/SocialHandle";
import { SiteShortcuts } from "~/components/SiteShortcuts";
import { ThemeToggle } from "~/components/ThemeToggle";
import { MY_DETAILS, SOCIAL_HANDLE_LIST, SOURCE_URL } from "~/lib/constants";

export function Footer() {
  return (
    <footer className="site-width site-footer" id="contact">
      <div className="footer-links">
        <SocialHandleList socialsList={SOCIAL_HANDLE_LIST} />
        <div className="link-group">
          <a className="text-link" href={MY_DETAILS.resumeUrl}>
            Résumé <ArrowUpRight aria-hidden="true" size={15} />
          </a>
          <Link className="text-link" to="/blogs/build-ssg-blog" viewTransition>
            How I publish this site
          </Link>
        </div>
      </div>
      <div className="footer-utilities">
        <div className="link-group">
          <a className="text-link" href={SOURCE_URL}>
            View site source <ArrowUpRight aria-hidden="true" size={15} />
          </a>
          <SiteShortcuts />
        </div>
        <ThemeToggle />
      </div>
    </footer>
  );
}
