import { Outlet, useNavigate, useLocation, useParams } from "react-router-dom";
import "./home.css";

function Home() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const currentUserName = currentUser?.name || "אורח";

  function handleLogout() {
    localStorage.removeItem("currentUser");
    navigate("/login");
  }

  const isActive = (path) => location.pathname.includes(path);

  return (
    <div className="home-wrapper">
      <nav className="top-navbar">
        <div className="nav-content">
          <div className="nav-right">
            <span className="user-welcome">שלום, {currentUserName}</span>
          </div>
          
          <div className="nav-center">
            <button 
              className={location.pathname === `/users/${userId}/home` ? 'active' : ''} 
              onClick={() => navigate(`/users/${userId}/home`)}
            >
              דף הבית
            </button>
            <button 
              className={isActive('posts') ? 'active' : ''} 
              onClick={() => navigate(`posts`)}
            >
              הפוסטים שלי
            </button>
            <button 
              className={isActive('todos') ? 'active' : ''} 
              onClick={() => navigate(`todos`)}
            >
              משימות
            </button>
            <button 
              className={isActive('albums') ? 'active' : ''} 
              onClick={() => navigate(`albums`)}
            >
              אלבומים
            </button>
            <button 
              className={isActive('info') ? 'active' : ''} 
              onClick={() => navigate(`info`)}
            >
              מידע אישי
            </button>
          </div>

          <div className="nav-left">
            <button className="logout-btn-nav" onClick={handleLogout}>התנתק</button>
          </div>
        </div>
      </nav>

      <main className="main-content-area">
        <div className="posts-container-centered">
          <Outlet /> 
        </div>
      </main>
    </div>
  );
}

export default Home;