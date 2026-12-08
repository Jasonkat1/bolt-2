import { Helmet } from "@/lib/helmet-compat";
import { useLocation } from "@/lib/router-compat";

const PRIMARY_ORIGIN = "https://www.aminofuellabs.com";

export function PageSEO({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  const { pathname } = useLocation();
  const canonicalPath =
    pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const canonicalUrl = `${PRIMARY_ORIGIN}${canonicalPath}`;

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
    </Helmet>
  );
}

export default PageSEO;