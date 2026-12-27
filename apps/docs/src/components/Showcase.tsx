import React, { useEffect, useState } from "react";

/**
 * The landing page's wall of cards: one see-through frame with many real registry items (the
 * preview app's ?showcase page) that follows the site's light or dark mode and fades out below.
 */
export function Showcase() {
  // Unknown while prerendering, so the frame waits for the browser instead of loading twice.
  const [scheme, setScheme] = useState<"light" | "dark" | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Follows the site's light/dark switch.
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setScheme(root.classList.contains("dark") ? "dark" : "light");
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => setLoaded(false), [scheme]);

  return (
    <div className="h-[46rem] [mask-image:linear-gradient(black_62%,transparent)] lg:h-[60rem]">
      {scheme && (
        <iframe
          key={scheme}
          src={`/preview/index.html?showcase&scheme=${scheme}`}
          title="Example screens built with Nativra components"
          loading="lazy"
          onLoad={() => setLoaded(true)}
          className="h-full w-full border-0"
          style={{ opacity: loaded ? 1 : 0, transition: "opacity 150ms" }}
        />
      )}
    </div>
  );
}
