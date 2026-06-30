const express = require("express");

const app = express();
app.use(express.json());

const port = Number(process.env.PORT || 8080);

const routes = [
  { prefix: "/api/auth", target: process.env.AUTH_SERVICE_URL },
  { prefix: "/api/users", target: process.env.USER_SERVICE_URL, rewriteBase: "/users" },
  { prefix: "/api/posts", target: process.env.POST_SERVICE_URL, rewriteBase: "/posts" },
  { prefix: "/api/media", target: process.env.MEDIA_SERVICE_URL, rewriteBase: "/media" },
  { prefix: "/api/graph", target: process.env.SOCIAL_GRAPH_SERVICE_URL },
  { prefix: "/api/feed", target: process.env.FEED_SERVICE_URL, rewriteBase: "/feed" },
  { prefix: "/api/engagement", target: process.env.ENGAGEMENT_SERVICE_URL },
  {
    prefix: "/api/notifications",
    target: process.env.NOTIFICATION_SERVICE_URL,
    rewriteBase: "/notifications"
  },
  { prefix: "/api/search", target: process.env.SEARCH_SERVICE_URL }
];

app.get("/health", (_req, res) => {
  res.json({ service: "api-gateway", status: "ok" });
});

async function forwardRequest(req, res, route) {
  try {
    const [pathPart, searchPart] = req.originalUrl.split("?");
    const strippedPath = pathPart.replace(route.prefix, "") || "";
    const downstreamPath = `${route.rewriteBase || ""}${strippedPath}` || "/";
    const url = new URL(downstreamPath, route.target);
    if (searchPart) {
      url.search = searchPart;
    }

    const response = await fetch(url, {
      method: req.method,
      headers: {
        "Content-Type": "application/json"
      },
      body: ["GET", "HEAD"].includes(req.method) ? undefined : JSON.stringify(req.body)
    });

    const contentType = response.headers.get("content-type") || "application/json";
    const payload = contentType.includes("application/json")
      ? await response.json()
      : await response.text();

    res.status(response.status);
    if (typeof payload === "string") {
      res.send(payload);
      return;
    }

    res.json(payload);
  } catch (error) {
    res.status(502).json({
      error: "Bad gateway",
      service: route.target,
      path: req.originalUrl,
      details: error.message
    });
  }
}

for (const route of routes) {
  app.use(route.prefix, (req, res) => forwardRequest(req, res, route));
}

app.listen(port, () => {
  console.log(`api-gateway listening on ${port}`);
});
