import {API} from "../apiConfig.js";
import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Swal from "sweetalert2";

const styles = `
  .section1{
    background: transparent;
    padding: 35px 30px 20px;
    font-family: Tajawal, 'Segoe UI', Tahoma, Arial, sans-serif;
    direction: rtl;
    box-sizing: border-box;
  }

  .section-title{
          font-size: 30px;
          font-weight: 800;
          text-align: right;
          margin: 0 0 28px 0;
          color: #000;
        }

  .s1-grid{
    display: flex;
    justify-content: space-between;
    gap: 120px;
    align-items: flex-start;
  }

  .inputs-col{
    flex: 0 0 460px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .uploads-col{
    flex: 1;
    display: grid;
    grid-template-columns: repeat(2, minmax(220px, 1fr));
    gap: 55px 85px;
    align-content: start;
    justify-items: center;
    padding-top: 10px;
  }

  .field{
    display: flex;
    flex-direction: column;
    width: 100%;
  }

  .field label{
    font-weight: 800;
    margin-bottom: 8px;
    font-size: 15px;
    color: #000;
    text-align: right;
  }

  .field input[type="text"],
  .field input[type="email"],
  .field input[type="number"],
  .field input[type="date"],
  .field select{
    width: 100%;
    height: 38px;
    padding: 8px 12px;
    border-radius: 8px;
    border: 2px solid rgba(0,0,0,0.45);
    background: #fff;
    font-size: 14px;
    outline: none;
    box-sizing: border-box;
  }

  .field input:focus,
  .field select:focus{
    border-color: rgba(0,0,0,0.65);
  }

  .double{
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    width: 100%;
  }

  .spacer{
    height: 70px;
  }

  .upload-block{
    width: 260px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .upload-block label{
    font-weight: 800;
    margin-bottom: 10px;
    font-size: 14px;
    color: #000;
    line-height: 1.25;
  }

  .upload-block input[type="file"]{
    width: 240px;
    font-size: 13px;
  }

  .upload-hint{
    margin-top: 6px;
    font-size: 13px;
    font-weight: 700;
    color: #000;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .upload-hint .icon{
    width: 16px;
    height: 16px;
    display: inline-block;
    background: transparent;
  }

  .preview{
    margin-top: 10px;
    width: 90px;
    height: 90px;
    object-fit: cover;
    border-radius: 6px;
    border: 1.5px solid rgba(0,0,0,0.25);
    box-shadow: 0 2px 6px rgba(0,0,0,0.12);
  }

  @media (max-width: 1100px){
    .section1{ padding: 25px 20px; }
    .s1-grid{ flex-direction: column; gap: 45px; }
    .inputs-col{ flex: 1 1 auto; width: 100%; }
    .uploads-col{
      width: 100%;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
      justify-items: center;
    }
  }

  @media (max-width: 650px){
    .uploads-col{ grid-template-columns: 1fr; }
    .upload-block{ width: 100%; }
    .upload-block input[type="file"]{ width: 100%; max-width: 320px; }
  }
`;

