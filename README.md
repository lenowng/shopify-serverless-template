# Shopify Serverless Template (SST + React + Polaris)

A production-ready template for building scalable Shopify Apps on AWS using SST (Serverless Stack).

## Stack

- **Infrastructure**: [SST v3 (Ion)](https://sst.dev) - AWS Lambda, API Gateway, DynamoDB
- **Backend**: Node.js (ES6), [Dynamoose](https://dynamoosejs.com/) (DynamoDB ODM)
- **Frontend**: React + Vite, [Shopify Polaris](https://polaris.shopify.com/)
- **Tooling**: Shopify CLI

## Prerequisites

1. **AWS Account**: Configured locally (`aws configure`)
2. **Node.js**: v18+ (nvm recommended)
3. **Shopify Partner Account**: [Create one here](https://partners.shopify.com/)
4. **Tunneling Service**: A tool to expose your local server to the internet (e.g., [ngrok](https://ngrok.com/) or [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/get-started-guide/local/tunnel-offline/setup/)).

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Link Shopify App

Link this project to your Shopify app:

```bash
npm run shopify:link
```

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Update `.env` with your **Client ID** and **Client Secret** from the Partner Dashboard.

### 4. Start Development (2 Terminals)

#### Terminal 1: SST Dev Server
```bash
npm run dev
```

This starts both the AWS Backend and the Vite Frontend. Note the `ApiUrl` in the output.

#### Terminal 2: Tunnel (e.g., ngrok)
Expose port 5173 to the internet:
```bash
ngrok http 5173
```

### 5. Finalize Configuration

Update your `shopify.app.toml`:
1. Set `application_url` to your tunnel URL.
2. Update `redirect_urls` to include `https://<YOUR_API_URL>/auth/callback`.

## Project Structure

- `sst.config.ts`: Infrastructure definition.
- `packages/core/`: Shared business logic and DynamoDB models.
- `packages/functions/`: Lambda function handlers (Auth, API).
- `frontend/`: React frontend with Polaris components.
- `shopify.app.toml`: Shopify app manifest.

## Deployment

To deploy to AWS:

```bash
npm run deploy
```

Then push your configuration to Shopify:
```bash
npm run shopify:push
```

## Notes

- **App Bridge 4**: This template uses the latest App Bridge. Navigation is handled via the `NavMenu` component in `App.jsx`.
- **Security**: The backend validates Shopify HMAC signatures during OAuth. For production, ensure you implement full Session Token validation.
- **Tunnels**: Tunnel URLs change on restart unless you use a static domain (e.g., ngrok paid tier or Cloudflare managed tunnel).

## License

MIT
