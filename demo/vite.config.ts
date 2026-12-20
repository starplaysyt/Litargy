import react from "@vitejs/plugin-react";
import {defineConfig} from "vite";
import {qrcode} from "vite-plugin-qrcode"

export default defineConfig({
    plugins: [react(),
        qrcode({
            filter: url => url.startsWith('http://172'),
        })],
    server: {
        host: "0.0.0.0",
        allowedHosts: true
    }
});
