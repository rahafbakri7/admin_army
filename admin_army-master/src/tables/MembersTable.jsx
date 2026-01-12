import {API} from "../apiConfig.js";
import React, { useEffect, useRef, useState } from "react";
import $ from "jquery";
import Swal from "sweetalert2";

import Header from "../header.jsx";

// DATATABLES
import "datatables.net-dt";
import "datatables.net-buttons";
import "datatables.net-buttons/js/buttons.html5";
import "datatables.net-buttons/js/buttons.print";
import "datatables.net-buttons/js/buttons.colVis";

// DATATABLES CSS
import "datatables.net-dt/css/dataTables.dataTables.css";
import "datatables.net-buttons-dt/css/buttons.dataTables.css";

// EXTERNAL LIBS
import JSZip from "jszip";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { useNavigate } from "react-router-dom";

// ⚠️ Must be AFTER imports
window.JSZip = JSZip;
pdfMake.vfs = pdfFonts.pdfMake ? pdfFonts.pdfMake.vfs : pdfFonts.vfs;





export default function MembersTable() {
  const [data, setData] = useState([]);
  const [citiesList, setCitiesList] = useState([]);
  const [provList, setProvList] = useState([]);
  const [loading, setLoading] = useState(false);

  // toolbar state
  const [pageLen, setPageLen] = useState(50);
  const [searchText, setSearchText] = useState("");
  const [filterProvince, setFilterProvince] = useState("");
  const [filterCity, setFilterCity] = useState("");

  const navigate = useNavigate();
  const dtRef = useRef(null);

  // ---------- helpers ----------
  const goLogin = (msg = "يرجى تسجيل الدخول") => {
    try {
      localStorage.removeItem("user");
      localStorage.removeItem("access_level");
    } catch {}

    Swal.fire("غير مصرح", msg, "error").then(() => {
      navigate("/"); // <-- your login route (change to "/login" if you use that)
    });
  };

  const safeJson = async (res) => {
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch {
      // PHP warning/HTML => not JSON
      throw new Error(`Invalid JSON from server: ${text.slice(0, 200)}`);
    }
  };

  const isUnauthorized = (res, payload) => {
    if (res?.status === 401 || res?.status === 403) return true;
    if (payload && typeof payload === "object") {
      if (payload.success === false && String(payload.message || "").toLowerCase().includes("unauthorized")) {
        return true;
      }
      if (payload.status === false && String(payload.message || "").toLowerCase().includes("unauthorized")) {
        return true;
      }
    }
    return false;
  };

  const fetchJSON = async (url, options = {}) => {
    const res = await fetch(url, {
      credentials: "include",          // ✅ IMPORTANT
      cache: "no-store",               // ✅ IMPORTANT
      ...options,
      headers: {
        Accept: "application/json",
        ...(options.headers || {}),
      },
    });

    const payload = await safeJson(res);

    if (isUnauthorized(res, payload)) {
      const err = new Error("UNAUTHORIZED");
      err.code = "UNAUTHORIZED";
      throw err;
    }

    return payload;
  };

  const normalizeArray = (payload) => {
    if (Array.isArray(payload)) return payload;
    if (payload && Array.isArray(payload.data)) return payload.data;
    return [];
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user?.id) {
      goLogin("لا يوجد مستخدم مسجّل على الجهاز");
      return;
    }

    let isMounted = true;
    const controller = new AbortController();
    setLoading(true);

    const init = async () => {
      try {
        // LOAD GOVERNORATES (filtered by permissions)
        const govs = await fetchJSON(
          `${API.get_governorates}?user_id=${user.id}&t=${Date.now()}`,
          { signal: controller.signal }
        );
        if (isMounted) setProvList(normalizeArray(govs));

        // LOAD CITIES (filtered by permissions)
        const cities = await fetchJSON(
          `${API.get_Cities}?user_id=${user.id}&t=${Date.now()}`,
          { signal: controller.signal }
        );
        if (isMounted) setCitiesList(normalizeArray(cities));

        // LOAD MEMBERS DATA (filtered by permissions)
        const result = await fetchJSON(`${API.get_MilitaryList}?t=${Date.now()}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            user_id: user.id,
            user_name: user.user_name || "",
          }),
        });

        if (!isMounted) return;

        if (result.success) {
          setData(result.data || []);

          setTimeout(() => {
            if (!isMounted) return;

            // destroy old datatable safely
            if ($.fn.dataTable.isDataTable("#membersTable")) {
              $("#membersTable").DataTable().destroy();
            }

const table = $("#membersTable").DataTable({
  destroy: true,
  dom: "Bfrtip",
  pageLength: 50,
  scrollX: true,
  autoWidth: false,
  buttons: [
    "excelHtml5",
    "pdfHtml5",
    "print",
    {
      extend: "colvis",
      columns: ":not(.noVis)" // 👈 اخفِ الأعمدة التي تحمل noVis
    }
  ],
  initComplete: function () {
    const api = this.api();

    // أخفِ كل الأعمدة
    api.columns().visible(false, false);

    // أظهر الأعمدة المطلوبة فقط
    COLUMNS.forEach((col, index) => {
      if (VISIBLE_COLUMNS.includes(col.key)) {
        api.column(index).visible(true, false);
      }
    });

    // أظهر عمود الإجراءات دائمًا
    api.column(COLUMNS.length).visible(true, false);

    api.columns.adjust().draw(false);
  }
});






// Append buttons to your toolbar
const btnNode = table.buttons(0, null).container();
$("#dtButtons").empty().append(btnNode);


            dtRef.current = table;

            // apply current toolbar filters
            table.page.len(pageLen).draw(false);
            table.search(searchText).draw(false);
            table.column(3).search(filterProvince).draw(false);
            table.column(7).search(filterCity).draw(false);
          }, 150);
        } else {
          setData([]);
          Swal.fire("Error", result.message || "Failed to load members", "error");
        }
      } catch (err) {
        if (!isMounted) return;

        if (err?.name === "AbortError") return;

        if (err?.code === "UNAUTHORIZED") {
          goLogin("انتهت الجلسة أو ليس لديك صلاحية");
          return;
        }

        setData([]);
        Swal.fire("Error", err?.message || "Failed to load members", "error");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    init();

    // cleanup
    return () => {
      isMounted = false;
      controller.abort();
      dtRef.current = null;

      if ($.fn.dataTable.isDataTable("#membersTable")) {
        $("#membersTable").DataTable().destroy();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // TOOLBAR HANDLERS (external controls)
  const onChangeLen = (v) => {
    const val = Number(v) || 50;
    setPageLen(val);
    if (dtRef.current) dtRef.current.page.len(val).draw();
  };

  const onChangeSearch = (v) => {
    setSearchText(v);
    if (dtRef.current) dtRef.current.search(v).draw();
  };

  const onChangeProvince = (v) => {
    setFilterProvince(v);
    if (dtRef.current) dtRef.current.column(3).search(v).draw();
  };

  const onChangeCity = (v) => {
    setFilterCity(v);
    if (dtRef.current) dtRef.current.column(7).search(v).draw();
  };
const reloadTable = async () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user?.id) return;

    const result = await fetchJSON(`${API.get_MilitaryList}?t=${Date.now()}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: user.id,
        user_name: user.user_name || "",
      }),
    });

    if (result.success) {
      // ✅ React فقط
      setData(result.data || []);
    }
  } catch (err) {
    console.error("Failed to reload table:", err);
  }
};


  // UPDATE STATUS
  const updateStatus = (id, newStatus, label) => {
    Swal.fire({
      title: "هل أنت متأكد؟",
      text: `سيتم تعيين حالة العضو إلى: ${label}`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "نعم",
      cancelButtonText: "إلغاء",
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const fd = new FormData();
        fd.append("id", id);
        fd.append("status", newStatus);

        const resp = await fetchJSON(`${API.UPDATE_STATUS}?t=${Date.now()}`, {
          method: "POST",
          body: fd,
        });

        if (resp.success) {
          Swal.fire("تم التحديث!", "", "success");
          setTimeout(() => reloadTable(), 700);

        } else {
          Swal.fire("خطأ", resp.message || "لم يتم التحديث", "error");
        }
      } catch (err) {
        if (err?.code === "UNAUTHORIZED") return goLogin("انتهت الجلسة");
        Swal.fire("خطأ", err?.message || "لم يتم التحديث", "error");
      }
    });
  };

  // DELETE MEMBER
  const deleteRecord = (id) => {
    Swal.fire({
      title: "هل أنت متأكد؟",
      text: "سيتم حذف هذا السجل نهائياً!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "نعم، احذف",
      cancelButtonText: "إلغاء",
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const fd = new FormData();
        fd.append("id", id);

        const resp = await fetchJSON(`${API.DELETE_MILITARY}?t=${Date.now()}`, {
          method: "POST",
          body: fd,
        });

        if (resp.success) {
          Swal.fire("تم الحذف!", "", "success");
          setTimeout(() => reloadTable(), 700);


        } else {
          Swal.fire("خطأ", resp.message || "لم يتم الحذف", "error");
        }
      } catch (err) {
        if (err?.code === "UNAUTHORIZED") return goLogin("انتهت الجلسة");
        Swal.fire("خطأ", err?.message || "لم يتم الحذف", "error");
      }
    });
  };
