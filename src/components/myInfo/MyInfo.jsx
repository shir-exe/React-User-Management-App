import "./myInfo.css";

function MyInfo() {
    const userFromStorage = localStorage.getItem("currentUser");
    const myInfo = userFromStorage ? JSON.parse(userFromStorage) : null;
    if (!myInfo) {
        return <p style={{ color: "white", textAlign: "center", marginTop: "50px" }}>טוען מידע משתמש...</p>;
    }
    
    return (
        <div className="myinfo-inner-container">
            <div className="myinfo-card">
                <h2 className="myinfo-title">הפרופיל שלי</h2>
                
                <div className="myinfo-item">
                    <span className="myinfo-label">שם מלא:</span>
                    <span className="myinfo-value">{myInfo.name}</span>
                </div>

                <div className="myinfo-item">
                    <span className="myinfo-label">שם משתמש:</span>
                    <span className="myinfo-value">{myInfo.username}</span>
                </div>

                <div className="myinfo-item">
                    <span className="myinfo-label">אימייל:</span>
                    <span className="myinfo-value">{myInfo.email}</span>
                </div>

                <div className="myinfo-item">
                    <span className="myinfo-label">טלפון:</span>
                    <span className="myinfo-value">{myInfo.phone}</span>
                </div>

                <div className="myinfo-item">
                    <span className="myinfo-label">כתובת:</span>
                    <span className="myinfo-value">
                        {myInfo.address?.street}, {myInfo.address?.city}
                    </span>
                </div>

                <div className="myinfo-item">
                    <span className="myinfo-label">חברה:</span>
                    <span className="myinfo-value">{myInfo.company?.name}</span>
                </div>
            </div>
        </div>
    );
}

export default MyInfo;