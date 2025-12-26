import { APIGatewayProxyHandlerV2 } from "aws-lambda";
import crypto from "crypto";
import { Shop } from "@shopify-serverless/core";

const SCOPES = process.env.SHOPIFY_SCOPES || "read_products,write_products";

/**
 * Initiates the Shopify OAuth flow by redirecting the user to the Shopify Authorize URL.
 */
export const handler: APIGatewayProxyHandlerV2 = async (event) => {
  const shop = event.queryStringParameters?.shop;
  if (!shop) {
    return { statusCode: 400, body: "Missing shop parameter" };
  }

  const clientId = process.env.SHOPIFY_API_KEY;

  // Dynamically construct the redirect URI pointing back to this API's callback handler
  const protocol = event.headers["x-forwarded-proto"] || "https";
  const host = event.headers["host"];
  const apiCallbackUrl = `${protocol}://${host}/auth/callback`;

  const installUrl = `https://${shop}/admin/oauth/authorize?client_id=${clientId}&scope=${SCOPES}&redirect_uri=${apiCallbackUrl}&state=nonce`;

  return {
    statusCode: 302,
    headers: { Location: installUrl },
  };
};

/**
 * Handles the Shopify OAuth callback, validates HMAC, exchanges the code for an access token,
 * and saves the shop credentials to the database.
 */
export const callback: APIGatewayProxyHandlerV2 = async (event) => {
  const { shop, code, hmac } = event.queryStringParameters || {};

  if (!shop || !code || !hmac) {
    return { statusCode: 400, body: "Missing parameters" };
  }

  // Verify the HMAC signature provided by Shopify to ensure the request is authentic
  const secret = process.env.SHOPIFY_API_SECRET!;
  const map = Object.assign({}, event.queryStringParameters);
  delete map['hmac'];
  const message = Object.keys(map).sort().map(key => `${key}=${map[key]}`).join('&');
  const generatedHmac = crypto.createHmac('sha256', secret).update(message).digest('hex');

  if (generatedHmac !== hmac) {
    return { statusCode: 403, body: "Invalid HMAC signature" };
  }

  // Exchange the temporary authorization code for a permanent access token
  const accessTokenRequestUrl = `https://${shop}/admin/oauth/access_token`;
  const response = await fetch(accessTokenRequestUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.SHOPIFY_API_KEY,
      client_secret: process.env.SHOPIFY_API_SECRET,
      code,
    }),
  });

  const data = await response.json();
  if (!(data as any).access_token) {
    return { statusCode: 500, body: "Failed to obtain access token" };
  }

  const accessToken = (data as any).access_token;

  // Persist the access token and scope in the DynamoDB table
  await Shop.update({ id: shop }, { accessToken, scope: SCOPES });

  // Redirect the user back to the embedded app within the Shopify Admin
  const shopName = shop.replace(".myshopify.com", "");
  const embeddedAppUrl = `https://admin.shopify.com/store/${shopName}/apps/${process.env.SHOPIFY_API_KEY}`;

  return {
    statusCode: 302,
    headers: { Location: embeddedAppUrl },
  };
};
