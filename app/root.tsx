import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
} from "react-router";
import type { Route } from "./+types/root";
import stylesheet from "~/styles/app.css?url";
import { Navbar } from "~/components/Navbar";
import { Footer } from "~/components/Footer";
import { SiteScrollRestoration } from "~/components/SiteScrollRestoration";

const themeScript = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t;}catch{}`;
export const links: Route.LinksFunction = () => [
  { rel: "stylesheet", href: stylesheet },
  { rel: "icon", type: "image/png", sizes: "180x180", href: "/favicon.png" },
  { rel: "icon", type: "image/svg+xml", sizes: "any", href: "/favicon.svg" },
  { rel: "apple-touch-icon", sizes: "180x180", href: "/favicon.png" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <Meta />
        <Links />
      </head>
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Navbar />
        <main className="site-main" id="main-content" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <SiteScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  const title = notFound ? "Page not found" : "Something went wrong";

  return (
    <div className="site-width route-error">
      {notFound && <p className="post-date">404</p>}
      <h1>{title}</h1>
      <p>{notFound ? "This page may have moved, or the address may be incorrect." : "Try again, or return to the homepage."}</p>
      <div className="link-group">
        <Link className="text-link" to="/">
          <ArrowLeft aria-hidden="true" size={16} /> Home
        </Link>
        <Link className="text-link" to="/blogs" viewTransition>
          Writing <ArrowRight aria-hidden="true" size={16} />
        </Link>
      </div>
      {import.meta.env.DEV && error instanceof Error && error.stack && (
        <pre className="error-stack"><code>{error.stack}</code></pre>
      )}
    </div>
  );
}
