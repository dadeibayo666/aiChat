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
        "electron",
        "electron-squirrel-startup",
        "fs",
        "path",
        "node:path",
        "url",
        "node:url",
        "child_process",
        "util",
        "tty",
        "net",
      ],
      output: {
        format: "es",
        entryFileNames: "main.js",
      },
    },
  },
});
