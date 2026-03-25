import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Photos from "./Photos.jsx"; 
import useSearch from "../../hooks/useSearch.js"; 
import EditModal from "../../hooks/EditModal.jsx"; 
import "./albums.css";

function Albums() {
  const navigate = useNavigate();
  const { userId, albumId } = useParams();
  const [albums, setAlbums] = useState([]);
  const [expandedAlbumId, setExpandedAlbumId] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [isAdding, setIsAdding] = useState(false); 
  const [newAlbumTitle, setNewAlbumTitle] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchTerm, setSearchTerm] = useState("id");
  const [searchValue, setSearchValue] = useState("");
  const [finalQuery, setFinalQuery] = useState("");
  const [error, setError] = useState("");
  
  const currentUserId = JSON.parse(localStorage.getItem("currentUser"))?.id;
  const searchResults = useSearch("albums", searchTerm, finalQuery, currentUserId);

  const fetchAlbums = () => {
    fetch(`http://localhost:3000/albums?userId=${currentUserId}`)
      .then((res) => res.json())
      .then((data) => {
        const filtered = data.filter(a => String(a.userId) === currentUserId);
        setAlbums(filtered);
      })
      .catch(err => {
        setError('שגיאת שרת - טעינת האלבומים נכשלה, אנא נסה שוב מאוחר יותר');
        console.error(err);
      });
  };

  useEffect(() => { fetchAlbums(); }, [currentUserId]);

  useEffect(() => {
    if (albumId && albums.length > 0) {
      const found = albums.find(a => String(a.id) === String(albumId));
      if (found) {
        setExpandedAlbumId(found.id);
        setNotFound(false);
      } else {
        setNotFound(true);
      }
    }
  }, [albumId, albums]);

  const handleToggleAlbum = (album) => {
    /* הקוד המקורי היה בתוך onClick של album-main-row:
    const isOpening = expandedAlbumId !== album.id;
    setExpandedAlbumId(isOpening ? album.id : null);
    navigate(isOpening ? `${album.id}` : `/users/${userId}/home/albums`); */
    const isOpening = expandedAlbumId !== album.id;
    setExpandedAlbumId(isOpening ? album.id : null);
    navigate(isOpening ? `${album.id}` : `/users/${userId}/home/albums`);
  };

  function showAlbumCard(album) {
    return (
      <div key={album.id} className="album-card">
        <div className="album-main-row" onClick={() => handleToggleAlbum(album)}>
          <div className="right-controls"><button className="arrow-btn">{expandedAlbumId === album.id ? "▲" : "▼"}</button></div>
          <div className="title-area"><strong className="album-title">{album.title}</strong></div>
          <div className="album-id-area">ID: {album.id}</div>
        </div>
        {expandedAlbumId === album.id && <div className="album-expanded-content"><Photos albumId={album.id} /></div>}
      </div>
    );
  }

  const handleAddAlbum = () => {
    if (!newAlbumTitle.trim()) return;
    fetch("http://localhost:3000/albums", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newAlbumTitle, userId: String(currentUserId) })
    }).then(() => {
      fetchAlbums();
      setIsAdding(false);
      setNewAlbumTitle("");
    })
    .catch(err => {
        setError('שגיאת שרת - הוספת אלבום חדש נכשלה, אנא נסה שוב מאוחר יותר');
        console.error(err);
      });
  };

  return (
    <div className="albums-container">
      {error && <p className="error-msg">{error}</p>}
      {notFound && <p className="not-found-msg">❌ אלבום {albumId} לא נמצא</p>}
      <div className="top-actions">
        <button id="addAlbum-btn" onClick={() => setIsAdding(true)}>אלבום חדש +</button>
        <button id="search-btn" onClick={() => setIsSearching(true)}>🔍 חיפוש</button>
      </div>
      <div className="my-album-list">
        {albums.length > 0 ? albums.map((album) => showAlbumCard(album)) : <p className="no-albums-msg">אין אלבומים להצגה</p>}
      </div>

      {isSearching && (
        <div className="search-modal">
          <div className="header-search-modal">
            <select className="select-search" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}>
              <option value="id">ID</option>
              <option value="title">כותרת</option>
            </select>
            <input className="input-search-modal" value={searchValue} onChange={(e) => setSearchValue(e.target.value)} placeholder="חפש אלבום..." />
            <button className="btn-search-modal" onClick={() => setFinalQuery(searchValue)}>חפש</button>
            <button className="btn-search-modal" onClick={() => { setIsSearching(false); setFinalQuery(""); }}>סגור</button>
          </div>
          <div className="results-container">
            <div className="search-results-list">
               {finalQuery && searchResults.length === 0 ? <p className="no-results-text">❌ אין תוצאות</p> : searchResults.map(album => showAlbumCard(album))}
            </div>
          </div>
        </div>
      )}

      {isAdding && (
        <EditModal title="יצירת אלבום חדש" onSave={handleAddAlbum} onCancel={() => setIsAdding(false)}>
          <input className="modern-input" value={newAlbumTitle} onChange={(e) => setNewAlbumTitle(e.target.value)} placeholder="שם האלבום..." autoFocus />
        </EditModal>
      )}
    </div>
  );
}
export default Albums;