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

export default function DeadMembersTable() {
  const [data, setData] = useState([]);
  const [provList, setProvList] = useState([]);
  const [loading, setLoading] = useState(false);

  const [filterProvince, setFilterProvince] = useState("");
  const [searchText, setSearchText] = useState("");

  const dtRef = useRef(null);
  const navigate = useNavigate();

  // =======================
  // HELPERS (AUTH + JSON)
  // =======================
  const redirectLogin = (msg = "يرجى تسجيل الدخول") => {
    Swal.fire("غير مصرح", msg, "error").then(() => {
      try {
        localStorage.removeItem("user");
        localStorage.removeItem("access_level");
      } catch {}
      navigate("/"); // change to "/login" if your route is /login
    });
  };

  const safeJson = async (res) => {
    const text = await res.text();
    try {
      return text ? JSON.parse(text) : null;
    } catch {
      throw new Error("Invalid JSON from server");
    }
  };

  const isUnauthorized = (payload) => {
    if (!payload || Array.isArray(payload)) return false;
    const msg = String(payload.message || "").toLowerCase();
    return payload.success === false && msg.includes("unauthorized");
  };

  const fetchJSON = async (url, options = {}) => {
    const res = await fetch(url, {
      credentials: "include", // ✅ IMPORTANT
      cache: "no-store",
      ...options,
    });

    const payload = await safeJson(res);

    if (res.status === 401 || res.status === 403 || isUnauthorized(payload)) {
      const err = new Error("UNAUTHORIZED");
      err.code = "UNAUTHORIZED";
      throw err;
    }

    return payload;
  };

  // =======================
  // LOAD ONCE (NOT per filter/search)
  // =======================
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user?.id) {
      redirectLogin("لا يوجد مستخدم مسجّل على الجهاز");
      return;
    }

    let isMounted = true;
    const ac = new AbortController();

    setLoading(true);

    // ========== LOAD GOVERNORATES (filtered by user_action permissions) ==========
    fetchJSON(
      `${API.get_governorates}?user_id=${user.id}&t=${Date.now()}`,
      { signal: ac.signal }
    )
      .then((result) => {
        if (isMounted) setProvList(result || []);
      })
      .catch((err) => {
        if (!isMounted) return;
        if (err?.code === "UNAUTHORIZED") return redirectLogin("انتهت الجلسة");
        setProvList([]);
      });

    // ========== LOAD DEAD PERSONS (filtered by permissions server-side) ==========
    fetchJSON(`${API.get_Militarydead}?t=${Date.now()}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: user.id }),
      signal: ac.signal,
    })
      .then((result) => {
        if (!isMounted) return;

        if (result?.success) {
          setData(result.data || []);

          setTimeout(() => {
            if (!isMounted) return;

            if ($.fn.dataTable.isDataTable("#deadTable")) {
              $("#deadTable").DataTable().destroy();
            }

            // ✅ We build our own toolbar (buttons left + filter/search right)
            const table = $("#deadTable").DataTable({
              destroy: true,
              dom: "rtip", // hide default DT toolbar
              ordering: true,
              pageLength: 50,
              autoWidth: false,
            });

            // ✅ Only these 3 buttons like screenshot
            new $.fn.dataTable.Buttons(table, {
              buttons: [
      "excelHtml5",
      "pdfHtml5",   // ✅ PDF button
      "print",
      "colvis"
    ],
            });

            const btnNode = table.buttons(0, null).container();
            $("#dtButtonsDead").empty().append(btnNode);

            dtRef.current = table;

            // apply current filter/search state
            table.search(searchText).draw(false);
            table.column(3).search(filterProvince).draw(false); // column 3 = المحافظة
          }, 180);
        } else {
          setData([]);
          Swal.fire("Error", result?.message || "Failed to load dead members", "error");
        }
      })
      .catch((err) => {
        if (!isMounted) return;

        if (err?.code === "UNAUTHORIZED") return redirectLogin("انتهت الجلسة");

        setData([]);
        Swal.fire("Error", "Failed to load dead members", "error");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
      ac.abort();

      if ($.fn.dataTable.isDataTable("#deadTable")) {
        $("#deadTable").DataTable().destroy();
      }
      dtRef.current = null;
    };
    // ✅ IMPORTANT: run once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
const reloadTable = async () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user?.id) return;

    const result = await fetchJSON(
      `${API.get_Militarydead}?t=${Date.now()}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.id }),
      }
    );

    if (result?.success && dtRef.current) {
      setData(result.data || []);

      // destroy old DataTable
      if ($.fn.dataTable.isDataTable("#deadTable")) {
        $("#deadTable").DataTable().destroy();
      }

      // re-initialize DataTable
      setTimeout(() => {
        const table = $("#deadTable").DataTable({
          destroy: true,
          dom: "rtip",
          ordering: true,
          pageLength: 50,
          autoWidth: false,
        });

        new $.fn.dataTable.Buttons(table, {
          buttons: ["print", "pdf", "excel"],
        });

        const btnNode = table.buttons(0, null).container();
        $("#dtButtonsDead").empty().append(btnNode);

        dtRef.current = table;

        // re-apply search/filter
        table.search(searchText).draw(false);
        table.column(3).search(filterProvince).draw(false);
      }, 150);
    }
  } catch (err) {
    console.error("Failed to reload dead members table:", err);
  }
};

  // ========== RESTORE STATUS TO ACTIVE (0) ==========
  const restoreToActive = (id) => {
    Swal.fire({
      title: "هل أنت متأكد؟",
      text: "سيتم استرجاع هذا العضو إلى قائمة الأحياء.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "نعم، استرجاع",
      cancelButtonText: "إلغاء",
    }).then((result) => {
      if (!result.isConfirmed) return;

      const fd = new FormData();
      fd.append("id", id);
      fd.append("status", 0);

      fetch(`${API.UPDATE_STATUS}?t=${Date.now()}`, {
        method: "POST",
        credentials: "include", // ✅ IMPORTANT
        cache: "no-store",
        body: fd,
      })
        .then((res) => res.json())
        .then((resp) => {
          if (resp?.success) {
            Swal.fire("تم الاسترجاع!", "", "success");
            setTimeout(() => reloadTable(), 700);
          } else if (resp?.success === false && String(resp?.message || "").toLowerCase().includes("unauthorized")) {
            redirectLogin("انتهت الجلسة");
          } else {
            Swal.fire("خطأ", "لم يتم التحديث", "error");
          }
        })
        .catch(() => Swal.fire("خطأ", "فشل الاتصال بالسيرفر", "error"));
    });
  };

  // external province filter
  const onProvince = (v) => {
    setFilterProvince(v);
    if (dtRef.current) dtRef.current.column(3).search(v).draw(); // المحافظة
  };

  // external search
  const onSearch = (v) => {
    setSearchText(v);
    if (dtRef.current) dtRef.current.search(v).draw();
  };

  return (
    <div dir="rtl" style={{ fontFamily: "Tajawal", background: "#ebe9dc", minHeight: "100vh" }}>
      <Header />

      <div className="dead-wrap">
        <style>{`
          .dead-wrap{ padding: 14px 18px 28px; }

          /* title right like screenshot */
          .page-title{
            font-size: 44px;
            font-weight: 900;
            text-align: right;
            margin: 8px 0 8px;
            color: #111;
          }

          /* top row: buttons left + filters right */
          .topbar{
            display:flex;
            align-items:flex-start;
            justify-content: space-between;
            gap: 14px;
            margin: 8px 0 12px;
          }

          /* LEFT: Print/PDF/Excel */
          .leftBtns{ direction:ltr; }
          .leftBtns .dt-buttons{ float:none !important; }
          .leftBtns .dt-button{
            background: #e7e4db !important;
            border: 1px solid #c8c2b2 !important;
            color: #2b2b2b !important;
            border-radius: 2px !important;
            padding: 6px 10px !important;
            font-size: 13px !important;
            margin-right: 4px !important;
          }

          /* RIGHT: province dropdown + search under it */
          .rightBox{
            display:flex;
            flex-direction: column;
            align-items: flex-end;
            gap: 10px;
            min-width: 520px;
          }

          .province-select{
            width: 100%;
            height: 28px;
            border-radius: 12px;
            border: 1px solid #9b9b9b;
            padding: 2px 10px;
            background: #fff;
            outline: none;
            font-size: 13px;
          }

          .searchRow{
            direction:ltr;
            display:flex;
            align-items:center;
            justify-content:flex-end;
            gap: 8px;
            width: 100%;
            color: #6f6f6f;
            font-size: 14px;
          }
          .searchRow input{
            width: 210px;
            height: 30px;
            border: 1px solid #cfcfcf;
            border-radius: 3px;
            padding: 4px 10px;
            outline: none;
            background: #fff;
          }

          /* table like screenshot */
          table.dataTable{
            border: 1px solid #dadada !important;
            background: #fff !important;
          }
          table.dataTable thead th{
            background: #f2f2f2 !important;
            color: #1f1f1f !important;
            padding: 12px 10px !important;
            font-size: 14px !important;
            font-weight: 800 !important;
            text-align: center !important;
            border-bottom: 2px solid #d9d9d9 !important;
          }
          table.dataTable tbody td{
            text-align: center !important;
            vertical-align: middle !important;
            color: #000;
            font-size: 14px;
            padding: 14px 10px;
            border-right: 1px solid #e7e7e7;
          }
          table.dataTable tbody tr:nth-child(even){
            background: #ece9dc !important;
          }

          /* Actions: green edit + blue show centered */
          .actions-row{
            display:flex;
            gap: 10px;
            justify-content:center;
            align-items:center;
          }
          .btn-action{
            padding: 8px 14px;
            font-size: 14px;
            border-radius: 6px;
            color: white;
            cursor: pointer;
            border: none;
            font-weight: 800;
            min-width: 72px;
          }
          .btn-blue { background: #337ab7; }
          .btn-green { background: #28a745; }

          /* Gray restore button (same size block as screenshot) */
          .btn-gray-block{
            background:#4b4b4b;
            color:#fff;
            border:none;
            border-radius:6px;
            width: 74px;
            height: 54px;
            cursor:pointer;
            font-weight: 900;
            font-size: 12px;
            display:flex;
            align-items:center;
            justify-content:center;
            line-height: 1.05;
            padding: 6px;
            margin: 0 auto;
          }

          /* loading overlay */
          .loading-overlay{
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.08);
            display:flex;
            align-items:center;
            justify-content:center;
            z-index: 9999;
          }
          .loading-box{
            background:#575757;
            color:#fff;
            padding:10px 18px;
            border-radius:10px;
            font-weight:700;
          }
        `}</style>

        <h2 className="page-title">ملف الوفيات</h2>

        <div className="topbar">
          {/* LEFT: export buttons */}
          <div className="leftBtns">
            <div id="dtButtonsDead" />
          </div>

          {/* RIGHT: province + search */}
          <div className="rightBox">
            <select
              className="province-select"
              value={filterProvince}
              onChange={(e) => onProvince(e.target.value)}
            >
              <option value="">جميع المحافظات</option>
              {provList.map((p) => (
                <option key={p.id} value={p.Governorate}>
                  {p.Governorate}
                </option>
              ))}
            </select>

            <div className="searchRow">
              <input value={searchText} onChange={(e) => onSearch(e.target.value)} />
              <span>:Search</span>
            </div>
          </div>
        </div>

        <table id="deadTable" className="display" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>رقم الانتساب</th>
              <th>الاسم</th>
              <th>الشهرة</th>
              <th>المحافظة</th>
              <th>السلك</th>
              <th>رقم الهاتف</th>
              <th>الرتبة</th>
              <th>عنوان السكن</th>
              <th>إجراءات</th>
              <th>نوع الملف</th>
            </tr>
          </thead>

          <tbody>
            {data.map((row) => (
              <tr key={row.id}>
                <td>{row.affiliation_number}</td>
                <td>{row.Name}</td>
                <td>{row.surname}</td>
                <td>{row.affiliated_province}</td>
                <td>{row.wire}</td>
                <td>{row.telephone}</td>
                <td>{row.Rank_at_the_end_of_service}</td>
                <td>{row.city_name}</td>

                {/* Actions (like screenshot: تعديل + إظهار) */}
                <td>
                  <div className="actions-row">
                    <button className="btn-action btn-green" onClick={() => navigate(`/newfile/${row.id}`)}>
                      تعديل
                    </button>
                    <button className="btn-action btn-blue" onClick={() => navigate(`/viewdata/${row.id}`)}>
                      إظهار
                    </button>
                  </div>
                </td>

                {/* Gray status button (restore to active) */}
                <td>
                  <button className="btn-gray-block" onClick={() => restoreToActive(row.id)}>
                    ملفات
                    <br />
                    الإنتساب
                  </button>
                </td>
              </tr>
            ))}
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
