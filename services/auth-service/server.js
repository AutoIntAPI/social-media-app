const express = require("express");

const app = express();
app.use(express.json());

const port = Number(process.env.PORT || 4001);
const userServiceUrl = process.env.USER_SERVICE_URL || "http://localhost:4002";

function issueToken(user) {
  return `demo-token-${user.id}`;
}

app.get("/health", (_req, res) => {
  res.json({ service: "auth-service", status: "ok" });
});

app.post("/register", async (req, res) => {
  try {
    const { email, password, username, displayName } = req.body;
    const response = await fetch(`${userServiceUrl}/internal/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, username, displayName })
    });

    const payload = await response.json();
    if (!response.ok) {
      return res.status(response.status).json(payload);
    }

    res.status(201).json({
      user: payload.user,
      token: issueToken(payload.user)
    });
  } catch (error) {
    res.status(500).json({ error: "Registration failed", details: error.message });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const lookup = await fetch(`${userServiceUrl}/internal/users/by-e-mail/${encodeURIComponent(email)}`);
    const payload = await lookup.json();

    if (!lookup.ok || !payload.user || payload.user.password !== password) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    res.json({
      token: issueToken(payload.user),
      user: {
        id: payload.user.id,
        email: payload.user.email,
        username: payload.user.username,
        displayName: payload.user.displayName
      }
    });
  } catch (error) {
    res.status(500).json({ error: "Login failed", details: error.message });
  }
});

app.listen(port, () => {
  console.log(`auth-service listening on ${port}`);
});
