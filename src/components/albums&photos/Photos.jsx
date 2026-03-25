import { useEffect, useState } from "react";
import ActionMenu from "../../hooks/ActionMenu";
import EditModal from "../../hooks/EditModal";

function Photos({ albumId }) {
  const [photos, setPhotos] = useState([]);
  const [editingPhoto, setEditingPhoto] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");
  const LIMIT = 9; 

  const fetchPhotos = (isInitial = false) => {
    if (!albumId) return;

    const start = isInitial ? 0 : photos.length;
    const url = `http://localhost:3000/photos?albumId=${encodeURIComponent(
      albumId
    )}&_start=${start}&_limit=${LIMIT}`;
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error("Server error");
        return res.json();
      })
      .then((data) => {
        const filteredData = data.filter(photo => String(photo.albumId) === String(albumId));
        if (data.length < LIMIT) {
          setHasMore(false);
        } else {
          setHasMore(true);
        }

        if (isInitial) {
        setPhotos(filteredData);
      } else {
        setPhotos((prev) => {
          const existingIds = new Set(prev.map((p) => p.id));
          const uniqueNew = filteredData.filter((p) => !existingIds.has(p.id));
          return [...prev, ...uniqueNew];
        });
      }
        setError("");
      })
      .catch((err) => {
        setError("שגיאת שרת - טעינת התמונות נכשלה");
        console.error("Error fetching photos:", err);
      });
  };

  useEffect(() => {
    setHasMore(true);
    fetchPhotos(true);
  }, [albumId]);

  const handleLoadMore = () => {
    fetchPhotos(false);
  };

  const renderPhotoCard = (photo) => (
    <div key={photo.id} className="photo-card">
      <div className="photo-main-row">
        <img
          src={photo.thumbnailUrl}
          alt={photo.title}
          className="photo-image"
        />
        <div className="photo-info">
          <span className="photo-title-text">{photo.title}</span>
        </div>

        <ActionMenu
          onEdit={() => setEditingPhoto(photo)}
          onDelete={() => {
            if (window.confirm("למחוק תמונה זו?")) {
              fetch(`http://localhost:3000/photos/${photo.id}`, {
                method: "DELETE",
              })
                .then((res) => {
                  if (!res.ok) throw new Error();
                  setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
                })
                .catch(() => setError("מחיקת התמונה נכשלה"));
            }
          }}
        />
      </div>
    </div>
  );

  return (
    <div className="photos-container">
      {error && (
        <div style={{ color: "red", textAlign: "center", padding: "10px" }}>
          {error}
        </div>
      )}

      <div className="top-actions">
        <button
          id="add-btn"
          onClick={() => setEditingPhoto({ title: "", thumbnailUrl: "" })}
        >
          תמונה חדשה +
        </button>
      </div>

      <div className="my-photo-list">
        {photos.length > 0 ? (
          <>
            {photos.map((photo) => renderPhotoCard(photo))}

            {hasMore && (
              <div
                className="load-more-container"
                style={{
                  textAlign: "center",
                  width: "100%",
                  marginTop: "20px",
                }}
              >
                <button className="load-more-btn" onClick={handleLoadMore}>
                  טען עוד תמונות
                </button>
              </div>
            )}
          </>
        ) : (
          !error && <p className="no-data">אין תמונות באלבום זה עדיין.</p>
        )}
      </div>

      {editingPhoto && (
        <EditModal
          title={editingPhoto.id ? "עריכת תמונה" : "תמונה חדשה"}
          onSave={() => {
            const isNew = !editingPhoto.id;
            const url = isNew
              ? "http://localhost:3000/photos"
              : `http://localhost:3000/photos/${editingPhoto.id}`;

            fetch(url, {
              method: isNew ? "POST" : "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...editingPhoto, albumId: String(albumId) }),
            })
              .then((res) => {
                if (!res.ok) throw new Error();
                fetchPhotos(true); 
                setEditingPhoto(null);
              })
              .catch(() => setError("שמירת התמונה נכשלה"));
          }}
          onCancel={() => setEditingPhoto(null)}
        >
          <input
            className="modern-input"
            value={editingPhoto.title || ""}
            onChange={(e) =>
              setEditingPhoto({ ...editingPhoto, title: e.target.value })
            }
            placeholder="כותרת התמונה"
          />
          <input
            className="modern-input"
            style={{ marginTop: "10px" }}
            value={editingPhoto.thumbnailUrl || ""}
            onChange={(e) =>
              setEditingPhoto({ ...editingPhoto, thumbnailUrl: e.target.value })
            }
            placeholder="קישור לתמונה (URL)"
          />
        </EditModal>
      )}
    </div>
  );
}

export default Photos;

