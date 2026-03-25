import { Navigate, useParams, useNavigate } from "react-router-dom";
import "./ProtectedRoute.css"
function ProtectedRoute({ children }) {
  const { userId } = useParams();
  const navigate = useNavigate();

  const userFromStorage = localStorage.getItem("currentUser");
  const currentUser = userFromStorage ? JSON.parse(userFromStorage) : null;

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (String(userId) !== String(currentUser.id)) {
    return (
      <div style={{ textAlign: "center", marginTop: "50px" }}>
        <h2 style={{ color: "red" }}>אין לך הרשאה לגשת לדף זה</h2>
        <p>הדף שייך למשתמש אחר.</p>

        <button class="return-btn" onClick={() => navigate(-1)}>
          חזור לדף הקודם
        </button>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;