import {API} from "../apiConfig.js";
import React, { useState, useEffect, useRef, useMemo } from "react";

export default function Section5({ formData, setFormData, specialties = [] }) {
  const [ranks, setRanks] = useState([]);
  const [wires, setWires] = useState([]);
  const redirectedRef = useRef(false);

  const LOGIN_PATH = "/";

  const clean = (v) => String(v ?? "").replace(/\s+/g, " ").trim();

  const toArray = (payload) => {
    if (Array.isArray(payload)) return payload;
    if (payload && Array.isArray(payload.data)) return payload.data;
    return [];
  };

  const isUnauthorizedJson = (payload) => {
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) return false;
    return payload.success === false && String(payload.message || "").toLowerCase().includes("unauthor");
  };

  const goLogin = async (msg = "انتهت الجلسة، الرجاء تسجيل الدخول من جديد") => {
    if (redirectedRef.current) return;
    redirectedRef.current = true;

    try {
      localStorage.clear();
    } catch (_) {}

    alert(msg);
    window.location.href = LOGIN_PATH;
  };

  // ✅ Load ranks + wires
  useEffect(() => {
    const ac = new AbortController();

    const load = async () => {
      try {
        const rRes = await fetch(API.get_Rank, {
          credentials: "include",
          cache: "no-store",
          signal: ac.signal,
          headers: { Accept: "application/json" },
        });
        if (rRes.status === 401 || rRes.status === 403) return goLogin();

        const rText = await rRes.text();
        const rJson = rText ? JSON.parse(rText) : null;
        if (isUnauthorizedJson(rJson)) return goLogin();

        setRanks(toArray(rJson));

        const wRes = await fetch(API.get_wire, {
          credentials: "include",
          cache: "no-store",
          signal: ac.signal,
          headers: { Accept: "application/json" },
        });
        if (wRes.status === 401 || wRes.status === 403) return goLogin();

        const wText = await wRes.text();
        const wJson = wText ? JSON.parse(wText) : null;
        if (isUnauthorizedJson(wJson)) return goLogin();

        setWires(toArray(wJson));
      } catch (err) {
        if (err?.name === "AbortError") return;
        console.log("Section5 load error:", err);
        setRanks([]);
        setWires([]);
      }
    };

    load();
    return () => ac.abort();
  }, []);

  const ranksArr = Array.isArray(ranks) ? ranks : [];
  const wiresArr = Array.isArray(wires) ? wires : [];
  const specArr = Array.isArray(specialties) ? specialties : toArray(specialties);

  // ✅ Normalize option labels safely (handles Wire / wire / name / title)
  const normalizeWireLabel = (item) =>
    clean(item?.Wire ?? item?.wire ?? item?.name ?? item?.title ?? item?.label ?? "");

  const normalizeRankLabel = (item) =>
    clean(item?.Rank ?? item?.rank ?? item?.name ?? item?.title ?? "");

  const normalizeSpecLabel = (item) =>
    clean(item?.Specialty ?? item?.specialty ?? item?.name ?? item?.title ?? "");

  // ✅ Selected values are always trimmed (prevents " aaa " mismatch)
  const selectedRank = clean(formData.Rank_at_the_end_of_service);
  const selectedWire = clean(formData.wire);
  const selectedSpec = clean(formData.Jurisdiction);

  // ✅ If edit mode stored IDs, convert to names once lists load
  useEffect(() => {
    const v = clean(formData.wire);
    if (!v || !/^\d+$/.test(v) || wiresArr.length === 0) return;

    const found = wiresArr.find((w) => String(w.id) === v);
    const nm = normalizeWireLabel(found);
    if (nm) setFormData((prev) => ({ ...prev, wire: nm }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wiresArr]);
useEffect(() => {
  const { Service_start_date, service_end_date } = formData;

  if (Service_start_date && service_end_date) {
    const start = new Date(Service_start_date);
    const end = new Date(service_end_date);

    if (!isNaN(start) && !isNaN(end) && end >= start) {
      let years = end.getFullYear() - start.getFullYear();
      let months = end.getMonth() - start.getMonth();

      if (months < 0) {
        years -= 1;
        months += 12;
      }

      const lengthOfService = 
        `${years > 0 ? years + " سنة" : ""}${years > 0 && months > 0 ? " و " : ""}${months > 0 ? months + " شهر" : ""}` || "0 سنة";

      setFormData(prev => ({ ...prev, Length_of_service: lengthOfService }));
    } else {
      setFormData(prev => ({ ...prev, Length_of_service: "" }));
    }
  } else {
    setFormData(prev => ({ ...prev, Length_of_service: "" }));
  }
}, [formData.Service_start_date, formData.service_end_date, setFormData]);



  useEffect(() => {
    const v = clean(formData.Rank_at_the_end_of_service);
    if (!v || !/^\d+$/.test(v) || ranksArr.length === 0) return;

    const found = ranksArr.find((r) => String(r.id) === v);
    const nm = normalizeRankLabel(found);
    if (nm) setFormData((prev) => ({ ...prev, Rank_at_the_end_of_service: nm }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ranksArr]);

  useEffect(() => {
    const v = clean(formData.Jurisdiction);
    if (!v || !/^\d+$/.test(v) || specArr.length === 0) return;

    const found = specArr.find((s) => String(s.id) === v);
    const nm = normalizeSpecLabel(found);
    if (nm) setFormData((prev) => ({ ...prev, Jurisdiction: nm }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [specArr]);

  // ✅ Check if selected exists in options (after normalization)
  const wireExists = useMemo(() => {
    if (!selectedWire) return true;
    return wiresArr.some((w) => normalizeWireLabel(w) === selectedWire);
  }, [wiresArr, selectedWire]);

  const rankExists = useMemo(() => {
    if (!selectedRank) return true;
    return ranksArr.some((r) => normalizeRankLabel(r) === selectedRank);
  }, [ranksArr, selectedRank]);

  const specExists = useMemo(() => {
    if (!selectedSpec) return true;
    return specArr.some((s) => normalizeSpecLabel(s) === selectedSpec);
  }, [specArr, selectedSpec]);

  return (
    <div className="section5" dir="rtl">
      <h2 className="section-title">5- معلومات عن الخدمة العسكرية</h2>

      <div className="s5-grid">
        {/* Row 1 */}
        <div className="field">
          <label>الرتبة في نهاية الخدمة:</label>
          <select
            value={selectedRank}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                Rank_at_the_end_of_service: clean(e.target.value),
              }))
            }
          >
            <option value="">اختر</option>

            {/* ✅ fallback so edit value shows even if list loads late */}
            {selectedRank && !rankExists && <option value={selectedRank}>{selectedRank}</option>}

            {ranksArr.map((item) => {
              const label = normalizeRankLabel(item);
              if (!label) return null;
              return (
                <option key={item.id} value={label}>
                  {label}
                </option>
              );
            })}
          </select>
        </div>

        <div className="field">
          <label>السلك:</label>
          <select
            value={selectedWire}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                wire: clean(e.target.value),
              }))
            }
          >
            <option value="">اختر</option>

            {/* ✅ THIS guarantees: if wire saved = "aaa", it shows "aaa" */}
            {selectedWire && !wireExists && <option value={selectedWire}>{selectedWire}</option>}

            {wiresArr.map((item) => {
              const label = normalizeWireLabel(item);
              if (!label) return null;
              return (
                <option key={item.id} value={label}>
                  {label}
                </option>
              );
            })}
          </select>
        </div>

        <div className="field">
          <label>الاختصاص:</label>
          <select
            value={selectedSpec}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                Jurisdiction: clean(e.target.value),
              }))
            }
          >
            <option value="">اختر الاختصاص</option>

            {selectedSpec && !specExists && <option value={selectedSpec}>{selectedSpec}</option>}

            {specArr.map((item) => {
              const label = normalizeSpecLabel(item);
              if (!label) return null;
              return (
                <option key={item.id} value={label}>
                  {label}
                </option>
              );
            })}
          </select>
        </div>

        {/* Row 2 */}
        <div className="field">
          <label>تاريخ بدءالخدمة:</label>
          <input
            type="date"
            value={formData.Service_start_date || ""}
            onChange={(e) => setFormData((prev) => ({ ...prev, Service_start_date: e.target.value }))}
          />
        </div>

        <div className="field">
          <label>تاريخ نهاية الخدمة:</label>
          <input
            type="date"
            value={formData.service_end_date || ""}
            onChange={(e) => setFormData((prev) => ({ ...prev, service_end_date: e.target.value }))}
          />
        </div>

   <div className="field">
  <label>مدة الخدمة:</label>
  <input
    type="text"
    value={formData.Length_of_service || ""}
    readOnly
  />
