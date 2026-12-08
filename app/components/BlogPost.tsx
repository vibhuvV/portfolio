import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { formatDate } from "~/lib/utils";

interface BlogPostProps {
  title: string;
  date: string;
  excerpt: string;
  link: string;
  heading?: "h2" | "h3";
}

export function BlogPost({ title, date, excerpt, link, heading: Heading = "h2" }: BlogPostProps) {
  const [day, year] = formatDate(date).split(", ");

  return (
    <article className="post-row">
      <time className="post-date" dateTime={date}>
        <span>{day}</span>{year && <> <span>{year}</span></>}
      </time>
      <div className="post-preview">
        <Heading className="post-title">
          <Link to={link} viewTransition prefetch="intent">
            <span>{title}</span>
            <ArrowRight aria-hidden="true" size={20} />
          </Link>
        </Heading>
        <p>{excerpt}</p>
      </div>
    </article>
  );
}
