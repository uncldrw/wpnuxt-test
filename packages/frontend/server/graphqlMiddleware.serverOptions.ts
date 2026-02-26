import { defineGraphqlServerOptions } from "@wpnuxt/core/server-options";
import { getHeader, getCookie } from "h3";
import { useRuntimeConfig } from "#imports";
export default defineGraphqlServerOptions({
  async serverFetchOptions(event, _operation, _operationName, _context) {
    let authorization = getHeader(event, "authorization") || "";
    if (!authorization) {
      const config = useRuntimeConfig().public.wpNuxtAuth;
      const cookieName = config?.cookieName || "wpnuxt-auth-token";
      const authToken = getCookie(event, cookieName);
      if (authToken) {
        authorization = `Bearer ${authToken}`;
      }
    }
    return {
      headers: {
        // Forward WordPress auth cookies for previews
        Cookie: getHeader(event, "cookie") || "",
        // Forward authorization header or token from cookie
        Authorization: authorization
      }
    };
  },
  async onServerError(event, error, _operation, operationName) {
    const url = event.node.req.url || "unknown";
    console.error(`[WPNuxt] GraphQL error in ${operationName} (${url}):`, error.message);
  }
});
