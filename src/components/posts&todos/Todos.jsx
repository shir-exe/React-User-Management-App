import { useState, useEffect } from "react";
import useSearch from "../../hooks/useSearch.js";
import ActionMenu from "../../hooks/ActionMenu.jsx";
import EditModal from "../../hooks/EditModal.jsx";
import "./myPostsAndTodos.css";
function Todos() {
  const [allTodos, setAllTodos] = useState([]);
  const [editingTodo, setEditingTodo] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchTerm, setSearchTerm] = useState("id");
  const [searchValue, setSearchValue] = useState("");
  const [finalQuery, setFinalQuery] = useState("");
  const [sortTerm, setSortTerm] = useState("default");
  const [error, setError] = useState("");
  const currentUserId = JSON.parse(localStorage.getItem("currentUser"))?.id;
  const searchResults = useSearch("todos", searchTerm, finalQuery, currentUserId);

  function fetchMyTodos() {
    if (!currentUserId) return;
    fetch(`http://localhost:3000/todos?userId=${currentUserId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Server error");
        return res.json();
      })
      .then((data) => {
        const filtered = data.filter((t) => String(t.userId) === String(currentUserId));
        setAllTodos(filtered);
        setError("");
      })
      .catch((err) => {
        setError("שגיאת שרת - טעינת המשימות נכשלה");
        console.error(err);
      });
  }

  useEffect(() => {
    fetchMyTodos();
  }, [currentUserId]);

  function handleSortExecute() {
    if (sortTerm === "default") {
      fetchMyTodos();
      return;
    }
    fetch(`http://localhost:3000/todos?userId=${currentUserId}&_sort=${sortTerm}&_order=asc`)
      .then((res) => res.json())
      .then((data) => {
        const filtered = data.filter((t) => String(t.userId) === String(currentUserId));
        setAllTodos(filtered);
      })
      .catch(() => setError("שגיאה בביצוע המיון"));
  }

  const handleToggleStatus = (todo) => {
    /* הקוד המקורי היה בתוך onClick של status-btn:
    fetch(`http://localhost:3000/todos/${todo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !todo.completed }),
    })
    .then(fetchMyTodos)
    .catch(() => setError("עדכון הסטטוס נכשל")); */
    fetch(`http://localhost:3000/todos/${todo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !todo.completed }),
    })
    .then(fetchMyTodos)
    .catch(() => setError("עדכון הסטטוס נכשל"));
  };

  const handleDeleteTodo = (todo) => {
    /* הקוד המקורי היה בתוך onDelete של ActionMenu:
    if (window.confirm("למחוק משימה זו?")) {
      fetch(`http://localhost:3000/todos/${todo.id}`, { method: "DELETE" })
      .then(fetchMyTodos)
      .catch(() => setError("מחיקת המשימה נכשלה"));
    } */
    if (window.confirm("למחוק משימה זו?")) {
      fetch(`http://localhost:3000/todos/${todo.id}`, { method: "DELETE" })
      .then(fetchMyTodos)
      .catch(() => setError("מחיקת המשימה נכשלה"));
    }
  };

  const handleSaveTodo = () => {
    /* הקוד המקורי היה בתוך onSave של EditModal:
    const isNew = !editingTodo.id;
    const todoToSave = { ...editingTodo, userId: String(currentUserId) };
    fetch(isNew ? "http://localhost:3000/todos" : `http://localhost:3000/todos/${editingTodo.id}`, {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(todoToSave),
    })
    .then(() => { fetchMyTodos(); setEditingTodo(null); })
    .catch(() => setError("שמירת המשימה נכשלה")); */
    const isNew = !editingTodo.id;
    const todoToSave = { ...editingTodo, userId: String(currentUserId) };
    fetch(isNew ? "http://localhost:3000/todos" : `http://localhost:3000/todos/${editingTodo.id}`, {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(todoToSave),
    })
    .then(() => { fetchMyTodos(); setEditingTodo(null); })
    .catch(() => setError("שמירת המשימה נכשלה"));
  };

  function renderTodoCard(todo) {
    return (
      <div key={todo.id} className="post-card">
        <div className="post-main-row">
          <div className="right-controls">
            <button
              className="status-btn"
              onClick={() => handleToggleStatus(todo)}
            >
              {todo.completed ? "✅" : "⭕"}
            </button>
          </div>
          <div className="title-area">
            <strong className={`post-title ${todo.completed ? "completed-task" : ""}`}>
              {todo.title}
            </strong>
          </div>
          <div className="post-id-area">ID: {todo.id}</div>
          <ActionMenu
            onEdit={() => setEditingTodo(todo)}
            onDelete={() => handleDeleteTodo(todo)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="posts-container">
      {error && <div className="error-banner">{error}</div>}

      <div className="top-actions">
        <button id="addPost-btn" onClick={() => setEditingTodo({ title: "", completed: false })}>
          משימה חדשה +
        </button>

        <div className="sort-wrapper">
          <select
            className="select-search sort-select"
            value={sortTerm}
            onChange={(e) => setSortTerm(e.target.value)}
          >
            <option value="default">מצב רגיל</option>
            <option value="id">לפי מספר (ID)</option>
            <option value="title">לפי א'-ב' (כותרת)</option>
          </select>
          <button className="btn-sort" onClick={handleSortExecute}>
            בצע מיון
          </button>
        </div>

        <button id="search-btn" onClick={() => setIsSearching(true)}>
          🔍 חיפוש
        </button>
      </div>

      <div className="my-posts-list">
        {allTodos.length > 0 ? (
          allTodos.map((todo) => renderTodoCard(todo))
        ) : (
          <p className="no-data-msg">אין משימות להצגה</p>
        )}
      </div>

      {isSearching && (
        <div className="search-modal">
          <div className="header-search-modal">
            <select
              className="select-search"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setSearchValue("");
              }}
            >
              <option value="id">ID</option>
              <option value="title">כותרת</option>
              <option value="completed">סטטוס</option>
            </select>
            {searchTerm === "completed" ? (
              <select
                className="input-search-modal"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
              >
                <option value="">בחר סטטוס...</option>
                <option value="true">בוצע ✅</option>
                <option value="false">טרם בוצע ⭕</option>
              </select>
            ) : (
              <input
                className="input-search-modal"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="חפש משימה..."
              />
            )}
            <button className="btn-search-modal" onClick={() => setFinalQuery(searchValue)}>
              חפש
            </button>
            <button className="btn-close-search" onClick={() => { setIsSearching(false); setFinalQuery(""); }}>
              סגור
            </button>
          </div>
          <div className="results-container">
            <div className="search-results-list">
              {finalQuery !== "" && searchResults.length === 0 ? (
                <div className="no-results-container">
                  <p className="no-results-text">❌ אין תוצאות</p>
                </div>
              ) : (
                searchResults.map((todo) => renderTodoCard(todo))
              )}
            </div>
          </div>
        </div>
      )}

      {editingTodo && (
        <EditModal
          title={editingTodo.id ? "עריכת משימה" : "משימה חדשה"}
          onSave={handleSaveTodo}
          onCancel={() => setEditingTodo(null)}
        >
          <input
            className="modern-input"
            value={editingTodo.title}
            onChange={(e) => setEditingTodo({ ...editingTodo, title: e.target.value })}
            placeholder="מה המשימה?"
          />
        </EditModal>
      )}
    </div>
  );
}

export default Todos;