import {API} from "./apiConfig.js";
import Header from "./header.jsx"; 
import React, { useState, useEffect, useRef, useCallback } from "react";
import Select from "react-select";
import Swal from "sweetalert2";
import $ from "jquery";
import { useNavigate } from "react-router-dom";

import "datatables.net-dt";
import "datatables.net-dt/css/dataTables.dataTables.css";

export default function NewAdmin() {
  const navigate = useNavigate();
  const LOGIN_PATH = "/"; // change to "/login" if your login route is /login

  /* ================= ACCESS GUARD ================= */
  const [authorized, setAuthorized] = useState(false);

  const [governorates, setGovernorates] = useState([]);
  const [admins, setAdmins] = useState([]);

  const tableRef = useRef(null);
  const dtRef = useRef(null);
  const redirectedRef = useRef(false);

  const [form, setForm] = useState({
    user_name: "",
    password: "",
    name: "",
    access_level: "-1",
    governorate_access: [],
    allGovs: false,
  });

  /* ================= SECURITY HELPERS ================= */
  const goLogin = useCallback(
    async (msg = "يرجى تسجيل الدخول من جديد") => {
      if (redirectedRef.current) return;
      redirectedRef.current = true;

      try {
        localStorage.clear();
      } catch (_) {}

      await Swal.fire("غير مصرح", msg, "error");
      navigate(LOGIN_PATH, { replace: true });
    },
    [navigate]
  );

  const authFetch = useCallback(
    async (url, options = {}) => {
      const res = await fetch(url, {
        credentials: "include",
        cache: "no-store",
        ...options,
        headers: {
          Accept: "application/json",
          ...(options.headers || {}),
        },
      });

      // HTTP Unauthorized
      if (res.status === 401 || res.status === 403) {
        const e = new Error("Unauthorized");
        e.name = "Unauthorized";
        throw e;
      }

      // Safe JSON parse (some APIs return arrays)
      const text = await res.text();
      let json = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        const e = new Error("Invalid JSON response");
        e.name = "BadResponse";
        throw e;
      }

      // JSON Unauthorized
      if (
        json &&
        typeof json === "object" &&
        !Array.isArray(json) &&
        json.success === false &&
        String(json.message || "").toLowerCase().includes("unauthor")
      ) {
        const e = new Error("Unauthorized");
        e.name = "Unauthorized";
        throw e;
      }

      return json;
    },
    []
  );

  /* ================= GUARD ON MOUNT ================= */
  useEffect(() => {
    const user = localStorage.getItem("user");
    const accessLevel = localStorage.getItem("access_level");

    if (!user || accessLevel === null) {
      goLogin("يرجى تسجيل الدخول");
      return;
    }

    if (parseInt(accessLevel, 10) !== -1) {
      Swal.fire("غير مصرح", "ليس لديك صلاحية دخول هذه الصفحة", "error").then(() => {
        navigate(-1);
      });
      return;
    }

    setAuthorized(true);
  }, [goLogin, navigate]);

  /* ================= LOAD GOVERNORATES ================= */
  useEffect(() => {
    if (!authorized) return;

    const ac = new AbortController();

    authFetch(API.get_governoratesall, {
      signal: ac.signal,
    })
      .then((result) => {
        const arr = Array.isArray(result) ? result : [];
        const govOptions = arr.map((item) => ({
          value: item.id,
          label: item.Governorate,
        }));
        setGovernorates(govOptions);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        if (err?.name === "Unauthorized") return goLogin();
        console.log("get_governorates error:", err);
      });

    return () => ac.abort();
  }, [authorized, authFetch, goLogin]);

  /* ================= LOAD ADMINS ================= */
  const loadAdmins = useCallback(
    (signal) => {
      authFetch(API.get_userlist, { signal })
        .then((result) => {
          if (result?.success) setAdmins(result.data || []);
          else setAdmins([]);
        })
        .catch((err) => {
          if (err?.name === "AbortError") return;
          if (err?.name === "Unauthorized") return goLogin();
          console.log("get_users_list error:", err);
        });
    },
    [authFetch, goLogin]
  );

  useEffect(() => {
    if (!authorized) return;
    const ac = new AbortController();
    loadAdmins(ac.signal);
    return () => ac.abort();
  }, [authorized, loadAdmins]);

  /* ================= INIT DATATABLE ================= */
  useEffect(() => {
    if (!authorized) return;
    if (!tableRef.current) return;

    if (!dtRef.current) {
      dtRef.current = $(tableRef.current).DataTable({
  dom: "ftrip",   // f = search only (no length menu)
  lengthChange: false, // hide "10 entries"
  language: {
    search: "search:",
  },
});



      // delegate delete clicks (better than re-binding each time)
      $(tableRef.current).on("click", ".delete-btn", function () {
        const id = $(this).data("id");
        deleteUser(id);
      });
    }

    return () => {
      // cleanup on unmount
      try {
        if (dtRef.current) {
          $(tableRef.current).off("click", ".delete-btn");
          dtRef.current.destroy(true);
          dtRef.current = null;
        }
      } catch (_) {}
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authorized]);

  /* ================= UPDATE DATATABLE ================= */
  useEffect(() => {
    if (!authorized || !dtRef.current) return;

    const table = dtRef.current;
    table.clear();

    admins.forEach((u) => {
      table.row.add([
  u.id,
  u.user_name,
  u.name,
  u.access_level,
  `<button class='delete-btn' data-id='${u.id}'>حذف</button>`,
]);

    });

    table.draw(false);
  }, [admins, authorized]);

  /* ================= CREATE ADMIN ================= */
  const submitForm = () => {
    if (!form.user_name || !form.password || !form.name) {
      return Swal.fire("خطأ", "يرجى تعبئة جميع الحقول!", "error");
    }

    const finalGovAccess = form.allGovs
      ? "all"
      : (form.governorate_access || []).map((v) => v.value).join(",");

    const fd = new FormData();
    fd.append("user_name", form.user_name);
    fd.append("password", form.password);
    fd.append("name", form.name);
    fd.append("access_level", form.access_level);
fd.append("governorate_access", finalGovAccess);
    authFetch(API.ADMIN, {
      method: "POST",
      body: fd,
    })
      .then((result) => {
        // your API uses {status:true/false}
        if (result?.status) {
          Swal.fire("نجاح", "تم إنشاء المستخدم!", "success");

          setForm({
            user_name: "",
            password: "",
            name: "",
            access_level: "-1",
            governorate_access: [],
            allGovs: false,
          });

          const ac = new AbortController();
          loadAdmins(ac.signal);
        } else {
          Swal.fire("خطأ", result?.message || "فشل إنشاء المستخدم", "error");
        }
      })
      .catch((err) => {
        if (err?.name === "Unauthorized") return goLogin();
        console.log("create_admin error:", err);
      });
  };

  /* ================= DELETE USER ================= */
  const deleteUser = (id) => {
    Swal.fire({
      title: "هل أنت متأكد؟",
      text: "سيتم حذف المستخدم!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "نعم",
      cancelButtonText: "إلغاء",
    }).then((res) => {
      if (!res.isConfirmed) return;

      const fd = new FormData();
      fd.append("id", id);

      authFetch(API.DELETE_USER, {
        method: "POST",
        body: fd,
      })
        .then((result) => {
          if (result?.success) {
            Swal.fire("تم الحذف!", "", "success");
            const ac = new AbortController();
            loadAdmins(ac.signal);
          } else {
            Swal.fire("خطأ", result?.message || "فشل الحذف", "error");
          }
        })
        .catch((err) => {
          if (err?.name === "Unauthorized") return goLogin();
          console.log("delete_user error:", err);
        });
    });
  };

  /* ================= BLOCK RENDER ================= */
  if (!authorized) return null;

  /* ================= RENDER ================= */
  return (
    
    <div style={styles.page} dir="rtl">
  <div style={styles.header}>
    <Header />
  </div>



      {/* CREATE USER */}
      <div style={styles.box}>
        <h2 style={styles.boxTitle}> مستخدم جديد</h2>

        <label style={styles.label}>اسم المستخدم</label>
        <input
          style={styles.input}
          value={form.user_name}
          onChange={(e) => setForm({ ...form, user_name: e.target.value })}
        />

        <label style={styles.label}>كلمة السر</label>
        <input
          type="password"
          style={styles.input}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        <label style={styles.label}>الاسم الكامل</label>
        <input
          style={styles.input}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <label style={styles.label}>مستوى الوصول</label>
        <select
          style={styles.input}
          value={form.access_level}
          onChange={(e) => setForm({ ...form, access_level: e.target.value })}
        >
          <option value="-1">-1 (Super Admin)</option>
          <option value="1">1 (Standard Admin)</option>
          <option value="2">2 (Limited Admin)</option>
        </select>

        <label style={styles.label}>المحافظات</label>

        <div style={styles.checkboxRow}>
          <input
            type="checkbox"
            checked={form.allGovs}
            onChange={() => setForm({ ...form, allGovs: !form.allGovs })}
          />
          <span>جميع المحافظات</span>
        </div>

        <br></br><span>اختر المحافظات</span>{!form.allGovs && (
          <Select
            isMulti
            options={governorates}
            value={form.governorate_access}
            onChange={(v) => setForm({ ...form, governorate_access: v })}
          />
        )}

        <button style={styles.submitBtn} onClick={submitForm}>
          إدخال
        </button>
      </div>

      {/* USERS TABLE */}
      <div style={{ ...styles.boxx, marginTop: "40px" }}>
        <h2 style={styles.boxTitle}> </h2>

        <style>{`
          table.dataTable thead th { background:#e1d8bd !important; }
          table.dataTable tbody tr { background:#f4f1df !important; text-align:center; }
          table.dataTable tbody tr:nth-child(even){ background:#ebe7d3 !important; }
          .delete-btn{ background:#4682B4;color:#fff;border:none;padding:6px 14px;border-radius:6px;cursor:pointer }
          table.dataTable thead th {
    text-align: center !important;
  }
    table.dataTable td:nth-child(4) {
  text-align: center !important;
}
table.dataTable td:nth-child(1) {
  text-align: center !important;
}

        `}</style>

        <table ref={tableRef} className="display" style={{ width: "100%" }}>
          <thead>
  <tr>
    <th>ID</th>
    <th>اسم المستخدم</th>
    <th>الاسم</th>
    <th>مستوى الوصول</th>
    <th>الاجراءات</th>
  </tr>
</thead>

          <tbody />
        </table>
      </div>
    </div>
  );
}

