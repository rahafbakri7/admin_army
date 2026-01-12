// src/NewFile.jsx
import {API} from "./apiConfig.js";
import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import Section1 from "./sections/Section1";
import Section2 from "./sections/Section2";
import Section3 from "./sections/Section3";
import Section4 from "./sections/Section4";
import Section5 from "./sections/Section5";
import Section6 from "./sections/Section6";
import Section7 from "./sections/Section7";
import Section8 from "./sections/Section8";


const LOGIN_PATH = "/"; // change to "/login" if your login route is /login
const BACKEND_ORIGIN = "http://localhost"; // for images

const IMAGE_KEYS = ["photo", "photo_ekhraj_kayd", "photo_id_card", "photo_service_card"];

const INITIAL_FORM = {
  // SECTION 1
  person_who_filled: "",
  affiliated_province: "",
  affiliation_number: "",
  military_affiliation_number: "",
  new_affiliation_number: "",
  retiremenet_number: "",
  Circle: "",
  commissariat: "",
  Spend_the_registry_of_souls: "",
  affiliation_date: "",
  photo: null,
  photo_ekhraj_kayd: null,
  photo_id_card: null,
  photo_service_card: null,

  // SECTION 2
  Name: "",
  surname: "",
  father_name: "",
  mother_name: "",
  sex: "",
  date_of_birth: "",
  place_of_birth: "",
  souls_registry: "",
  the_township_register_of_souls: "",
  judicature: "", // قضاء سجل النفوس
  Governorate: "",
  email_address: "",
  blood_type: "",

  // SECTION 3
  marital_status: "",
  number_child: "",
  number_wife: "",
  children: [],

  // SECTION 4
  province2: "",
  judicature2: "",
  city_name: "",
  street_name: "",
  telephone: "",
  land_line: "",
  name_emergency_person: "",
  emergency_phone: "",

  // SECTION 5
  Rank_at_the_end_of_service: "",
  wire: "",
  Jurisdiction: "",
  Service_start_date: "",
  service_end_date: "",
  Length_of_service: "",
  Reason_for_termination_of_service: "",
  current_administrative_situation: "",

  // SECTION 6
  current_work: "",
  current_place_work: "",
  current_phonenumber_work: "",
  Favorite_job_after_service: "",
  work_info: "",
  value_of_the_shoulder: "",
  income: "",
  Deposit_of_the_bank: "",
  name_of_the_bank: "",
  Lawsuits: "",

  // SECTION 7
  Relatives_on_the_shoulder: "",
  health_status: "",
  social_situations: "",

  // SECTION 8
  hobbies: "",
  practice_language: "",
  computer: "",
  date: "",
  affiliation_place: "",
  receiptnumber: "",
  receiptdate: "",
  fullname: "",
};

export default function NewFile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [saving, setSaving] = useState(false);
  const [pageLoading, setPageLoading] = useState(false); // edit booting
  const [provinces, setProvinces] = useState([]);        // Section1 (restricted)
