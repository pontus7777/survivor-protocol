import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { site } from "@/config/site";

export const previewSize = { width: 1200, height: 630 };

const fonts = join(process.cwd(), "src/assets/fonts");
const [squada, barlow] = await Promise.all([
  readFile(join(fonts, "SquadaOne-Regular.ttf")),
  readFile(join(fonts, "Barlow-Medium.ttf")),
]);

/** Reads a picture from public/ as a PNG, because the preview renderer can't read WebP. */
async function loadArt(path: string, crop: boolean) {
  try {
    const png = await sharp(await readFile(join(process.cwd(), "public", path)))
      .resize(256, 256, { fit: crop ? "cover" : "inside" })
      .png()
      .toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

/** The picture that apps such as Discord and Reddit show when someone shares a link. */
export async function previewImage({
  title,
  label,
  text,
  color = "#f5923a",
  art: artPath,
  crop = false,
}: {
  title: string;
  label: string;
  text: string;
  color?: string;
  art?: string | null;
  /** Fills the square with a wide picture. */
  crop?: boolean;
}) {
  const art = artPath ? await loadArt(artPath, crop) : null;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "#15161a",
          borderBottom: `12px solid ${color}`,
          color: "#efece5",
          fontFamily: "Barlow",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 56 }}>
          {art && (
            <div
              style={{
                display: "flex",
                flexShrink: 0,
                padding: 22,
                border: `2px solid ${color}`,
                background: `radial-gradient(circle at 50% 60%, ${color}55, #15161a 78%)`,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={art} alt="" width={256} height={256} style={{ objectFit: "contain" }} />
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ fontSize: 34, color: "#aeb0b8" }}>{label}</div>
            <div
              style={{ marginTop: 10, fontFamily: "Squada One", fontSize: title.length > 20 ? 80 : 104, lineHeight: 1, color }}
            >
              {title}
            </div>
            <div style={{ display: "block", marginTop: 24, fontSize: 36, lineHeight: 1.35, lineClamp: 4 }}>{text}</div>
          </div>
        </div>
        <div style={{ display: "flex", fontFamily: "Squada One", fontSize: 40 }}>{site.name}</div>
      </div>
    ),
    {
      ...previewSize,
      fonts: [
        { name: "Squada One", data: squada, weight: 400, style: "normal" },
        { name: "Barlow", data: barlow, weight: 500, style: "normal" },
      ],
    },
  );
}
