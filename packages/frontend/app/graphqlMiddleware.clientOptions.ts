import { defineGraphqlClientOptions } from "@wpnuxt/core/client-options";
import { useRoute } from "vue-router";

export default defineGraphqlClientOptions({
  buildClientContext() {
    const route = useRoute();
    return {
      // Context-Werte müssen Strings sein
      preview: route.query.preview === "true" ? "true" : undefined,
      previewToken: route.query.token as string | undefined,
    };
  },
});