export default function Section1({
  formData = {},
  setFormData = () => {},
  provinces = [],
  judiciary = [],
  delegates = [],
  // optional: if you already have a resolver in NewFile, pass it:
  // <Section1 ... resolveImageUrl={resolveImageUrl} />
  resolveImageUrl: resolveImageUrlProp,
}) {
  const editImagesLoadedRef = useRef(false);
  const LOGIN_PATH = "/";
  const redirectedRef = useRef(false);

  const [previewPersonal, setPreviewPersonal] = useState(null);
  const [previewFamily, setPreviewFamily] = useState(null);
  const [previewID, setPreviewID] = useState(null);
  const [previewService, setPreviewService] = useState(null);
const [affRange, setAffRange] = useState({ min: 0, max: 0 });
const [affRangeError, setAffRangeError] = useState("");

  // circles fetched by commissariat (القضاء)
  const [circles, setCircles] = useState([]);
  const [circlesLoading, setCirclesLoading] = useState(false);

  const clean = (v) => String(v ?? "").replace(/\s+/g, " ").trim();

  const normalizeGov = (v) => {
    let s = clean(v);
    s = s.replace(/^محافظة\s*/g, "");
    return clean(s);
  };

  // ✅ robust default resolver (fixes admin_army/ duplication + ../)
  const defaultResolveImageUrl = useCallback((val) => {
    if (!val) return "";
    let p = String(val).trim();
    if (!p) return "";

    if (/^data:/i.test(p)) return p;
    if (p.startsWith("http://") || p.startsWith("https://")) return p;

    // remove ../
    p = p.replace(/^(\.\.\/)+/g, "");

    if (p.startsWith("/")) return `${API.LOCAL}${p}`;

    if (p.startsWith("admin_army/")) return `${API.LOCALHOST}${p}`;

    return `${API.ADMINARMY}${p}`;
  }, []);

const resolveImageUrl = (val) => {
  if (!val) return "";
  let p = String(val).trim();
  if (!p) return "";

  if (p.startsWith("http://") || p.startsWith("https://")) return p;

  p = p.replace(/^(\.\.\/)+/g, "");

  if (p.startsWith("/")) return `${API.LOCAL}${p}`;
  if (p.startsWith("admin_army/")) return `${API.LOCALHOST}${p}`;

  // ✅ filename only
  if (!p.includes("/")) return `${API.UPLOAD}${p}`;

  return `${API.ADMINARMY}${p}`;
};
useEffect(() => {
  if (editImagesLoadedRef.current) return;

  const init = (val, setter) => {
    if (!val) return;
    if (typeof val === "string") {
      setter(resolveImageUrl(val));
    }
  };

  init(formData.photo, setPreviewPersonal);
  init(formData.photo_ekhraj_kayd, setPreviewFamily);
  init(formData.photo_id_card, setPreviewID);
  init(formData.photo_service_card, setPreviewService);

  // ✅ mark as done once images exist
  if (
    formData.photo ||
    formData.photo_ekhraj_kayd ||
    formData.photo_id_card ||
    formData.photo_service_card
  ) {
    editImagesLoadedRef.current = true;
  }
}, [
  formData.photo,
  formData.photo_ekhraj_kayd,
  formData.photo_id_card,
  formData.photo_service_card,
  resolveImageUrl,
]);



 

  // ✅ If edit mode stored province as ID, show its name in the select
  const affiliatedProvinceValue = useMemo(() => {
    const v = clean(formData.affiliated_province);
    if (!v) return "";
    if (/^\d+$/.test(v)) {
      const row = provinces.find((p) => String(p?.id) === v);
      return row ? clean(row.Governorate) : "";
    }
    return v;
  }, [formData.affiliated_province, provinces]);
useEffect(() => {
  const gov = clean(affiliatedProvinceValue);
  if (!gov) {
    setAffRange({ min: 0, max: 0 });
    setAffRangeError("");
    return;
  }

  const controller = new AbortController();

  (async () => {
    try {
      const res = await fetch(
        `${API.get_affiliation_range}?province=${encodeURIComponent(gov)}`,
        {
          signal: controller.signal,
          credentials: "include",
          headers: { Accept: "application/json" },
        }
      );

      const data = await res.json();
      setAffRange({
        min: Number(data.min) || 0,
        max: Number(data.max) || 0,
      });

      // re-validate current value if exists
      if (formData.affiliation_number) {
        const n = Number(formData.affiliation_number);
        if (n < data.min || n > data.max) {
          setAffRangeError(`رقم الانتساب يجب أن يكون بين ${data.min} و ${data.max}`);
        } else {
          setAffRangeError("");
        }
      }
    } catch (e) {
      if (e.name !== "AbortError") {
        console.log("Affiliation range error:", e);
        setAffRange({ min: 0, max: 0 });
      }
    }
  })();

  return () => controller.abort();
}, [affiliatedProvinceValue]);
  // ✅ If edit mode stored commissariat as ID, show its name in the select
  const commissariatValue = useMemo(() => {
    const v = clean(formData.commissariat);
    if (!v) return "";
    if (/^\d+$/.test(v)) {
      const row = judiciary.find((j) => String(j?.id) === v);
      return row ? clean(row.Judiciary) : "";
    }
    return v;
  }, [formData.commissariat, judiciary]);

  const selectedGovNorm = normalizeGov(affiliatedProvinceValue);

  // ✅ Gov -> Judiciary linked
  const filteredJudiciary = useMemo(() => {
    const list = Array.isArray(judiciary) ? judiciary : [];
    if (!affiliatedProvinceValue) return list;

    return list.filter((j) => {
      const rowGovRaw = clean(j?.Governorate);
      const rowGovNorm = normalizeGov(rowGovRaw);

      // match by exact or normalized
      return rowGovRaw === affiliatedProvinceValue || rowGovNorm === selectedGovNorm;
    });
  }, [judiciary, affiliatedProvinceValue, selectedGovNorm]);

  // ✅ Fetch circles whenever "القضاء" changes (use commissariatValue!)
  useEffect(() => {
    const jud = clean(commissariatValue);
    const controller = new AbortController();

    (async () => {
      if (!jud) {
        setCircles([]);
        setCirclesLoading(false);
        return;
      }

      try {
        setCirclesLoading(true);

        const url = `${API.get_Circles}?Judiciary=${encodeURIComponent(jud)}`;

        const res = await fetch(url, {
          signal: controller.signal,
          credentials: "include",
          cache: "no-store",
          headers: { Accept: "application/json" },
        });

        if (res.status === 401 || res.status === 403) {
          if (!redirectedRef.current) {
            redirectedRef.current = true;
            localStorage.clear();
            await Swal.fire("غير مصرح", "يرجى تسجيل الدخول من جديد", "error");
            window.location.href = LOGIN_PATH;
          }
          return;
        }

        const text = await res.text();
        let json = null;
        try {
          json = text ? JSON.parse(text) : null;
        } catch {
          json = null;
        }

        if (
          json &&
          typeof json === "object" &&
          !Array.isArray(json) &&
          json.success === false &&
          String(json.message || "").toLowerCase().includes("unauthor")
        ) {
          if (!redirectedRef.current) {
            redirectedRef.current = true;
            localStorage.clear();
            await Swal.fire("غير مصرح", "يرجى تسجيل الدخول من جديد", "error");
            window.location.href = LOGIN_PATH;
          }
          return;
        }

        const arr = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
        setCircles(arr);
      } catch (e) {
        if (e.name !== "AbortError") {
          console.log("Circles fetch error:", e);
          setCircles([]);
        }
      } finally {
        setCirclesLoading(false);
      }
    })();

    return () => controller.abort();
  }, [commissariatValue]);

  // ✅ If Circle stored as ID, show circle name
  const circleValue = useMemo(() => {
    const v = clean(formData.Circle);
    if (!v) return "";
    if (/^\d+$/.test(v)) {
      const row = circles.find((c) => String(c?.id) === v);
      return row ? clean(row.circle) : "";
    }
    return v;
  }, [formData.Circle, circles]);

  const handleFile = (e, field) => {
  const file = e.target.files?.[0];
  if (!file) return;

  setFormData((prev) => ({ ...prev, [field]: file }));

  const url = URL.createObjectURL(file);

  if (field === "photo") setPreviewPersonal(url);
  if (field === "photo_ekhraj_kayd") setPreviewFamily(url);
  if (field === "photo_id_card") setPreviewID(url);
  if (field === "photo_service_card") setPreviewService(url);
};

  return (
    <>
      <style>{styles}</style>

      <div className="section1" dir="rtl">
        <h2 className="section-title">1- معلومات خاصة بالإنتساب</h2>

        <div className="s1-grid">
          {/* RIGHT: Inputs */}
          <div className="inputs-col">
            {/* Province */}
            <div className="field">
              <label>المحافظة المنتسب إليها:</label>
              <select
                value={affiliatedProvinceValue || ""}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormData((prev) => ({
                    ...prev,
                    affiliated_province: val,
                    commissariat: "",
                    Circle: "",
                    Spend_the_registry_of_souls: "",
                  }));
                }}
              >
                <option value="">اختر المحافظة</option>
                {provinces?.map((item, i) => (
                  <option key={item?.id ?? i} value={clean(item.Governorate)}>
                    {item.Governorate}
                  </option>
                ))}
              </select>
            </div>

            {/* Affiliation Number */}
