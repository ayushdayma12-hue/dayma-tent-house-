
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
      .filter(file => {
        const name = file.name || "";
        const mime = file.mime || "";

        return (
          file.fileType === "image" ||
          mime.startsWith("video/") ||
          /\.(mp4|webm|mov|m4v)$/i.test(name)
        );
      })
      .map(file => {
        const name = file.name || "";
        const mime = file.mime || "";

        const isVideo =
          mime.startsWith("video/") ||
          /\.(mp4|webm|mov|m4v)$/i.test(name);

        return {
          fileId: file.fileId,
          name: name,
          url: file.url,
          type: isVideo ? "video" : "image"
        };
      });

    return res.status(200).json({ items });

  } catch (error) {
    console.error("Gallery error:", error);

    return res.status(500).json({
      error: "Gallery load failed"
    });
  }
}
