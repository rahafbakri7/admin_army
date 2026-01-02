// src/Specialty.jsx
import {API} from "../apiConfig.js";
import React, { useEffect, useRef, useState } from "react";
import Header from "../header.jsx";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

import $ from "jquery";
import "datatables.net-dt";
import "datatables.net-dt/css/dataTables.dataTables.css";

export default function Specialty() {
  const navigate = useNavigate();
  const LOGIN_PATH = "/"; // change to "/login" if your login route is /login
  

  const [data, setData] = useState([]);
  const [specialty, setSpecialty] = useState("");

  const tableRef = useRef(null);
  const dataTable = useRef(null);
  const didInit = useRef(false);
  const redirectedRef = useRef(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editRow, setEditRow] = useState(null);

  // ---------------- helpers ----------------
  const normalizeArray = (result) => {
    if (Array.isArray(result)) return result;
    if (result && Array.isArray(result.data)) return result.data;
    if (result && Array.isArray(result.rows)) return result.rows;
    return [];
  };

  const goLogin = async (msg = "انتهت الجلسة، الرجاء تسجيل الدخول من جديد") => {
    if (redirectedRef.current) return;
    redirectedRef.current = true;

    try {
      localStorage.removeItem("user");
      localStorage.removeItem("access_level");
      localStorage.removeItem("governorate_access");
      localStorage.removeItem("access_all_governorates");
    } catch (_) {}

    await Swal.fire({
      icon: "info",
      title: "تسجيل الدخول مطلوب",
      text: msg,
      confirmButtonText: "OK",
    });

    navigate(LOGIN_PATH, { replace: true });
  };

  // ✅ fetch wrapper: credentials include + auto logout on Unauthorized
  const authFetch = async (url, options = {}) => {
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

    // Read JSON safely (some APIs may return empty)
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
  };

  // ---------------- LOAD DATA ----------------
  const loadData = (signal) => {
    authFetch(`${API.get_specialty}?t=${Date.now()}`, { signal })
      .then((result) => setData(normalizeArray(result)))
      .catch((err) => {
        if (err?.name === "AbortError") return;
        if (err?.name === "Unauthorized") return goLogin();
        console.log("Load specialty error:", err);
      });
  };

  // ✅ Page security (redirect if not logged in) + initial load
  useEffect(() => {
    const user = localStorage.getItem("user");
    if (!user) {
      navigate(LOGIN_PATH, { replace: true });
      return;
    }

    const ac = new AbortController();
    loadData(ac.signal);
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  // ---------------- DATATABLE INIT + REFRESH ----------------
  useEffect(() => {
    if (!tableRef.current) return;

    const $table = $(tableRef.current);

    // refresh existing table
    if (dataTable.current) {
      dataTable.current.clear();
      dataTable.current.rows.add(data || []);
      dataTable.current.draw(false);
      return;
    }

    // init once (only when we have data)
    if (didInit.current) return;
    if (!data || data.length === 0) return;

    dataTable.current = $table.DataTable({
      data,
      paging: true,
      pagingType: "simple",
      searching: true,
      info: true,
      ordering: true,
      lengthChange: false,
      dom: "frtip",
      pageLength: 10,
      columns: [
        { data: "Specialty", title: "الإختصاص" },
        {
          data: null,
          title: "Action",
          orderable: false,
          searchable: false,
          render: () => `
            <div class="dt-actions" dir="ltr">
              <button class="dt-btn dt-edit edit-btn">تعديل</button>
              <button class="dt-btn dt-del delete-btn">حذف</button>
            </div>
          `,
        },
      ],
      order: [[0, "asc"]],
      language: {
        search: "Search:",
        paginate: { previous: "Previous", next: "Next" },
        info: "Showing _START_ to _END_ of _TOTAL_ entries",
        zeroRecords: "لا توجد بيانات",
      },
    });

    // ✅ prevent duplicate handlers
    $table.off("click", ".edit-btn");
    $table.off("click", ".delete-btn");

    // Edit
    $table.on("click", ".edit-btn", function () {
      const $tr = $(this).closest("tr");
      const row = dataTable.current.row($tr.hasClass("child") ? $tr.prev() : $tr);
      const rowData = row.data();
      if (rowData) openEditModal(rowData);
    });

    // Delete
    $table.on("click", ".delete-btn", function () {
      const $tr = $(this).closest("tr");
      const row = dataTable.current.row($tr.hasClass("child") ? $tr.prev() : $tr);
      const rowData = row.data();
      if (rowData?.id) handleDelete(rowData.id);
    });

    didInit.current = true;

    return () => {
      try {
        $table.off("click", ".edit-btn");
        $table.off("click", ".delete-btn");
      } catch (_) {}
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // cleanup on unmount
  useEffect(() => {
    return () => {
      try {
        const $table = $(tableRef.current);
        $table.off("click", ".edit-btn");
        $table.off("click", ".delete-btn");
      } catch (_) {}

      try {
        dataTable.current?.destroy?.(true);
      } catch (_) {}

      dataTable.current = null;
      didInit.current = false;
    };
  }, []);

  // ---------------- PRINT ----------------
  const handlePrint = () => {
    if (!data || data.length === 0) {
      Swal.fire("تنبيه", "لا توجد بيانات للطباعة", "info");
      return;
    }
    setTimeout(() => window.print(), 80);
  };

  // ---------------- ADD ----------------
  const handleAdd = () => {
    if (!specialty) {
      Swal.fire("خطأ", "حقل الإختصاص مطلوب", "error");
      return;
    }

    authFetch(API.INSERT_SPECIALTY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ Specialty: specialty }),
    })
      .then((json) => {
        if (json?.success === false) {
          Swal.fire("خطأ", json?.message || "فشل في الإضافة", "error");
          return;
        }

        Swal.fire({
          icon: "success",
          title: "تمت الإضافة",
          timer: 1200,
          showConfirmButton: false,
        });

        setSpecialty("");
        setShowAddModal(false);

        const ac = new AbortController();
        loadData(ac.signal);
      })
      .catch((err) => {
        if (err?.name === "Unauthorized") return goLogin();
        console.log("Insert specialty error:", err);
      });
  };

  // ---------------- EDIT ----------------
  const openEditModal = (row) => {
    setEditRow(row);
    setSpecialty(row.Specialty || "");
    setShowEditModal(true);
  };

  const handleUpdate = () => {
    if (!editRow?.id) return;

    authFetch(API.UPDATE_SPECIALTY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: editRow.id, Specialty: specialty }),
    })
      .then((json) => {
        if (json?.success === false) {
          Swal.fire("خطأ", json?.message || "فشل في التعديل", "error");
          return;
        }

        Swal.fire({
          icon: "success",
          title: "تم التعديل",
          timer: 1200,
          showConfirmButton: false,
        });

        setShowEditModal(false);
        setEditRow(null);
        setSpecialty("");

        const ac = new AbortController();
        loadData(ac.signal);
      })
      .catch((err) => {
        if (err?.name === "Unauthorized") return goLogin();
        console.log("Update specialty error:", err);
      });
  };

  // ---------------- DELETE ----------------
  const handleDelete = (id) => {
    Swal.fire({
      title: "هل أنت متأكد؟",
      text: "لن يمكنك التراجع بعد الحذف",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "نعم حذف",
      cancelButtonText: "إلغاء",
    }).then((res) => {
      if (!res.isConfirmed) return;

      authFetch(API.DELETE_SPECIALTY, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      })
        .then((json) => {
          if (json?.success === false) {
            Swal.fire("خطأ", json?.message || "فشل في الحذف", "error");
            return;
          }

          Swal.fire({
            icon: "success",
            title: "تم الحذف",
            timer: 1200,
            showConfirmButton: false,
          });

          const ac = new AbortController();
          loadData(ac.signal);
        })
        .catch((err) => {
          if (err?.name === "Unauthorized") return goLogin();
          console.log("Delete specialty error:", err);
        });
    });
  };

  return (
    <div style={styles.page} dir="rtl">
      {/* SCREEN ONLY */}
      <div className="no-print">
        <Header />

        <h1 style={styles.title}>الإختصاصات</h1>

        <div style={styles.centerBox}>
          <button style={styles.newBtn} onClick={() => setShowAddModal(true)}>
            إضافة إختصاص جديد
          </button>
        </div>

        <div style={styles.toolsRow} dir="ltr">
          <button style={styles.printBtn} onClick={handlePrint}>
            Print
          </button>
        </div>

        <div style={styles.tableWrapper}>
          <table
            ref={tableRef}
            id="specialtyTable"
            className="display"
            style={{ width: "100%" }}
          ></table>
        </div>

        {/* ADD MODAL */}
        {showAddModal && (
          <Modal
            modeTitle="إضافة إختصاص"
            specialty={specialty}
            setSpecialty={setSpecialty}
            onSave={handleAdd}
            onCancel={() => {
              setShowAddModal(false);
              setSpecialty("");
            }}
          />
        )}

        {/* EDIT MODAL */}
        {showEditModal && (
          <Modal
            modeTitle="تعديل الإختصاص"
            specialty={specialty}
            setSpecialty={setSpecialty}
            onSave={handleUpdate}
            onCancel={() => {
              setShowEditModal(false);
              setEditRow(null);
              setSpecialty("");
            }}
          />
        )}
      </div>

      {/* PRINT ONLY */}
      <div className="print-only">
        <div style={styles.printHeader}>
          <div style={styles.printTitle}>قائمة الإختصاصات</div>
          <div style={styles.printDate}>{new Date().toLocaleString("ar-LB")}</div>
        </div>

        <table style={styles.printTable}>
          <thead>
            <tr>
              <th style={styles.printTh}>الإختصاص</th>
            </tr>
          </thead>
          <tbody>
            {data.map((r) => (
              <tr key={r.id}>
                <td style={styles.printTd}>{r.Specialty}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Theme + DataTables CSS */}
      <style>{`
        .dataTables_wrapper{ direction: rtl !important; }

        /* Search on RIGHT */
        .dataTables_wrapper .dataTables_filter{
          text-align:right !important;
          float:right !important;
          margin: 0 0 10px 0;
        }
        .dataTables_wrapper .dataTables_filter label{
          color:#666;
          font-size:14px;
        }
        .dataTables_wrapper .dataTables_filter input{
          margin-right: 10px;
          border-radius: 4px;
          padding: 8px 10px;
          border: 1px solid #b5b3a8;
          font-size: 14px;
          background:#fff;
        }

        /* Header + zebra */
        #specialtyTable thead th{
          background: #e5e3d8 !important;
          color: #333 !important;
          font-size: 16px;
          text-align: center;
          border-bottom: 1px solid #c7c5b8 !important;
        }
        #specialtyTable tbody td{ text-align: center; }
        #specialtyTable tbody tr:nth-child(even){ background:#f3f1e8 !important; }
        #specialtyTable tbody tr:nth-child(odd){ background:#ffffff !important; }

        /* Pagination on LEFT + big dark buttons */
        .dataTables_wrapper .dataTables_paginate{
          text-align:left !important;
          float:left !important;
          margin-top: 10px;
        }
        .dataTables_wrapper .dataTables_paginate .paginate_button{
          background:#4f4f4f !important;
          color:#fff !important;
          border:none !important;
          border-radius:4px !important;
          padding:10px 34px !important;
          margin:0 8px !important;
          font-weight:700 !important;
        }

        /* Action buttons */
        .dt-actions{
          display:flex;
          gap:10px;
          justify-content:center;
          align-items:center;
        }
        .dt-btn{
          border:none;
          color:#fff;
          padding:7px 22px;
          border-radius:4px;
          cursor:pointer;
          font-weight:800;
        }
        .dt-edit{ background:#4CAF50; }
        .dt-del{ background:#D32F2F; }

        /* PRINT */
        .print-only{ display:none; padding:20px; }
        @media print{
          .no-print{ display:none !important; }
          .print-only{ display:block !important; }
          body{ background:#fff !important; }
        }
      `}</style>
    </div>
  );
}

// ---------------- MODAL (same theme) ----------------
const Modal = ({ modeTitle, specialty, setSpecialty, onSave, onCancel }) => (
  <div style={styles.modalOverlay}>
    <div style={styles.modalBox}>
      <div style={styles.modalTopRight}>{modeTitle}</div>

      <div style={styles.modalInner}>
        <div style={styles.modalTitleGreen}>الإختصاص</div>

        <label style={styles.labelBlue}>الإختصاص:</label>
        <input
          style={styles.input}
          value={specialty}
          onChange={(e) => setSpecialty(e.target.value)}
        />

        <div style={styles.saveRow}>
          <button style={styles.saveBtnLarge} onClick={onSave}>
            ادخل
          </button>
        </div>
      </div>

      <div style={styles.modalFooter} dir="ltr">
        <button style={styles.cancelBtnLarge} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  </div>
);

// ---------------- STYLES ----------------
const styles = {
  page: { backgroundColor: "#ebe9dc", minHeight: "100vh", paddingBottom: 50 },

  title: {
    textAlign: "right",
    paddingRight: 50,
    marginTop: 25,
    fontSize: 36,
    fontWeight: "bold",
    color: "#333",
  },

  centerBox: { textAlign: "center", marginTop: 20 },

  newBtn: {
    background: "#6a6a6a",
    color: "white",
    padding: "16px 220px",
    borderRadius: 4,
    fontSize: 20,
    cursor: "pointer",
    border: "none",
    boxShadow: "0 3px 10px rgba(0,0,0,0.25)",
  },

  toolsRow: {
    width: "95%",
    margin: "18px auto 0",
    display: "flex",
    justifyContent: "flex-start",
  },

  printBtn: {
    background: "#dcd8c6",
    border: "1px solid #b5b3a8",
    padding: "10px 80px",
    borderRadius: 2,
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 700,
  },

  tableWrapper: {
    width: "95%",
    margin: "10px auto 0",
    background: "#fff",
    padding: 20,
    borderRadius: 10,
  },

  // MODAL
  modalOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.35)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
    padding: 16,
  },
  modalBox: {
    width: "min(980px, 95vw)",
    background: "white",
    borderRadius: 12,
    border: "2px solid #222",
    boxShadow: "0 18px 45px rgba(0,0,0,0.35)",
    position: "relative",
    padding: 14,
  },
  modalTopRight: {
    position: "absolute",
    top: -48,
    right: 0,
    fontSize: 34,
    fontWeight: 900,
    color: "#333",
  },
  modalInner: {
    border: "2px solid #d9d9d9",
    borderRadius: 16,
    padding: "32px 34px",
    margin: 8,
    minHeight: 220,
  },
  modalTitleGreen: {
    textAlign: "right",
    fontSize: 34,
    fontWeight: 900,
    color: "#1f7a28",
    marginBottom: 18,
  },
  labelBlue: {
    display: "block",
    textAlign: "right",
    marginBottom: 6,
    fontSize: 14,
    color: "#2b5c8a",
    fontWeight: 800,
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    fontSize: 16,
    borderRadius: 8,
    border: "2px solid #8a8a8a",
    marginBottom: 16,
    outline: "none",
  },
  saveRow: { display: "flex", justifyContent: "center", marginTop: 14 },
  saveBtnLarge: {
    background: "#5f8747",
    color: "white",
    padding: "12px 90px",
    border: "none",
    borderRadius: 12,
    cursor: "pointer",
    fontSize: 16,
    fontWeight: 900,
  },
  modalFooter: {
    display: "flex",
    justifyContent: "flex-start",
    padding: "8px 10px 2px",
  },
  cancelBtnLarge: {
    background: "#4b4b4b",
    color: "white",
    padding: "12px 120px",
    border: "none",
    borderRadius: 4,
    cursor: "pointer",
    fontSize: 16,
    fontWeight: 800,
  },

  // PRINT
  printHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    borderBottom: "2px solid #000",
    paddingBottom: 10,
    marginBottom: 12,
    direction: "rtl",
  },
  printTitle: { fontSize: 22, fontWeight: 900 },
  printDate: { fontSize: 12 },
  printTable: { width: "100%", borderCollapse: "collapse", direction: "rtl" },
  printTh: {
    border: "1px solid #000",
    padding: "8px 10px",
    textAlign: "center",
    fontWeight: 900,
  },
  printTd: { border: "1px solid #000", padding: "8px 10px", textAlign: "center" },
};
