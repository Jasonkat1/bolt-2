import { useEffect } from "react";
import { Link, useLocation } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { setRouteSEO } from "@/utils/setRouteSEO";

const BASE_URL = "https://www.aminofuellabs.com";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname.replace(/\/+$/, "") || "/";
    setRouteSEO({
      title: "404 - Page Not Found | Amino Fuel Labs",
      description: "The requested Amino Fuel Labs page could not be found.",
      canonical: `${BASE_URL}${path}`,
      robots: "noindex, follow",
    });

    // Signal a true 404 to crawlers/prerenderers that read status hints.
    let statusTag = document.head.querySelector('meta[name="prerender-status-code"]');
    if (!statusTag) {
      statusTag = document.createElement("meta");
      statusTag.setAttribute("name", "prerender-status-code");
      document.head.appendChild(statusTag);
    }
    statusTag.setAttribute("content", "404");

    return () => {
      document.head.querySelector('meta[name="prerender-status-code"]')?.remove();
    };
  }, [location.pathname]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="text-center max-w-lg">
        <p className="text-sm font-mono text-primary mb-4">ERROR 404</p>
        <h1 className="text-5xl md:text-7xl font-display mb-4 text-foreground">
          Page Not Found
        </h1>
        <p className="text-muted-foreground mb-8 text-lg">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild size="lg">
            <Link to="/">Return to Homepage</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link to="/research-peptides-for-sale">Browse Peptides</Link>
          </Button>
        </div>
      </div>
    </main>
  );
};

export default NotFound;
