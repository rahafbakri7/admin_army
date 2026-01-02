// src/EditRankWire.jsx
import {API} from "./apiConfig.js";
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

export default function EditRankWire() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [ranks, setRanks] = useState([]);
  const [wires, setWires] = useState([]);
  const [selectedRank, setSelectedRank] = useState("");
  const [selectedWire, setSelectedWire] = useState("");
  const [loading, setLoading] = useState(true);

  // =======================
  // SECURITY HELPERS
  // =======================
  const redirectLogin = (msg = "يرجى تسجيل الدخول") => {
    Swal.fire("غير مصرح", msg, "error").then(() => {
      try {
        localStorage.removeItem("user");
        localStorage.removeItem("access_level");
      } catch {}
      navigate("/"); // change to "/login" if your login route is /login
    });
  };

  const isUnauthorizedPayload = (payload) => {
    if (!payload || Array.isArray(payload)) return false;
    const msg = String(payload.message || "").toLowerCase();
    return payload.success === false && msg.includes("unauthorized");
  };

  const safeJson = async (res) => {
    const text = await res.text();
    try {
      return text ? JSON.parse(text) : null;
    } catch {
      throw new Error("Invalid JSON from server");
    }
  };

  const fetchJSON = async (url, options = {}) => {
    const res = await fetch(url, {
      credentials: "include", // ✅ IMPORTANT
      cache: "no-store",
      ...options,
    });

    const payload = await safeJson(res);

    if (res.status === 401 || res.status === 403 || isUnauthorizedPayload(payload)) {
      const err = new Error("UNAUTHORIZED");
      err.code = "UNAUTHORIZED";
      throw err;
    }

    return payload;
  };

  // Load Rank + Wire lists + member old values
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user?.id) {
      redirectLogin("لا يوجد مستخدم مسجّل على الجهاز");
      return;
    }

    let mounted = true;
    const ac = new AbortController();

    const loadAll = async () => {
      try {
        // 1) Load ranks
        const rankData = await fetchJSON(API.get_Rank, {
          signal: ac.signal,
        });
        if (mounted) setRanks(Array.isArray(rankData) ? rankData : []);

        // 2) Load wires
        const wireData = await fetchJSON(API.get_wire, {
          signal: ac.signal,
        });
        if (mounted) setWires(Array.isArray(wireData) ? wireData : []);

        // 3) Load member (old rank+wire)
        const memberJson = await fetchJSON(
          `${API.get_MemberById}?id=${id}`,
          { signal: ac.signal }
        );

        console.log("memberJson from API:", memberJson);

        if (memberJson?.success && memberJson?.data) {
          const dbRank = (memberJson.data.Rank_at_the_end_of_service || "").trim();
          const dbWire = (memberJson.data.wire || "").trim();

          console.log("DB rank value:", dbRank);
          console.log("DB wire value:", dbWire);

          if (mounted) {
            setSelectedRank(dbRank);
            setSelectedWire(dbWire);
          }
        } else if (isUnauthorizedPayload(memberJson)) {
          redirectLogin("انتهت الجلسة");
        }
      } catch (err) {
        console.error("Error loading data:", err);
        if (err?.code === "UNAUTHORIZED") redirectLogin("انتهت الجلسة");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadAll();

    return () => {
      mounted = false;
      ac.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Save update
  const saveUpdate = () => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user?.id) {
      redirectLogin("يرجى تسجيل الدخول");
      return;
    }

    const form = new FormData();
    form.append("id", id);
    form.append("Rank_at_the_end_of_service", selectedRank);
    form.append("wire", selectedWire);

    fetch(API.update_rank_wire, {
      method: "POST",
      credentials: "include", // ✅ IMPORTANT
      cache: "no-store",
      body: form,
    })
      .then((res) => res.json())
      .then((data) => {
        if (data?.success) {
          Swal.fire("نجاح", "تم تحديث الرتبة والسلك بنجاح", "success").then(() => {
            navigate("/membersTable");
          });
        } else if (
          data?.success === false &&
          String(data?.message || "").toLowerCase().includes("unauthorized")
        ) {
          redirectLogin("انتهت الجلسة");
        } else {
          Swal.fire("خطأ", data?.message || "حدث خطأ أثناء التحديث", "error");
        }
      })
      .catch(() => {
        Swal.fire("خطأ", "حدث خطأ في الاتصال بالسيرفر", "error");
      });
  };

  if (loading) {
    return (
      <div
        dir="rtl"
        style={{
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontFamily: "Tajawal",
          background: "#d9d7aa",
        }}
      >
        جاري التحميل...
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      style={{
        minHeight: "100vh",
        margin: 0,
        padding: 0,
        boxSizing: "border-box",
        fontFamily: "Tajawal, sans-serif",
        backgroundColor: "#d9d7aa",
        backgroundImage: `
          repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(0,0,0,0.02) 35px, rgba(0,0,0,0.02) 70px),
          repeating-linear-gradient(-45deg, transparent, transparent 35px, rgba(0,0,0,0.02) 35px, rgba(0,0,0,0.02) 70px)
        `,
        backgroundAttachment: "fixed",
      }}
    >
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "20px",
        }}
      >
        {/* Card */}
        <div
          style={{
            width: "520px",
            maxWidth: "95%",
            background: "rgba(255, 255, 255, 0.96)",
            borderRadius: "18px",
            boxShadow: "0 18px 40px rgba(0,0,0,0.18)",
            padding: "35px 40px 30px",
            position: "relative",
          }}
        >
          <h2
            style={{
              textAlign: "center",
              marginBottom: "25px",
              fontSize: "28px",
              fontWeight: "700",
              color: "#333",
            }}
          >
            تعديل الرتبة والسلك
          </h2>

          {/* Rank */}
          <div style={{ marginBottom: "18px" }}>
            <label style={{ fontWeight: "600", marginBottom: "6px", display: "block" }}>
              الرتبة:
            </label>
            <select
              style={styles.select}
              value={selectedRank}
              onChange={(e) => setSelectedRank(e.target.value)}
            >
              <option value="">اختر الرتبة</option>
              {ranks.map((r) => (
                <option key={r.id} value={(r.Rank || "").trim()}>
                  {r.Rank}
                </option>
              ))}
            </select>
          </div>

          {/* Wire */}
          <div style={{ marginBottom: "10px" }}>
            <label style={{ fontWeight: "600", marginBottom: "6px", display: "block" }}>
              السلك:
            </label>
            <select
              style={styles.select}
              value={selectedWire}
              onChange={(e) => setSelectedWire(e.target.value)}
            >
              <option value="">اختر السلك</option>
              {wires.map((w) => (
                <option key={w.id} value={(w.Wire || "").trim()}>
                  {w.Wire}
                </option>
              ))}
            </select>
          </div>

          {/* Buttons */}
          <div
            style={{
              marginTop: "28px",
              display: "flex",
              justifyContent: "center",
              gap: "10px",
            }}
          >
            <button style={styles.back} onClick={() => navigate("/membersTable")}>
              رجوع
            </button>
            <button style={styles.save} onClick={saveUpdate}>
              حفظ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  select: {
    width: "100%",
    padding: "10px 14px",
    borderRadius: "999px",
    border: "1px solid #b7b09a",
    fontSize: "15px",
    backgroundColor: "#fbf7e8",
    outline: "none",
    boxShadow: "0 0 0 1px rgba(255,255,255,0.6)",
  },
  save: {
    background: "#1f6312",
    padding: "10px 28px",
    color: "white",
    border: "none",
    borderRadius: "999px",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "600",
    boxShadow: "0 4px 10px rgba(0,0,0,0.25)",
  },
  back: {
    background: "#777",
    padding: "10px 26px",
    color: "white",
    border: "none",
    borderRadius: "999px",
    cursor: "pointer",
    fontSize: "15px",
  },
};