<div className="field">
  <label>رقم الانتساب:</label>
  <input
    type="text"
    inputMode="numeric"
    pattern="[0-9]*"
    value={formData.affiliation_number || ""}
    onChange={(e) => {
      const onlyDigits = e.target.value.replace(/\D/g, "");
      const n = Number(onlyDigits);

      setFormData((prev) => ({
        ...prev,
        affiliation_number: onlyDigits,
        new_affiliation_number: onlyDigits,
      }));

      if (affRange.min && affRange.max) {
        if (n < affRange.min || n > affRange.max) {
          setAffRangeError(
            `رقم الانتساب يجب أن يكون بين ${affRange.min} و ${affRange.max}`
          );
        } else {
          setAffRangeError("");
        }
      }
    }}
    required
  />

  {/* Range hint / error */}
  {affRange.min > 0 && affRange.max > 0 && (
    <small
      style={{
        marginTop: "6px",
        fontWeight: "700",
        color: affRangeError ? "red" : "green",
        textAlign: "right",
      }}
    >
      {affRangeError
        ? affRangeError
        : `المدى المسموح: ${affRange.min} – ${affRange.max}`}
    </small>
  )}
</div>

{/* Military Number */}
<div className="field">
  <label>الرقم العسكري:</label>
  <input
    type="text"
    inputMode="numeric"
    pattern="[0-9]*"
    value={formData.military_affiliation_number || ""}
    onChange={(e) => {
      const onlyDigits = e.target.value.replace(/\D/g, "");
      setFormData((prev) => ({
        ...prev,
        military_affiliation_number: onlyDigits,
      }));
    }}
    required
  />
