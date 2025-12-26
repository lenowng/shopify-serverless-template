# Architecture

This app uses a "Headless" serverless architecture.

## Flow Overview

1.  **User Visits App**:
    - The `App URL` points to the **Frontend** (hosted on S3/CloudFront).
    - The frontend initializes `@shopify/app-bridge`.
    - If the user is authenticated, the Dashboard loads.

2.  **Authentication (OAuth)**:
    - If the app is not installed, the user hits the `/auth` endpoint on the **Backend** (API Gateway).
    - Logic:
        - `GET /auth`: Redirects to Shopify `oauth/authorize`.
        - `GET /auth/callback`:
            - Validates HMAC.
            - Exchanges Authorization Code for Access Token.
            - Stores Token in **DynamoDB** (`Shops` table).
            - Redirects user back to the **Frontend**.

3.  **Data Access**:
    - The Frontend calls the Backend API using standard `fetch`.
    - The Backend verifies the request (using Session Tokens or HMAC) and communicates with DynamoDB using **Dynamoose**.

## Database Schema (DynamoDB)

### Table: `Shops`
Managed by `packages/core/src/models/shop.ts`.

| Attribute | Type | Notes |
| :--- | :--- | :--- |
| `id` | String (PK) | The shop domain (e.g., `store.myshopify.com`). |
| `accessToken` | String | The offline access token. |
| `scope` | String | Scopes granted by the merchant. |
| `installedAt` | Date | Timestamp of installation. |

## Infrastructure Resources (AWS)

Defined in `sst.config.ts`:

- **DynamoDB Table**: `Shops`.
- **API Gateway V2**: `Api`.
- **Lambda Functions**: `auth`, `callback`, `api`.
- **StaticSite**: `Web` (Vite build).
