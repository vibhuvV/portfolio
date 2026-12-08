import { ArrowUpRight } from "lucide-react";

interface SocialHandle {
  link: string;
  title: string;
}

export function SocialHandleList({ socialsList }: { socialsList: SocialHandle[] }) {
  return (
    <ul className="link-group contact-links" role="list">
      {socialsList.map(({ link, title }) => (
        <li key={title}>
          <a className="text-link" href={link}>
            {title} <ArrowUpRight aria-hidden="true" size={15} />
          </a>
        </li>
      ))}
    </ul>
  );
}
