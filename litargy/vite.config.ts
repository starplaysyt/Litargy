// @ts-ignore
import { cpSync, mkdirSync } from "node:fs";
// @ts-ignore
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";

// @ts-ignore
var __dirname = import.meta.dirname;

const copyStylesPlugin = () => ({
    name: "copy-litargy-styles",
    closeBundle() {
        // @ts-ignore
        const srcStyles = resolve(__dirname, "src/styles");
        // @ts-ignore
        const distStyles = resolve(__dirname, "dist/styles");
        mkdirSync(distStyles, { recursive: true });
        cpSync(srcStyles, distStyles, { recursive: true });
    }
});

export default defineConfig({
    plugins: [
        react(),
        dts({
            include: ["src"],
            insertTypesEntry: true
        }),
        copyStylesPlugin()
    ],
    build: {
        lib: {
            entry: resolve(__dirname, "src/index.ts"),
            name: "Litargy",
            formats: ["es", "cjs"],
            fileName: (format) => (format === "es" ? "litargy.js" : "litargy.cjs"),
            cssFileName: "style"
        },
        rollupOptions: {
            external: ["react", "react-dom", "react/jsx-runtime", "react-router-dom", "clsx"]
        }
    },
    resolve: {
        alias: [
            { find: '@litargy', replacement: resolve(__dirname, './src') }
        ]
    }
});