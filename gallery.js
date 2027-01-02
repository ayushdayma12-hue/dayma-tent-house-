
export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const key = process.env.IMAGEKIT_PRIVATE_KEY;

  if (!key) {
    return res.status(500).json({
      error: "ImageKit key missing"
    });
  }

  try {
    const auth = Buffer.from(key + ":").toString("base64");

    const response = await fetch(
      "https://api.imagekit.io/v1/files?path=%2Fdayma-gallery&limit=100",
      {
        headers: {
          Authorization: "Basic " + auth
        }
      }
    );

    if (!response.ok) {
      const error = await response.text();
      console.error("ImageKit error:", error);

      return res.status(500).json({
        error: "ImageKit gallery error"
      });
    }

    const files = await response.json();

    const items = files
      .filter(file => file.fileType === "image" ||
        file.mime?.startsWith("video/") ||
        /\.(mp4|webm|mov|m4v)$/i.test(file.name || ""))
      .map(file => ({
        fileId: file.fileId,
        name: file.name,
        url: file.url,
        type: file.mime?.startsWith("video/") ||
          /\.(mp4|webm|mov|m4v)$/i.test(file.name || "")
          ? "video"
          : "image"
      }));

    return res.status(200).json({ items });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: "Gallery load failed"
    });
  }
}
