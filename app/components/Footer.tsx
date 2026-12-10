import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { SocialHandleList } from "~/components/SocialHandle";
import { SiteShortcuts } from "~/components/SiteShortcuts";
import { ThemeToggle } from "~/components/ThemeToggle";
import { MY_DETAILS, SOCIAL_HANDLE_LIST, SOURCE_URL } from "~/lib/constants";

export function Footer() {
  return (
    <footer className="site-footer" id="contact" aria-labelledby="contact-title">
      <div className="site-width footer-inner">
        <div className="footer-links">
          <div>
            <h2 className="section-heading" id="contact-title">Say hello.</h2>
            <a className="text-link" href={MY_DETAILS.mailTo}>
              {MY_DETAILS.email} <ArrowUpRight aria-hidden="true" size={16} />
            </a>
          </div>
          <div>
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
      </div>
    </footer>
  );
}
