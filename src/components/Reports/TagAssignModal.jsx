import Select from "react-select";
import { CircularProgress } from "@mui/material";

const TagAssignModal = ({
  open,
  onClose,
  availableTags,
  loading,
  error,
  selectedTag,
  setSelectedTag,
  newTagName,
  setNewTagName,
  onSave,
  saving,
}) => {
  if (!open) return null;

  return (
    <>
      <div className="modal-backdrop fade show"></div>

      <div className="modal fade show d-block assign-tags-modal">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">

            <div className="modal-header">
              <h5 className="modal-title">Assign Tag</h5>
              <button className="btn-close" onClick={onClose} />
            </div>

            <div className="modal-body">
              {error && <div className="alert alert-danger">{error}</div>}

              <Select
                placeholder={loading ? "Loading tags..." : "Select existing tag"}
                options={availableTags.map(t => ({
                  value: t.id,
                  label: t.name,
                }))}
                onChange={opt =>
                  setSelectedTag(opt ? { id: opt.value, name: opt.label } : null)
                }
                isClearable
                isDisabled={loading}
              />

              <input
                className="form-control mt-3"
                placeholder="Or create new tag"
                value={newTagName}
                onChange={e => setNewTagName(e.target.value)}
              />
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                disabled={saving}
                onClick={onSave}
              >
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Saving...
                  </>
                ) : (
                  "Save"
                )}
              </button>
            </div>

          </div>
        </div>
      </div>
    </>
  );
};

export default TagAssignModal;
