// src/Judiciary.jsx
import {API} from "../apiConfig.js";
import React, { useEffect, useState, useRef } from "react";
import Header from "../header.jsx";
import Swal from "sweetalert2";

import $ from "jquery";
import "datatables.net-dt";
import "datatables.net-dt/css/dataTables.dataTables.css";

export default function Judiciary() {
  // ✅ set your login route here:
  const LOGIN_PATH = "/"; // or "/login"

  const [data, setData] = useState([]);
  const [governorates, setGovernorates] = useState([]);

  const tableRef = useRef(null);
  const dataTable = useRef(null);

  // Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editRow, setEditRow] = useState(null);

  // Inputs
  const [judiciaryName, setJudiciaryName] = useState("");
  const [selectedGov, setSelectedGov] = useState("");

  // ================= FRONTEND SECURITY =================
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

  const readJsonOrRedirect = async (res) => {
    if (res.status === 401 || res.status === 403) {
      await Swal.fire("تنبيه", "انتهت الجلسة، الرجاء تسجيل الدخول", "info");
      redirectToLogin();
      return null;
    }

    let payload = null;
    try {
      payload = await res.json();
    } catch (_) {
      payload = null;
    }

    if (isUnauthorizedPayload(payload)) {
      await Swal.fire("تنبيه", "انتهت الجلسة، الرجاء تسجيل الدخول", "info");
      redirectToLogin();
      return null;
    }

    return payload;
  };

  const normalizeArray = (result) => {
    if (Array.isArray(result)) return result;
    if (result && Array.isArray(result.data)) return result.data;
    if (result && Array.isArray(result.rows)) return result.rows;
    return [];
  };

  // ---------------- LOAD DATA ----------------
  const loadJudiciary = (signal) => {
    fetch(`${API.get_judiciary_all}?t=${Date.now()}`, {
      cache: "no-store",
      credentials: "include",
      signal,
    })
      .then(readJsonOrRedirect)
      .then((result) => {
        if (!result) return; // redirected
        setData(normalizeArray(result));
      })
      .catch((err) => {
        if (err?.name !== "AbortError") console.error("Judiciary fetch error:", err);
      });
  };

  const loadGovernorates = (signal) => {
    fetch(`${API.get_governoratesall}?t=${Date.now()}`, {
      cache: "no-store",
      credentials: "include",
      signal,
    })
      .then(readJsonOrRedirect)
      .then((result) => {
        if (!result) return; // redirected
        setGovernorates(normalizeArray(result));
      })
      .catch((err) => {
        if (err?.name !== "AbortError") console.error("Governorates fetch error:", err);
      });
  };

  // ✅ page guard + initial load
  useEffect(() => {
    if (!localStorage.getItem("user")) {
      redirectToLogin();
      return;
    }

    const ac = new AbortController();
    loadJudiciary(ac.signal);
    loadGovernorates(ac.signal);
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --------------- DATATABLE INITIALIZATION ---------------
  useEffect(() => {
    if (data.length === 0) return;

    // If table already exists → just refresh its rows
    if (dataTable.current) {
      dataTable.current.clear();
      dataTable.current.rows.add(data);
      dataTable.current.draw();
      return;
    }

    // Initialize DataTable ONCE
    dataTable.current = $(tableRef.current).DataTable({
      data: data,
      pagingType: "simple", // only Previous / Next
      pageLength: 6,
      lengthChange: false, // hide "Show X entries"
      searching: true,
      ordering: true,
      info: true,
      columns: [
        { data: "Judiciary", title: "قضاء" },
        { data: "Governorate", title: "المحافظات" },
        {
          data: null,
          title: "Action",
          orderable: false,
          render: (row) => `
            <div class="actions-wrap">
              <button class="edit-btn" data-id="${row.id}">تعديل</button>
              <button class="delete-btn" data-id="${row.id}">حذف</button>
            </div>
          `,
        },
      ],
      language: {
        search: "Search:",
        paginate: {
          previous: "Previous",
          next: "Next",
        },
        info: "Showing _START_ to _END_ of _TOTAL_ entries",
        zeroRecords: "لا توجد بيانات",
      },
    });

    // Attach EVENTS for edit/delete (delegated)
    $(tableRef.current).on("click", ".edit-btn", function () {
      const id = $(this).data("id");
      const row = data.find((x) => Number(x.id) === Number(id));
      if (row) openEditModal(row);
    });

    $(tableRef.current).on("click", ".delete-btn", function () {
      const id = $(this).data("id");
      handleDelete(id);
    });
  }, [data]);

  // ---------------- PRINT (WORKING) ----------------
  const handlePrint = () => {
    const dt = dataTable.current;

    // print what user sees (search applied)
    const rowsToPrint = dt
      ? dt.rows({ search: "applied" }).data().toArray()
      : Array.isArray(data)
      ? data
      : [];

    const html = `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>Print - القضاء</title>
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
  <h2>القضاء</h2>
  <table>
    <thead>
      <tr>
        <th>قضاء</th>
        <th>المحافظات</th>
      </tr>
    </thead>
    <tbody>
      ${rowsToPrint
        .map(
          (r) => `
        <tr>
          <td>${escapeHtml(r?.Judiciary)}</td>
          <td>${escapeHtml(r?.Governorate)}</td>
        </tr>`
        )
        .join("")}
    </tbody>
  </table>
  <script>
    window.onload = function(){ window.focus(); window.print(); };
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

  // ---------------- INSERT ----------------
  const handleAdd = () => {
    if (!judiciaryName || !selectedGov) {
      Swal.fire("خطأ", "جميع الحقول مطلوبة", "error");
      return;
    }

    fetch(API.INSERT_JUDICIARY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        Judiciary: judiciaryName,
        Governorate: selectedGov, // we store the name
      }),
    })
      .then(readJsonOrRedirect)
      .then((json) => {
        if (!json) return; // redirected

        Swal.fire({
          icon: "success",
          title: "تمت الإضافة بنجاح",
          timer: 1300,
          showConfirmButton: false,
        });

        setShowAddModal(false);
        resetForm();
        loadJudiciary();
      })
      .catch((err) => console.error("Insert error:", err));
  };

  // ---------------- EDIT ----------------
  const openEditModal = (row) => {
    setEditRow(row);
    setJudiciaryName(row.Judiciary);
    setSelectedGov(row.Governorate);
    setShowEditModal(true);
  };

  const handleUpdate = () => {
    if (!editRow) return;

    if (!judiciaryName || !selectedGov) {
      Swal.fire("خطأ", "جميع الحقول مطلوبة", "error");
      return;
    }

    fetch(API.UPDATE_JUDICIARY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        id: editRow.id,
        Judiciary: judiciaryName,
        Governorate: selectedGov,
      }),
    })
      .then(readJsonOrRedirect)
      .then((json) => {
        if (!json) return; // redirected

        Swal.fire({
          icon: "success",
          title: "تم التعديل بنجاح",
          timer: 1300,
          showConfirmButton: false,
        });

        setShowEditModal(false);
        resetForm();
        loadJudiciary();
      })
      .catch((err) => console.error("Update error:", err));
  };

  // ---------------- DELETE ----------------
  const handleDelete = (id) => {
    Swal.fire({
      title: "هل أنت متأكد؟",
      text: "لا يمكن التراجع بعد الحذف",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "نعم، احذف",
      cancelButtonText: "إلغاء",
    }).then((result) => {
      if (!result.isConfirmed) return;

      fetch(API.DELETE_JUDICIARY, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id }),
      })
        .then(readJsonOrRedirect)
        .then((json) => {
          if (!json) return; // redirected

          Swal.fire({
            icon: "success",
            title: "تم الحذف بنجاح",
            timer: 1300,
            showConfirmButton: false,
          });

          loadJudiciary();
        })
        .catch((err) => console.error("Delete error:", err));
    });
  };

  const resetForm = () => {
    setJudiciaryName("");
    setSelectedGov("");
    setEditRow(null);
  };

  return (
    <div style={styles.page} dir="rtl">
      <Header />

      <h1 style={styles.title}>قضاء</h1>

      {/* New Judiciary button */}
      <div style={styles.centerBox}>
        <button style={styles.newBtn} onClick={() => setShowAddModal(true)}>
          قضاء جديد
        </button>
      </div>

      {/* Toolbar area (Print left, Search right like screenshot) */}
      <div style={styles.toolbar}>
        <button style={styles.printBtn} onClick={handlePrint}>
          Print
        </button>
        {/* DataTables search will be positioned on the right by CSS */}
      </div>

      {/* DataTable */}
      <div style={styles.tableWrapper}>
        <table ref={tableRef} id="judTable" className="display" style={{ width: "100%" }} />
      </div>

      {/* ADD MODAL */}
      {showAddModal && (
        <JudiciaryModalNew
          title="قضاء جديد"
          judiciaryName={judiciaryName}
          selectedGov={selectedGov}
          governorates={governorates}
          setJudiciaryName={setJudiciaryName}
          setSelectedGov={setSelectedGov}
          saveText="ادخال"
          onSave={handleAdd}
          onCancel={() => {
            setShowAddModal(false);
            resetForm();
          }}
        />
      )}

      {/* EDIT MODAL */}
      {showEditModal && (
        <JudiciaryModalNew
          title="تعديل القضاء"
          judiciaryName={judiciaryName}
          selectedGov={selectedGov}
          governorates={governorates}
          setJudiciaryName={setJudiciaryName}
          setSelectedGov={setSelectedGov}
          saveText="حفظ"
          onSave={handleUpdate}
          onCancel={() => {
            setShowEditModal(false);
            resetForm();
          }}
        />
      )}

      {/* CSS: same style as Gov page + same modal style */}
      <style>{dtCss}</style>
    </div>
  );
}

/* ---------------- MODAL (SAME LOOK AS YOUR INSERT MODAL) ---------------- */
const JudiciaryModalNew = ({
  title,
  judiciaryName,
  selectedGov,
  governorates,
  setJudiciaryName,
  setSelectedGov,
  onSave,
  onCancel,
  saveText,
}) => (
  <div className="ins-overlay">
    <div className="ins-modal">
      <div className="ins-inner">
        <h2 className="ins-title">{title}</h2>

        <div className="ins-block wide">
          <label>القضاء</label>
          <input value={judiciaryName} onChange={(e) => setJudiciaryName(e.target.value)} />
        </div>

        <div className="ins-block wide" style={{ marginTop: 14 }}>
          <label>المحافظة</label>
          <select value={selectedGov} onChange={(e) => setSelectedGov(e.target.value)}>
            <option value="">اختر المحافظة</option>
            {governorates.map((g) => (
              <option key={g.id} value={g.Governorate}>
                {g.Governorate}
              </option>
            ))}
          </select>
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

/* ---------------- STYLES (PAGE) ---------------- */
const styles = {
  page: {
    backgroundColor: "#e9e7da",
    minHeight: "100vh",
    paddingBottom: "50px",
  },
  title: {
    textAlign: "right",
    paddingRight: "50px",
    marginTop: "18px",
    fontSize: "44px",
    fontWeight: 800,
    color: "#2b2b2b",
  },
  centerBox: {
    textAlign: "center",
    marginTop: "35px",
  },
  newBtn: {
    background: "#6b6b6b",
    color: "white",
    width: "min(720px, 86vw)",
    height: "56px",
    borderRadius: "6px",
    fontSize: "20px",
    cursor: "pointer",
    border: "none",
    boxShadow: "0 6px 12px rgba(0,0,0,0.20)",
  },
  toolbar: {
    width: "90%",
    margin: "45px auto 0",
    position: "relative",
    height: "48px",
  },
  printBtn: {
    position: "absolute",
    left: 0,
    top: 0,
    width: "190px",
    height: "40px",
    background: "#dedbd0",
    border: "1px solid #b9b5a8",
    cursor: "pointer",
    fontSize: "14px",
  },
  tableWrapper: {
    width: "90%",
    margin: "10px auto 0 auto",
    background: "transparent",
    padding: "0",
  },
};

/* ---------------- DATATABLES + MODAL CSS ---------------- */
const dtCss = `
/* DataTables wrapper */
.dataTables_wrapper{
  direction: rtl !important;
  position: relative;
  padding-top: 0;
}

/* put Search on the right, same row as Print */
.dataTables_wrapper .dataTables_filter{
  float: right !important;
  text-align: right !important;
  position: absolute;
  right: 0;
  top: -48px; /* aligns with Print button row */
}
.dataTables_wrapper .dataTables_filter label{
  color:#6a6a6a;
  font-size:14px;
}
.dataTables_wrapper .dataTables_filter input{
  margin-left: 10px;
  width: 190px;
  height: 36px;
  border: 1px solid #c5c1b3;
  border-radius: 4px;
  padding: 0 10px;
  outline: none;
  background: #fff;
  font-size: 14px;
}

/* Hide "Show X entries" */
.dataTables_wrapper .dataTables_length{
  display:none !important;
}

/* header */
#judTable thead th{
  background:#f3f2ec !important;
  color:#333 !important;
  font-size:15px;
  text-align:right;
  border-bottom: 2px solid #d3d1c6 !important;
}

/* rows */
#judTable tbody tr:nth-child(even){
  background:#eeecdf !important;
}
#judTable tbody tr:nth-child(odd){
  background:#ffffff !important;
}

/* action buttons (Delete last) */
.actions-wrap{
  display:flex;
  gap:10px;
  justify-content:center;
  direction:ltr; /* keeps buttons visually like screenshot */
}
.actions-wrap .edit-btn{
  background:#4CAF50;
  color:#fff;
  border:none;
  padding:8px 26px;
  border-radius:4px;
  cursor:pointer;
  font-size:13px;
}
.actions-wrap .delete-btn{
  background:#c9302c;
  color:#fff;
  border:none;
  padding:8px 26px;
  border-radius:4px;
  cursor:pointer;
  font-size:13px;
}

/* info left, pagination right (like screenshot) */
.dataTables_wrapper .dataTables_info{
  float:left !important;
  color:#444;
  font-size:14px;
  padding-top:14px !important;
}
.dataTables_wrapper .dataTables_paginate{
  float:right !important;
  padding-top:10px !important;
}
.dataTables_wrapper .dataTables_paginate .paginate_button{
  background:#5a5a5a !important;
  color:#fff !important;
  border:none !important;
  border-radius:4px !important;
  padding:8px 20px !important;
  margin:0 5px !important;
}
.dataTables_wrapper .dataTables_paginate .paginate_button.disabled{
  opacity:0.55 !important;
  cursor:not-allowed !important;
}

/* ===== INSERT MODAL STYLE (same as your screenshot) ===== */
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
.ins-block input, .ins-block select{
  width:100%;
  height:38px;
  border-radius:10px;
  border:2px solid #7a7a7a;
  outline:none;
  padding:0 12px;
  font-size:14px;
  background:#fff;
}
.ins-block.wide{
  width:70%;
  margin:16px auto 0;
}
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

/* helper */
function escapeHtml(value) {
  const s = String(value ?? "");
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
