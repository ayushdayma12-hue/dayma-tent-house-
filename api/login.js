import crypto from "crypto";

export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    return res.status(500).json({ error: "Password not configured" });
  }

  const { password: entered } = req.body || {};

  if (entered !== password) {
    return res.status(401).json({ error: "Wrong password" });
  }

  const token = crypto
    .createHmac("sha256", password)
    .update("dayma-admin-login")
    .digest("hex");

  res.setHeader("Set-Cookie", `dayma_admin=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=86400`);
  return res.status(200).json({ success: true });
}
