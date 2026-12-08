import { ArrowLeft, ArrowRight } from "lucide-react";
import { data, isRouteErrorResponse, Link } from "react-router";
import type { Route } from "./+types/blog";
import MarkdownParser from "~/components/MarkdownParser";
import { StructuredData } from "~/components/StructuredData";
import { MY_DETAILS } from "~/lib/constants";
import { articleJsonLd, buildMeta } from "~/lib/seo";
import { formatDate } from "~/lib/utils";
import { getBlogMetadataAndBody, readPost } from "~/lib/utils.server";
import stylesUrl from "~/styles/code-theme.css?url";

export function links() {
  return [{ rel: "stylesheet", href: stylesUrl }];
}

export function meta({ data, params, error }: Route.MetaArgs) {
  if (!data) {
    const message = isRouteErrorResponse(error) && error.status === 404
      ? "Page not found"
      : "Article unavailable";
    return [
      { title: `${message} | ${MY_DETAILS.name}` },
      { name: "robots", content: "noindex" },
    ];
  }
  return buildMeta({
    title: `${data.attributes.title} | ${MY_DETAILS.name}`,
    description: data.attributes.description,
    path: `/blogs/${params.blogId}`,
    published: data.attributes.datetime,
  });
}

export async function loader({ params }: Route.LoaderArgs) {
  try {
    const content = await readPost(params.blogId);
    const parsed = await getBlogMetadataAndBody(content);
    const wordCount = parsed.body.trim().split(/\s+/).length;
    const readingTime = Math.max(1, Math.round(wordCount / 200));

    return { ...parsed, readingTime };
  } catch {
    throw data("No blog found", { status: 404 });
  }
}

export default function BlogArticle({ loaderData, params }: Route.ComponentProps) {
  const { title, description, datetime } = loaderData.attributes;

  return (
    <article className="article-page">
      <StructuredData data={articleJsonLd({
        title,
        description,
        path: `/blogs/${params.blogId}`,
        published: datetime,
      })} />
      <div className="reading-progress" aria-hidden="true" />
      <header className="article-header">
        <Link className="text-link" to="/blogs" viewTransition>
          <ArrowLeft aria-hidden="true" size={16} /> All articles
        </Link>
        <h1>{title}</h1>
        <div className="article-meta">
          <span>{MY_DETAILS.name}</span>
          <time dateTime={datetime}>{formatDate(datetime)}</time>
          <span>{loaderData.readingTime} min read</span>
        </div>
      </header>
      <MarkdownParser markdown={loaderData.body} />
      <footer className="article-footer">
        <Link className="text-link" to="/blogs" viewTransition>
          More writing <ArrowRight aria-hidden="true" size={16} />
        </Link>
      </footer>
    </article>
  );
}
