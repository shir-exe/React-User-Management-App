import { useEffect, useState } from "react";
import "./comments.css";

function Comments({ postId, onClose }) {
  const userFromStorage = localStorage.getItem("currentUser");
  const currentUser = userFromStorage ? JSON.parse(userFromStorage) : null;
  const [comments, setComments] = useState([]);
  const [editingComment, setEditingComment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,setError]=useState("")

  useEffect(() => {
    setLoading(true);
    fetch(`http://localhost:3000/comments?postId=${postId}`)
      .then((res) => res.json())
      .then((data) => {
        const dataWithLikes = data.map((comment) => ({
          ...comment,
          staticLikes: Math.floor(Math.random() * 161) + 20,
          staticDislikes: Math.floor(Math.random() * 5),
        }));
        setComments(dataWithLikes);
        setLoading(false);
      })
      .catch(err => {
        setError('שגיאת שרת - טעינת התגובות נכשלה, אנא נסה שוב מאוחר יותר');
        console.error(err);
      });
  }, [postId]);

  function handleSave() {
    const isNew = !editingComment.id;
    const url = isNew
      ? "http://localhost:3000/comments"
      : `http://localhost:3000/comments/${editingComment.id}`;
    const method = isNew ? "POST" : "PATCH";
    
    const finalData = isNew
      ? { ...editingComment, postId: postId, email: currentUser?.email }
      : editingComment;

    fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(finalData),
    })
      .then((res) => res.json())
      .then((savedData) => {
        if (isNew) {
          const newCommentWithLikes = {
            ...savedData,
            staticLikes: 0,
            staticDislikes: 0,
          };
          setComments((prevComments) => [...prevComments, newCommentWithLikes]);
        } else {
          setComments((prevComments) =>
            prevComments.map((comment) =>
              comment.id === savedData.id
                ? { ...comment, ...savedData }
                : comment
            )
          );
        }
        setEditingComment(null);
      })
      .catch(err => {
        setError('שגיאת שרת - שמירת התגובה נכשלה, אנא נסה שוב מאוחר יותר');
        console.error(err);
      });
  }

  function handleDelete(commentId) {
    if (!window.confirm("בטוח שברצונך למחוק?")) return;
    fetch(`http://localhost:3000/comments/${commentId}`, { method: "DELETE" })
      .then((res) => {
        if (res.ok) {
          setComments((prevComments) => prevComments.filter((c) => c.id !== commentId));
        }
      })
      .catch(err => {
        setError('שגיאת שרת - מחיקת התגובה נכשלה, אנא נסה שוב מאוחר יותר');
        console.error(err);
      });
  }

  return (
    <div className="comments-sidebar animate-fade">
      <div className="comments-header">
        <div className="header-top-row">
          <h3 className="comments-count-title">תגובות ({comments.length})</h3>
          <button className="close-comments-x" onClick={onClose} title="סגור">✕</button>
        </div>
        <div className="header-action-row">
          <button
            id="addComment-btn-top"
            onClick={() => setEditingComment({ name: "", body: "" })}
          >
            + הוספת תגובה חדשה
          </button>
        </div>
      </div>

      <div className="comments-list">
        {loading ? (
          <div className="loading-state">טוען תגובות...</div>
        ) : (
          comments.map((comment) => {
            const firstLetter = (comment.email || comment.name || "?")[0].toUpperCase();
            const displayName = comment.email ? comment.email.split("@")[0] : comment.name || "אורח";
            const isMyComment = currentUser && comment.email === currentUser.email;

            return (
              <div key={comment.id} className="comment-item-card">
                <div className="comment-main-content">
                  <div className="comment-avatar">{firstLetter}</div>
                  <div className="comment-details">
                    <div className="comment-top-row-item">
                      <span className="comment-author">@{displayName}</span>
                      {isMyComment && (
                        <div className="comment-owner-actions">
                          <button onClick={() => setEditingComment(comment)} className="action-icon">✏️</button>
                          <button onClick={() => handleDelete(comment.id)} className="action-icon del">🗑️</button>
                        </div>
                      )}
                    </div>
                    <p className="comment-body-text">{comment.body}</p>
                    <div className="comment-footer">
                      <span className="footer-stat">👍 {comment.staticLikes}</span>
                      <span className="footer-stat">👎 {comment.staticDislikes}</span>
                      <span className="footer-reply">תשובה</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {editingComment && (
        <div className="comment-modal-overlay">
          <div className="comment-modal-card">
            <h4 className="modal-title">{editingComment.id ? "עריכת תגובה" : "כתיבת תגובה חדשה"}</h4>
            <input
              className="modern-input-comment"
              placeholder="נושא התגובה"
              value={editingComment.name || ""}
              onChange={(e) => setEditingComment({ ...editingComment, name: e.target.value })}
            />
            <textarea
              className="modern-textarea-comment"
              placeholder="כתוב כאן את התגובה שלך..."
              value={editingComment.body || ""}
              onChange={(e) => setEditingComment({ ...editingComment, body: e.target.value })}
            />
            <div className="modal-actions">
              <button className="btn-save-comment" onClick={handleSave}>שמור</button>
              <button className="btn-cancel-comment" onClick={() => setEditingComment(null)}>ביטול</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Comments;