import { ArrowUpRight } from "lucide-react";
import { SocialHandleList } from "~/components/SocialHandle";
import { SiteShortcuts } from "~/components/SiteShortcuts";
import { MY_DETAILS, SOCIAL_HANDLE_LIST, SOURCE_URL } from "~/lib/constants";

export function Footer() {
  return (
    <footer className="site-width site-footer" id="contact">
      <div>
        <p className="footer-title">Get in touch</p>
        <p className="footer-name">{MY_DETAILS.name}</p>
      </div>
      <SocialHandleList socialsList={SOCIAL_HANDLE_LIST} />
      <div className="footer-utilities">
        <a className="text-link" href={SOURCE_URL}>
          View site source <ArrowUpRight aria-hidden="true" size={15} />
        </a>
        <SiteShortcuts />
      </div>
    </footer>
  );
}
