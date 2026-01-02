import {API} from "../apiConfig.js";
import React, { useEffect, useRef, useState } from "react";
import Header from "../header.jsx";
import Swal from "sweetalert2";

import $ from "jquery";
import "datatables.net-dt";
import "datatables.net-dt/css/dataTables.dataTables.css";

export default function GovernorateSecretary() {
  // ✅ change this if your login route is different
  const LOGIN_PATH = "/";

  const [data, setData] = useState([]);
  const [governorates, setGovernorates] = useState([]);
  const [ranks, setRanks] = useState([]);

  const tableRef = useRef(null);
  const dataTable = useRef(null);
  const didInit = useRef(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editRow, setEditRow] = useState(null);

  const [secretary, setSecretary] = useState("");
  const [governorate, setGovernorate] = useState("");
  const [rank, setRank] = useState("");

  // ---------- Helpers ----------
  const normalizeArray = (result) => {
    if (Array.isArray(result)) return result;
    if (result && Array.isArray(result.data)) return result.data;
    if (result && Array.isArray(result.rows)) return result.rows;
    return [];
  };

  const normalizeRow = (row) => ({
    id: row.id,
    secretary: row.secretary ?? row.Secretary ?? "",
    governorate: row.governorate ?? row.Governorate ?? "",
    rank: row.rank ?? row.Rank ?? "",
  });

  const redirectToLogin = (showMessage = false) => {
    // clear whatever you rely on
    localStorage.removeItem("user");
    localStorage.removeItem("access_level");
    localStorage.removeItem("governorate_access");
    localStorage.removeItem("access_all_governorates");

    if (showMessage) {
      Swal.fire("تنبيه", "انتهت الجلسة. الرجاء تسجيل الدخول من جديد", "warning")
        .then(() => window.location.replace(LOGIN_PATH));
    } else {
      window.location.replace(LOGIN_PATH);
    }
  };

  // ✅ one fetch wrapper for this page
  const authFetchJson = async (url, options = {}) => {
    const res = await fetch(url, {
      credentials: "include",
      cache: "no-store",
      ...options,
      headers: {
        Accept: "application/json",
        ...(options.headers || {}),
      },
    });

    // If backend uses proper 401
    if (res.status === 401 || res.status === 403) {
      redirectToLogin(true);
      return null;
    }

    // Try parse JSON safely (some APIs return array, some return {success:false,...})
    const text = await res.text();
    let json;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      // not JSON -> treat as error
      throw new Error("Invalid JSON response");
    }

    // If backend returns 200 but payload says Unauthorized
    if (
      json &&
      !Array.isArray(json) &&
      json.success === false &&
      String(json.message || "").toLowerCase().includes("unauthor")
    ) {
      redirectToLogin(true);
      return null;
    }

    return json;
  };

  // ---------- FRONTEND GUARD (if no local user) ----------
  useEffect(() => {
    const u = localStorage.getItem("user");
    if (!u) redirectToLogin(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- LOAD DATA ----------
  const loadData = async (signal) => {
    try {
      const result = await authFetchJson(
        API.get_governorate_secretary,
        { signal }
      );
      if (result === null) return; // redirected
      const arr = normalizeArray(result).map(normalizeRow);
      setData(arr);
    } catch (err) {
      if (err?.name !== "AbortError") console.log("loadData error:", err);
    }
  };

  const loadGovernorates = async (signal) => {
    try {
      const result = await authFetchJson(
        API.get_governoratesall,
        { signal }
      );
      if (result === null) return;
      setGovernorates(normalizeArray(result));
    } catch (err) {
      if (err?.name !== "AbortError") console.log("loadGovernorates error:", err);
    }
  };

  const loadRanks = async (signal) => {
    try {
      const result = await authFetchJson(
        API.get_Rank,
        { signal }
      );
      if (result === null) return;
      setRanks(normalizeArray(result));
    } catch (err) {
      if (err?.name !== "AbortError") console.log("loadRanks error:", err);
    }
  };

  useEffect(() => {
    const ac = new AbortController();
    loadData(ac.signal);
    loadGovernorates(ac.signal);
    loadRanks(ac.signal);
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- DATATABLE INIT + REFRESH ----------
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

    // init once
    if (didInit.current) return;

    dataTable.current = $table.DataTable({
      data,
      paging: true,
      pagingType: "simple",
      searching: true,
      info: true,
      ordering: true,
      lengthChange: false,
      dom: "frtip",
      columns: [
        { data: "secretary", title: "أمين السر" },
        { data: "governorate", title: "المحافظة" },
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
  const handleAdd = async () => {
    if (!secretary || !governorate || !rank) {
      Swal.fire("خطأ", "جميع الحقول مطلوبة", "error");
      return;
    }

    try {
      const json = await authFetchJson(
        API.INSERT_GOVERNORATE_SECRETARY,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ secretary, governorate, rank }),
        }
      );
      if (json === null) return;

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
    } catch (e) {
      console.log("handleAdd error:", e);
    }
  };

  // ---------- OPEN EDIT MODAL ----------
  const openEditModal = (row) => {
    if (!row) return;

    setEditRow(row);
    setSecretary(row.secretary || "");
    setGovernorate(row.governorate || "");
    setRank(row.rank || "");

    setShowEditModal(true);
  };

  // ---------- UPDATE ----------
  const handleUpdate = async () => {
    if (!editRow?.id) return;

    try {
      const json = await authFetchJson(
        API.UPDATE_GOVERNORATE_SECRETARY,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: editRow.id,
            secretary,
            governorate,
            rank,
          }),
        }
      );
      if (json === null) return;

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
    } catch (e) {
      console.log("handleUpdate error:", e);
    }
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
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const json = await authFetchJson(
          API.DELETE_GOVERNORATE_SECRETARY,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id }),
          }
        );
        if (json === null) return;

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

        setData((prev) => prev.filter((r) => String(r.id) !== String(id)));
      } catch (e) {
        console.log("handleDelete error:", e);
      }
    });
  };

  const resetForm = () => {
    setSecretary("");
    setGovernorate("");
    setRank("");
    setEditRow(null);
  };

  return (
    <div style={styles.page} dir="rtl">
      {/* SCREEN ONLY */}
      <div className="no-print">
        <Header />
        <h1 style={styles.title}>أمانة السر للمحافظات</h1>

        <div style={styles.centerBox}>
          <button style={styles.newBtn} onClick={() => setShowAddModal(true)}>
            إضافة أمين سر جديد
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
            id="govSecTable"
            className="display"
            style={{ width: "100%" }}
          ></table>
        </div>

        {/* ADD MODAL */}
        {showAddModal && (
          <Modal
            modeTitle="إضافة أمين سر"
            secretary={secretary}
            governorate={governorate}
            rank={rank}
            setSecretary={setSecretary}
            setGovernorate={setGovernorate}
            setRank={setRank}
            governorates={governorates}
            ranks={ranks}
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
            modeTitle="تعديل أمين السر"
            secretary={secretary}
            governorate={governorate}
            rank={rank}
            setSecretary={setSecretary}
            setGovernorate={setGovernorate}
            setRank={setRank}
            governorates={governorates}
            ranks={ranks}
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
          <div style={styles.printTitle}>قائمة أمانة السر للمحافظات</div>
          <div style={styles.printDate}>{new Date().toLocaleString("ar-LB")}</div>
        </div>

        <table style={styles.printTable}>
          <thead>
            <tr>
              <th style={styles.printTh}>أمين السر</th>
              <th style={styles.printTh}>المحافظة</th>
              <th style={styles.printTh}>الرتبة</th>
            </tr>
          </thead>
          <tbody>
            {data.map((r) => (
              <tr key={r.id}>
                <td style={styles.printTd}>{r.secretary}</td>
                <td style={styles.printTd}>{r.governorate}</td>
                <td style={styles.printTd}>{r.rank}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <style>{`
        .dataTables_wrapper{ direction: rtl !important; }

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

        #govSecTable thead th{
          background: #e5e3d8 !important;
          color: #333 !important;
          font-size: 16px;
          text-align: center;
          border-bottom: 1px solid #c7c5b8 !important;
        }
        #govSecTable tbody td{ text-align: center; }
        #govSecTable tbody tr:nth-child(even){ background:#f3f1e8 !important; }
        #govSecTable tbody tr:nth-child(odd){ background:#ffffff !important; }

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

// ---------- MODAL ----------
const Modal = ({
  modeTitle,
  secretary,
  governorate,
  rank,
  setSecretary,
  setGovernorate,
  setRank,
  governorates,
  ranks,
  onSave,
  onCancel,
}) => (
  <div style={styles.modalOverlay}>
    <div style={styles.modalBox}>
      <div style={styles.modalTopRight}>{modeTitle}</div>

      <div style={styles.modalInner}>
        <div style={styles.modalTitleGreen}>أمين السر</div>

        <label style={styles.labelBlue}>أمين السر:</label>
        <input
          style={styles.input}
          value={secretary}
          onChange={(e) => setSecretary(e.target.value)}
        />

        <label style={styles.labelBlue}>المحافظة:</label>
        <select
          style={styles.input}
          value={governorate}
          onChange={(e) => setGovernorate(e.target.value)}
        >
          <option value="">اختر المحافظة</option>
          {governorates.map((g) => (
            <option key={g.id} value={g.Governorate}>
              {g.Governorate}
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
            <option key={r.id} value={r.Rank}>
              {r.Rank}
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
  modalFooter: { display: "flex", justifyContent: "flex-start", padding: "8px 10px 2px" },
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
  printTh: { border: "1px solid #000", padding: "8px 10px", textAlign: "center", fontWeight: 900 },
  printTd: { border: "1px solid #000", padding: "8px 10px", textAlign: "center" },
};
