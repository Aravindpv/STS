import React, { useState } from "react";
import { useAxiosGetCall } from "../../APICallRequest";
import { CircularProgress, Alert } from "@mui/material";
import "bootstrap/dist/css/bootstrap.min.css";
import "../AllCampaigns/_allCampaign.css";

export default function MobileAttributesSection() {
  const { getAxiosPostCall } = useAxiosGetCall();

  // Download
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");

  // Upload
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");
  const [fileBase64, setFileBase64] = useState("");

  // Download Handler
  const handleDownload = async () => {
    setDownloadLoading(true);
    setDownloadError("");
    setDownloadUrl("");

    try {
      const response = await getAxiosPostCall(
        "Campaign/downloadUserMobileAttributes",
        {},
        { responseType: "text" } // response is plain URL
      );

      if (response) setDownloadUrl(response);
      else setDownloadError("Failed to generate download link. Please try again.");
    } catch (err) {
      setDownloadError("Something went wrong while generating download link.");
    } finally {
      setDownloadLoading(false);
    }
  };

  // Upload Handler
  const handleUpload = async () => {
    if (!fileBase64) {
      setUploadError("Please select an Excel file to upload.");
      return;
    }

    setUploadLoading(true);
    setUploadError("");
    setUploadSuccess("");

    try {
      const response = await getAxiosPostCall("Campaign/uploadMobileAttributes", {
        base64Str: fileBase64
      });

      if (response?.status === "Success") setUploadSuccess(response.message);
      else setUploadError("Failed to upload. Please try again.");
    } catch (err) {
      setUploadError("Something went wrong while uploading the file.");
    } finally {
      setUploadLoading(false);
    }
  };

  // File input change
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => setFileBase64(reader.result.split(",")[1]);
    reader.readAsDataURL(file);
  };

  return (
    <div className="container my-4">
      <div className="row justify-content-center">
        <div className="col-md-6">

          {/* Download Card */}
          <div className="card shadow-sm border-0 p-4 mb-4">
            <h5 className="fw-bold mb-2">
              <i className="fa-solid fa-download me-2 text-primary" /> Download Mobile Attributes
            </h5>
            <p className="text-muted mb-3">
              Generate an Excel file containing all campaign mobile attributes.
            </p>

            <div className="d-flex justify-content-center mb-3">
              <button
                className="btn btn-primary btn-lg px-4"
                onClick={handleDownload}
                disabled={downloadLoading}
              >
                {downloadLoading ? (
                  <>
                    <CircularProgress size={20} className="me-2 text-white" />
                    Generating...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-file-excel me-2" />
                    Generate Excel
                  </>
                )}
              </button>
            </div>

            {downloadError && <Alert severity="error">{downloadError}</Alert>}
            {downloadUrl && (
              <div className="text-center mt-3">
                <Alert severity="success" className="mb-2">
                  Excel file is ready!
                </Alert>
                <a
                  href={downloadUrl}
                  className="btn btn-success btn-lg"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="fa-solid fa-download me-2" />
                  Download Excel
                </a>
              </div>
            )}
          </div>

          {/* Upload Card */}
          <div className="card shadow-sm border-0 p-4">
            <h5 className="fw-bold mb-2">
              <i className="fa-solid fa-upload me-2 text-success" /> Upload Mobile Attributes
            </h5>
            <p className="text-muted mb-3">
              Upload an Excel file to update mobile attributes.
            </p>

            <div className="mb-3">
              <input
                type="file"
                accept=".xlsx, .xls"
                className="form-control form-control-lg"
                onChange={handleFileChange}
              />
            </div>

            <div className="d-flex justify-content-center">
              <button
                className="btn btn-success btn-lg px-4"
                onClick={handleUpload}
                disabled={uploadLoading}
              >
                {uploadLoading ? (
                  <>
                    <CircularProgress size={20} className="me-2 text-white" />
                    Uploading...
                  </>
                ) : (
                  "Submit"
                )}
              </button>
            </div>

            {uploadError && <Alert severity="error" className="mt-3">{uploadError}</Alert>}
            {uploadSuccess && <Alert severity="success" className="mt-3">{uploadSuccess}</Alert>}
          </div>

        </div>
      </div>
    </div>
  );
}
