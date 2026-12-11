import React from "react";
import { Camera, CameraOff, Loader2 } from "lucide-react";
import { COLORS } from "../../constants/theme";

export function CameraPane({ camera, height = 200 }) {
  return (
    <div
      style={{
        width: "100%",
        height,
        borderRadius: 20,
        overflow: "hidden",
        background: COLORS.blueDeep,
        border: `1px solid ${COLORS.warmBorder}`,
        position: "relative",
      }}
    >
      <video
        ref={camera.videoRef}
        playsInline
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: "scaleX(-1)",
          display: camera.status === "live" ? "block" : "none",
        }}
      />
      {camera.status !== "live" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            color: COLORS.blueMist,
          }}
        >
          {camera.status === "connecting" && (
            <>
              <Loader2 size={28} style={{ animation: "spin360 1s linear infinite" }} />
              <span style={{ fontSize: 13 }}>Connecting…</span>
            </>
          )}
          {camera.status === "idle" && (
            <>
              <Camera size={28} />
              <span style={{ fontSize: 13 }}>Camera is off</span>
            </>
          )}
          {camera.status === "denied" && (
            <>
              <CameraOff size={28} />
              <span style={{ fontSize: 13, textAlign: "center", padding: "0 16px" }}>
                Camera blocked. Use manual buttons.
              </span>
            </>
          )}
          {camera.status === "unsupported" && (
            <>
              <CameraOff size={28} />
              <span style={{ fontSize: 13, textAlign: "center", padding: "0 16px" }}>
                Camera not available here.
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
