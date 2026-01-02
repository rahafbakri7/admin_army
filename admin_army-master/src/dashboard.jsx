import {API} from "./apiConfig.js";
import React, { useEffect, useState } from "react";
import Header from "./header.jsx";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

export default function HomePage() {
  const navigate = useNavigate();

  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [userName, setUserName] = useState("");

  const LOGIN_PATH = "/"; // change to "/login" if your login route is /login

  const redirectToLogin = async () => {
    try {
      localStorage.removeItem("user");
      localStorage.removeItem("access_level");
      localStorage.removeItem("governorate_access");
      localStorage.removeItem("access_all_governorates");
    } catch (_) {}
    navigate(LOGIN_PATH);
  };

  const isUnauthorizedPayload = (payload) => {
    if (!payload || Array.isArray(payload)) return false;
    const msg = String(payload.message || "").toLowerCase();
    return payload.success === false && msg.includes("unauthor");
  };

  const fetchAuthJson = async (url) => {
    const res = await fetch(url, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    if (res.status === 401 || res.status === 403) {
      await Swal.fire("تنبيه", "انتهت الجلسة، الرجاء تسجيل الدخول", "info");
      await redirectToLogin();
      throw new Error("Unauthorized");
    }

    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch (_) {
      throw new Error("Invalid JSON response");
    }

    if (isUnauthorizedPayload(json)) {
      await Swal.fire("تنبيه", "انتهت الجلسة، الرجاء تسجيل الدخول", "info");
      await redirectToLogin();
      throw new Error("Unauthorized");
    }

    return json;
  };

  // ================================
  // CHECK USER ACCESS LEVEL + NAME
  // ================================
  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      navigate(LOGIN_PATH);
      return;
    }

    let parsed;
    try {
      parsed = JSON.parse(userStr);
    } catch {
      navigate(LOGIN_PATH);
      return;
    }

    // ✅ Name (your login returns: name + user_name)
    setUserName(parsed.name || parsed.user_name || parsed.username || "");

    // ✅ Show button immediately from localStorage (fast)
    // (works even if DB request fails)
    const localAccess =
      Number(parsed.access_level ?? localStorage.getItem("access_level"));
    setIsSuperAdmin(localAccess === -1);

    // ✅ Verify access level from DB (must send cookies!)
    // Add t=Date.now to avoid caching
    fetchAuthJson(
      `${API.get_user}?id=${parsed.id}&t=${Date.now()}`
    )
      .then((result) => {
        if (result?.success) {
          const dbLevel = Number(result.data?.access_level);
          setIsSuperAdmin(dbLevel === -1);

          // If DB has name, override
          if (result.data?.name) setUserName(result.data.name);
        }
      })
      .catch((err) => {
        if (err?.message !== "Unauthorized") console.log("Error checking user:", err);
      });
  }, [navigate]);

  return (
    <div style={styles.page} dir="rtl">
      {/* Header */}
      <Header />

      {/* Welcome */}
      <h2 style={styles.welcome}>مرحباً ,{userName}</h2>

      {/* Top Buttons */}
      <div style={styles.navRight}>
        <div style={styles.actionsRow}>
          {/* Always visible */}
          <button style={styles.actionBtn} onClick={() => navigate("/newfile")}>
            ملف جديد
          </button>

          {/* Only SUPER ADMIN */}
          {isSuperAdmin && (
            <button style={styles.actionBtn} onClick={() => navigate("/newadmin")}>
              مستخدم جديد
            </button>
          )}
        </div>
      </div>

      {/* Cards */}
      <div style={styles.cardsRow}>
        <div style={styles.card} onClick={() => navigate("/MembersTable")}>
          ملفات المنتسبين
        </div>

        <div style={styles.card} onClick={() => navigate("/DeadMembersTable")}>
          حالات الوفاة
        </div>

        <div style={styles.card} onClick={() => navigate("/ResignationMembersTable")}>
          ملفات الاستقالة
        </div>

        <div style={styles.card} onClick={() => navigate("/FiredMembersTable")}>
          ملفات الطرد
        </div>
      </div>
    </div>
  );
}

// ================================
// STYLES (UNCHANGED STRUCTURE)
// ================================
const styles = {
  page: {
    backgroundColor: "#ebe9dc",
    minHeight: "100vh",
    paddingBottom: "60px",
    fontFamily: "Tahoma, sans-serif",
  },

  welcome: {
    marginTop: "10px",
    paddingRight: "40px",
    fontSize: "24px",
    fontWeight: "bold",
  },

  navRight: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
  },

  actionsRow: {
    marginTop: "10px",
    display: "flex",
    justifyContent: "flex-end",
    gap: "5px",
    paddingRight: "1px",
  },

  actionBtn: {
    backgroundColor: "#595959",
    color: "white",
    padding: "10px 70px",
    borderRadius: "6px",
    fontSize: "17px",
    border: "none",
    cursor: "pointer",
  },

  cardsRow: {
    marginTop: "80px",
    display: "flex",
    justifyContent: "center",
    gap: "5px",
    flexWrap: "wrap",
  },

  card: {
    backgroundColor: "#595959",
    color: "white",
    width: "260px",
    height: "100px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: "2px",
    fontSize: "20px",
    fontWeight: "bold",
    cursor: "pointer",
  },
};
