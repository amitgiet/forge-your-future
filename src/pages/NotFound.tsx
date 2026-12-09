import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);

    let robots = document.head.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.setAttribute("name", "robots");
      document.head.appendChild(robots);
    }
    const previous = robots.getAttribute("content");
    robots.setAttribute("content", "noindex, follow");
    return () => {
      if (previous) robots?.setAttribute("content", previous);
    };
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted md:min-h-dvh md:bg-background md:px-6">
      <div className="text-center md:bg-card md:border md:border-border md:rounded-[20px] md:shadow-sm md:px-10 md:py-12 md:max-w-md md:w-full">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">Oops! Page not found</p>
        <a href="/" className="text-primary underline hover:text-primary/90 md:inline-flex md:items-center md:justify-center md:rounded-xl md:bg-primary md:px-6 md:py-2.5 md:text-sm md:font-semibold md:text-primary-foreground md:no-underline md:hover:bg-primary/90 md:focus-visible:outline-none md:focus-visible:ring-2 md:focus-visible:ring-ring">
          Return to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
