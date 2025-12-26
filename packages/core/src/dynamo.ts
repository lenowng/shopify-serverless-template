import dynamoose from "dynamoose";

// In SST, we don't strictly need to configure region as it uses AWS SDK underneath 
// which picks up env vars, but good to be explicit if needed.
// dynamoose.aws.ddb.local(); // Uncomment for local usage if using dynamodb-local

export { dynamoose };
