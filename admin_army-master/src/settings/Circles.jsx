// src/Circles.jsx
import {API} from "../apiConfig.js";
import React, { useEffect, useRef, useState } from "react";
import Header from "../header.jsx";
import Swal from "sweetalert2";

import $ from "jquery";
import "datatables.net-dt";
import "datatables.net-dt/css/dataTables.dataTables.css";

export default function Circles() {
  const [data, setData] = useState([]);
  const [judList, setJudList] = useState([]);

  const tableRef = useRef(null);
  const dataTable = useRef(null);
  const didInit = useRef(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editRow, setEditRow] = useState(null);

  const [circleName, setCircleName] = useState("");
  const [selectedJud, setSelectedJud] = useState("");

  // ✅ change this if your login route is "/login"
  const LOGIN_PATH = "/";

  // ---- helpers (your API might return array or object) ----
  const normalizeArray = (result) => {
    if (Array.isArray(result)) return result;
    if (result && Array.isArray(result.data)) return result.data;
    if (result && Array.isArray(result.rows)) return result.rows;
    return [];
  };

  const redirectToLogin = () => {
    try {
      localStorage.removeItem("user");
      localStorage.removeItem("access_level");
      localStorage.removeItem("governorate_access");
      localStorage.removeItem("access_all_governorates");
    } catch (_) {}
    window.location.href = LOGIN_PATH;
  };

  const isUnauthorizedPayload = (payload) =>
    payload &&
    !Array.isArray(payload) &&
    payload.success === false &&
    String(payload.message || "").toLowerCase().includes("unauthor");

  // ✅ read JSON safely + redirect if unauthorized
  const readJsonOrRedirect = async (res) => {
    if (res.status === 401) {
      redirectToLogin();
      return null;
    }

    let payload = null;
    try {
      payload = await res.json();
    } catch (_) {
      // if server returned HTML or invalid JSON, treat as failure
      payload = null;
    }

    if (isUnauthorizedPayload(payload)) {
      redirectToLogin();
      return null;
    }

    return payload;
  };

  // ---------- LOAD DATA (circles) ----------
  const loadCircles = (signal) => {
    fetch(API.get_Circles, {
      signal,
      cache: "no-store",
      credentials: "include",
    })
      .then(readJsonOrRedirect)
      .then((result) => {
        if (!result) return;
        setData(normalizeArray(result));
      })
      .catch((err) => {
        if (err?.name !== "AbortError") console.log("Error get_circles:", err);
      });
  };

  // ---------- LOAD JUDICIARY LIST FOR DROPDOWN ----------
  const loadJudiciary = (signal) => {
    fetch(API.get_judiciary_all, {
      signal,
      cache: "no-store",
      credentials: "include",
    })
      .then(readJsonOrRedirect)
      .then((result) => {
        if (!result) return;
        setJudList(normalizeArray(result));
      })
      .catch((err) => {
        if (err?.name !== "AbortError") console.log("Error get_judiciary:", err);
      });
  };

  useEffect(() => {
    const ac = new AbortController();
    loadCircles(ac.signal);
    loadJudiciary(ac.signal);
    return () => ac.abort();
  }, []);

  // ---------- DATATABLE INIT ONCE + REFRESH ----------
  useEffect(() => {
    if (!tableRef.current) return;
    if (!data || data.length === 0) return;

    const $table = $(tableRef.current);

    // refresh
    if (dataTable.current) {
      dataTable.current.clear();
      dataTable.current.rows.add(data);
      dataTable.current.draw(false);
      return;
    }

    if (didInit.current) return;

    // init once
    dataTable.current = $table.DataTable({
      data,
      paging: true,
      pagingType: "simple", // Previous / Next (like screenshot)
      searching: true,
      info: true,
      ordering: true,
      lengthChange: false,
      dom: "frtip",

      // ✅ ORDER: circle, judiciary, action (ACTION LAST)
      columns: [
        { data: "circle", title: "الدائرة" },
        { data: "Judiciary", title: "القضاء" },
        {
          data: null,
          title: "Action",
          orderable: false,
          searchable: false,
          render: (row) => `
            <div class="dt-actions" dir="ltr">
              <button class="dt-btn dt-edit edit-btn" data-id="${row.id}">تعديل</button>
              <button class="dt-btn dt-del delete-btn" data-id="${row.id}">حذف</button>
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

    // ✅ stable handlers: get row from DataTable (not from React state)
    $table.on("click", ".edit-btn", function () {
      const rowData = dataTable.current?.row($(this).closest("tr"))?.data?.();
      if (rowData) openEditModal(rowData);
    });

    $table.on("click", ".delete-btn", function () {
      const id = $(this).data("id");
      handleDelete(id);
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

  // ---------- PRINT ----------
  const handlePrint = () => {
    if (!data || data.length === 0) {
      Swal.fire("تنبيه", "لا توجد بيانات للطباعة", "info");
      return;
    }
    setTimeout(() => window.print(), 80);
  };

  // ---------- INSERT ----------
  const handleAdd = () => {
    if (!circleName || !selectedJud) {
      Swal.fire("خطأ", "جميع الحقول مطلوبة", "error");
      return;
    }

    fetch(API.INSERT_CIRCLE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ circle: circleName, Judiciary: selectedJud }),
    })
      .then(readJsonOrRedirect)
      .then((json) => {
        if (!json) return;

        if (!json?.success) {
          Swal.fire("خطأ", json?.message || "فشل في الإضافة", "error");
          return;
        }

        Swal.fire({
          icon: "success",
          title: "تمت الإضافة بنجاح",
          timer: 1300,
          showConfirmButton: false,
        });

        setShowAddModal(false);
        resetForm();

        const ac = new AbortController();
        loadCircles(ac.signal);
      })
      .catch((err) => console.log("Insert circle error:", err));
  };

  // ---------- OPEN EDIT MODAL ----------
  const openEditModal = (row) => {
    setEditRow(row);
    setCircleName(row.circle || "");
    setSelectedJud(row.Judiciary || "");
    setShowEditModal(true);
  };

  // ---------- UPDATE ----------
  const handleUpdate = () => {
    if (!editRow) return;

    if (!circleName || !selectedJud) {
      Swal.fire("خطأ", "جميع الحقول مطلوبة", "error");
      return;
    }

    fetch(API.UPDATE_CIRCLE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        id: editRow.id,
        circle: circleName,
        Judiciary: selectedJud,
      }),
    })
      .then(readJsonOrRedirect)
      .then((json) => {
        if (!json) return;

        if (!json?.success) {
          Swal.fire("خطأ", json?.message || "فشل في التعديل", "error");
          return;
        }

        Swal.fire({
          icon: "success",
          title: "تم التعديل بنجاح",
          timer: 1300,
          showConfirmButton: false,
        });

        setShowEditModal(false);
        resetForm();

        const ac = new AbortController();
        loadCircles(ac.signal);
      })
      .catch((err) => console.log("Update circle error:", err));
  };

  // ---------- DELETE ----------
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

      fetch(API.DELETE_CIRCLE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id }),
      })
        .then(readJsonOrRedirect)
        .then((json) => {
          if (!json) return;

          if (!json?.success) {
            Swal.fire("خطأ", json?.message || "فشل في الحذف", "error");
            return;
          }

          Swal.fire({
            icon: "success",
            title: "تم الحذف بنجاح",
            timer: 1300,
            showConfirmButton: false,
          });

          // smooth remove (state update)
          setData((prev) => prev.filter((row) => String(row.id) !== String(id)));
        })
        .catch((err) => console.log("Delete circle error:", err));
    });
  };

  const resetForm = () => {
    setCircleName("");
    setSelectedJud("");
    setEditRow(null);
  };

  return (
    <div style={styles.page} dir="rtl">
      {/* SCREEN ONLY */}
      <div className="no-print">
        <Header />

        <h1 style={styles.title}>الدوائر</h1>

        <div style={styles.centerBox}>
          <button style={styles.newBtn} onClick={() => setShowAddModal(true)}>
            دائرة جديدة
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
            id="circlesTable"
            className="display"
            style={{ width: "100%" }}
          ></table>
        </div>

        {/* ADD MODAL */}
        {showAddModal && (
          <CirclesModal
            modeTitle="دائرة جديدة"
            circleName={circleName}
            selectedJud={selectedJud}
            setCircleName={setCircleName}
            setSelectedJud={setSelectedJud}
            judList={judList}
            onSave={handleAdd}
            onCancel={() => {
              setShowAddModal(false);
              resetForm();
            }}
          />
        )}

        {/* EDIT MODAL */}
        {showEditModal && (
          <CirclesModal
            modeTitle="تعديل الدائرة"
            circleName={circleName}
            selectedJud={selectedJud}
            setCircleName={setCircleName}
            setSelectedJud={setSelectedJud}
            judList={judList}
            onSave={handleUpdate}
            onCancel={() => {
              setShowEditModal(false);
              resetForm();
            }}
          />
        )}
      </div>

      {/* PRINT ONLY */}
      <div className="print-only">
        <div style={styles.printHeader}>
          <div style={styles.printTitle}>قائمة الدوائر</div>
          <div style={styles.printDate}>{new Date().toLocaleString("ar-LB")}</div>
        </div>

        <table style={styles.printTable}>
          <thead>
            <tr>
              <th style={styles.printTh}>الدائرة</th>
              <th style={styles.printTh}>القضاء</th>
            </tr>
          </thead>
          <tbody>
            {data.map((r) => (
              <tr key={r.id}>
                <td style={styles.printTd}>{r.circle}</td>
                <td style={styles.printTd}>{r.Judiciary}</td>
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

        /* Header + zebra like screenshot */
        #circlesTable thead th{
          background: #e5e3d8 !important;
          color: #333 !important;
          font-size: 16px;
          text-align: center;
          border-bottom: 1px solid #c7c5b8 !important;
        }
        #circlesTable tbody td{ text-align: center; }
        #circlesTable tbody tr:nth-child(even){ background:#f3f1e8 !important; }
        #circlesTable tbody tr:nth-child(odd){ background:#ffffff !important; }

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
        .dataTables_wrapper .dataTables_paginate .paginate_button:hover{ opacity:.9; }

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
        .print-only{ display:none; }
        @media print{
          .no-print{ display:none !important; }
          .print-only{ display:block !important; }
          body{ background:#fff !important; }
        }
      `}</style>
    </div>
  );
}

/* -------- MODAL (same style as your screenshot) -------- */
const CirclesModal = ({
  modeTitle,
  circleName,
  selectedJud,
  setCircleName,
  setSelectedJud,
  judList,
  onSave,
  onCancel,
}) => (
  <div style={styles.modalOverlay}>
    <div style={styles.modalBox}>
      <div style={styles.modalTopRight}>{modeTitle}</div>

      <div style={styles.modalInner}>
        <div style={styles.modalTitleGreen}>الدائرة</div>

        <label style={styles.labelBlue}>الدائرة:</label>
        <input
          style={styles.input}
          value={circleName}
          onChange={(e) => setCircleName(e.target.value)}
        />

        <label style={styles.labelBlue}>القضاء:</label>
        <select
          style={styles.input}
          value={selectedJud}
          onChange={(e) => setSelectedJud(e.target.value)}
        >
          <option value="">اختر القضاء</option>
          {judList.map((j) => (
            <option key={j.id} value={j.Judiciary}>
              {j.Judiciary} {j.Governorate ? `- ${j.Governorate}` : ""}
            </option>
          ))}
        </select>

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

/* -------- STYLES -------- */
const styles = {
  page: {
    backgroundColor: "#ebe9dc",
    minHeight: "100vh",
    paddingBottom: "50px",
  },
  title: {
    textAlign: "right",
    paddingRight: "50px",
    marginTop: "25px",
    fontSize: "36px",
    fontWeight: "bold",
    color: "#333",
  },
  centerBox: {
    textAlign: "center",
    marginTop: "20px",
  },
  newBtn: {
    background: "#6a6a6a",
    color: "white",
    padding: "16px 220px",
    borderRadius: "4px",
    fontSize: "20px",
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
    borderRadius: "2px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "700",
  },
  tableWrapper: {
    width: "95%",
    margin: "10px auto 0",
    background: "transparent",
    padding: "0",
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
    padding: "16px",
  },
  modalBox: {
    width: "min(980px, 95vw)",
    background: "white",
    borderRadius: "12px",
    border: "2px solid #222",
    boxShadow: "0 18px 45px rgba(0,0,0,0.35)",
    position: "relative",
    padding: "14px",
  },
  modalTopRight: {
    position: "absolute",
    top: "-48px",
    right: "0",
    fontSize: "34px",
    fontWeight: "900",
    color: "#333",
  },
  modalInner: {
    border: "2px solid #d9d9d9",
    borderRadius: "16px",
    padding: "32px 34px",
    margin: "8px",
    minHeight: "280px",
  },
  modalTitleGreen: {
    textAlign: "right",
    fontSize: "34px",
    fontWeight: "900",
    color: "#1f7a28",
    marginBottom: "18px",
  },
  labelBlue: {
    display: "block",
    textAlign: "right",
    marginBottom: "6px",
    fontSize: "14px",
    color: "#2b5c8a",
    fontWeight: "800",
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    fontSize: "16px",
    borderRadius: "8px",
    border: "2px solid #8a8a8a",
    marginBottom: "16px",
    outline: "none",
  },
  saveRow: {
    display: "flex",
    justifyContent: "center",
    marginTop: "14px",
  },
  saveBtnLarge: {
    background: "#5f8747",
    color: "white",
    padding: "12px 90px",
    border: "none",
    borderRadius: "12px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "900",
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
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "800",
  },

  // PRINT
  printHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    borderBottom: "2px solid #000",
    paddingBottom: "10px",
    marginBottom: "12px",
    direction: "rtl",
  },
  printTitle: { fontSize: "22px", fontWeight: 900 },
  printDate: { fontSize: "12px" },
  printTable: {
    width: "100%",
    borderCollapse: "collapse",
    direction: "rtl",
  },
  printTh: {
    border: "1px solid #000",
    padding: "8px 10px",
    textAlign: "center",
    fontWeight: 900,
  },
  printTd: {
    border: "1px solid #000",
    padding: "8px 10px",
    textAlign: "center",
  },
};
