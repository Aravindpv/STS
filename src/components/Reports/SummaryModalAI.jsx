import React, { useEffect, useState } from "react";
import axios from "axios";

const SummaryModalAI = ({ texts, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);

  /* ================= FETCH SUMMARY ================= */

  useEffect(() => {
    if (texts?.length > 0) {
      fetchSummary();
    }
  }, [texts]);

  const fetchSummary = async () => {
    setLoading(true);
    setError(null);
    setSummary(null);
    setActiveIndex(0);

    try {
      const res = await axios.post(
        "https://summary.sentlysis.com/analyze_text",
        { text: texts },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: false,
        }
      );
      setSummary(res.data);
    } catch (err) {
      setError("Unable to generate summary. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  /* ================= SAFE EXTRACTION ================= */

  const analysis = summary?.result?.party_cluster_analysis || {};
  const parties = analysis?.parties || [];
  const totalResponses = analysis?.total_respondents || 0;

  const getPercent = (count, total) =>
    total > 0 ? ((count / total) * 100).toFixed(1) : "0";

  const formatCount = (label, count, total) => {
    if (!count) return `${label}: ${count}`;
    return `${label}: ${count} (${getPercent(count, total)}%)`;
  };

  /* ================= POINT RENDERER ================= */

  const renderPoints = (title, points, color) => {
    if (!points || points.length === 0) return null;

    return (
      <div className="mb-3">
        <h6 className={`fw-bold text-${color}`}>{title}</h6>
        <ul style={{ paddingLeft: "18px", marginBottom: 0 }}>
          {points.map((point, idx) => (
            <li key={idx} style={{ lineHeight: "2.5", fontSize: "14px" }}>
              {point}
            </li>
          ))}
        </ul>
      </div>
    );
  };

  /* ================= RENDER ================= */

  return (
    <div className="card shadow-sm mt-3">
      {/* ================= HEADER ================= */}
      <div className="card-header bg-white d-flex justify-content-between align-items-center">
        <h5 className="mb-0">📄 AI Summary</h5>
        <button type="button" className="btn-close" onClick={onClose} />
      </div>

      {/* ================= BODY ================= */}
      <div className="card-body">
        {/* Loading */}
        {loading && (
          <div className="text-center py-4">
            <div className="spinner-border text-primary"></div>
          </div>
        )}

        {/* Error */}
        {error && <div className="alert alert-danger">{error}</div>}

        {/* Total Responses */}
        {!loading && !error && totalResponses > 0 && (
          <div className="mb-3">
            <h6 className="fw-bold">
              మొత్తం స్పందనలు: {totalResponses}
            </h6>
          </div>
        )}

        {/* ================= PROBLEM CARDS ================= */}
        {!loading && !error && parties.length > 0 && (
          <>
            <div
              className="d-flex gap-3 mb-4"
              style={{ overflowX: "auto" }}
            >
              {parties.map((item, index) => {
                const dist =
                  item?.sentiment_category_distribution || {};

                const isActive = activeIndex === index;

                const pos = dist.count_positive || 0;
                const neg = dist.count_negative || 0;
                const neu = dist.count_neutral || 0;
                const total = item.no_of_response || 0;

                return (
                  <div
                    key={index}
                    onClick={() => setActiveIndex(index)}
                    style={{
                      cursor: "pointer",
                      minWidth: "250px",
                      background: isActive ? "#fff5f5" : "#ffffff",
                      borderLeft: isActive
                        ? "4px solid #ef4444"
                        : "4px solid #e5e7eb",
                      borderRadius: "6px",
                      padding: "12px 14px",
                      fontSize: "13px",
                      boxShadow: isActive
                        ? "0 0 0 2px #ef4444"
                        : "0 1px 2px rgba(0,0,0,0.05)",
                    }}
                  >
                    <div
                      className="fw-bold mb-1"
                      style={{
                        color: isActive ? "#b91c1c" : "#111827",
                      }}
                    >
                      {item.category} - {total}
                    </div>

                    <div
                      style={{
                        fontSize: "12px",
                        color: isActive ? "#dc2626" : "#6b7280",
                        lineHeight: "1.6",
                      }}
                    >
                      {formatCount("P", pos, total)} |{" "}
                      {formatCount("N", neg, total)} |{" "}
                      {formatCount("Nu", neu, total)}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ================= SELECTED DETAILS ================= */}
            {parties[activeIndex] && (
              <div
                className="mt-3"
                style={{
                  border: "2px solid #ef4444",
                  borderRadius: "8px",
                  padding: "16px",
                  background: "#fff5f5",
                }}
              >
                <h6 className="fw-bold mb-3 text-danger">
                  {parties[activeIndex].category}
                </h6>

                {renderPoints(
                  "Negative Points",
                  parties[activeIndex]?.summary?.negative_points,
                  "danger"
                )}

                {renderPoints(
                  "Neutral Points",
                  parties[activeIndex]?.summary?.neutral_points,
                  "secondary"
                )}

                {renderPoints(
                  "Positive Points",
                  parties[activeIndex]?.summary?.positive_points,
                  "success"
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SummaryModalAI;