const [allProvinces, setAllProvinces] = useState([]); // Section2 (ALL)
const [allJudiciaries, setAllJudiciaries] = useState([]); // Section2 (ALL)
const [allCities, setAllCities] = useState([]);
  const [judiciary, setJudiciary] = useState([]);
  const [circles, setCircles] = useState([]);
  const [delegates, setDelegates] = useState([]);
  const [cities, setCities] = useState([]);
  const [specialties, setSpecialties] = useState([]);

  const [cars, setCars] = useState([]);
  const [userInfo, setUserInfo] = useState(null);

  const [formData, setFormData] = useState(INITIAL_FORM);

  const redirectedRef = useRef(false);
  const editHydratedRef = useRef(false); // prevents clearing fields while edit data still loading
  const dropdownReadyRef = useRef(false);

  /* ================= REQUIRED FIELDS ================= */
  const section1RequiredFields = [
    "affiliated_province",
    "affiliation_number",
    "military_affiliation_number",
    "retiremenet_number",
    "Circle",
    "commissariat",
    "Spend_the_registry_of_souls",
    "affiliation_date",
    "photo",
    "photo_ekhraj_kayd",
    "photo_id_card",
    "photo_service_card",
  ];

  const section2RequiredFields = [
    "Name",
    "surname",
    "father_name",
    "mother_name",
    "sex",
    "date_of_birth",
    "place_of_birth",
    "souls_registry",
    "the_township_register_of_souls",
    "judicature",
    "Governorate",
    "blood_type",
  ];

  const section5RequiredFields = ["Rank_at_the_end_of_service", "wire", "Jurisdiction"];
  const section8RequiredFields = ["date", "affiliation_place", "receiptnumber", "receiptdate", "fullname"];

  /* ================= HELPERS ================= */
  const normalizeArray = (payload) => {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    return [];
  };

  const safeTrim = (v) => String(v ?? "").replace(/\s+/g, " ").trim();

  const normalizeGovName = (name) => {
    const s = safeTrim(name);
    return safeTrim(s.replace(/^محافظة\s*/g, ""));
  };

  const getStoredUser = () => {
    try {
      const raw = localStorage.getItem("user");
      if (!raw) return null;
      const u = JSON.parse(raw);

      const user_id = u.id ?? u.user_id ?? u.admin_id ?? u.userid ?? u.userId ?? 0;
      const user_name = u.user_name ?? u.username ?? u.userName ?? "";
      const display_name = u.name ?? u.fullname ?? u.user_name ?? u.username ?? "";

      return {
        raw: u,
        user_id: Number(user_id) || 0,
        user_name: safeTrim(user_name),
        display_name: safeTrim(display_name),
      };
    } catch {
      return null;
    }
  };

  const buildGovQuery = (u) => {
    const qs = new URLSearchParams();
    if (u?.user_id > 0) qs.set("user_id", String(u.user_id));
    if (u?.user_name) qs.set("user_name", u.user_name);
    const s = qs.toString();
    return s ? `?${s}` : "";
  };

  const buildUserIdQuery = (u) => {
    const qs = new URLSearchParams();
    if (u?.user_id > 0) qs.set("user_id", String(u.user_id));
    const s = qs.toString();
    return s ? `?${s}` : "";
  };

  const isMatchGov = (judGovName, selectedGovValue) => {
    const sel = safeTrim(selectedGovValue);
    if (!sel) return true;

    const jA = safeTrim(judGovName);
    const jB = normalizeGovName(judGovName);

    if (/^\d+$/.test(sel)) {
      const govRow = provinces.find((p) => String(p.id) === sel);
      if (!govRow) return false;

      const gA = safeTrim(govRow.Governorate ?? govRow.governorate ?? govRow.name);
      const gB = normalizeGovName(gA);

      return [gA, gB].some((x) => x && (x === jA || x === jB));
    }

    const gA = safeTrim(sel);
    const gB = normalizeGovName(sel);

    return [gA, gB].some((x) => x && (x === jA || x === jB));
  };

  const isMatchJud = (judRow, selectedJudValue) => {
    const sel = safeTrim(selectedJudValue);
    if (!sel) return true;

    const judId = safeTrim(judRow?.id);
    const judName = safeTrim(judRow?.Judiciary);

    if (/^\d+$/.test(sel)) return sel === judId;
    return sel === judName;
  };

  /* ================= SECURITY ================= */
  const goLogin = useCallback(
    async (msg = "يرجى تسجيل الدخول من جديد") => {
      if (redirectedRef.current) return;
      redirectedRef.current = true;

      try {
        localStorage.clear();
      } catch (_) {}

      await Swal.fire("غير مصرح", msg, "error");
      navigate(LOGIN_PATH, { replace: true });
    },
    [navigate]
  );

  const authFetch = useCallback(async (url, options = {}) => {
    const res = await fetch(url, {
      credentials: "include",
      cache: "no-store",
      ...options,
      headers: {
        Accept: "application/json",
        ...(options.headers || {}),
      },
    });

    if (res.status === 401 || res.status === 403) {
      const e = new Error("Unauthorized");
      e.name = "Unauthorized";
      throw e;
    }

    const text = await res.text();
    let json = null;

    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      const e = new Error("Bad JSON");
      e.name = "BadResponse";
      throw e;
    }

    // JSON Unauthorized style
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
  }, []);

  const safeSet = useCallback(
    async (label, url, setter, signal) => {
      try {
        const json = await authFetch(url, { signal });
        setter(normalizeArray(json));
      } catch (err) {
        if (err?.name === "Unauthorized") throw err;
        if (err?.name === "AbortError") return;
        console.log(`${label} failed:`, err);
        setter([]);
      }
    },
    [authFetch]
  );

  /* ================= IMAGE HELPERS ================= */