</div>

            <div className="spacer" />

   
{/* Retirement Number */}
<div className="field">
  <label>رقم التقاعد:</label>
  <input
    type="text"
    inputMode="numeric"
    pattern="[0-9]*"
    value={formData.retiremenet_number || ""}
    onChange={(e) => {
      const onlyDigits = e.target.value.replace(/\D/g, "");
      setFormData((prev) => ({
        ...prev,
        retiremenet_number: onlyDigits,
      }));
    }}
    required
  />
</div>
            {/* Judiciary & Circle */}
            <div className="double">
              <div className="field">
                <label>القضاء:</label>
                <select
                  value={commissariatValue || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormData((prev) => ({
                      ...prev,
                      commissariat: val,
                      Circle: "",
                      Spend_the_registry_of_souls: "",
                    }));
                  }}
                >
                  <option value="">اختر القضاء</option>

                  {filteredJudiciary?.length === 0 && affiliatedProvinceValue && (
                    <option value="" disabled>
                      لا يوجد أقضية لهذه المحافظة
                    </option>
                  )}

                  {filteredJudiciary?.map((j, i) => (
                    <option key={j?.id ?? i} value={clean(j.Judiciary)}>
                      {j.Judiciary}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>الدائرة:</label>
                <select
                  value={circleValue || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      Circle: e.target.value,
                      Spend_the_registry_of_souls: "",
                    }))
                  }
                  disabled={!clean(commissariatValue) || circlesLoading}
                >
                  <option value="">
                    {circlesLoading
                      ? "جاري تحميل الدوائر..."
                      : !clean(commissariatValue)
                      ? "اختر القضاء أولاً"
                      : "اختر الدائرة"}
                  </option>

                  {circles?.map((c, i) => (
                    <option key={c?.id ?? i} value={clean(c.circle)}>
                      {c.circle}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date & Delegate */}
            <div className="double">
              <div className="field">
                <label>تاريخ الانتساب:</label>
                <input
                  type="date"
                  value={formData.affiliation_date || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      affiliation_date: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="field">
                <label>المندوب:</label>
                <select
                  value={formData.Spend_the_registry_of_souls || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      Spend_the_registry_of_souls: e.target.value,
                    }))
                  }
                  disabled={!clean(circleValue)}
                >
                  <option value="">
                    {!clean(circleValue) ? "اختر الدائرة أولاً" : "اختر المندوب"}
                  </option>

                  {delegates
                    ?.filter((d) => {
                      const dCircle = clean(d?.circle);
                      const dGov = normalizeGov(d?.governorate);
                      const okCircle = !clean(circleValue) ? true : dCircle === clean(circleValue);
                      const okGov = !affiliatedProvinceValue ? true : dGov === selectedGovNorm;
                      return okCircle && okGov;
                    })
                    .map((d, i) => (
                      <option key={d?.id ?? i} value={d.delegate}>
                        {d.delegate}
                      </option>
                    ))}
                </select>
              </div>
            </div>
          </div>

          {/* LEFT: Uploads */}
          <div className="uploads-col">
            <div className="upload-block">
              <label>الصورة الشخصية</label>
              <input type="file" accept="image/*" onChange={(e) => handleFile(e, "photo")} />
              <div className="upload-hint">
                صورة <span className="icon">🖼️</span>
              </div>
              {previewPersonal && <img src={previewPersonal} className="preview" alt="Personal" />}
            </div>

            <div className="upload-block">
              <label>صورة عن إخراج قيد عائلي</label>
              <input type="file" accept="image/*" onChange={(e) => handleFile(e, "photo_ekhraj_kayd")} />
              <div className="upload-hint">
                صورة <span className="icon">🖼️</span>
              </div>
              {previewFamily && <img src={previewFamily} className="preview" alt="Family" />}
            </div>

            <div className="upload-block">
              <label>صورة عن بطاقة الهوية</label>
              <input type="file" accept="image/*" onChange={(e) => handleFile(e, "photo_id_card")} />
              <div className="upload-hint">
                صورة <span className="icon">🖼️</span>
              </div>
              {previewID && <img src={previewID} className="preview" alt="ID Card" />}
            </div>

            <div className="upload-block">
              <label>صورة عن بطاقة الخدمات / بطاقة التقاعد</label>
              <input type="file" accept="image/*" onChange={(e) => handleFile(e, "photo_service_card")} />
              <div className="upload-hint">
                صورة <span className="icon">🖼️</span>
              </div>
              {previewService && <img src={previewService} className="preview" alt="Service Card" />}
            </div>
          </div>
        </div>
      </div>

      <hr style={{ border: "1px solid black", height: "1px", backgroundColor: "black" }} />
    </>
  );
}
