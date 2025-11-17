//import adapter from "@sveltejs/adapter-static";
import adapter from "amplify-adapter";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: vitePreprocess(),
  kit: {
    adapter: adapter({
      pages: "dist",
      assets: "dist",
      fallback: "index.html",
      precompress: false,
      strict: false
    })
  },
  
  // Disable accessibility warnings. Reason: This is a site for me and me alone.
  onwarn: (warning, handler) => {
    if (warning.code.includes("a11y")) return;
    handler(warning);
  },
};

export default config;

