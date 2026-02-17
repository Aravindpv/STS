const ResponseTextModal = ({ open, text, onClose }) => {
  if (!open) return null;

  return (
    <>
      <div className="modal-backdrop fade show" onClick={onClose} />
      <div className="modal fade show d-block">
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content">

            <div className="modal-header">
              <h6 className="modal-title">Response Context</h6>
              <button className="btn-close" onClick={onClose} />
            </div>

            <div className="modal-body">
              <p style={{ whiteSpace: "pre-wrap" }}>{text}</p>
            </div>

          </div>
        </div>
      </div>
    </>
  );
};

export default ResponseTextModal;
