import crypto from "crypto";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const password = process.env.ADMIN_PASSWORD;
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  const cookie = req.headers.cookie || "";
  const match = cookie.match(/(?:^|;\s*)dayma_admin=([^;]+)/);

  if (!password || !privateKey || !match) {
    return res.status(401).json({ error: "Login required" });
  }

  const expected = crypto
    .createHmac("sha256", password)
    .update("dayma-admin-login")
    .digest("hex");

  const got = Buffer.from(match[1]);
  const want = Buffer.from(expected);

  if (got.length !== want.length ||
      !crypto.timingSafeEqual(got, want)) {
    return res.status(401).json({ error: "Login required" });
  }

  try {
    const { fileId } = req.body || {};

    if (!fileId || typeof fileId !== "string") {
      return res.status(400).json({ error: "File ID missing" });
    }

    const auth = Buffer.from(privateKey + ":").toString("base64");

    const response = await fetch(
      `https://api.imagekit.io/v1/files/${encodeURIComponent(fileId)}`,
      {
        method: "DELETE",
        headers: { Authorization: "Basic " + auth }
      }
    );

    if (!response.ok) {
      return res.status(500).json({ error: "ImageKit delete failed" });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: "Delete failed" });
  }
}
