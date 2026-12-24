import { getContent } from "@/lib/content";
import { ImageResponse } from "next/og";

// The picture beside a shared link when the admin has not chosen one.
export const dynamic = "force-static";
export const revalidate = 300;

export async function GET() {
  const { profile, settings, skills } = await getContent();
  // The night palette of globals.css, as hex: this renderer reads no CSS variables.
  const paints = ["#e0bd8f", "#2b2b2f", "#c4beb3", "#2b2b2f"];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0c0c0d", color: "#f4f1ea" }}>
        <div style={{ display: "flex", flexDirection: "column", padding: "90px 80px 0" }}>
          <div style={{ fontSize: 88 }}>{profile.name}</div>
          <div style={{ fontSize: 40, marginTop: 24, color: "#e0bd8f" }}>{profile.role || settings.title}</div>
        </div>
        <div style={{ display: "flex", padding: "0 80px 70px", gap: 8 }}>
          {skills.filter((skill) => skill.length <= 12).slice(0, 4).map((skill, i) => (
            <div key={skill} style={{ display: "flex", flex: 1, height: 130, alignItems: "center", justifyContent: "center", background: paints[i], color: i % 2 === 0 ? "#161617" : "#fff", fontSize: 30, border: "4px solid rgba(0,0,0,0.3)" }}>
              {skill}
            </div>
          ))}
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
