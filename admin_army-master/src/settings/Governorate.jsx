import {API} from "../apiConfig.js";
import React, { useEffect, useMemo, useState } from "react";
import Header from "../header.jsx";
import Swal from "sweetalert2";

export default function Governorate() {
  // ===== API =====
  const API_GET = API.get_governoratesall;
  const API_INSERT = API.INSERT_GOVERNORATE;
  const API_UPDATE = API.UPDATE_GOVERNORATE;
  const API_DELETE = API.DELETE_GOVERNORATE;

  // ===== FRONTEND SECURITY (Redirect to Login) =====
  const LOGIN_PATH = "/"; // 🔥 change to "/login" if your login route is /login

  const redirectToLogin = () => {
    try {
      localStorage.removeItem("user");
      localStorage.removeItem("access_level");
      localStorage.removeItem("governorate_access");
      localStorage.removeItem("access_all_governorates");
    } catch (_) {}
    window.location.href = LOGIN_PATH;
  };

  const isUnauthorizedPayload = (payload) => {
    if (!payload || Array.isArray(payload)) return false;
    const msg = String(payload.message || "").toLowerCase();
    return payload.success === false && msg.includes("unauthor");
  };

  // ✅ Always use this for protected APIs
  const fetchAuthJson = async (url, options = {}) => {
    const res = await fetch(url, {
      cache: "no-store",
      credentials: "include",
      ...options,
    });

    // If server returns 401/403
    if (res.status === 401 || res.status === 403) {
      await Swal.fire("تنبيه", "انتهت الجلسة، الرجاء تسجيل الدخول", "info");
      redirectToLogin();
      throw new Error("Unauthorized");
    }

    // Try to parse JSON (some APIs return arrays)
    let payload = null;
    try {
      payload = await res.json();
    } catch (e) {
      // Not JSON (or empty response)
      throw new Error("Invalid JSON response");
    }

    // If server returns {success:false,message:"Unauthorized"}
    if (isUnauthorizedPayload(payload)) {
      await Swal.fire("تنبيه", "انتهت الجلسة، الرجاء تسجيل الدخول", "info");
      redirectToLogin();
      throw new Error("Unauthorized");
    }

    return payload;
  };

  // ===== STATE =====
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");

  const [page, setPage] = useState(0);
  const pageSize = 10;

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editRow, setEditRow] = useState(null);

  const [govName, setGovName] = useState("");
  const [fromNb, setFromNb] = useState("");
  const [toNb, setToNb] = useState("");

  // ===== Safe getters (if API keys differ) =====
  const getName = (r) => r?.Governorate ?? r?.governorate ?? r?.name ?? "";
  const getFrom = (r) => r?.fromNb ?? r?.from_nb ?? r?.from ?? "";
  const getTo = (r) => r?.toNb ?? r?.to_nb ?? r?.to ?? "";
  const getId = (r, idx) => r?.id ?? r?.ID ?? `${idx}-${getName(r)}-${getFrom(r)}-${getTo(r)}`;

  // ===== Fetch (protected) =====
  const load = async (signal) => {
    try {
      const data = await fetchAuthJson(`${API_GET}?t=${Date.now()}`, {
        method: "GET",
        signal,
      });

      const arr = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : [];

      setRows(arr);
      setPage(0);
    } catch (e) {
      if (e?.name === "AbortError") return;
      if (e?.message === "Unauthorized") return; // already redirected
      console.error(e);
      setRows([]);
    }
  };

  // ✅ Page Guard (redirect if not logged in)
  useEffect(() => {
    if (!localStorage.getItem("user")) {
      redirectToLogin();
      return;
    }

    const ac = new AbortController();
    load(ac.signal);
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ===== Filter + Pagination =====
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      const a = String(getName(r)).toLowerCase();
      const b = String(getFrom(r)).toLowerCase();
      const c = String(getTo(r)).toLowerCase();
      return a.includes(q) || b.includes(q) || c.includes(q);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, search]);

  const total = filtered.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, pageCount - 1);

  const startIndex = total === 0 ? 0 : safePage * pageSize + 1;
  const endIndex = total === 0 ? 0 : Math.min((safePage + 1) * pageSize, total);

  const currentPageRows = useMemo(() => {
    const start = safePage * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safePage]);

  const canPrev = safePage > 0;
  const canNext = safePage < pageCount - 1;

  // ===== Print (prints filtered list, no action column) =====
  const handlePrint = () => {
    const printRows = filtered;

    const html = `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>Print - المحافظات</title>
  <style>
    body{ font-family: Arial, Tahoma, sans-serif; padding: 20px; }
    h2{ margin: 0 0 12px; text-align: right; }
    table{ width: 100%; border-collapse: collapse; direction: rtl; }
    th, td{ border: 1px solid #bdbdbd; padding: 10px; text-align: right; font-size: 14px; }
    th{ background: #e6e4d7; }
    tr:nth-child(even){ background: #eeecdf; }
  </style>
</head>
<body>
  <h2>المحافظات</h2>
  <table>
    <thead>
      <tr>
        <th>المحافظات</th>
        <th>من الرقم</th>
        <th>إلى الرقم</th>
      </tr>
    </thead>
    <tbody>
      ${printRows
        .map(
          (r) => `
        <tr>
          <td>${escapeHtml(getName(r))}</td>
          <td>${escapeHtml(getFrom(r))}</td>
          <td>${escapeHtml(getTo(r))}</td>
        </tr>`
        )
        .join("")}
    </tbody>
  </table>
  <script>
    window.onload = function () { window.focus(); window.print(); };
  </script>
</body>
</html>`;

    const w = window.open("", "_blank", "width=900,height=700");
    if (!w) {
      Swal.fire("خطأ", "Popup Blocker منع فتح نافذة الطباعة.", "error");
      return;
    }
    w.document.open();
    w.document.write(html);
    w.document.close();
  };

  // ===== CRUD =====
  const resetForm = () => {
    setGovName("");
    setFromNb("");
    setToNb("");
  };

  const handleAdd = async () => {
    if (!govName || !fromNb || !toNb) {
      Swal.fire("خطأ", "جميع الحقول مطلوبة", "error");
      return;
    }

    try {
      const json = await fetchAuthJson(API_INSERT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Governorate: govName, fromNb, toNb }),
      });

      if (json?.success === false) {
        Swal.fire("خطأ", json?.message || "فشل الإدخال", "error");
        return;
      }

      Swal.fire({ icon: "success", title: "تمت الإضافة بنجاح", timer: 1200, showConfirmButton: false });
      setShowAddModal(false);
      resetForm();
      load();
    } catch (e) {
      if (e?.message === "Unauthorized") return;
      console.error(e);
      Swal.fire("خطأ", "فشل الإدخال", "error");
    }
  };

  const openEdit = (r) => {
    setEditRow(r);
    setGovName(getName(r));
    setFromNb(getFrom(r));
    setToNb(getTo(r));
    setShowEditModal(true);
  };

  const handleUpdate = async () => {
    console.log("UPDATE URL:", API_UPDATE);

    const id = editRow?.id ?? editRow?.ID;
    if (!id) {
      Swal.fire("خطأ", "ID غير موجود", "error");
      return;
    }

    try {
      const json = await fetchAuthJson(API_UPDATE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, Governorate: govName, fromNb, toNb }),
      });

      if (json?.success === false) {
        Swal.fire("خطأ", json?.message || "فشل التعديل", "error");
        return;
      }

      Swal.fire({ icon: "success", title: "تم التعديل بنجاح", timer: 1200, showConfirmButton: false });
      setShowEditModal(false);
      setEditRow(null);
      resetForm();
      load();
    } catch (e) {
      if (e?.message === "Unauthorized") return;
      console.error(e);
      Swal.fire("خطأ", "فشل التعديل", "error");
    }
  };

  const handleDelete = async (r) => {
    const id = r?.id ?? r?.ID;
    if (!id) {
      Swal.fire("خطأ", "ID غير موجود", "error");
      return;
    }

    const ok = await Swal.fire({
      title: "هل أنت متأكد؟",
      text: "لا يمكن التراجع بعد الحذف",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "نعم، احذف",
      cancelButtonText: "إلغاء",
    });

    if (!ok.isConfirmed) return;

    try {
      const json = await fetchAuthJson(API_DELETE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (json?.success === false) {
        Swal.fire("خطأ", json?.message || "فشل الحذف", "error");
        return;
      }

      Swal.fire({ icon: "success", title: "تم الحذف بنجاح", timer: 1200, showConfirmButton: false });
      load();
    } catch (e) {
      if (e?.message === "Unauthorized") return;
      console.error(e);
      Swal.fire("خطأ", "فشل الحذف", "error");
    }
  };

  return (
    <div className="gov-page" dir="rtl">
      <Header />

      <h1 className="gov-title">المحافظة</h1>

      <div className="gov-center">
        <button className="gov-new" onClick={() => setShowAddModal(true)}>
          محافظة جديدة
        </button>
      </div>

      {/* Tools row (like screenshot): Print LEFT, Search RIGHT */}
      <div className="gov-tools">
        <button className="gov-print" onClick={handlePrint}>
          Print
        </button>

        <div className="gov-search">
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />
          <span>:Search</span>
        </div>
      </div>

      {/* Table */}
      <div className="gov-tableWrap">
        <table className="gov-table">
          <thead>
            <tr>
              {/* IMPORTANT: keep this order to match screenshot */}
              <th className="th-action">Action</th>
              <th className="th-num">إلى الرقم</th>
              <th className="th-num">من الرقم</th>
              <th className="th-name">المحافظات</th>
            </tr>
          </thead>

          <tbody>
            {currentPageRows.map((r, idx) => (
              <tr key={getId(r, idx)}>
                <td className="td-action">
                  <div className="gov-actions">
                    {/* Delete must be last */}
                    <button className="gov-btn gov-edit" onClick={() => openEdit(r)}>
                      تعديل
                    </button>
                    <button className="gov-btn gov-del" onClick={() => handleDelete(r)}>
                      حذف
                    </button>
                  </div>
                </td>
                <td className="td-num">{getTo(r)}</td>
                <td className="td-num">{getFrom(r)}</td>
                <td className="td-name">{getName(r)}</td>
              </tr>
            ))}

            {currentPageRows.length === 0 && (
              <tr>
                <td colSpan={4} className="td-empty">
                  لا يوجد بيانات
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Footer like screenshot: Info left, Next/Prev right */}
        <div className="gov-footer">
          <div className="gov-info">
            Showing {startIndex} to {endIndex} of {total} entries
          </div>

          <div className="gov-paginate">
            <button
              className={`pg-btn ${!canNext ? "disabled" : ""}`}
              onClick={() => canNext && setPage((p) => p + 1)}
              disabled={!canNext}
            >
              Next
            </button>

            <button
              className={`pg-btn ${!canPrev ? "disabled" : ""}`}
              onClick={() => canPrev && setPage((p) => Math.max(0, p - 1))}
              disabled={!canPrev}
            >
              Previous
            </button>
          </div>
        </div>
      </div>

      {/* Insert Modal (matches screenshot) */}
      {showAddModal && (
        <InsertModal
          title="المحافظة"
          govName={govName}
          fromNb={fromNb}
          toNb={toNb}
          setGovName={setGovName}
          setFromNb={setFromNb}
          setToNb={setToNb}
          onCancel={() => {
            setShowAddModal(false);
            resetForm();
          }}
          onSave={handleAdd}
          saveText="ادخال"
        />
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <InsertModal
          title="تعديل المحافظة"
          govName={govName}
          fromNb={fromNb}
          toNb={toNb}
          setGovName={setGovName}
          setFromNb={setFromNb}
          setToNb={setToNb}
          onCancel={() => {
            setShowEditModal(false);
            setEditRow(null);
            resetForm();
          }}
          onSave={handleUpdate}
          saveText="حفظ"
        />
      )}

      <style>{css}</style>
    </div>
  );
}

/* ===== Insert Modal Component ===== */
function InsertModal({
  title,
  govName,
  fromNb,
  toNb,
  setGovName,
  setFromNb,
  setToNb,
  onCancel,
  onSave,
  saveText,
}) {
  return (
    <div className="ins-overlay">
      <div className="ins-modal">
        <div className="ins-inner">
          <h2 className="ins-title">{title}</h2>

          <div className="ins-block wide">
            <label>المحافظة</label>
            <input value={govName} onChange={(e) => setGovName(e.target.value)} />
          </div>

          <div className="ins-row">
            <div className="ins-block small">
              <label>من الرقم</label>
              <input value={fromNb} onChange={(e) => setFromNb(e.target.value)} />
            </div>

            <div className="ins-block small">
              <label>إلى الرقم</label>
              <input value={toNb} onChange={(e) => setToNb(e.target.value)} />
            </div>
          </div>

          <div className="ins-saveRow">
            <button className="ins-save" onClick={onSave}>
              {saveText}
            </button>
          </div>
        </div>

        <div className="ins-bottom">
          <button className="ins-cancel" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

/* ===== helpers ===== */
function escapeHtml(value) {
  const s = String(value ?? "");
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/* ===== CSS (unchanged) ===== */
const css = `
/* PAGE */
.gov-page{
  background:#e9e7da;
  min-height:100vh;
  padding-bottom:30px;
}

/* TITLE */
.gov-title{
  text-align:right;
  margin:18px 40px 0 0;
  font-size:44px;
  font-weight:800;
  color:#2b2b2b;
}

/* BIG BUTTON */
.gov-center{ display:flex; justify-content:center; margin-top:35px; }
.gov-new{
  width:min(720px, 86vw);
  height:56px;
  background:#6b6b6b;
  color:#fff;
  border:none;
  border-radius:6px;
  font-size:20px;
  cursor:pointer;
  box-shadow:0 6px 12px rgba(0,0,0,0.20);
}

/* TOOLS */
.gov-tools{
  width:90%;
  margin:45px auto 12px;
  display:flex;
  justify-content:space-between;
  align-items:center;
}
.gov-print{
  width:190px;
  height:40px;
  background:#dedbd0;
  border:1px solid #b9b5a8;
  cursor:pointer;
  font-size:14px;
}
.gov-search{
  display:flex;
  align-items:center;
  gap:10px;
}
.gov-search input{
  width:190px;
  height:36px;
  border:1px solid #c5c1b3;
  border-radius:4px;
  padding:0 10px;
  outline:none;
  background:#fff;
}
.gov-search span{
  color:#6a6a6a;
  font-size:14px;
}

/* TABLE WRAP */
.gov-tableWrap{ width:90%; margin:0 auto; }

/* IMPORTANT FIX: prevent RTL reversing columns */
.gov-table{
  width:100%;
  border-collapse:collapse;
  direction:ltr;            /* keeps column order stable */
}
.gov-table thead th{
  background:#f3f2ec;
  border-bottom:2px solid #d3d1c6;
  font-size:14px;
  padding:10px 8px;
  text-align:center;
  color:#333;
}
.gov-table tbody td{
  padding:10px 8px;
  border-bottom:1px solid #e2e0d5;
  color:#333;
  font-size:14px;
}
.gov-table tbody tr:nth-child(even){ background:#eeecdf; }
.gov-table tbody tr:nth-child(odd){ background:#ffffff; }

.th-action{ width:260px; }
.th-num{ width:160px; }
.th-name{ width:auto; }

.td-num{ text-align:center; }
.td-action{ text-align:center; }
.td-name{
  text-align:right;         /* Arabic to the right */
  direction:rtl;            /* keep Arabic shaping correct */
  padding-right:14px;
}
.td-empty{ text-align:center; padding:18px; color:#777; }

/* ACTION BUTTONS */
.gov-actions{
  display:flex;
  justify-content:center;
  gap:10px;
  flex-direction:row;       /* delete last (second) */
}
.gov-btn{
  border:none;
  padding:8px 26px;
  border-radius:4px;
  color:#fff;
  cursor:pointer;
  font-size:13px;
}
.gov-edit{ background:#4CAF50; }
.gov-del{ background:#c9302c; }

/* FOOTER */
.gov-footer{
  margin-top:10px;
  display:flex;
  justify-content:space-between;
  align-items:center;
}
.gov-info{ color:#444; font-size:14px; }
.gov-paginate{
  display:flex;
  gap:10px;
}
.pg-btn{
  width:120px;
  height:38px;
  background:#5a5a5a;
  color:#fff;
  border:none;
  border-radius:4px;
  cursor:pointer;
}
.pg-btn.disabled{ opacity:0.55; cursor:not-allowed; }

/* ===== INSERT MODAL ===== */
.ins-overlay{
  position:fixed;
  inset:0;
  background:rgba(0,0,0,0.10);
  display:flex;
  justify-content:center;
  align-items:center;
  z-index:9999;
}
.ins-modal{
  width:980px;
  max-width:94vw;
  background:#fff;
  border:2px solid #2d2d2d;
  border-radius:18px;
  box-shadow:0 18px 45px rgba(0,0,0,0.25);
  overflow:hidden;
}
.ins-inner{
  margin:18px;
  border:2px solid #d5d5d5;
  border-radius:14px;
  padding:22px 26px 18px;
}
.ins-title{
  margin:0 0 8px;
  text-align:right;
  font-size:44px;
  font-weight:800;
  color:#0b7a18;
}
.ins-block label{
  display:block;
  text-align:right;
  font-size:13px;
  font-weight:700;
  color:#7a7a7a;
  margin-bottom:6px;
}
.ins-block input{
  width:100%;
  height:38px;
  border-radius:10px;
  border:2px solid #7a7a7a;
  outline:none;
  padding:0 12px;
  font-size:14px;
}
.ins-block.wide{
  width:70%;
  margin:16px auto 0;
}
.ins-row{
  display:flex;
  justify-content:space-between;
  gap:120px;
  width:86%;
  margin:14px auto 0;
}
.ins-block.small{ flex:1; }

.ins-saveRow{
  width:86%;
  margin:18px auto 0;
  display:flex;
  justify-content:flex-end;
}
.ins-save{
  width:240px;
  height:44px;
  background:#5f8747;
  color:#fff;
  border:none;
  border-radius:12px;
  cursor:pointer;
  font-size:15px;
}

.ins-bottom{
  padding:12px 18px 18px;
  display:flex;
  justify-content:flex-start;
}
.ins-cancel{
  width:360px;
  height:48px;
  background:#4a4a4a;
  color:#fff;
  border:none;
  border-radius:6px;
  cursor:pointer;
  font-size:18px;
}
`;
