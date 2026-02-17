import React, { useEffect, useState } from "react";
import { useAxiosGetCall } from "../../APICallRequest";

const SummaryModal = ({ open, onClose, texts }) => {
  const { getAxiosPostCall } = useAxiosGetCall();

  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open && texts?.length > 0) {
      fetchSummary();
    }
  }, [open, texts]);

  const fetchSummary = async () => {
    setLoading(true);
    setError(null);
    setSummary([]);

    try {
      const res = await getAxiosPostCall(
        "/Campaign/getSummeryReport1",
        { texts }
      );

      setSummary(res || []);
    } catch (err) {
      setError("Unable to generate summary. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="modal-backdrop fade show"></div>

      {/* Modal */}
      <div className="modal fade show d-block" tabIndex="-1">
        <div className="modal-dialog modal-lg modal-dialog-scrollable" style={{width:"800px"}}>
          <div className="modal-content">

            {/* Header */}
            <div className="modal-header">
              <h5 className="modal-title">
                📄 Summary
              </h5>
              <button className="btn-close" onClick={onClose}></button>
            </div>

            {/* Body */}
            <div className="modal-body">

              {/* Loading */}
              {loading && (
                <div className="text-center py-4">
                  <div className="spinner-border text-primary"></div>
                </div>
              )}

              {/* Error */}
              {error && (
                <div className="alert alert-danger">
                  {error}
                </div>
              )}

              {/* No Data */}
              {!loading && !error && summary.length === 0 && (
                <div className="alert alert-info">
                  No Data Available
                </div>
              )}

              {/* Summary Content */}
              {!loading &&
                summary.map((item, index) => (
                  <div key={index} className="mb-4">
                    <h6 className="fw-bold mb-2">
                      {item.header}
                    </h6>
                    <p className="text-muted mb-2">
                      {item.content}
                    </p>
                    <hr />
                  </div>
                ))}
            </div>

            {/* Footer */}
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={onClose}>
                Close
              </button>
            </div>

          </div>
        </div>
      </div>
    </>
  );
};

export default SummaryModal;