const resolveImageUrl = useCallback((path) => {
  if (!path) return "";
  let p = String(path).trim();
  if (!p) return "";

  if (p.startsWith("http://") || p.startsWith("https://")) return p;

  p = p.replace(/^(\.\.\/)+/g, "");

  if (p.startsWith("/")) return `${API.LOCAL}${p}`;
  if (p.startsWith("admin_army/")) return `${API.LOCALHOST}${p}`;
  if (!p.includes("/")) return `${API.UPLOAD}${p}`;

  return `${API.ADMINARMY}${p}`;
}, []);



  const extFromMime = (mime = "") => {
    const m = String(mime || "").toLowerCase();
    if (m.includes("png")) return "png";
    if (m.includes("webp")) return "webp";
    if (m.includes("jpeg") || m.includes("jpg")) return "jpg";
    if (m.includes("gif")) return "gif";
    return "jpg";
  };

  const urlToFile = async (url, filenameBase) => {
    const r = await fetch(url, { credentials: "include", cache: "no-store" });
    if (!r.ok) throw new Error("Image fetch failed: " + r.status);
    const blob = await r.blob();
    const ext = extFromMime(blob.type);
    return new File([blob], `${filenameBase}.${ext}`, { type: blob.type || "image/jpeg" });
  };

  /* ================= LOAD USER (GUARD) ================= */
  useEffect(() => {
    const u = getStoredUser();
    if (!u) {
      goLogin("يرجى تسجيل الدخول");
      return;
    }

    setUserInfo(u);

    // If creating new, auto-fill
    if (!isEdit && u.display_name) {
      setFormData((p) => ({ ...p, person_who_filled: u.display_name }));
    }
  }, [goLogin, isEdit]);

  /* ================= LOAD DROPDOWNS ================= */
  useEffect(() => {
    if (!userInfo) return;

    const ac = new AbortController();

    (async () => {
      try {
        dropdownReadyRef.current = false;

        await safeSet(
          "Governorates",
          `${API.get_governorates}${buildGovQuery(userInfo)}`,
          setProvinces,
          ac.signal
        );
await safeSet(
  "All Governorates",
  `${API.get_governoratesall}`,
  setAllProvinces,
  ac.signal
);
await safeSet(
  "All Judiciaries",
  `${API.get_judiciary_all}`,
  setAllJudiciaries,
  ac.signal
);

await safeSet(
  "All Cities",
  `${API.get_Citiesall}`,
  setAllCities,
  ac.signal
);
console.log("Cities fetched:", allCities);
        await safeSet(
          "Judiciary",
          `${API.get_judiciary}${buildUserIdQuery(userInfo)}`,
          setJudiciary,
          ac.signal
        );

        await safeSet("Delegates", `${API.get_delegate}`, setDelegates, ac.signal);

        await safeSet("Cities", `${API.get_Cities}${buildUserIdQuery(userInfo)}`, setCities, ac.signal);

        await safeSet("Specialty", `${API.get_specialty}`, setSpecialties, ac.signal);

        dropdownReadyRef.current = true;
      } catch (err) {
        if (err?.name === "Unauthorized") return goLogin();
        console.log("Dropdown loading error:", err);
      }
    })();

    return () => ac.abort();
  }, [userInfo, safeSet, goLogin]);

  /* ================= LOAD CIRCLES (refetch when Judiciary changes) ================= */
  useEffect(() => {
    if (!userInfo) return;

    const ac = new AbortController();

    (async () => {
      try {
        const jud = safeTrim(formData.Spend_the_registry_of_souls);

        const url = jud ? `${API.get_Circles}?Judiciary=${encodeURIComponent(jud)}` : `${API.get_Circles}`;

        const json = await authFetch(url, { signal: ac.signal });
        setCircles(normalizeArray(json));
      } catch (err) {
        if (err?.name === "AbortError") return;
        if (err?.name === "Unauthorized") return goLogin();
        console.log("Circles load error:", err);
        setCircles([]);
      }
    })();

    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userInfo, formData.Spend_the_registry_of_souls, authFetch, goLogin]);

  const judiciaryForSection2 = useMemo(() => {
    return judiciary.filter((j) => isMatchGov(j?.Governorate, formData.Governorate));
  }, [judiciary, provinces, formData.Governorate]);

  const judiciaryForSection4 = useMemo(() => {
    return judiciary.filter((j) => isMatchGov(j?.Governorate, formData.province2));
  }, [judiciary, provinces, formData.province2]);

  // ✅ FIX: do NOT clear while typing "judicature" (قضاء سجل النفوس)
  // Only validate when Governorate changes AND dropdowns are ready AND edit hydration finished.
  useEffect(() => {
    if (!dropdownReadyRef.current) return;
    if (isEdit && !editHydratedRef.current) return;

    if (!formData.Governorate) {
      setFormData((p) => ({ ...p, judicature: "" }));
      return;
    }

    const ok = judiciaryForSection2.some((j) => isMatchJud(j, formData.judicature));
    if (!ok && formData.judicature) {
      setFormData((p) => ({ ...p, judicature: "" }));
    }
    // ❌ IMPORTANT: not depending on formData.judicature to avoid resets while typing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.Governorate, judiciaryForSection2, isEdit]);

  useEffect(() => {
    if (!dropdownReadyRef.current) return;
    if (isEdit && !editHydratedRef.current) return;

    if (!formData.province2) {
      setFormData((p) => ({ ...p, judicature2: "" }));
      return;
    }

    const ok = judiciaryForSection4.some((j) => isMatchJud(j, formData.judicature2));
    if (!ok && formData.judicature2) {
      setFormData((p) => ({ ...p, judicature2: "" }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.province2, judiciaryForSection4, isEdit]);

  /* ================= EDIT MODE LOAD (ALL DATA + IMAGES) ================= */
  useEffect(() => {
    if (!isEdit) return;
    if (!userInfo) return;

    let cancelled = false;
    const ac = new AbortController();

    (async () => {
      try {
        setPageLoading(true);
        editHydratedRef.current = false;

        const data = await authFetch(`${API.get_Militarysingle}?id=${id}`, { signal: ac.signal });
        if (!data?.success) {
          setPageLoading(false);
          return;
        }

        const record = data.data || {};

        // Build normalized object ONLY using known keys (prevents null/undefined breaking controlled inputs)
        const normalized = { ...INITIAL_FORM };
        for (const k of Object.keys(INITIAL_FORM)) {
          if (record[k] !== undefined && record[k] !== null) normalized[k] = record[k];
        }

        // Parse children
        let parsedChildren = [];
        if (record.children) {
          try {
            parsedChildren = Array.isArray(record.children) ? record.children : JSON.parse(record.children);
          } catch {
            parsedChildren = [];
          }
        }
        normalized.children = parsedChildren;

        // Parse cars
        let parsedCars = [];
        if (record.cars) {
          try {
            parsedCars = Array.isArray(record.cars) ? record.cars : JSON.parse(record.cars);
          } catch {
            parsedCars = [];
          }
        }

        // If person_who_filled empty in record, fill by current user
        if (!normalized.person_who_filled && userInfo?.display_name) {
          normalized.person_who_filled = userInfo.display_name;
        }

        if (cancelled) return;

        setCars(parsedCars);
        setFormData((prev) => ({ ...prev, ...normalized }));

        // ✅ Fetch images and convert to File objects (so Section1 works in edit mode)
        const imgUpdates = {};
        await Promise.all(
          IMAGE_KEYS.map(async (key) => {
            const val = normalized[key];
            if (typeof val === "string" && val.trim() !== "") {
              try {
                const url = resolveImageUrl(val);
                const fileObj = await urlToFile(url, key);
                imgUpdates[key] = fileObj;
              } catch (e) {
                // keep the string path if download fails
                imgUpdates[key] = val;
              }
            }
          })
        );

        if (!cancelled && Object.keys(imgUpdates).length > 0) {
          setFormData((prev) => ({ ...prev, ...imgUpdates }));
        }

        editHydratedRef.current = true;
        setPageLoading(false);
      } catch (err) {
        if (err?.name === "AbortError") return;
        if (err?.name === "Unauthorized") return goLogin();
        console.log("Edit load error:", err);
        setPageLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      ac.abort();
    };
  }, [isEdit, id, userInfo, authFetch, goLogin, resolveImageUrl]);

  /* ================= LOGOUT ================= */
  const logout = () => {
    try {
      localStorage.clear();
    } catch (_) {}
    navigate(LOGIN_PATH, { replace: true });
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    if (saving) return;

    const checkRequiredFields = () => {
  for (let field of section1RequiredFields) {
    if (!formData[field]) {
      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: "❌ يرجى تعبئة جميع الحقول المطلوبة في القسم الأول",
        confirmButtonText: "حسناً",
      });
      return false;
    }
  }

  for (let field of section2RequiredFields) {
    if (!formData[field]) {
      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: "❌ يرجى تعبئة جميع الحقول المطلوبة في القسم الثاني",
        confirmButtonText: "حسناً",
      });
      return false;
    }
  }

  for (let field of section5RequiredFields) {
    if (!formData[field]) {
      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: "❌ يرجى تعبئة جميع الحقول المطلوبة في القسم الخامس",
        confirmButtonText: "حسناً",
      });
      return false;
    }
  }

  for (let field of section8RequiredFields) {
    if (!formData[field]) {
      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: "❌ يرجى تعبئة جميع الحقول المطلوبة في القسم الثامن",
        confirmButtonText: "حسناً",
      });
      return false;
    }
  }

  return true; // ✅ كل شيء تمام
};
if (!checkRequiredFields()) return;
    setSaving(true);

    const fd = new FormData();

    // Append everything, but keep children/cars as JSON strings
    for (const key of Object.keys(formData)) {
      if (key === "children") fd.append("children", JSON.stringify(formData.children || []));
      else fd.append(key, formData[key] ?? "");
    }

    fd.append("cars", JSON.stringify(cars || []));
    if (isEdit) fd.append("id", id);

    const url = isEdit ? `${API.UPDATE_MILITARY}` : `${API.INSERT_MILITARY}`;

    try {
      const res = await fetch(url, {
        method: "POST",
        body: fd,
        credentials: "include",
        cache: "no-store",
      });

      if (res.status === 401 || res.status === 403) {
        await goLogin();
        return;
      }

      const result = await res.json();

      if (result?.success === false && /unauthor/i.test(String(result?.message || ""))) {
        await goLogin();
        return;
      }

      if (!result.success) {
  Swal.fire({
    icon: "error",
    title: "❌ خطأ",
    text: result.message || "حدث خطأ أثناء الحفظ",
  });
} else {
 Swal.fire({
  icon: "success",
  title: "✔ تم الحفظ!",
  text: isEdit ? "تم تعديل السجل بنجاح" : "تم إنشاء السجل بنجاح",
  timer: 1500,
  showConfirmButton: false,
}).then(() => {
  if (isEdit) {
    navigate("/memberstable"); // go to members table after edit
  } else {
    navigate("/dashboard"); // go to dashboard after new
  }
});

}


    } catch (err) {
      console.log(err);
      alert("❌ NETWORK ERROR");
    }

    setSaving(false);
  };

  return (
    <>
      <style>{`
      html,body{
      overflow-x:hidden;
      max-width:100%;}
/* ===== Background ===== */
body {
  margin: 0;
  padding: 0;
  background-image: url('/bgg.png'); /* نفس الصورة */
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
  font-family: "Tajawal", sans-serif;
}

body::before {
  content: "";
  position: fixed;
  inset: 0;
  background: none;
  backdrop-filter: brightness(0.85);
  z-index: -1;
}

/* ===== Main Container ===== */
.main-page {
  margin: 0 !important;
  padding: 0;
  width:100%;

}

/* ===== Header ===== */
.header {
  background: transparent;
  padding: 15px 25px;
  border-radius: 12px;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  margin-top:-30px;
  margin-right:-20px;
}

/* ===== Card like PHP page ===== */
.form-card {
  background:rgba(248, 236, 187, 0.75);
  border-radius: 20px;
  padding: 30px ;
  box-shadow: 0 8px 25px rgba(0,0,0,0.15);
  border: 2px solid rgba(0,0,0,0.2);
}

/* ===== Section Title ===== */
.section-title {
  display: block;
  width: 100%;
  text-align: right;
  box-sizing: border-box;
  margin-right: 0 !important;
  margin-left: 0 !important;
  padding-right: 12px;
}
  .form-card > div {
  box-sizing: border-box;
}
 .form-card h2,
.form-card h3,
.form-card .title {
  margin: 0 0 10px 0;
  text-align: right;
}



/* ===== Save Button ===== */
.save-btn {
  background: #00662eff;
  color: white;
  padding: 15px;
  border-radius: 12px;
  font-size: 18px;
  cursor: pointer;
  border: none;
  margin-top: 30px;
  width: 100%;
}

.save-btn:hover {
  background: #00662eff;
}

.logout-btn {
  background: #c0392b;
  padding: 8px 18px;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}
`}</style>


      <div className="main-page" dir="rtl">
        <header className="header">
          <h1>
            
    <img
      src="/shield.png"
      alt="logo"
      style={{
        width: "90px",
        height: "90px",
        verticalAlign: "middle",
        marginLeft: "10px"
      }}
    />
            {isEdit ? "  رابطة قدماء القوى المسلحة اللبنانية" : "رابطة قدماء القوى المسلحة اللبنانية"}</h1>
          <button className="logout-btn" onClick={logout}>تسجيل خروج</button>
        </header>

        {pageLoading && (
          <div className="page-loading">
            جارِ تحميل بيانات العسكري والصور...
          </div>
        )}

        <div className="form-card">

  <Section1
    formData={formData}
    setFormData={setFormData}
    provinces={provinces}
    circles={circles}
    judiciary={judiciary}
    delegates={delegates}
    isEdit={isEdit}
    resolveImageUrl={resolveImageUrl}
  />

  <Section2
    formData={formData}
    setFormData={setFormData}
    provinces={allProvinces}
    judiciary={judiciaryForSection2}
  />

  <Section3 
    formData={formData}
    setFormData={setFormData} 
    />

  <Section4
    formData={formData}
    setFormData={setFormData}
    provinces={allProvinces}
    judiciary={allJudiciaries}
    cities={allCities}
  />

  <Section5
    formData={formData}
    setFormData={setFormData}
    specialties={specialties}
  />

  <Section6 formData={formData} setFormData={setFormData} />

  <Section7 formData={formData} setFormData={setFormData} />

  <Section8
    formData={formData}
    setFormData={setFormData}
    cars={cars}
    setCars={setCars}
  />


        <button className="save-btn" disabled={saving || pageLoading} onClick={handleSubmit}>
          {pageLoading ? "تحميل البيانات..." : saving ? "جاري الحفظ..." : isEdit ? "تعديل السجل" : "حفظ السجل"}
        </button>
      </div>
      </div>
    </>
  );
}