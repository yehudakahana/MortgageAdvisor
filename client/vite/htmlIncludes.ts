import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

// The landing page ships as one static HTML file (index.html), so search
// engines read it without running JS. Its sections live as partials in
// client/landing/ and are inlined wherever a page has an
// <!-- include:name --> marker. Partials may include other partials.
const MARKER = /<!--\s*include:([\w-]+)\s*-->/g;
const MAX_DEPTH = 4;

function inline(html: string, dir: string, depth = 0): string {
  if (depth > MAX_DEPTH) throw new Error("html-includes: partials nested too deep");
  return html.replace(MARKER, (_, name: string) =>
    inline(fs.readFileSync(path.join(dir, `${name}.html`), "utf8"), dir, depth + 1)
  );
}

export function htmlIncludes(dir: string): Plugin {
  return {
    name: "html-includes",
    transformIndexHtml: { order: "pre", handler: (html) => inline(html, dir) },
    configureServer(server) {
      // Partials are not in the module graph: reload the page when one changes.
      server.watcher.add(dir);
      server.watcher.on("change", (file) => {
        if (file.startsWith(dir)) server.ws.send({ type: "full-reload" });
      });
    },
  };
}
