import type { Route } from "./+types/blogs";
import { BlogPost } from "~/components/BlogPost";
import { MY_DETAILS } from "~/lib/constants";
import { buildMeta } from "~/lib/seo";
import { getBlogsMetadataList } from "~/lib/services.server";

export function meta() {
  return buildMeta({
    title: `Writing | ${MY_DETAILS.name}`,
    description:
      "Articles on React, CSS, web performance, and building for the web by Vaibhav Verma.",
    path: "/blogs",
  });
}

export async function loader() {
  const blogs = await getBlogsMetadataList();
  return { blogs };
}

export default function BlogIndex({ loaderData }: Route.ComponentProps) {
  const { blogs } = loaderData;

  return (
    <>
      <header className="writing-header">
        <div>
          <h1>Writing</h1>
          <p>Notes on React, CSS, web performance, and what I learn building for the web.</p>
        </div>
        <p className="writing-count">{blogs.length} {blogs.length === 1 ? "article" : "articles"}</p>
      </header>

      <div className="post-list writing-index">
        {blogs.map((blog) => (
          <BlogPost
            key={blog.name}
            title={blog.attributes.title}
            date={blog.attributes.datetime}
            excerpt={blog.attributes.description}
            link={`/blogs/${blog.name}`}
          />
        ))}
        {blogs.length === 0 && <p className="empty-state">No articles published yet.</p>}
      </div>
    </>
  );
}
