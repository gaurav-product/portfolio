import { isImmersive } from "~/lib/immersive";
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, Link, useLocation } from "react-router";
import type { Route } from "./+types/root";
import "./app.css";
import { Header, MENU_EARLY_SCRIPT } from "./components/Header";
import { Footer } from "./components/Footer";
import { SearchProvider } from "./components/Search";
import { Container } from "./components/ui";
import { asset } from "./lib/meta";
import { GuideRoot, OZ_EARLY_SCRIPT } from "./guide/GuideRoot";
import { Transitions } from "./interaction/Transitions";
import { IntroGate, INTRO_HEAD_SCRIPT } from "./components/IntroGate";
import { INTRO_FILM_ENABLED } from "./content/flags";
import { THEME_COLOR, THEME_EARLY_SCRIPT } from "./lib/theme";
import { Backdrop } from "./components/Backdrop";
import { SafeScrollRestoration } from "./lib/SafeScrollRestoration";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: asset("/favicon.svg"), type: "image/svg+xml" },
  { rel: "icon", href: asset("/icon-192.png"), type: "image/png", sizes: "192x192" },
  { rel: "apple-touch-icon", href: asset("/apple-touch-icon.png") },
  { rel: "manifest", href: asset("/manifest.webmanifest") },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    // data-theme is set by the first script, before React: the server can't know the visitor's choice
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content={THEME_COLOR.light} suppressHydrationWarning />
        {/* light or dark, decided and painted before the stylesheet arrives: no white flash */}
        <script dangerouslySetInnerHTML={{ __html: THEME_EARLY_SCRIPT }} />
        <style>{`html{background:${THEME_COLOR.light}}html[data-theme="dark"]{background:${THEME_COLOR.dark}}`}</style>
        <meta name="author" content="Gaurav Singh" />
        <Meta />
        {/* old addresses (prerendered redirect pages): carry the query string and hash to the new address before the meta refresh fires */}
        <script dangerouslySetInnerHTML={{ __html: KEEP_QUERY }} />
        {/* before first paint: decide whether this visit opens with the full-screen introduction (IntroGate) */}
        {INTRO_FILM_ENABLED && <script dangerouslySetInnerHTML={{ __html: INTRO_HEAD_SCRIPT }} />}
        {/* "More" taps made before hydration are kept, not lost (Header) */}
        <script dangerouslySetInnerHTML={{ __html: MENU_EARLY_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: OZ_EARLY_SCRIPT }} />
        <Links />
      </head>
      <body>
        {INTRO_FILM_ENABLED && <IntroGate />}
        {children}
        <SafeScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

const KEEP_QUERY = `(function(){var m=document.querySelector('meta[http-equiv="refresh"]');if(!m||!(location.search||location.hash))return;var u=(m.getAttribute("content")||"").split("url=")[1];if(!u)return;var p=u.split("#");var s=location.search;location.replace(p[0]+(s?(p[0].indexOf("?")<0?s:"&"+s.slice(1)):"")+(location.hash||(p[1]?"#"+p[1]:"")));})()`;

export default function App() {
  // the 3D Earth and the 3D worlds are full-screen cinematic modes with their own top bar (and an Exit)
  const immersive = isImmersive(useLocation().pathname);
  return (
    <SearchProvider>
      <a href="#main" className="skip-link">Skip to content</a>
      {/* Oz wraps every page: a page can show him docked (the Ask page) and share the one conversation */}
      <GuideRoot>
        {!immersive && <Backdrop />}
        {!immersive && <Header />}
        <div className={immersive ? "old-3d" : "page-body"}>
          <main id="main" tabIndex={-1} className="outline-none">
            <Outlet />
          </main>
          {!immersive && <Footer />}
        </div>
      </GuideRoot>
      {/* custom cursor off (2027 brief): the native cursor is calmer and needs no justification */}
      <Transitions />
    </SearchProvider>
  );
}

/** The shell for addresses that were not prerendered (404.html on a static host). Every real page is
 *  prerendered, so this is only seen for unknown links: it gives them a title and readable content
 *  before (or without) JavaScript, and the app replaces it with the 404 route once it loads. */
export function HydrateFallback() {
  return (
    <Container className="py-24">
      <title>Gaurav.OS</title>
      <p className="eyebrow mb-3">Gaurav.OS</p>
      <p className="text-2xl font-bold">Loading…</p>
      <p className="mt-4 text-muted">If this page does not load, the link may be out of date.</p>
      <a href={asset("/")} className="mt-8 inline-block underline underline-offset-4">Go to the homepage</a>
    </Container>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let title = "Something went wrong";
  let detail = "An unexpected error occurred. The page has been left as it was.";
  if (isRouteErrorResponse(error)) {
    title = error.status === 404 ? "Page not found" : `Error ${error.status}`;
    detail = error.status === 404 ? "That page does not exist." : error.statusText || detail;
  }
  return (
    <Container className="py-24">
      <p className="eyebrow mb-3">Gaurav.OS</p>
      <h1 className="text-4xl font-bold">{title}</h1>
      <p className="mt-4 text-muted">{detail}</p>
      <Link to="/" className="mt-8 inline-block underline underline-offset-4">Return home</Link>
    </Container>
  );
}
