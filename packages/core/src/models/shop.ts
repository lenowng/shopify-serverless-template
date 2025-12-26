import { dynamoose } from "../dynamo";
import { Resource } from "sst";

/**
 * Shop Model
 * Stores Shopify OAuth access tokens and settings for each installed store.
 */
const schema = new dynamoose.Schema({
  id: {
    type: String,
    hashKey: true, // Primary key: myshopify.com domain
  },
  accessToken: {
    type: String,
    required: true,
  },
  scope: String,
}, {
  timestamps: true,
});

// Use the DynamoDB table name managed by SST
const tableName = Resource.Shops.name;

export const Shop = dynamoose.model(tableName, schema, {
  create: false, // SST manages table creation
  waitForActive: false,
});
