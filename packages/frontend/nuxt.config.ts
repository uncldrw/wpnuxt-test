import { defineNuxtConfig } from "nuxt/config";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ["@wpnuxt/core"],

  wpNuxt: {
    wordpressUrl: process.env.WPNUXT_WORDPRESS_URL || "http://localhost:8080",
    graphqlEndpoint: "/graphql",
    downloadSchema: true,
    replaceLinks: true,
    debug: false,
    cache: {
      enabled: true,
      maxAge: 60 * 5,
      swr: true,
    },
  },

  devtools: { enabled: true },

  typescript: {
    strict: true,
    typeCheck: false,
  },

  runtimeConfig: {
    public: {
      wordpressUrl: process.env.WPNUXT_WORDPRESS_URL || "http://localhost:8080",
    },
  },
});
