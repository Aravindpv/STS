import { CircularProgress, Alert } from "@mui/material";
import ReusableTable from "../../ReusableTable";

const KeywordResponsesModal = ({
  open,
  title,
  loading,
  error,
  data,
  columns,
  selectedResponseIds = [],
  assignTagBtnLoading,
  assignTagBtnError,
  deleteStatus,
  onAssignTags,
  onClose,
}) => {
  if (!open) return null;

  return (
    <>
      <div className="modal fade show d-block">
        <div
          className="modal-dialog modal-xl modal-dialog-centered"
          style={{ minWidth: "95%" }}
        >
          <div className="modal-content">

            {/* ===== HEADER ===== */}
            <div className="modal-header d-flex justify-content-between align-items-center">
              <h5 className="modal-title">
                Keyword : {title}
              </h5>

              <button className="btn-close" onClick={onClose} />
            </div>

            {/* ===== ACTION BAR ===== */}
            {selectedResponseIds.length > 0 && (
              <div className="px-4 pt-3">
                <button
                  type="button"
                  className="btn btn-sm btn-success"
                  onClick={onAssignTags}
                  disabled={assignTagBtnLoading}
                >
                  {assignTagBtnLoading ? (
                    <span className="spinner-border spinner-border-sm me-1" />
                  ) : (
                    <i className="fa-solid fa-plus me-1" />
                  )}
                  Assign Tags ({selectedResponseIds.length})
                </button>

                {assignTagBtnError && (
                  <div className="text-danger fw-semibold mt-1">
                    {assignTagBtnError}
                  </div>
                )}
              </div>
            )}

            {deleteStatus && (
              <div className="px-4 pt-2 fw-semibold text-success">
                {deleteStatus}
              </div>
            )}

            {/* ===== BODY ===== */}
            <div className="modal-body">
              {loading && (
                <div className="text-center py-4">
                  <CircularProgress />
                </div>
              )}

              {!loading && error && (
                <Alert severity="error">{error}</Alert>
              )}

              {!loading && !error && (
                <ReusableTable
                  title=""
                  columns={columns}
                  data={data}
                  hideExport
                />
              )}
            </div>

          </div>
        </div>
      </div>

      <div className="modal-backdrop fade show" />
    </>
  );
};

export default KeywordResponsesModal;
