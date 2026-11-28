import { ImageResponse } from "next/og";

export const alt =
  "Egosa Legal PLLC | Business & Personal Law — San Antonio, Texas";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "68px 80px",
          background: "linear-gradient(135deg, #080E1A 0%, #101C33 100%)",
          color: "#FFFFFF",
          border: "14px solid #080E1A",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "58px",
                height: "58px",
                borderRadius: "14px",
                border: "2px solid rgba(212, 175, 99, 0.6)",
                background: "rgba(212, 175, 99, 0.14)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="34" height="34" viewBox="0 0 64 64" fill="none">
                <path
                  d="M32 14V49M21 49H43"
                  stroke="#D4AF63"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <path
                  d="M14 21H50"
                  stroke="#F3DFB2"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M8.5 35C8.5 39 11 41.5 14 41.5C17 41.5 19.5 39 19.5 35H8.5Z"
                  fill="#D4AF63"
                />
                <path
                  d="M44.5 35C44.5 39 47 41.5 50 41.5C53 41.5 55.5 39 55.5 35H44.5Z"
                  fill="#D4AF63"
                />
              </svg>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "24px",
                  fontWeight: 700,
                  letterSpacing: "4px",
                  color: "#FFFFFF",
                }}
              >
                EGOSA LEGAL PLLC
              </span>
              <span
                style={{
                  fontSize: "13px",
                  letterSpacing: "3px",
                  color: "#D4AF63",
                  marginTop: "4px",
                }}
              >
                BUSINESS & PERSONAL LAW
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: "999px",
              border: "1px solid rgba(212, 175, 99, 0.45)",
              color: "#D4AF63",
              fontSize: "15px",
              letterSpacing: "1.5px",
            }}
          >
            SAN ANTONIO, TEXAS
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            maxWidth: "1000px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "66px",
              lineHeight: 1.1,
              fontWeight: 700,
              color: "#FFFFFF",
            }}
          >
            Business & Personal Counsel
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "66px",
              lineHeight: 1.1,
              fontWeight: 700,
              color: "#D4AF63",
              marginTop: "4px",
            }}
          >
            With Clarity.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "22px",
              lineHeight: 1.45,
              color: "#CBD5E1",
              marginTop: "24px",
            }}
          >
            LLCs & Corporate Law • Commercial Contracts • Asset Protection • Real Estate • Estate Planning & Probate
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.14)",
            paddingTop: "24px",
            fontSize: "18px",
            color: "#94A3B8",
          }}
        >
          <span>egosalegal.com • contact@egosalegal.com</span>
          <span style={{ color: "#D4AF63" }}>
            24/7 Virtual Legal Intake & Consultations by Appointment
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
