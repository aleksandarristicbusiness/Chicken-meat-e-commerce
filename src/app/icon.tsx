import { ImageResponse } from "next/og";
import { brand } from "@/config/brand";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#17130f",
          color: "#f6f1e7",
          borderRadius: 16,
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: -1,
        }}
      >
        {brand.monogram}
      </div>
    ),
    size,
  );
}
