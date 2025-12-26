/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: "shopify-serverless-app",
      removal: input?.stage === "production" ? "retain" : "remove",
      home: "aws",
    };
  },
  async run() {
    // 1. Database Table
    const table = new sst.aws.Dynamo("Shops", {
      fields: {
        id: "string", // myshopify.com domain
      },
      primaryIndex: { hashKey: "id" },
    });

    // 2. API for Backend
    const api = new sst.aws.ApiGatewayV2("Api");

    // 3. Frontend Static Site
    // In development mode, SST will automatically start the Vite dev server
    const web = new sst.aws.StaticSite("Web", {
      path: "frontend",
      build: {
        command: "npm run build",
        output: "dist",
      },
      dev: {
        command: "npm run dev",
      },
      environment: {
        VITE_API_URL: api.url,
      },
    });

    // Set environment variables for API
    api.route("GET /", "packages/functions/src/api.handler");
    api.route("GET /auth", {
      handler: "packages/functions/src/auth.handler",
      link: [table, web], // Link Table and Web to Auth function
      environment: {
        SHOPIFY_API_KEY: process.env.SHOPIFY_API_KEY!,
        SHOPIFY_API_SECRET: process.env.SHOPIFY_API_SECRET!,
        SHOPIFY_SCOPES: process.env.SHOPIFY_SCOPES || "read_products,write_products",
        APP_URL: web.url, // Pass Frontend URL to Backend for redirection
      }
    });
    api.route("GET /auth/callback", {
      handler: "packages/functions/src/auth.callback",
      link: [table, web],
      environment: {
        SHOPIFY_API_KEY: process.env.SHOPIFY_API_KEY!,
        SHOPIFY_API_SECRET: process.env.SHOPIFY_API_SECRET!,
        APP_URL: web.url,
      }
    });

    return {
      ApiUrl: api.url,
      WebUrl: web.url || "http://localhost:5173",
    };
  },
});
