
import crypto from "crypto";

export default function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const password = process.env.ADMIN_PASSWORD;
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;

  const cookie = req.headers.cookie || "";
  const match = cookie.match(
    /(?:^|;\s*)dayma_admin=([^;]+)/
  );

  if (!password || !privateKey || !publicKey || !match) {
    return res.status(401).json({
      error: "Login required or ImageKit keys missing"
    });
  }

  const expected = crypto
    .createHmac("sha256", password)
    .update("dayma-admin-login")
    .digest("hex");

  const got = Buffer.from(match[1]);
  const want = Buffer.from(expected);

  if (
    got.length !== want.length ||
    !crypto.timingSafeEqual(got, want)
  ) {
    return res.status(401).json({
      error: "Login required"
    });
  }

  const token = crypto.randomUUID();
  const expire = Math.floor(Date.now() / 1000) + 1800;

  const signature = crypto
    .createHmac("sha1", privateKey)
    .update(token + expire)
    .digest("hex");

  return res.status(200).json({
    token,
    expire,
    signature,
    publicKey
  });
}
