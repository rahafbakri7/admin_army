import {API} from "./apiConfig.js";
import React, { useState } from "react";
import Swal from "sweetalert2";

function Login() {
  const [user_name, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
   const res = await fetch(API.LOGIN, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  credentials: "include", // ✅ REQUIRED for PHP sessions
  body: JSON.stringify({ user_name, password }),
});


      const result = await res.json();

      if (!result.success) {
        Swal.fire("خطأ", result.message || "Login failed", "error");
        return;
      }

      const user = result.data;

      // ✅ Save full user + access level (used later in dashboard/new-admin guard)
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("access_level", String(user.access_level ?? ""));
      localStorage.setItem("governorate_access", String(user.governorate_access ?? ""));
      localStorage.setItem(
        "access_all_governorates",
        String(user.access_all_governorates ?? 0)
      );

      // ✅ ALWAYS go to dashboard after login (even if access_level = -1)
      window.location.href = "/dashboard";
    } catch (err) {
      Swal.fire("خطأ", "فشل الاتصال بالخادم", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <form onSubmit={handleLogin} style={styles.card} dir="rtl">
        <h2 style={styles.title}>تسجيل دخول</h2>

        <label style={styles.label}>اسم المستخدم</label>
        <input
          type="text"
          placeholder="اسم المستخدم"
          value={user_name}
          onChange={(e) => setUserName(e.target.value)}
          style={styles.input}
          required
        />

        <label style={styles.label}>كلمة المرور</label>
        <input
          type="password"
          placeholder="كلمة المرور"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={styles.input}
          required
        />

        <button type="submit" style={styles.button} disabled={loading}>
          {loading ? "جاري الدخول..." : "تسجيل دخول"}
        </button>
      </form>
    </div>
  );
}

const styles = {
  page: {
    height: "100vh",
    width: "100%",
    backgroundImage: "url('/bgg.png')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "none",
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    background: "white",
    padding: "25px",
    borderRadius: "16px",
    boxShadow: "0 0 20px rgba(0,0,0,0.2)",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  title: {
    textAlign: "center",
    marginBottom: "10px",
    fontSize: "24px",
    fontWeight: "600",
  },
  label: {
    fontSize: "14px",
    color: "#555",
  },
  input: {
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    background: "#eef2ff",
    fontSize: "15px",
    width: "100%",
    boxSizing: "border-box",
  },
  button: {
    marginTop: "10px",
    background: "#333",
    color: "white",
    border: "none",
    borderRadius: "8px",
    padding: "12px",
    fontSize: "16px",
    cursor: "pointer",
    width: "100%",
  },
};

export default Login;
