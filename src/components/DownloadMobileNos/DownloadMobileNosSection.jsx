import React, { useState } from "react";
import { useAxiosGetCall } from "../../APICallRequest";
import { CircularProgress, Alert } from "@mui/material";
import "bootstrap/dist/css/bootstrap.min.css";
import "../AllCampaigns/_allCampaign.css";

export default function DownloadMobileNosSection() {
  const { getAxiosPostCall } = useAxiosGetCall();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");

  const handleGenerateExcel = async () => {
    setLoading(true);
    setError("");
    setDownloadUrl("");

    try {
      const response = await getAxiosPostCall(
        "/Campaign/getMobileNosExcel",
        {},
        { responseType: "text" } // Important for plain text response
      );

      if (response) {
        setDownloadUrl(response);
      } else {
        setError("Failed to generate Excel file. Please try again.");
      }
    } catch (err) {
      setError("Something went wrong while generating the file.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="row justify-content-center">
        <div className="col-sm-6">
          <div className="card shadow-sm p-4">
            <h5 className="fw-bold mb-3">Download Mobile Numbers</h5>

            <p className="text-muted mb-3">
              Generate an Excel file containing all campaign mobile numbers.
            </p>

            {/* Centered Generate Button */}
            <div className="d-flex justify-content-center">
              <button
                className="btn btn-primary"
                onClick={handleGenerateExcel}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <CircularProgress size={18} className="me-2" />
                    Generating Excel...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-file-excel me-2" />
                    Generate Excel
                  </>
                )}
              </button>
            </div>

            {/* Error */}
            {error && (
              <Alert severity="error" className="mt-3">
                {error}
              </Alert>
            )}

            {/* Download Section */}
            {downloadUrl && (
              <div className="mt-4 text-center">
                <Alert severity="success" className="mb-3">
                  Excel file generated successfully!
                </Alert>

                <a
                  href={downloadUrl}
                  className="btn btn-success"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fa-solid fa-download me-2" />
                  Download Excel
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
