import { useState, useEffect } from "react";

function ActionMenu({ onEdit, onDelete }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const close = () => setIsOpen(false);
    if (isOpen) window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [isOpen]);

  return (
    <div className="menu-container" onClick={(e) => e.stopPropagation()}>
      <button className="three-dots-btn" onClick={() => setIsOpen(!isOpen)}>⋮</button>
      {isOpen && (
        <div className="dropdown-menu animate-fade">
          <button onClick={() => { onEdit(); setIsOpen(false); }}>
            <span>✏️</span> עריכה
          </button>
          <button className="delete-opt" onClick={() => { onDelete(); setIsOpen(false); }}>
            <span>🗑️</span> מחיקה
          </button>
        </div>
      )}
    </div>
  );
}
export default ActionMenu;