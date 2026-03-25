function EditModal({ title, onSave, onCancel, children }) {
  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-header">
          <h2>{title}</h2>
        </div>
        <div className="modal-body">
          {children}
        </div>
        <div className="modal-footer">
          <button className="btn-cancel" onClick={onCancel}>ביטול</button>
          <button className="btn-save" onClick={onSave}>שמור</button>
        </div>
      </div>
    </div>
  );
}
export default EditModal;