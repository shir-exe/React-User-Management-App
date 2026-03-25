import { useEffect, useState } from "react";
import "./allPosts.css";
import Comments from "./Comments.jsx";

function AllPosts() {
  const [allPosts, setAllPosts] = useState([]);
  const [activeCommentsPostId, setActiveCommentsPostId] = useState(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const limit = 8;
  const start = page * limit;
  const currentUserId = JSON.parse(localStorage.getItem("currentUser"))?.id;

  useEffect(() => {
    let isMounted = true;

    fetch(`http://localhost:3000/posts?_start=${start}&_limit=${limit}&userId_ne=${currentUserId}`)
      .then((res) => res.json())
      .then((posts) => {
        if (!isMounted) return;

        if (posts.length < limit) {
          setHasMore(false);
        }

        setAllPosts((prev) => {
          const existingIds = new Set(prev.map((post) => post.id));
          const uniqueNewPosts = posts.filter((post) => !existingIds.has(post.id));
          return [...prev, ...uniqueNewPosts];
        });
      })
      .catch((err) => console.error("Error fetching posts:", err));

    return () => {
      isMounted = false;
    };
  }, [page, currentUserId]); 

  return (
    <div className="shorts-main-container">
      <div className="shorts-scroll-area">
        {allPosts.map((post) => (
          <div key={post.id} className="post-screen">
            <div className="post-glass-frame">
              <div className="post-main-content">
                <h2 className="post-fancy-title">
                  {post.title || "ללא כותרת"}
                </h2>
                <div className="post-divider"></div>
                <p className="post-fancy-body">{post.body}</p>
              </div>

              <div className="post-footer-info">
                <span className="user-tag">
                  @{post.title ? post.title.split(" ")[0] : "user"}
                </span>
              </div>

              <div className="post-side-actions">
                <div className="action-bubble">
                  <button className="bubble-btn">❤️</button>
                  <span>5.5K</span>
                </div>

                <div className="action-bubble">
                  <button
                    className="bubble-btn comment-btn"
                    onClick={() => setActiveCommentsPostId(post.id)}
                  >
                    💬
                  </button>
                  <span>116</span>
                </div>

                <div className="action-bubble">
                  <button className="bubble-btn">🔗</button>
                  <span>שתף</span>
                </div>
              </div>
            </div>
          </div>
        ))}

        {hasMore && (
          <div className="load-more-wrapper">
            <button
              className="load-more-btn"
              onClick={() => setPage((p) => p + 1)}
            >
              טען פוסטים נוספים
            </button>
          </div>
        )}
      </div>

      {activeCommentsPostId && (
        <div className="comments-modal">
          <div
            className="modal-bg"
            onClick={() => setActiveCommentsPostId(null)}
          ></div>

          <div className="modal-drawer">
            <Comments
              postId={activeCommentsPostId}
              onClose={() => setActiveCommentsPostId(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default AllPosts;