</div>



<div className="field s5-radio">
          <label>سبب انتهاء الخدمة:</label>
          <input
            type="text"
            value={formData.Reason_for_termination_of_service || ""}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, Reason_for_termination_of_service: e.target.value }))
            }
          />
        </div>
        {/* Row 3 */}
        <div className="field s5-radio">
          <label>الوضع الاداري الحالي:</label>
          <div className="radioGroup">
            <label className="radioItem">
              <input
                type="radio"
                name="current_status"
                value="معاش تقاعدي"
                checked={formData.current_administrative_situation === "معاش تقاعدي"}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, current_administrative_situation: e.target.value }))
                }
              />
              معاش تقاعدي
            </label>

            <label className="radioItem">
              <input
                type="radio"
                name="current_status"
                value="تعويض صرفي"
                checked={formData.current_administrative_situation === "تعويض صرفي"}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, current_administrative_situation: e.target.value }))
                }
              />
              تعويض صرفي
            </label>
          </div>
        </div>

        
      </div>

      <style>{`
        .section5{
          background: transparent;
          padding: 25px 30px 20px;
          box-sizing: border-box;
        }

        .section-title{
          font-size: 30px;
          font-weight: 800;
          text-align: right;
          margin: 0 0 18px 0;
          color: #000;
        }

        .s5-grid{
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          column-gap: 46px;
          row-gap: 26px;
          align-items: start;
        }

        .field{
          display:flex;
          flex-direction:column;
        }

        .field label{
          font-weight: 800;
          font-size: 15px;
          margin-bottom: 8px;
          color:#000;
          text-align:right;
        }

        .field input,
        .field select{
          width: 100%;
          height: 38px;
          padding: 8px 12px;
          border-radius: 8px;
          border: 2px solid rgba(0,0,0,0.45);
          background:#fff;
          font-size: 14px;
          outline:none;
          box-sizing:border-box;
        }

        .field input:focus,
        .field select:focus{
          border-color: rgba(0,0,0,0.65);
        }

        .s5-radio{
         display:flex;
          flex-direction:column;
        }

        .radioGroup{
          display:flex;
          gap: 22px;
          align-items:center;
          height: 38px;
        }

        .radioItem{
          display:inline-flex;
          align-items:center;
          gap: 8px;
          font-weight: 800;
          font-size: 14px;
          color:#000;
        }

        .radioItem input[type="radio"]{
          width: 14px !important;
          height: 14px !important;
          transform: scale(0.85);
          accent-color: #7b6bd6;
          margin: 0;
        }

        .s5-reason{
          grid-column: 3 / 4;
        }

        @media (max-width: 1100px){
          .section5{ padding: 20px 20px; }
          .s5-grid{ grid-template-columns: 1fr; }
          .s5-radio, .s5-reason{ grid-column: auto; }
          .radioGroup{ height:auto; flex-wrap:wrap; }
        }
      `}</style>

      <hr style={{ border: "1px solid black", backgroundColor: "black" }} />
    </div>
  );
}
