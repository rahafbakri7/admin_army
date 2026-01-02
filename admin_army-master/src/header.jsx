import React from "react";
import { useNavigate } from "react-router-dom";

export default function Header() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div style={styles.navbar}>

      {/* RIGHT SIDE BUTTONS */}
      <div style={styles.navRight}>

        {/* الصفحة الرئيسية */}
        <button onClick={() => navigate("/dashboard")} style={styles.navActive}>
          <img 
            src="/mac.svg"
            alt="home"
            style={styles.btnIcon}
          />
          الصفحة الرئيسية
        </button>

        {/* الإعدادات */}
        <button onClick={() => navigate("/settings")} style={styles.navBtn}>
          <img 
            src="/settings.png"
            alt="settings"
            style={styles.btnIcon}
          />
          الإعدادات
        </button>

      </div>

      {/* LOGOUT */}
      <button style={styles.logoutBtn} onClick={logout}>
        تسجيل خروج
      </button>
    </div>
  );
}

const styles = {
  navbar: {
    width: "100%",
    background: "#333",
    height: "60px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 20px",
    flexWrap: "wrap",
  },

  navRight: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },

  navBtn: {
    background: "#555",
    color: "#fff",
    border: "none",
    padding: "12px 35px",
    borderRadius: "5px",
    fontSize: "16px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },

  navActive: {
    background: "#f4f3e3",
    color: "#000",
    border: "none",
    padding: "8px 35px",
    borderRadius: "5px",
    fontSize: "16px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },

  logoutBtn: {
    background: "#fff",
    color: "#000",
    border: "none",
    padding: "12px 40px",
    borderRadius: "5px",
    fontSize: "16px",
    cursor: "pointer",
    marginTop: "2px",
    position: "relative",
    right: "-50px",
  },

  btnIcon: {
    width: 22,
    height: 22,
    verticalAlign: "middle",
  }
};
