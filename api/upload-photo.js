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
    const { file, fileName } = req.body || {};

    if (!file || !fileName ||
        !/^data:image\/(jpeg|png|webp);base64,/.test(file)) {
      return res.status(400).json({ error: "Invalid image" });
    }

    const form = new FormData();
    form.append("file", file);
    form.append("fileName", fileName);
    form.append("folder", "/");

    const auth = Buffer.from(privateKey + ":").toString("base64");

    const response = await fetch(
      "https://upload.imagekit.io/api/v1/files/upload",
      {
        method: "POST",
        headers: { Authorization: "Basic " + auth },
        body: form
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return res.status(500).json({ error: "ImageKit upload failed" });
    }

    return res.status(200).json({
      success: true,
      fileId: result.fileId,
      url: result.url
    });
  } catch (error) {
    return res.status(500).json({ error: "Upload failed" });
  }
}
