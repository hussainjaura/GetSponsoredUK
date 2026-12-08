import { handler } from "../src/lambda.js";

// builds the kind of event an api gateway http api sends to lambda:
function httpApiEvent({ method = "GET", path, query = "", headers = {}, body } = {}) {
  return {
    version: "2.0",
    routeKey: "$default",
    rawPath: path,
    rawQueryString: query,
    headers: { host: "api.example.com", ...headers },
    requestContext: {
      http: { method, path, protocol: "HTTP/1.1", sourceIp: "1.2.3.4", userAgent: "jest" },
      stage: "$default",
    },
    body,
    isBase64Encoded: false,
  };
}

function fakeContext() {
  return { callbackWaitsForEmptyEventLoop: true };
}

describe("lambda handler", () => {
  it("answers the health check through api gateway", async () => {
    const res = await handler(httpApiEvent({ path: "/api/health" }), fakeContext());

    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body)).toEqual({ status: "ok", app: "GetSponsoredUK" });
  });

  it("keeps our json error shape for unknown routes", async () => {
    const res = await handler(httpApiEvent({ path: "/api/nope" }), fakeContext());

    expect(res.statusCode).toBe(404);
    expect(JSON.parse(res.body).error.code).toBe("NOT_FOUND");
  });

  it("passes post bodies through to express", async () => {
    const event = httpApiEvent({
      method: "POST",
      path: "/api/check/job-ad",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: "" }),
    });
    const res = await handler(event, fakeContext());

    // an empty ad fails validation, which proves the body reached the route:
    expect(res.statusCode).toBe(400);
    expect(JSON.parse(res.body).error.message).toBeDefined();
  });

  it("still sends the cors header for our frontend", async () => {
    const event = httpApiEvent({ path: "/api/health", headers: { origin: "http://localhost:5173" } });
    const res = await handler(event, fakeContext());

    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
  });

  it("does not keep lambda waiting on open connections", async () => {
    const context = fakeContext();
    await handler(httpApiEvent({ path: "/api/health" }), context);

    expect(context.callbackWaitsForEmptyEventLoop).toBe(false);
  });
});
