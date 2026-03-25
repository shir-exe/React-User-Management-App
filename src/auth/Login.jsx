import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

function Login() {
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  function checkValidAndExist() {
    if (userName === '' || password === '') {
      setError('יש למלא את כל השדות');
      return;
    }

    fetch(`http://localhost:3000/users?username=${userName}&website=${password}`)
      .then(res => res.json())
      .then(users => {
        if (users.length > 0) {
          const user = users[0];
          const { website, ...userWithoutPassword } = user;
          
          localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
          setError('');
                    navigate(`/users/${user.id}/home`); 
        } else {
          setError('שם משתמש או סיסמה לא נכונים');
        }
      })
      .catch(err => {
        setError('שגיאת שרת - התחברות נכשלה, אנא נסה שוב מאוחר יותר');
        console.error(err);
      });
  }

  return (
    <div className="login-page-wrapper">
      <div className="login-card">
        <h1 className="login-title">כניסה למערכת</h1>
        
        <div className="input-group">
          <input 
            type='text' 
            placeholder='שם משתמש' 
            value={userName} 
            onChange={(e) => setUserName(e.target.value)} 
            required 
          />
        </div>
        
        <div className="input-group">
          <input 
            type='password' 
            placeholder='סיסמה' 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
          />
        </div>

        {error && <p className="login-error-msg">{error}</p>}
        
        <button className="main-login-btn" onClick={checkValidAndExist}>
          התחבר
        </button>

        <div className="login-footer">
          <span>אין לך חשבון?</span>
          <button 
            className="switch-to-signup-btn" 
            onClick={() => navigate('/signup')}
          >
            להרשמה כעת
          </button>
        </div>
      </div>
    </div>
  );
}

export default Login;