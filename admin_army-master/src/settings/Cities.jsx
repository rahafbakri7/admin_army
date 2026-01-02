import {API} from "../apiConfig.js";
import React, { useEffect, useRef, useState } from "react";
import Header from "../header.jsx";
import Swal from "sweetalert2";

import $ from "jquery";
import "datatables.net-dt";
import "datatables.net-dt/css/dataTables.dataTables.css";

export default function Cities() {
  
  const LOGIN_PATH = "/"; // <-- change if your login route is different

  const [data, setData] = useState([]);
  const [judiciaryList, setJudiciaryList] = useState([]);

  const tableRef = useRef(null);
  const dataTable = useRef(null);
  const didInitDT = useRef(false);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editRow, setEditRow] = useState(null);

  // Form fields
  const [cityName, setCityName] = useState("");
  const [judiciary, setJudiciary] = useState("");

  // ---------- AUTH + FETCH HELPERS ----------
  const redirectToLogin = () => {
    try {
      localStorage.removeItem("user");
      localStorage.removeItem("access_level");
      localStorage.removeItem("governorate_access");
      localStorage.removeItem("access_all_governorates");
    } catch (_) {}
    window.location.href = LOGIN_PATH;
  };

  const isUnauthorizedPayload = (json) => {
    if (!json || typeof json !== "object") return false;
    const msg = String(json.message || "").toLowerCase();
    return json.success === false && (msg.includes("unauthorized") || msg.includes("unauthorised"));
  };

  const readJsonOrRedirect = async (res) => {
    // If backend returns 401/403, redirect immediately
    if (res.status === 401 || res.status === 403) {
      Swal.fire("تنبيه", "انتهت الجلسة، الرجاء تسجيل الدخول من جديد", "warning");
      redirectToLogin();
      return null;
    }

    // Some servers return HTML on error; this keeps it safe
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch (_) {
      // Not JSON (maybe PHP warning / HTML). Treat as error.
      console.error("Non-JSON response:", text);
      Swal.fire("خطأ", "رد غير صالح من السيرفر (ليس JSON)", "error");
      return null;
    }

    // If backend sends {success:false,message:"Unauthorized"}
    if (isUnauthorizedPayload(json)) {
      Swal.fire("تنبيه", "غير مسموح — الرجاء تسجيل الدخول", "warning");
      redirectToLogin();
      return null;
    }

    return json;
  };

  // -------- HELPERS ----------
  const normalizeArray = (result) => {
    if (Array.isArray(result)) return result;
    if (result && Array.isArray(result.data)) return result.data;
    if (result && Array.isArray(result.rows)) return result.rows;
    return [];
  };

  // -------- LOAD DATA ----------
  const loadCities = (signal) => {
    fetch(`${API.get_Citiesall}?t=${Date.now()}`, {
      signal,
      cache: "no-store",
      credentials: "include",
      headers: { Accept: "application/json" },
    })
      .then(readJsonOrRedirect)
      .then((json) => {
        if (!json) return; // redirected or error already handled
        setData(normalizeArray(json));
      })
      .catch((err) => {
        if (err?.name !== "AbortError") console.error("Cities load error:", err);
      });
  };

  const loadJudiciaries = (signal) => {
    fetch(`${API.get_judiciary_all}?t=${Date.now()}`, {
      signal,
      cache: "no-store",
      credentials: "include",
      headers: { Accept: "application/json" },
    })
      .then(readJsonOrRedirect)
      .then((json) => {
        if (!json) return;
        setJudiciaryList(normalizeArray(json));
      })
      .catch((err) => {
        if (err?.name !== "AbortError") console.error("Judiciary load error:", err);
      });
  };

  // -------- FRONTEND GUARD + INITIAL LOAD ----------
  useEffect(() => {
    // Frontend guard: if no user in localStorage => go login
    const u = localStorage.getItem("user");
    if (!u) {
      redirectToLogin();
      return;
    }

    const ac = new AbortController();
    loadCities(ac.signal);
    loadJudiciaries(ac.signal);
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // -------- DATATABLE INIT ONCE ----------
  useEffect(() => {
    if (didInitDT.current) return;
    if (!tableRef.current) return;
    if (!data || data.length === 0) return;

    const $table = $(tableRef.current);

    dataTable.current = $table.DataTable({
      data,
      // البلدة → القضاء → Action (آخر شي)
      columns: [
        { data: "city_name", title: "البلدة" },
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
      paging: true,
      pagingType: "simple",
      searching: true,
      info: true,
      lengthChange: false,
      language: {
        search: "Search:",
        paginate: { previous: "Previous", next: "Next" },
        info: "Showing _START_ to _END_ of _TOTAL_ entries",
        zeroRecords: "لا توجد بيانات",
      },
      dom: "frtip",
    });

    // stable handlers: read row data from DataTable itself
    $table.on("click", ".edit-btn", function () {
      const rowData = dataTable.current?.row($(this).closest("tr"))?.data?.();
      if (rowData) openEditModal(rowData);
    });

    $table.on("click", ".delete-btn", function () {
      const id = $(this).data("id");
      handleDelete(id);
    });

    didInitDT.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // -------- DATATABLE REFRESH (when data changes) ----------
  useEffect(() => {
    if (!didInitDT.current) return;
    if (!dataTable.current) return;

    dataTable.current.clear();
    dataTable.current.rows.add(data);
    dataTable.current.draw(false);
  }, [data]);

  // -------- CLEANUP ON UNMOUNT ----------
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
      didInitDT.current = false;
    };
  }, []);

  // -------- PRINT ----------
  const handlePrint = () => {
    if (!data || data.length === 0) {
      Swal.fire("تنبيه", "لا توجد بيانات للطباعة", "info");
      return;
    }
    setTimeout(() => window.print(), 50);
  };

  // -------- INSERT ----------
  const handleAdd = () => {
    if (!cityName || !judiciary) {
      Swal.fire("خطأ", "جميع الحقول مطلوبة", "error");
      return;
    }

    fetch(API.INSERT_CITY, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      credentials: "include",
      body: JSON.stringify({ city_name: cityName, Judiciary: judiciary }),
    })
      .then(readJsonOrRedirect)
      .then((res) => {
        if (!res) return;

        if (!res?.success) {
          Swal.fire("خطأ", res?.message || "فشل في الإضافة", "error");
          return;
        }

        Swal.fire({ icon: "success", title: "تمت الإضافة بنجاح", showConfirmButton: false, timer: 1300 });
        setShowAddModal(false);
        resetForm();

        const ac = new AbortController();
        loadCities(ac.signal);
      })
      .catch((err) => console.error("Insert error:", err));
  };

  // -------- EDIT ----------
  const openEditModal = (row) => {
    setEditRow(row);
    setCityName(row.city_name || "");
    setJudiciary(row.Judiciary || "");
    setShowEditModal(true);
  };

  const handleUpdate = () => {
    if (!editRow) return;

    if (!cityName || !judiciary) {
      Swal.fire("خطأ", "جميع الحقول مطلوبة", "error");
      return;
    }

    fetch(API.UPDATE_CITY, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      credentials: "include",
      body: JSON.stringify({
        id: editRow.id,
        city_name: cityName,
        Judiciary: judiciary,
      }),
    })
      .then(readJsonOrRedirect)
      .then((res) => {
        if (!res) return;

        if (!res?.success) {
          Swal.fire("خطأ", res?.message || "فشل في التعديل", "error");
          return;
        }

        Swal.fire({ icon: "success", title: "تم التعديل بنجاح", showConfirmButton: false, timer: 1300 });
        setShowEditModal(false);
        resetForm();

        const ac = new AbortController();
        loadCities(ac.signal);
      })
      .catch((err) => console.error("Update error:", err));
  };

  // -------- DELETE ----------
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

      fetch(API.DELETE_CITY, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        credentials: "include",
        body: JSON.stringify({ id }),
      })
        .then(readJsonOrRedirect)
        .then((res) => {
          if (!res) return;

          if (res?.success === false) {
            Swal.fire("خطأ", res?.message || "فشل في الحذف", "error");
            return;
          }

          // smooth remove from DataTable only
          const table = dataTable.current;
          const rowToDelete = $(tableRef.current)
            .find(`.delete-btn[data-id='${id}']`)
            .closest("tr");

          rowToDelete.fadeOut(350, function () {
            table.row(rowToDelete).remove().draw(false);
          });

          Swal.fire({ icon: "success", title: "تم الحذف بنجاح", timer: 1200, showConfirmButton: false });
        })
        .catch((e) => console.error("Delete error:", e));
    });
  };

  const resetForm = () => {
    setCityName("");
    setJudiciary("");
    setEditRow(null);
  };

  return (
    <div style={styles.page} dir="rtl">
      {/* SCREEN ONLY */}
      <div className="no-print">
        <Header />

        <h1 style={styles.title}>البلدات</h1>

        <div style={styles.centerBox}>
          <button style={styles.newBtn} onClick={() => setShowAddModal(true)}>
            بلدة جديدة
          </button>
        </div>

        <div style={styles.toolsRow} dir="ltr">
          <button style={styles.printBtn} onClick={handlePrint}>
            Print
          </button>
        </div>

        <div style={styles.tableWrapper}>
          <table ref={tableRef} id="citiesTable" className="display" style={{ width: "100%" }}></table>
        </div>

        {/* ADD MODAL */}
        {showAddModal && (
          <CityModal
            modeTitle="بلدة جديدة"
            cityName={cityName}
            judiciary={judiciary}
            judiciaryList={judiciaryList}
            setCityName={setCityName}
            setJudiciary={setJudiciary}
            onSave={handleAdd}
            onCancel={() => {
              setShowAddModal(false);
              resetForm();
            }}
          />
        )}

        {/* EDIT MODAL */}
        {showEditModal && (
          <CityModal
            modeTitle="تعديل البلدة"
            cityName={cityName}
            judiciary={judiciary}
            judiciaryList={judiciaryList}
            setCityName={setCityName}
            setJudiciary={setJudiciary}
            onSave={handleUpdate}
            onCancel={() => {
              setShowEditModal(false);
              resetForm();
            }}
          />
        )}
      </div>

      {/* PRINT ONLY (always in DOM) */}
      <div className="print-only">
        <div style={styles.printHeader}>
          <div style={styles.printTitle}>قائمة البلدات</div>
          <div style={styles.printDate}>{new Date().toLocaleString("ar-LB")}</div>
        </div>

        <table style={styles.printTable}>
          <thead>
            <tr>
              <th style={styles.printTh}>البلدة</th>
              <th style={styles.printTh}>القضاء</th>
            </tr>
          </thead>
          <tbody>
            {data.map((r) => (
              <tr key={r.id}>
                <td style={styles.printTd}>{r.city_name}</td>
                <td style={styles.printTd}>{r.Judiciary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* DataTables + Theme CSS */}
      <style>{`
        .dataTables_wrapper { direction: rtl !important; }
        .dataTables_wrapper .dataTables_filter{
          text-align:right !important;
          float:right !important;
          margin: 0 0 10px 0;
        }
        .dataTables_wrapper .dataTables_filter label{ color:#666; font-size:14px; }
        .dataTables_wrapper .dataTables_filter input{
          margin-right: 10px;
          border-radius: 4px;
          padding: 8px 10px;
          border: 1px solid #b5b3a8;
          font-size: 14px;
          background: #fff;
        }

        #citiesTable thead th{
          background: #e5e3d8 !important;
          color: #333 !important;
          font-size: 16px;
          text-align: center;
          border-bottom: 1px solid #c7c5b8 !important;
        }
        #citiesTable tbody td{ text-align: center; }
        #citiesTable tbody tr:nth-child(even){ background:#f3f1e8 !important; }
        #citiesTable tbody tr:nth-child(odd){ background:#ffffff !important; }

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
        .dataTables_wrapper .dataTables_paginate .paginate_button:hover{ opacity: .9; }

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

// -------- MODAL COMPONENT --------
const CityModal = ({
  modeTitle,
  cityName,
  judiciary,
  judiciaryList,
  setCityName,
  setJudiciary,
  onSave,
  onCancel,
}) => (
  <div style={styles.modalOverlay}>
    <div style={styles.modalBox}>
      <div style={styles.modalTopRight}>{modeTitle}</div>

      <div style={styles.modalInner}>
        <div style={styles.modalTitleGreen}>البلدة</div>

        <label style={styles.labelBlue}>البلدة:</label>
        <input style={styles.input} value={cityName} onChange={(e) => setCityName(e.target.value)} />

        <label style={styles.labelBlue}>القضاء:</label>
        <select style={styles.input} value={judiciary} onChange={(e) => setJudiciary(e.target.value)}>
          <option value="">اختر القضاء</option>
          {judiciaryList.map((j) => (
            <option key={j.id} value={j.Judiciary}>
              {j.Judiciary}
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

// -------- STYLES --------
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
  centerBox: { textAlign: "center", marginTop: "20px" },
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
  saveRow: { display: "flex", justifyContent: "center", marginTop: "14px" },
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
  modalFooter: { display: "flex", justifyContent: "flex-start", padding: "8px 10px 2px" },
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
  printTable: { width: "100%", borderCollapse: "collapse", direction: "rtl" },
  printTh: { border: "1px solid #000", padding: "8px 10px", textAlign: "center", fontWeight: 900 },
  printTd: { border: "1px solid #000", padding: "8px 10px", textAlign: "center" },
};
