import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./myPostsAndTodos.css";
import Comments from "./Comments.jsx";
import useSearch from "../../hooks/useSearch.js";
import ActionMenu from "../../hooks/ActionMenu.jsx";
import EditModal from "../../hooks/EditModal.jsx";

function MyPosts() {
  const navigate = useNavigate();
  const { userId, postId } = useParams();
  const [myPosts, setMyPosts] = useState([]);
  const [expandedPostId, setExpandedPostId] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [activeCommentsPostId, setActiveCommentsPostId] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchTerm, setSearchTerm] = useState("id");
  const [searchValue, setSearchValue] = useState("");
  const [finalQuery, setFinalQuery] = useState("");
  const [error, setError] = useState("");

  const currentUserId = JSON.parse(localStorage.getItem("currentUser"))?.id;
  const searchResults = useSearch(
    "posts",
    searchTerm,
    finalQuery,
    currentUserId
  );

  const fetchMyPosts = () => {
    fetch(`http://localhost:3000/posts?userId=${currentUserId}`)
      .then((res) => res.json())
      .then((data) => {
        const filtered = data.filter((p) => String(p.userId) === currentUserId);
        setMyPosts(filtered);
      })
      .catch((err) => {
        setError("שגיאת שרת - טעינת הפוסטים נכשלה, אנא נסה שוב מאוחר יותר");
        console.error(err);
      });
  };

  useEffect(() => {
    fetchMyPosts();
  }, [currentUserId]);

  useEffect(() => {
    if (postId && myPosts.length > 0) {
      const found = myPosts.find(p => String(p.id) === String(postId));
      if (found) {
        setExpandedPostId(found.id);
        setNotFound(false);
      } else {
        setNotFound(true);
      }
    }
  }, [postId, myPosts]);

  const handleToggleComments = (post, isCommentsOpen) => {
    const isOpening = !isCommentsOpen;
    setActiveCommentsPostId(isOpening ? post.id : null);
    navigate(isOpening ? `${post.id}/comments` : `/users/${userId}/home/posts`);
  };

  const handleToggleExpand = (post) => {
    const isOpening = expandedPostId !== post.id;
    setExpandedPostId(isOpening ? post.id : null);
    navigate(isOpening ? `${post.id}` : `/users/${userId}/home/posts`);
  };

  const handleDeletePost = (post) => {
    /* הקוד המקורי:
    if (window.confirm("למחוק פוסט זה?")) {
      fetch(`http://localhost:3000/posts/${post.id}`, { method: "DELETE" })
        .then(fetchMyPosts)
        .catch((err) => {
          setError("שגיאת שרת - מחיקת הפוסט נכשלה, אנא נסה שוב מאוחר יותר");
          console.error(err);
        });
    } */
    if (window.confirm("למחוק פוסט זה?")) {
      fetch(`http://localhost:3000/posts/${post.id}`, { method: "DELETE" })
        .then(fetchMyPosts)
        .catch((err) => {
          setError("שגיאת שרת - מחיקת הפוסט נכשלה, אנא נסה שוב מאוחר יותר");
          console.error(err);
        });
    }
  };

  const handleSavePost = () => {
    /* הקוד המקורי היה בתוך onSave ב-EditModal:
    const isNew = !editingPost.id;
    const postToSave = { ...editingPost, userId: String(currentUserId) };
    fetch(isNew ? "http://localhost:3000/posts" : `http://localhost:3000/posts/${editingPost.id}`,
      { method: isNew ? "POST" : "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(postToSave) })
      .then(() => { fetchMyPosts(); setEditingPost(null); })
      .catch((err) => { setError("שגיאת שרת - שמירת הפוסט נכשלה, אנא נסה שוב מאוחר יותר"); console.error(err); }); */
    const isNew = !editingPost.id;
    const postToSave = { ...editingPost, userId: String(currentUserId) };
    fetch(
      isNew ? "http://localhost:3000/posts" : `http://localhost:3000/posts/${editingPost.id}`,
      { method: isNew ? "POST" : "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(postToSave) }
    )
      .then(() => { fetchMyPosts(); setEditingPost(null); })
      .catch((err) => { setError("שגיאת שרת - שמירת הפוסט נכשלה, אנא נסה שוב מאוחר יותר"); console.error(err); });
  };

  function showPostCard(post) {
    const isCommentsOpen = activeCommentsPostId === post.id;
    return (
      <div key={post.id} className="post-card">
        <div className="post-main-row">
          <div className="right-controls">
            <button
              className={`comment-bubble-btn ${isCommentsOpen ? "active" : ""}`}
              onClick={() => handleToggleComments(post, isCommentsOpen)}
            >
              💬
            </button>
            <button
              className="arrow-btn"
              onClick={() => handleToggleExpand(post)}
            >
              {expandedPostId === post.id ? "▲" : "▼"}
            </button>
          </div>
          <div className="title-area">
            <strong className="post-title">{post.title}</strong>
          </div>
          <div className="post-id-area">ID: {post.id}</div>
          <ActionMenu
            onEdit={() => setEditingPost(post)}
            onDelete={() => handleDeletePost(post)}
          />
        </div>
        {expandedPostId === post.id && (
          <div className="post-body-expanded">{post.body}</div>
        )}
        {isCommentsOpen && (
          <div className="post-comments-section">
            <hr className="divider" />
            <Comments
              postId={post.id}
              onClose={() => {
                setActiveCommentsPostId(null);
                navigate(`/users/${userId}/home/posts`);
              }}
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="posts-container">
      {notFound && <p className="not-found-msg">❌ פוסט {postId} לא נמצא</p>}
      <div className="top-actions">
        <button
          id="addPost-btn"
          onClick={() => setEditingPost({ title: "", body: "" })}
        >
          פוסט חדש +
        </button>
        <button id="search-btn" onClick={() => setIsSearching(true)}>
          🔍 חיפוש
        </button>
      </div>
      <div className="my-posts-list">
        {myPosts.length > 0 ? (
          myPosts.map((post) => showPostCard(post))
        ) : (
          <p style={{ color: "white" }}>אין פוסטים להצגה</p>
        )}
      </div>

      {isSearching && (
        <div className="search-modal">
          <div className="header-search-modal">
            <select
              className="select-search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            >
              <option value="id">ID</option>
              <option value="title">כותרת</option>
            </select>
            <input
              className="input-search-modal"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="חפש..."
            />
            <button
              className="btn-search-modal"
              onClick={() => setFinalQuery(searchValue)}
            >
              חפש
            </button>
            <button
              className="btn-search-modal"
              onClick={() => {
                setIsSearching(false);
                setFinalQuery("");
              }}
            >
              סגור
            </button>
          </div>
          <div className="results-container">
            <div className="search-results-list">
              {finalQuery && searchResults.length === 0 ? (
                <p className="no-results-text">❌ אין תוצאות</p>
              ) : (
                searchResults.map((post) => showPostCard(post))
              )}
            </div>
          </div>
        </div>
      )}

      {editingPost && (
        <EditModal
          title={editingPost.id ? "עריכת פוסט" : "פוסט חדש"}
          onSave={handleSavePost}
          onCancel={() => setEditingPost(null)}
        >
          <input
            className="modern-input"
            value={editingPost.title}
            onChange={(e) =>
              setEditingPost({ ...editingPost, title: e.target.value })
            }
            placeholder="כותרת"
          />
          <textarea
            className="modern-textarea"
            value={editingPost.body}
            onChange={(e) =>
              setEditingPost({ ...editingPost, body: e.target.value })
            }
            placeholder="תוכן..."
          />
        </EditModal>
      )}
    </div>
  );
}
export default MyPosts;
