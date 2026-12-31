import { ImageResponse } from "next/og";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OG() {
 return new ImageResponse(<div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: "100%", height: "100%", padding: 80, background: "#08090D", color: "#F5F5F5" }}>
  <div style={{ fontSize: 32, color: "#FF3B4A" }}>THE END.</div><div style={{ fontSize: 84 }}>Your future called.</div><div style={{ fontSize: 84 }}>It’s not impressed.</div></div>, size);
}
