import serverless from "serverless-http";
import app from "./app.js";

// wraps the express app so api gateway can call it as a lambda:
const proxy = serverless(app);

export async function handler(event, context) {
  // lets lambda freeze straight after we reply instead of waiting on the open db pool:
  context.callbackWaitsForEmptyEventLoop = false;
  return proxy(event, context);
}