const COLUMNS = [
  { key: "affiliation_number", label: "رقم الانتساب" },
  { key: "new_affiliation_number", label: "رقم الانتساب الجديد" },
  { key: "military_affiliation_number", label: "الرقم العسكري" },
  { key: "Name", label: "الاسم" },
  { key: "surname", label: "الشهرة" },
  { key: "father_name", label: "اسم الأب" },
  { key: "mother_name", label: "اسم الأم" },
  { key: "sex", label: "الجنس" },
  { key: "date_of_birth", label: "تاريخ الولادة" },
  { key: "place_of_birth", label: "مكان الولادة" },

  { key: "marital_status", label: "الحالة الاجتماعية" },
  { key: "number_wife", label: "عدد الزوجات" },
  { key: "number_child", label: "عدد الأولاد" },
  { key: "blood_type", label: "فصيلة الدم" },

  { key: "telephone", label: "رقم الهاتف" },
  { key: "land_line", label: "الهاتف الأرضي" },
  { key: "email_address", label: "البريد الإلكتروني" },
  { key: "city_name", label: "عنوان السكن" },
  { key: "street_name", label: "الشارع" },
  { key: "affiliated_province", label: "المحافظة" },

  { key: "Rank_at_the_end_of_service", label: "الرتبة" },
  { key: "wire", label: "السلك" },
  { key: "Service_start_date", label: "بدء الخدمة" },
  { key: "service_end_date", label: "نهاية الخدمة" },

  { key: "income", label: "الدخل" },
  { key: "name_of_the_bank", label: "اسم المصرف" },

  { key: "dateofedit", label: "تاريخ تعديل المستخدم" },
  { key: "receiptdate", label: "تاريخ الإيصال" },
];
const VISIBLE_COLUMNS = [
  "affiliation_number",
  "Name",
  "surname",
  "affiliated_province",
  "wire",
  "telephone",
  "Rank_at_the_end_of_service",
  "city_name",
  "dateofedit",
  "receiptdate",
];

  return (
    <div
      dir="rtl"
      style={{
        background: "#ebe9dc",
        minHeight: "100vh",
        fontFamily: "Tajawal",
      }}
    >
      <Header />

      <div className="page-wrap">
        <style>{`
          .page-wrap{ padding: 18px 22px 28px; }
          .page-title{ font-size: 44px; font-weight: 900; text-align: right; margin: 8px 0 10px; letter-spacing: .2px; }

          .dt-toolbar{ display:flex; align-items:center; justify-content:space-between; gap:14px; margin:6px 0 10px; }

          .dt-left{ direction:ltr; display:inline-flex; align-items:center; gap:6px; color:#6f6f6f; font-size:14px; white-space:nowrap; }
          .dt-left select{ height:28px; padding:2px 6px; border:1px solid #cfcfcf; border-radius:3px; background:#fff; outline:none; }

          .dt-center{ flex:1; display:flex; justify-content:center; }
          .dt-center .dt-buttons{ float:none !important; }
          .dt-center .dt-button{
            background:#e7e4db !important; border:1px solid #c8c2b2 !important; color:#2b2b2b !important;
            border-radius:2px !important; padding:6px 10px !important; font-size:13px !important; margin:0 2px !important;
          }

          .dt-right{ display:inline-flex; align-items:center; gap:10px; justify-content:flex-end; white-space:nowrap; }
          .filter-select{ height:30px; padding:4px 8px; border-radius:4px; border:1px solid #cfcfcf; background:#fff; min-width:170px; outline:none; }

          .search-box{ direction:ltr; display:inline-flex; align-items:center; gap:6px; color:#6f6f6f; font-size:14px; }
          .search-box input{
            height:30px; width:220px; border-radius:4px; border:1px solid #cfcfcf; padding:4px 10px; outline:none; background:#fff;
          }

          table.dataTable{ border:1px solid #dadada !important; background:#fff !important; }
          table.dataTable thead th{
            background:#f2f2f2 !important; color:#1f1f1f !important; padding:12px 10px !important;
            font-size:14px !important; font-weight:800 !important; text-align:center !important; border-bottom:2px solid #d9d9d9 !important;
          }
          table.dataTable tbody td{
            text-align:center; font-size:14px; padding:14px 10px; border-right:1px solid #e7e7e7; vertical-align:middle;
          }
          table.dataTable tbody tr{ background:#ffffff !important; }
          table.dataTable tbody tr:nth-child(even){ background:#ece9dc !important; }

          .actions-wrapper{ display:flex; flex-direction:column; gap:8px; align-items:center; justify-content:center; min-width:260px; }
          .actions-row{ display:flex; gap:8px; justify-content:center; align-items:center; flex-wrap:nowrap; }

          .btn-action{
            padding:8px 14px !important; font-size:14px !important; border-radius:4px !important; min-width:86px !important;
            border:none !important; color:#fff !important; cursor:pointer; line-height:1; font-weight:800;
          }
          .btn-wide{ min-width:170px !important; padding:8px 16px !important; }

          .btn-gray{ background:#4b4b4b; }
          .btn-blue{ background:#2f74b5; }
          .btn-green{ background:#3aa654; }
          .btn-lightblue{ background:#2f88c8; }
          .btn-red{ background:#ff0000; }
          .btn-darkgreen{ background:#3aa654; }

          .loading-overlay{
            position:fixed; inset:0; background:rgba(0,0,0,0.08);
            display:flex; align-items:center; justify-content:center; z-index:9999;
          }
          .loading-box{
            background:#575757; color:#fff; padding:10px 18px; border-radius:10px; font-weight:800;
          }

          .dataTables_info, .dataTables_paginate{ padding-top:10px !important; }
          /* Fix DataTables Column Visibility RTL */
.dt-button-collection {
  direction: rtl !important;
  text-align: right !important;
}

.dt-button-collection .dt-button {
  display: flex !important;
  flex-direction: row-reverse !important; /* ✔️ on the left */
  justify-content: space-between !important;
}
/* Column visibility dropdown internal scroll */
.dt-button-collection {
  max-height: 320px;        /* ← غيّر الرقم حسب رغبتك */
  overflow-y: auto !important;
  overflow-x: hidden;
}

/* تحسين العرض مع RTL */
.dt-button-collection .dt-button {
  white-space: nowrap;
}

        `}</style>

        <h2 className="page-title">ملفات المنتسبين</h2>

        <div className="dt-toolbar">
          <div className="dt-left">
            <span>Show</span>
            <select value={pageLen} onChange={(e) => onChangeLen(e.target.value)}>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span>entries</span>
          </div>

          <div className="dt-center">
            <div id="dtButtons" />
          </div>

          <div className="dt-right">
            <select className="filter-select" value={filterCity} onChange={(e) => onChangeCity(e.target.value)}>
              <option value="">جميع المدن</option>
              {citiesList.map((c) => (
                <option key={c.id} value={c.city_name}>
                  {c.city_name}
                </option>
              ))}
            </select>

            <select className="filter-select" value={filterProvince} onChange={(e) => onChangeProvince(e.target.value)}>
              <option value="">جميع المحافظات</option>
              {provList.map((p) => (
                <option key={p.id} value={p.Governorate}>
                  {p.Governorate}
                </option>
              ))}
            </select>

            <div className="search-box">
              <input value={searchText} onChange={(e) => onChangeSearch(e.target.value)} />
              <span>Search:</span>
            </div>
          </div>
        </div>

        <table id="membersTable" className="display" style={{ width: "100%" }}>
          <thead>
  <tr>
    {COLUMNS.map(col => (
      <th key={col.key}>{col.label}</th>
    ))}
    <th className="noVis">إجراءات</th>

  </tr>
</thead>


          <tbody>
{data.map((row) => {
    console.log(row); // 👈 هنا بالضبط
    return (
      <tr key={row.id}>
        {COLUMNS.map((col) => (
          <td key={col.key}>
            {row[col.key] || ""}
          </td>
        ))}

      {/* ACTIONS COLUMN (تبقى كما هي) */}
      <td>
        <div className="actions-wrapper">
          <div className="actions-row">
            <button
              className="btn-action btn-gray"
              onClick={() => updateStatus(row.id, 3, "طرد")}
            >
              طرد
            </button>
            <button
              className="btn-action btn-gray"
              onClick={() => updateStatus(row.id, 2, "استقالة")}
            >
              استقالة
            </button>
            <button
              className="btn-action btn-gray"
              onClick={() => updateStatus(row.id, 1, "وفاة")}
            >
              وفاة
            </button>
          </div>

          <div className="actions-row">
            <button
              className="btn-action btn-blue"
              onClick={() =>
                window.open(`/VeteranCard/${row.id}?autoprint=1`, "_blank")
              }
            >
              طباعة
            </button>

            <button
              className="btn-action btn-green"
              onClick={() => navigate(`/newfile/${row.id}`)}
            >
              تعديل
            </button>

            <button
              className="btn-action btn-lightblue"
              onClick={() => navigate(`/viewdata/${row.id}`)}
            >
              إظهار
            </button>
          </div>

          <div className="actions-row">
            <button
              className="btn-action btn-red"
              onClick={() => deleteRecord(row.id)}
            >
              حذف
            </button>

            <button
              className="btn-action btn-darkgreen btn-wide"
              onClick={() => navigate(`/edit-rank-wire/${row.id}`)}
            >
              تعديل الرتبة والسلك
            </button>
          </div>
        </div>
      </td>
   </tr>
    );
  })}
</tbody>

        </table>

        {loading && (
          <div className="loading-overlay">
            <div className="loading-box">Loading...</div>
          </div>
        )}
      </div>
    </div>
  );
}
