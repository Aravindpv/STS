import { CircularProgress } from "@mui/material";
import ReusableTable from "../../ReusableTable";

const AnalysisModal = ({
  open,
  title,
  loading,
  data,
  columns,
  text,
  onClose,
}) => {
  if (!open) return null;

  return (
    <>
      <div className="modal fade show d-block">
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content">

            <div className="modal-header">
              <h5 className="modal-title">{title}</h5>
              <button className="btn-close" onClick={onClose} />
            </div>

            <div className="modal-body">
              {loading && <CircularProgress />}
              {!loading && data.length > 0 && (
                <ReusableTable columns={columns} data={data} hideExport />
              )}
              {!loading && text && (
                <div className="p-3 bg-light border rounded">{text}</div>
              )}
            </div>

          </div>
        </div>
      </div>

      <div className="modal-backdrop fade show"></div>
    </>
  );
};

export default AnalysisModal;
