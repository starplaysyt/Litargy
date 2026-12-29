import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { qrcode } from "vite-plugin-qrcode";
// @ts-ignore
import { resolve } from "node:path";

// @ts-ignore
var __dirname = import.meta.dirname;

export default defineConfig({
    plugins: [
        react(),
        qrcode({
            filter: url => url.startsWith('http://172'),
        })
    ],
    server: {
        host: "0.0.0.0",
        allowedHosts: true
    },
    resolve: {
        alias: [
            // Важно: @litargy идет первым, чтобы не конфликтовать с @
            { find: '@litargy', replacement: resolve(__dirname, '../litargy/src') },
            { find: '@', replacement: resolve(__dirname, './src') },
        ]
    }
});