/* ================= STYLES ================= */
const styles = {
  page: {
    minHeight: "100vh",
    background: "#ebe9dc",
    padding: "40px",
    fontFamily: "Tahoma",
  },
  pageTitle: {
    textAlign: "center",
    fontSize: "30px",
    fontWeight: "bold",
    marginBottom: "30px",
  },
  box: {
    background: "white",
    padding: "25px",
    borderRadius: "10px",
    boxShadow: "0 0 8px rgba(0, 0, 0, 0.15)",
    maxWidth: "800px",   // 👈 التحكم في السمك
  margin: "0 auto",
  },
  boxx: {
    background: "transparent",
    padding: "25px",
    borderRadius: "none",
    boxShadow: "none",
    marginTop:"20px",
    
  },
  boxTitle: {
    borderBottom: "none",
    marginBottom: "15px",
    paddingBottom: "10px",
    color:"green",
  },
  label: { display: "block", marginTop: "10px", fontWeight: "bold" },
  input: {
    width: "80%",
    padding: "10px",
    marginTop: "5px",
    borderRadius: "6px",
    border: "1px solid #999",
  },
  checkboxRow: { display: "flex", gap: "10px", marginTop: "10px" },
  submitBtn: {
    width: "100%",
    padding: "12px",
    marginTop: "20px",
    background: "#4a4a4a",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
 header: {
    marginTop: "-40px",   // moves the header closer to the top
    marginRight: "-40px",
    marginBottom:"40px",  // moves it more to the right in RTL
    display: "flex",      // keep existing flex layout if needed
    justifyContent: "space-between",
    alignItems: "center",
    position: "relative", // ensures margin works
    
  },
};
