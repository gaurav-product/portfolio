import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { MOVED } from "~/content/moved";
import { BASE, SITE_URL, pagePath } from "~/lib/meta";
import NotFound from "./not-found";
import { withQuery } from "~/lib/with-query";

/** A page that merged into another: client navigation when the app runs, a meta refresh without JavaScript
 *  (root.tsx carries the query string and hash over before it fires), a canonical link, and noindex. */
const target = (pathname: string) => MOVED[pathname.replace(/\/+$/, "") || "/"];

export const meta = ({ location }: { location: { pathname: string } }) => {
  const to = target(location.pathname);
  return [
    { title: "Moved · Gaurav.OS" },
    { name: "robots", content: "noindex" },
    ...(to ? [{ httpEquiv: "refresh", content: `0; url=${BASE}${to}` }] : []),
    ...(to && SITE_URL ? [{ tagName: "link", rel: "canonical", href: SITE_URL + pagePath(to.split("#")[0]) }] : []),
  ];
};

export default function Moved() {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const to = target(pathname);
  useEffect(() => { if (to) navigate(withQuery(to, search, hash), { replace: true }); }, [to, search, hash, navigate]);
  if (!to) return <NotFound />;
  return (
    <div className="grid min-h-[60svh] place-items-center p-6 text-center" data-testid="moved">
      <div>
        <h1 className="text-section">This page has moved. Here's the new one.</h1>
        <p className="mt-3 text-muted"><Link to={to} className="underline underline-offset-4">Continue to the new page</Link></p>
      </div>
    </div>
  );
}
