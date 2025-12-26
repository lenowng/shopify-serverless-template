import { APIGatewayProxyHandlerV2 } from "aws-lambda";

/**
 * Basic API handler demonstrating interaction with the frontend.
 * In a production app, you should verify the Shopify Session Token (JWT) here.
 */
export const handler: APIGatewayProxyHandlerV2 = async (event) => {
  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "Hello from your Serverless Backend!",
      timestamp: new Date().toISOString(),
    }),
  };
};
