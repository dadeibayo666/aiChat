import { defineConfig } from "vite";
import path from "path";

// Build main (Electron) as an ES module. Mark Node/Electron builtins external so
// Vite/Rollup won't bundle them into CJS `require()` calls.
export default defineConfig({
  build: {
    outDir: ".vite/build",
    emptyOutDir: false,
    target: "esnext",
    lib: {
      entry: path.resolve(__dirname, "src/main.ts"),
      formats: ["es"],
      // produce `main.js` which will be an ES module
      fileName: () => "main.js",
    },
    rollupOptions: {
      // Keep Electron and Node builtins external so they are not bundled.
      external: [
        "@baiducloud/qianfan",
        "electron",
        "fs",
        "node:fs",
        "fs/promises",
        "node:fs/promises",
        "path",
        "node:path",
        "url",
        "node:url",
        "child_process",
        "node:child_process",
        "os",
        "node:os",
        "crypto",
        "node:crypto",
        "util",
        "node:util",
        "tty",
        "node:tty",
        "net",
        "node:net",
      ],
      output: {
        format: "es",
        entryFileNames: "main.js",
      },
    },
  },
});
