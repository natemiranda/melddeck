/* emits dist/melddeck-share.html — the whole deck in one file friends can
   double-click. rubberband glue + wasm ride along as base64 so keylock
   sounds identical to the app. library/goes-with stay app-only. */
"use strict";
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "renderer", "melddeck2.html"), "utf8");
const dist = path.join(root, "node_modules", "rubberband-wasm", "dist");
const glue = fs.readFileSync(path.join(dist, "index.esm.js"));
const wasm = fs.readFileSync(path.join(dist, "rubberband.wasm"));

const embed =
  "<script>window.MELD_EMBED={glue:\"" + glue.toString("base64") +
  "\",wasm:\"" + wasm.toString("base64") + "\"};</script>\n";

const out = html.replace("</html>", embed + "</html>");
if (out === html) throw new Error("could not find </html> to inject into");

fs.mkdirSync(path.join(root, "dist"), { recursive: true });
const outPath = path.join(root, "dist", "melddeck-share.html");
fs.writeFileSync(outPath, out);
console.log("wrote", outPath, "·", (fs.statSync(outPath).size / 1024).toFixed(0) + "kb");
