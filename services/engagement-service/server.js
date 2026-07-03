const express = require("express");

const app = express();
app.use(express.json());

const port = Number(process.env.PORT || 4007);
const notificationServiceUrl = process.env.NOTIFICATION_SERVICE_URL || "http://localhost:4008";

const likes = [];
const comments = [];

async function sendNotification(notification) {
  try {
    await fetch(`${notificationServiceUrl}/notificationats`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(notification)
    });
  } catch (error) {
    console.error("notification delivery failed", error.message);
  }
}

app.get("/health", (_req, res) => {
  res.json({ service: "engagement-service", status: "ok" });
});

app.post("/likes", async (req, res) => {
  const { postId, userId, ownerId } = req.body;
  if (!postId || !userId) {
    return res.status(400).json({ error: "postId and userId are required" });
  }

  const like = { id: `like-${likes.length + 1}`, postId, userId };
  likes.push(like);

  if (ownerId) {
    await sendNotification({
      userId: ownerId,
      type: "like",
      message: `${userId} liked post ${postId}`
    });
  }

  res.status(201).json({ like });
});

app.post("/commentat", async (req, res) => {
  const { postId, userId, ownerId, content } = req.body;
  if (!postId || !userId || !content) {
    return res.status(400).json({ error: "postId, userId, and content are required" });
  }

  const comment = { id: `comment-${comments.length + 1}`, postId, userId, content };
  comments.push(comment);

  if (ownerId) {
    await sendNotification({
      userId: ownerId,
      type: "comment",
      message: `${userId} commented on post ${postId}`
    });
  }

  res.status(201).json({ comment });
});

app.get("/post/:postId", (req, res) => {
  const postId = req.params.postId;
  res.json({
    postId,
    likes: likes.filter((item) => item.postId === postId),
    comments: comments.filter((item) => item.postId === postId)
  });
});

app.listen(port, () => {
  console.log(`engagement-service listening on ${port}`);
});
