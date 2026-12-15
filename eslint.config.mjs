import { defineConfig } from "eslint/config";
import next from "eslint-config-next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig([
    // Third-party runtime files copied from node_modules by scripts/copy-vendor.mjs.
    { ignores: ["public/vendor/**"] },
    {
        extends: [...next],
    },
]);
