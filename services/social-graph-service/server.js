const express = require("express");

const app = express();
app.use(express.json());

const port = Number(process.env.PORT || 4005);
const follows = [];

app.get("/health", (_req, res) => {
  res.json({ service: "social-graph-service", status: "ok" });
});

app.post("/follow", (req, res) => {
  const { followerId, followingId } = req.body;
  if (!followerId || !followingId) {
    return res.status(400).json({ error: "followerId and followingId are required" });
  }

  const existing = follows.find(
    (item) => item.followerId === followerId && item.followingId === followingId
  );

  if (existing) {
    return res.status(200).json({ relationship: existing, duplicate: true });
  }

  const relationship = {
    id: `follow-${follows.length + 1}`,
    followerId,
    followingId
  };
  follows.push(relationship);
  res.status(201).json({ relationship });
});

app.get("/users/:userId/following", (req, res) => {
  const following = follows.filter((item) => item.followerId === req.params.userId);
  res.json({ userId: req.params.userId, following });
});

app.get("/users/:userId/followers", (req, res) => {
  const followers = follows.filter((item) => item.followingId === req.params.userId);
  res.json({ userId: req.params.userId, followers });
});

app.listen(port, () => {
  console.log(`social-graph-service listening on ${port}`);
});
