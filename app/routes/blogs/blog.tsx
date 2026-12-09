import { ArrowLeft, ArrowRight } from "lucide-react";
import { data, isRouteErrorResponse, Link } from "react-router";
import type { Route } from "./+types/blog";
import MarkdownParser from "~/components/MarkdownParser";
import { StructuredData } from "~/components/StructuredData";
import { MY_DETAILS } from "~/lib/constants";
import { articleJsonLd, buildMeta } from "~/lib/seo";
import { getBlogsMetadataList } from "~/lib/services.server";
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
  let content;
  try {
    content = await readPost(params.blogId);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    throw data("No blog found", { status: 404 });
  }

  const parsed = getBlogMetadataAndBody(content);
  const readingTime = Math.max(1, Math.round(parsed.body.trim().split(/\s+/).length / 200));
  const posts = await getBlogsMetadataList();
  const position = posts.findIndex((post) => post.name === params.blogId);
  const next = position >= 0 ? posts[position + 1] : undefined;

  return { ...parsed, readingTime, next };
}

export default function BlogArticle({ loaderData, params }: Route.ComponentProps) {
  const { title, description, datetime } = loaderData.attributes;

  return (
    <article className="site-width article-page">
      <StructuredData data={articleJsonLd({
        title,
        description,
        path: `/blogs/${params.blogId}`,
        published: datetime,
      })} />
      <div className="reading-progress" aria-hidden="true" />
      <header className="article-header">
        <Link className="text-link" to="/blogs" viewTransition prefetch="intent">
          <ArrowLeft aria-hidden="true" size={16} /> All articles
        </Link>
        <h1>{title}</h1>
        <div className="article-meta">
          <Link to="/" rel="author" viewTransition>{MY_DETAILS.name}</Link>
          <time dateTime={datetime}>{formatDate(datetime)}</time>
          <span>{loaderData.readingTime} min read</span>
        </div>
        <p className="article-description">{description}</p>
      </header>
      <MarkdownParser markdown={loaderData.body} />
      <footer className="article-footer">
        {loaderData.next ? (
          <div className="article-next">
            <h2>Keep reading</h2>
            <Link to={`/blogs/${loaderData.next.name}`} viewTransition prefetch="intent">
              <span>{loaderData.next.attributes.title}</span>
              <ArrowRight aria-hidden="true" size={21} />
            </Link>
          </div>
        ) : (
          <Link className="text-link" to="/blogs" viewTransition prefetch="intent">
            All articles <ArrowRight aria-hidden="true" size={16} />
          </Link>
        )}
      </footer>
    </article>
  );
}
