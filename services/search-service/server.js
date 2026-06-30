const express = require("express");

const app = express();
app.use(express.json());

const port = Number(process.env.PORT || 4009);
const userServiceUrl = process.env.USER_SERVICE_URL || "http://localhost:4002";
const postServiceUrl = process.env.POST_SERVICE_URL || "http://localhost:4003";

app.get("/health", (_req, res) => {
  res.json({ service: "search-service", status: "ok" });
});

app.get("/", async (req, res) => {
  try {
    const term = String(req.query.q || "").toLowerCase();
    const [usersResponse, postsResponse] = await Promise.all([
      fetch(`${userServiceUrl}/users`),
      fetch(`${postServiceUrl}/posts`)
    ]);

    const usersPayload = await usersResponse.json();
    const postsPayload = await postsResponse.json();

    const users = (usersPayload.users || []).filter((user) => {
      const name = `${user.username || ""} ${user.displayName || ""} ${user.bio || ""}`.toLowerCase();
      return name.includes(term);
    });

    const posts = (postsPayload.posts || []).filter((post) =>
      String(post.content || "").toLowerCase().includes(term)
    );

    res.json({ query: term, users, posts });
  } catch (error) {
    res.status(500).json({ error: "Search failed", details: error.message });
  }
});

app.listen(port, () => {
  console.log(`search-service listening on ${port}`);
});
