import Select from "react-select";

const MergeKeywordModal = ({
  open,
  mergePopupData,
  campaignKeywordAnalysis,
  mergeTargetKeywordId,
  setMergeTargetKeywordId,
  mergeLoading,
  onClose,
  onMerge,
}) => {
  if (!open) return null;

  return (
    <>
      {/* BACKDROP */}
      <div className="modal-backdrop fade show"></div>

      {/* MODAL */}
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        style={{ zIndex: 1055 }}
      >
        <div
          className="modal-dialog modal-sm modal-dialog-centered"
          style={{ minWidth: "500px" }}
        >
          <div className="modal-content">

            {/* HEADER */}
            <div className="modal-header py-2">
              <h6 className="modal-title mb-0">Merge Keyword</h6>
              <button
                type="button"
                className="btn-close"
                onClick={onClose}
              />
            </div>

            {/* BODY */}
            <div className="modal-body">
              <label className="fw-semibold mb-1 d-block">
                Merge "{mergePopupData?.oldKeyword?.name}" into
              </label>

              <Select
                options={campaignKeywordAnalysis
                  .filter(
                    k => k.id !== mergePopupData?.oldKeyword?.id
                  )
                  .map(k => ({
                    value: k.id,
                    label: k.name,
                  }))
                }
                onChange={opt =>
                  setMergeTargetKeywordId(opt?.value || null)
                }
              />
            </div>

            {/* FOOTER */}
            <div className="modal-footer py-2">
              <button
                className="btn btn-sm btn-secondary"
                onClick={onClose}
              >
                Cancel
              </button>

              <button
                className="btn btn-sm btn-primary"
                disabled={mergeLoading || !mergeTargetKeywordId}
                onClick={onMerge}
              >
                {mergeLoading ? "Merging..." : "Merge"}
              </button>
            </div>

          </div>
        </div>
      </div>
    </>
  );
};

export default MergeKeywordModal;
