import { sameOrigin } from "@/lib/origin";
import { NextResponse } from "next/server";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { viewer, allowed } from "@/lib/auth";
import { db } from "@/lib/db";
export async function POST(req: Request) {
  const u = await viewer();
  if (!u || !allowed(u, "media"))
    return NextResponse.json({ error: "অনুমতি নেই" }, { status: 403 });
  if (!sameOrigin(req))
    return NextResponse.json({ error: "অবৈধ অনুরোধ" }, { status: 403 });
  const max = 25 * 1024 * 1024;
  if (Number(req.headers.get("content-length")) > max + 100000)
    return NextResponse.json({ error: "ফাইল ২৫ এমবির বেশি" }, { status: 413 });
  const f = (await req.formData()).get("file");
  if (!(f instanceof File) || !f.size || f.size > max)
    return NextResponse.json(
      { error: "ফাইলের আকার যাচাই করুন" },
      { status: 400 },
    );
  const buffer = Buffer.from(await f.arrayBuffer());
  const type =
    buffer.subarray(0, 3).equals(Buffer.from([255, 216, 255])) ||
    buffer
      .subarray(0, 8)
      .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ||
    (buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP")
      ? "image"
      : buffer.toString("ascii", 4, 8) === "ftyp" ||
          buffer.subarray(0, 4).equals(Buffer.from([26, 69, 223, 163]))
        ? "video"
        : null;
  if (!type || !f.type.startsWith(type + "/"))
    return NextResponse.json(
      { error: "JPEG, PNG, WebP, MP4 বা WebM দিন" },
      { status: 400 },
    );
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  try {
    const uploaded = await new Promise<UploadApiResponse>((resolve, reject) =>
      cloudinary.uploader
        .upload_stream(
          { folder: "demu-news", resource_type: type },
          (err, result) => (err || !result ? reject(err) : resolve(result)),
        )
        .end(buffer),
    );
    try {
      const item = await db.$transaction(async (t) => {
        const m = await t.media.create({
          data: {
            title: f.name.slice(0, 200),
            type,
            url: uploaded.secure_url,
            publicId: uploaded.public_id,
          },
        });
        await t.audit.create({
          data: { actor: u.name, action: "মিডিয়া আপলোড", subject: m.title },
        });
        return m;
      });
      return NextResponse.json({ id: item.id, url: item.url });
    } catch {
      await cloudinary.uploader.destroy(uploaded.public_id, {
        resource_type: type,
      });
      throw Error("storage");
    }
  } catch {
    return NextResponse.json(
      { error: "আপলোড ব্যর্থ। Cloudinary সংযোগ যাচাই করুন।" },
      { status: 502 },
    );
  }
}
