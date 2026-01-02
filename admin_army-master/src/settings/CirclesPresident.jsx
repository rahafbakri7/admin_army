import {API} from "../apiConfig.js";
import React, { useEffect, useRef, useState } from "react";
import Header from "../header.jsx";
import Swal from "sweetalert2";

import $ from "jquery";
import "datatables.net-dt";
import "datatables.net-dt/css/dataTables.dataTables.css";

export default function CirclesPresident() {
  const LOGIN_PATH = "/"; // ✅ change if your login route is different

  const [data, setData] = useState([]);
  const [circles, setCircles] = useState([]);
  const [ranks, setRanks] = useState([]);

  const tableRef = useRef(null);
  const dataTable = useRef(null);
  const didInit = useRef(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editRow, setEditRow] = useState(null);

  const [president, setPresident] = useState("");
  const [circle, setCircle] = useState("");
  const [rank, setRank] = useState("");

  // ---------- Auth helpers ----------
  const redirectToLogin = () => {
    try {
      localStorage.removeItem("user");
      localStorage.removeItem("access_level");
      localStorage.removeItem("governorate_access");
      localStorage.removeItem("access_all_governorates");
    } catch (_) {}
    window.location.href = LOGIN_PATH;
  };

  const secureJson = async (res) => {
    let json = null;
    try {
      json = await res.json();
    } catch (_) {}

    const msg = (json?.message ?? "").toString().toLowerCase();
    const unauthorized =
      res.status === 401 ||
      res.status === 403 ||
      (json && json.success === false && msg.includes("unauthorized"));

    if (unauthorized) {
      await Swal.fire("تنبيه", "انتهت الجلسة، يرجى تسجيل الدخول من جديد", "info");
      redirectToLogin();
      throw new Error("Unauthorized");
    }

    if (json === null) {
      throw new Error("Invalid JSON response");
    }

    return json;
  };

  // ---------- Helpers ----------
  const normalizeArray = (result) => {
    if (Array.isArray(result)) return result;
    if (result && Array.isArray(result.data)) return result.data;
    if (result && Array.isArray(result.rows)) return result.rows;
    return [];
  };

  const normalizeRow = (row) => ({
    id: row.id,
    circlespresident: row.circlespresident ?? row.president ?? row.name ?? "",
    circle: row.circle ?? "",
    rank: row.rank ?? row.Rank ?? "",
  });

  // ---------- LOAD DATA ----------
  const loadData = (signal) => {
    fetch(API.get_circlespresident, {
      signal,
      cache: "no-store",
      credentials: "include",
    })
      .then(secureJson)
      .then((result) => setData(normalizeArray(result).map(normalizeRow)))
      .catch((err) => {
        if (err?.name !== "AbortError" && err?.message !== "Unauthorized")
          console.log("loadData error:", err);
      });
  };

  const loadCircles = (signal) => {
    fetch(API.get_Circles, {
      signal,
      cache: "no-store",
      credentials: "include",
    })
      .then(secureJson)
      .then((result) => setCircles(normalizeArray(result)))
      .catch((err) => {
        if (err?.name !== "AbortError" && err?.message !== "Unauthorized")
          console.log("loadCircles error:", err);
      });
  };

  const loadRanks = (signal) => {
    fetch(API.get_Rank, {
      signal,
      cache: "no-store",
      credentials: "include",
    })
      .then(secureJson)
      .then((result) => setRanks(normalizeArray(result)))
      .catch((err) => {
        if (err?.name !== "AbortError" && err?.message !== "Unauthorized")
          console.log("loadRanks error:", err);
      });
  };

  // ---------- AUTH GUARD + INITIAL LOAD ----------
  useEffect(() => {
    const user = localStorage.getItem("user");
    if (!user) {
      redirectToLogin();
      return;
    }

    const ac = new AbortController();
    loadData(ac.signal);
    loadCircles(ac.signal);
    loadRanks(ac.signal);

    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- DATATABLE INIT + REFRESH ----------
  useEffect(() => {
    if (!tableRef.current) return;
    if (!data || data.length === 0) return;

    const $table = $(tableRef.current);

    // refresh existing
    if (dataTable.current) {
      dataTable.current.clear();
      dataTable.current.rows.add(data);
      dataTable.current.draw(false);
      return;
    }

    // init once
    if (didInit.current) return;

    dataTable.current = $table.DataTable({
      data,
      paging: true,
      pagingType: "simple", // Previous / Next
      searching: true,
      info: true,
      ordering: true,
      lengthChange: false,
      dom: "frtip",
      columns: [
        { data: "circlespresident", title: "رئيس الدائرة" },
        { data: "circle", title: "الدائرة" },
        { data: "rank", title: "الرتبة" },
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

    // ✅ stable handlers (no stale React state)
    $table.on("click", ".edit-btn", function () {
      const rowData = dataTable.current?.row($(this).closest("tr"))?.data?.();
      if (rowData) openEditModal(rowData);
    });

    $table.on("click", ".delete-btn", function () {
      const rowData = dataTable.current?.row($(this).closest("tr"))?.data?.();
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
    if (!president || !circle || !rank) {
      Swal.fire("خطأ", "جميع الحقول مطلوبة", "error");
      return;
    }

    fetch(API.INSERT_CIRCLESPRESIDENT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ circlespresident: president, circle, rank }),
    })
      .then(secureJson)
      .then((json) => {
        if (json?.success === false) {
          Swal.fire("خطأ", json?.message || "فشل في الإضافة", "error");
          return;
        }

        Swal.fire({
          icon: "success",
          title: "تمت الإضافة بنجاح",
          timer: 1200,
          showConfirmButton: false,
        });

        setShowAddModal(false);
        resetForm();
       

        const ac = new AbortController();
        loadData(ac.signal);
      })
      .catch((e) => {
        if (e?.message !== "Unauthorized") console.log("handleAdd error:", e);
      });
  };

  // ---------- EDIT ----------
  const openEditModal = (row) => {
    if (!row) return;
    setEditRow(row);
    setPresident(row.circlespresident || "");
    setCircle(row.circle || "");
    setRank(row.rank || "");
    setShowEditModal(true);
  };

  const handleUpdate = () => {
    if (!editRow?.id) return;

    if (!president || !circle || !rank) {
      Swal.fire("خطأ", "جميع الحقول مطلوبة", "error");
      return;
    }

    fetch(API.UPDATE_CIRCLESPRESIDENT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        id: editRow.id,
        circlespresident: president,
        circle,
        rank,
      }),
    })
      .then(secureJson)
      .then((json) => {
        if (json?.success === false) {
          Swal.fire("خطأ", json?.message || "فشل في التعديل", "error");
          return;
        }

        Swal.fire({
          icon: "success",
          title: "تم التعديل بنجاح",
          timer: 1200,
          showConfirmButton: false,
        });

        setShowEditModal(false);
        resetForm();

        const ac = new AbortController();
        loadData(ac.signal);
      })
      .catch((e) => {
        if (e?.message !== "Unauthorized") console.log("handleUpdate error:", e);
      });
  };

  // ---------- DELETE ----------
  const handleDelete = (id) => {
    Swal.fire({
      title: "هل أنت متأكد؟",
      text: "لن يمكنك التراجع بعد الحذف",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "نعم حذف",
      cancelButtonText: "إلغاء",
    }).then((result) => {
      if (!result.isConfirmed) return;

      fetch(API.DELETE_CIRCLESPRESIDENT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id }),
      })
        .then(secureJson)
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

          // update state (DT refresh will happen)
          setData((prev) => prev.filter((r) => String(r.id) !== String(id)));
        })
        .catch((e) => {
          if (e?.message !== "Unauthorized") console.log("handleDelete error:", e);
        });
    });
  };

  const resetForm = () => {
    setPresident("");
    setCircle("");
    setRank("");
    setEditRow(null);
  };

  return (
    <div style={styles.page} dir="rtl">
      {/* SCREEN ONLY */}
      <div className="no-print">
        <Header />
        <h1 style={styles.title}>رؤساء الدوائر</h1>

        <div style={styles.centerBox}>
          <button style={styles.newBtn} onClick={() => setShowAddModal(true)}>
            إضافة رئيس دائرة جديد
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
            id="circlesPresidentTable"
            className="display"
            style={{ width: "100%" }}
          ></table>
        </div>

        {/* ADD MODAL */}
        {showAddModal && (
          <Modal
            modeTitle="إضافة رئيس دائرة"
            president={president}
            circle={circle}
            rank={rank}
            circles={circles}
            ranks={ranks}
            setPresident={setPresident}
            setCircle={setCircle}
            setRank={setRank}
            onSave={handleAdd}
            onCancel={() => {
              setShowAddModal(false);
              resetForm();
            }}
          />
        )}

        {/* EDIT MODAL */}
        {showEditModal && (
          <Modal
            modeTitle="تعديل رئيس دائرة"
            president={president}
            circle={circle}
            rank={rank}
            circles={circles}
            ranks={ranks}
            setPresident={setPresident}
            setCircle={setCircle}
            setRank={setRank}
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
          <div style={styles.printTitle}>قائمة رؤساء الدوائر</div>
          <div style={styles.printDate}>{new Date().toLocaleString("ar-LB")}</div>
        </div>

        <table style={styles.printTable}>
          <thead>
            <tr>
              <th style={styles.printTh}>رئيس الدائرة</th>
              <th style={styles.printTh}>الدائرة</th>
              <th style={styles.printTh}>الرتبة</th>
            </tr>
          </thead>
          <tbody>
            {data.map((r) => (
              <tr key={r.id}>
                <td style={styles.printTd}>{r.circlespresident}</td>
                <td style={styles.printTd}>{r.circle}</td>
                <td style={styles.printTd}>{r.rank}</td>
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
        #circlesPresidentTable thead th{
          background: #e5e3d8 !important;
          color: #333 !important;
          font-size: 16px;
          text-align: center;
          border-bottom: 1px solid #c7c5b8 !important;
        }
        #circlesPresidentTable tbody td{ text-align: center; }
        #circlesPresidentTable tbody tr:nth-child(even){ background:#f3f1e8 !important; }
        #circlesPresidentTable tbody tr:nth-child(odd){ background:#ffffff !important; }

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

// ---------- MODAL (same style) ----------
const Modal = ({
  modeTitle,
  president,
  circle,
  rank,
  setPresident,
  setCircle,
  setRank,
  circles,
  ranks,
  onSave,
  onCancel,
}) => (
  <div style={styles.modalOverlay}>
    <div style={styles.modalBox}>
      <div style={styles.modalTopRight}>{modeTitle}</div>

      <div style={styles.modalInner}>
        <div style={styles.modalTitleGreen}>رئيس الدائرة</div>

        <label style={styles.labelBlue}>رئيس الدائرة:</label>
        <input
          style={styles.input}
          value={president}
          onChange={(e) => setPresident(e.target.value)}
        />

        <label style={styles.labelBlue}>الدائرة:</label>
        <select
          style={styles.input}
          value={circle}
          onChange={(e) => setCircle(e.target.value)}
        >
          <option value="">اختر الدائرة</option>
          {circles.map((c) => (
            <option key={c.id} value={c.circle}>
              {c.circle}
            </option>
          ))}
        </select>

        <label style={styles.labelBlue}>الرتبة:</label>
        <select
          style={styles.input}
          value={rank}
          onChange={(e) => setRank(e.target.value)}
        >
          <option value="">اختر الرتبة</option>
          {ranks.map((r) => (
            <option key={r.id} value={r.Rank || r.rank}>
              {r.Rank || r.rank}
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

// ---------- STYLES ----------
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

  tableWrapper: { width: "95%", margin: "10px auto 0", padding: 0 },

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
    minHeight: 280,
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
