import ReactMarkdown from "react-markdown";
import { Link } from "react-router";
import { CodeBlock } from "./CodeBlock";

export default function MarkdownParser({ markdown }: { markdown: string }) {
  return (
    <div className="prose">
      <ReactMarkdown
        components={{
          h1({ node, ...props }) {
            return <h2 {...props} />;
          },
          pre({ children }) {
            return <CodeBlock>{children}</CodeBlock>;
          },
          a({ node, href, ...props }) {
            const pathname = href?.split(/[?#]/, 1)[0] ?? "";
            const isBlogRoute = /^\/blogs(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?\/?$/.test(pathname);

            if (href && (pathname === "/" || isBlogRoute)) {
              return <Link {...props} to={href} viewTransition />;
            }

            return <a {...props} href={href} />;
          },
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
