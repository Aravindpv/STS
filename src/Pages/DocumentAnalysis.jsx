import React from "react";

export default function DocumentAnalysis() {
  return (
    <div style={{ width: "100%", height: "100vh" }}>
      <iframe
        src="https://summary.sentlysis.com/"
        title="Document Analysis"
        style={{
          width: "100%",
          height: "100%",
          border: "none"
        }}
        loading="lazy"
        allow="fullscreen"
      />
    </div>
  );
}
