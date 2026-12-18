// Relative assets keep the same page usable under Wander's /preview/ proxy.
Bun.serve({
  hostname: "127.0.0.1",
  port: Number(process.env.PORT || 5173),
  async fetch(req) {
    const path = new URL(req.url).pathname;
    const headers = { "Cache-Control": "no-store" };
    if (path === "/") return new Response(Bun.file("index.html"), { headers });
    if (path === "/styles.css") return new Response(Bun.file("src/styles.css"), { headers });
    if (path === "/app.js") {
      const result = await Bun.build({
        entrypoints: ["./src/main.tsx"],
        target: "browser",
        format: "iife",
        minify: true,
        define: { "process.env.NODE_ENV": '"production"' },
      });
      if (!result.success) {
        console.error(result.logs);
        return new Response("Build failed", { status: 500 });
      }
      return new Response(result.outputs[0], { headers: { ...headers, "Content-Type": "text/javascript" } });
    }
    return new Response("Not found", { status: 404 });
  },
});
