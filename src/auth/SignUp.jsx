import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import "./SignUp.css";

function SignUp() {
  const [showSignUpForm, setShowSignUpForm] = useState(false);
  const [serverError, setServerError] = useState("");
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    getValues,
    watch,
    formState: { errors },
  } = useForm({
    mode: "onTouched",
    defaultValues: { address: { geo: { lat: "", lng: "" } }, company: {} },
  });

  function checkAndContinue() {
    const { username } = getValues();
    fetch(`http://localhost:3000/users?username=${username}`)
      .then((res) => res.json())
      .then((user) => {
        if (user.length > 0) {
          setServerError("שם משתמש כבר תפוס במערכת");
        } else {
          setServerError("");
          setShowSignUpForm(true);
        }
      })
      .catch((err) => {
        setServerError("שגיאה בחיבור לשרת");
        console.error(err);
      });
  }

  function onSubmit(data) {
    const { verifyPassword, ...dataToSend } = data;

    fetch("http://localhost:3000/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dataToSend),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Registration failed");
        return res.json();
      })
      .then((newUser) => {
        const { website, ...userWithoutPassword } = newUser;
        localStorage.setItem("currentUser", JSON.stringify(userWithoutPassword));
        setServerError("");
                navigate(`/users/${newUser.id}/home`);
      })
      .catch((err) => {
        setServerError("שגיאה בביצוע ההרשמה, אנא נסה שוב");
        console.error(err);
      });
  }

  return (
    <div className="signup-page-wrapper">
      <div className={`signup-card ${showSignUpForm ? "expanded" : ""}`}>
        <h1 className="signup-title">יצירת חשבון חדש</h1>
        {!showSignUpForm ? (
          <div className="signup-step-container">
            <div className="input-group">
              <input
                {...register("username", { required: "חובה להזין שם משתמש" })}
                placeholder="בחר שם משתמש"
              />
              {errors.username && <span className="error-text">{errors.username.message}</span>}
            </div>

            <div className="input-group">
              <input
                type="password"
                {...register("website", { required: "חובה להזין סיסמה" })}
                placeholder="סיסמה"
              />
              {errors.website && <span className="error-text">{errors.website.message}</span>}
            </div>

            <div className="input-group">
              <input
                type="password"
                {...register("verifyPassword", {
                  required: "יש לאמת סיסמה",
                  validate: (v) => v === watch("website") || "הסיסמאות לא תואמות",
                })}
                placeholder="אימות סיסמה"
              />
              {errors.verifyPassword && <span className="error-text">{errors.verifyPassword.message}</span>}
            </div>

            <button className="signup-next-btn" onClick={handleSubmit(checkAndContinue)}>
              המשך למילוי פרטים
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="signup-full-form">
            <div className="form-grid">
              <section className="form-section">
                <h3>פרטים אישיים</h3>
                <input {...register("name", { required: "שם מלא חובה" })} placeholder="שם מלא" />
                <input {...register("email", { required: "אימייל חובה" })} placeholder="אימייל" />
                <input {...register("phone", { required: "טלפון חובה" })} placeholder="טלפון" />
              </section>

              <section className="form-section">
                <h3>כתובת וחברה</h3>
                <input {...register("address.street")} placeholder="רחוב" />
                <input {...register("address.city")} placeholder="עיר" />
                <input {...register("company.name")} placeholder="שם חברה" />
              </section>
            </div>

            <div className="form-actions">
              <button type="submit" className="signup-submit-btn">סיום והרשמה</button>
              <button type="button" className="back-btn" onClick={() => setShowSignUpForm(false)}>
                חזור
              </button>
            </div>
          </form>
        )}

        {serverError && <p className="server-error-msg">{serverError}</p>}
      </div>
    </div>
  );
}

export default SignUp;