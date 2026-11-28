import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#080E1A",
          borderRadius: "38px",
          border: "4px solid rgba(212, 175, 99, 0.55)",
        }}
      >
        <svg width="108" height="108" viewBox="0 0 64 64" fill="none">
          <path
            d="M32 14V49M21 49H43M25 45H39"
            stroke="#D4AF63"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="32" cy="13" r="3" fill="#F3DFB2" />
          <path
            d="M14 21H50"
            stroke="#F3DFB2"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M14 21L9 35H19L14 21Z"
            stroke="#D4AF63"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 35C8.5 38.5 11 41 14 41C17 41 19.5 38.5 19.5 35H8.5Z"
            fill="#D4AF63"
          />
          <path
            d="M50 21L45 35H55L50 21Z"
            stroke="#D4AF63"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M44.5 35C44.5 38.5 47 41 50 41C53 41 55.5 38.5 55.5 35H44.5Z"
            fill="#D4AF63"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
