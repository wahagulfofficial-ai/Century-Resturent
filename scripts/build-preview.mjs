// Builds preview/dist/index.html: one self-contained file with the homepage and
// menu (English and Arabic), for sharing the design without a server.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const dist = resolve(root, "preview/dist");
mkdirSync(dist, { recursive: true });

execFileSync("npx", ["tailwindcss", "-i", "src/app/globals.css", "-o", "preview/dist/app.css", "--minify"], { cwd: root, stdio: "inherit" });

const result = await build({
  entryPoints: [resolve(root, "preview/main.tsx")],
  bundle: true,
  minify: true,
  write: false,
  format: "iife",
  target: "es2020",
  jsx: "automatic",
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.NEXT_PUBLIC_WHATSAPP_NUMBER": JSON.stringify(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? ""),
    "process.env.NEXT_PUBLIC_DELIVERY_FEE": JSON.stringify(process.env.NEXT_PUBLIC_DELIVERY_FEE ?? ""),
  },
  alias: { "next/link": resolve(root, "preview/next-link-shim.tsx"), "next/image": resolve(root, "preview/next-image-shim.tsx"), "@": resolve(root, "src") },
  logLevel: "warning",
});

// Inline every /images/... file as a data URI so the preview is one file.
const js = result.outputFiles[0].text
  .replace(/"\/images\/([\w.-]+\.jpg)"/g, (_, name) => {
    const b64 = readFileSync(resolve(root, "public/images", name)).toString("base64");
    return `"data:image/jpeg;base64,${b64}"`;
  })
  .replace(/<\/script/gi, "<\\/script");
const css = readFileSync(resolve(dist, "app.css"), "utf8");

const html = `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<title>Century Restaurant</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap" rel="stylesheet" />
<style>:root{--font-display:"Playfair Display";--font-body:"Inter";--font-arabic:"IBM Plex Sans Arabic";color-scheme:light}body{background:#FBF6EE}</style>
<style>${css}</style>
</head>
<body>
<div id="root"></div>
<script>${js}</script>
</body>
</html>
`;
writeFileSync(resolve(dist, "index.html"), html);
console.log(`preview/dist/index.html written (${(html.length / 1024).toFixed(0)} KB)`);
