import {API} from "../apiConfig.js";
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../header.jsx";   
import Governorate from "./Governorate.jsx";
import Judiciary from "./Judiciary.jsx";
import Circles from "./Circles.jsx";
import GovernorateSecretary from "./GovernorateSecretary.jsx"; 
import CirclesPresident from "./CirclesPresident.jsx"; 
import Delegate from "./Delegate.jsx"; 
import Wire from "./Wire.jsx"; 
import Specialty from "./Specialty.jsx"; 
import Rank from "./Rank.jsx";

function Settings() {
  const navigate = useNavigate(); 

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (!user) navigate("/");
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div style={styles.page} dir="rtl">

      {/* ================= GLOBAL HEADER ================ */}
      <Header />    {/* ✅ Navbar replaced with Header component */}

      {/* ================= TITLES ================ */}
      <div style={styles.titles}>
        <h1 style={styles.title}>الإعدادات</h1>
        <h1 style={styles.subtitle}>ادخال الدائرة و المندوب</h1>
      </div>

      {/* ================= GRID ================ */}
      <div style={styles.grid}>
        <div style={styles.col}>
          <button 
          style={styles.btn}
          onClick={() => navigate("/governorate")}
        >
          المحافظة
          </button>

          <button style={styles.btn} onClick={()=>navigate("/circles")}>ادخال الدوائر</button>
          <button style={styles.btn} onClick={()=>navigate("/Delegate")}>ادخال المندوبين</button>
          <button style={styles.btn} onClick={()=>navigate("/Rank")}>الرتبة في نهاية الخدمة</button>
        </div>

        <div style={styles.col}>
            <button 
          style={styles.btn}
          onClick={() => navigate("/judiciary")}
        >
          القضاء
          </button>
          <button style={styles.btn} onClick={()=> navigate("/GovernorateSecretary")}>أمين المنطقة</button>
          <button style={styles.btn} onClick={()=>navigate("/wire")}>السلك</button>
          
        </div>

        <div style={styles.col}>
          <button style={styles.btn} onClick={()=> navigate("/Cities")}> البلده</button>
          <button style={styles.btn} onClick={()=> navigate("/CirclesPresident")}>رؤساء الدوائر</button>
          <button style={styles.btn} onClick={()=>navigate("/Specialty")}>الاختصاص</button>
          <button style={{ ...styles.btn, visibility: "hidden" }}>.</button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f4f3e3",
  },

  /* ================= TITLES ================= */
  titles: {
    marginTop: "20px",
    textAlign: "right",
    padding: "0 20px",
  },

  title: {
    fontSize: "35px",
    fontWeight: "700",
    color: "#1a7c1a",
  },

  subtitle: {
    marginTop: "10px",
    fontSize: "22px",
    fontWeight: "400",
  },

  /* ================= GRID ================= */
  grid: {
    display: "flex",
    justifyContent: "space-between",
    padding: "20px 5vw",
    gap: "20px",
    flexWrap: "wrap",
    
  },

  col: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    flex: "1",
    minWidth: "280px",
    alignItems: "right",
  },

  /* ================= BUTTON ================= */
  btn: {
    width: "100%",
    maxWidth: "350px",
    height: "35px",
    background: "#5f8747",
    color: "white",
    border: "none",
    borderRadius: "10px",
    fontSize: "13px",
    cursor: "pointer",
  },
};

export default Settings;
