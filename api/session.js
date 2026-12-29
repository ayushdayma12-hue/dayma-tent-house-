import crypto from "crypto";

export default function handler(req, res) {
  const password = process.env.ADMIN_PASSWORD;
  const cookie = req.headers.cookie || "";
  const match = cookie.match(/(?:^|;\s*)dayma_admin=([^;]+)/);

  if (!password || !match) {
    return res.status(200).json({ loggedIn: false });
  }

  const expected = crypto
    .createHmac("sha256", password)
    .update("dayma-admin-login")
    .digest("hex");

  const valid = crypto.timingSafeEqual(
    Buffer.from(match[1]),
    Buffer.from(expected)
  );

  return res.status(200).json({ loggedIn: valid });
}
