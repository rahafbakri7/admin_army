import {API} from "./apiConfig.js";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

export default function ViewData() {

  const { id } = useParams();

  const [person, setPerson] = useState(null);
  const [children, setChildren] = useState([]);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
// Parse work_info into array
const workInfoArray = person && person.work_info
  ? person.work_info.split("||").filter(Boolean)
  : [];

// Helper to check if a skill exists
const hasSkill = (label) => workInfoArray.includes(label);

  // ============================
  // FETCH DATA FROM DB
  // ============================
 useEffect(() => {
  fetch(`${API.get_SingleMilitary}?id=${id}`, {
    method: "GET",
    credentials: "include", // ✅ send session cookie
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.success) {
        setPerson(data.military);
        setChildren(data.children);
        setCars(data.cars);
      }
      setLoading(false);
    })
    .catch(() => setLoading(false));
}, [id]);

  if (loading) return <div style={{ textAlign: "center", marginTop: 40 }}>Loading...</div>;
  if (!person) return <div>No Data Found</div>;

  // ============================
  // SECTION TITLE COMPONENT
  // ============================
  const SectionTitle = ({ children }) => (
    <h3 style={styles.sectionTitle}>{children}</h3>
  );

  // BASE IMAGE PATH
  const IMG = API.UPLOAD;

  return (
    <div style={styles.page}>
      <div style={styles.paper} dir="rtl">

        {/* ================= HEADER ================= */}
        <div style={styles.headerBar}>
          <span style={styles.headerTitle}>المعلومات الشخصية</span>
        </div>

        <div style={styles.photoRow}>
          <img
            src={IMG + person.photo}
            alt="personal"
            style={styles.photoPlaceholder}
          />
          <div style={styles.photoBanner}>الصورة الشخصية</div>
        </div>

        {/* ================================================================
              SECTION 1 — معلومات خاصة بالانتساب
        ================================================================ */}
        <SectionTitle>1- معلومات خاصة بالانتساب</SectionTitle>
<hr style={styles.fullBlackLine} />

        <div style={styles.twoCols}>
          {/* RIGHT */}
          <div style={styles.col}>
            <div style={styles.fieldRow}>
              <span style={styles.label}>رقم الانتساب:</span>
              <span style={styles.value}>{person.affiliation_number}</span>
            </div>
            <div style={styles.fieldRow}>
              <span style={styles.label}>الرقم العسكري:</span>
              <span style={styles.value}>{person.military_affiliation_number}</span>
            </div>
            <div style={styles.fieldRow}>
              <span style={styles.label}>المحافظة المنتسب إليها:</span>
              <span style={styles.value}>{person.affiliated_province}</span>
            </div>
            <div style={styles.fieldRow}>
              <span style={styles.label}>  المندوب:</span>
              <span style={styles.value}>{person.Spend_the_registry_of_souls}</span>
            </div>
          </div>

          {/* LEFT */}
          <div style={styles.col}>
            

            <div style={styles.fieldRow}>
              <span style={styles.label}>القضاء:</span>
              <span style={styles.value}>{person.commissariat}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>الدائرة:</span>
              <span style={styles.value}>{person.Circle}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>رقم التقاعد:</span>
              <span style={styles.value}>{person.retiremenet_number}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>تاريخ الانتساب:</span>
              <span style={styles.value}>{person.affiliation_date}</span>
            </div>
          </div>
        </div>

        <hr style={styles.hr} />

        {/* ================================================================
              SECTION 2 — معلومات شخصية (3 columns)
        ================================================================ */}
        <SectionTitle>2- معلومات شخصية</SectionTitle>
<hr style={styles.fullBlackLine} />

        <div style={styles.threeCols}>

          {/* COLUMN 1 (RIGHT) */}
          <div style={styles.col}>
            <div style={styles.fieldRow}>
  <span style={styles.label}>الاسم:</span>
  <span style={styles.value}>
    {person.Name} {person.surname}
  </span>
</div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>الجنس:</span>
              <span style={styles.value}>{person.sex}</span>
            </div>

            

            <div style={styles.fieldRow}>
              <span style={styles.label}>قضاء سجل النفوس:</span>
              <span style={styles.value}>{person.Spend_the_registry_of_souls}</span>
            </div>
<div style={styles.fieldRow}>
              <span style={styles.label}>فئة الدم:</span>
              <span style={styles.value}>{person.blood_type}</span>
            </div>
            
          </div>

          {/* COLUMN 2 (MIDDLE) */}
          <div style={styles.col}>
            <div style={styles.fieldRow}>
              <span style={styles.label}>اسم الأب:</span>
              <span style={styles.value}>{person.father_name}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>مكان الولادة:</span>
              <span style={styles.value}>{person.place_of_birth}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>رقم سجل النفوس:</span>
              <span style={styles.value}>{person.souls_registry}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>المحافظة:</span>
              <span style={styles.value}>{person.Governorate}</span>
            </div>
          </div>

          {/* COLUMN 3 (LEFT) */}
          <div style={styles.col}>
            <div style={styles.fieldRow}>
              <span style={styles.label}>اسم الأم و شهرتها:</span>
              <span style={styles.value}>{person.mother_name}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>تاريخ الولادة:</span>
              <span style={styles.value}>{person.date_of_birth}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>بلدة سجل النفوس:</span>
              <span style={styles.value}>{person.the_township_register_of_souls}</span>
            </div>
<div style={styles.fieldRow}>
              <span style={styles.label}>البريد الإلكتروني:</span>
              <span style={styles.value}>{person.email_address}</span>
            </div>
            
          </div>

        </div>

        <hr style={styles.hr} />

        {/* ================================================================
              SECTION 3 — الوضع العائلي
        ================================================================ */}
        <SectionTitle>3- الوضع العائلي</SectionTitle>
<hr style={styles.fullBlackLine} />

        <div style={styles.twoCols}>
          <div style={styles.col}>
            <div style={{ marginTop: 10 }}>
          <span style={styles.label}>الوضع العائلي:</span>
          <span style={styles.value}>{person.marital_status}</span>
        </div>
        </div>
        <div style={styles.col}>
            <div style={styles.fieldRow}>
              <span style={styles.label}>عدد الزوجات:</span>
              <span style={styles.value}>{person.number_wife}</span>
            </div>
          </div>

          <div style={styles.col}>
            <div style={styles.fieldRow}>
              <span style={styles.label}>عدد الأولاد:</span>
              <span style={styles.value}>{person.number_child}</span>
            </div>
          </div>
        </div>
{/* ================= CHILDREN INFO ================= */}
{children.length > 0 && (
  <div style={{ marginTop: 15 }}>
    <h4 style={styles.childTitle}>⬤معلومات الأولاد</h4>

    {children.map((child, index) => (
      <div key={index} style={styles.childBox}>
        <div style={styles.childGrid}>
          <div style={styles.fieldRow}>
            <span style={styles.label}>الاسم:</span>
            <span style={styles.value}>{child.child_name}</span>
          </div>

          <div style={styles.fieldRow}>
            <span style={styles.label}>الجنس:</span>
            <span style={styles.value}>{child.gender}</span>
          </div>

          <div style={styles.fieldRow}>
            <span style={styles.label}>تاريخ الولادة:</span>
            <span style={styles.value}>{child.date_of_birth}</span>
          </div>
        </div>
      </div>
    ))}
  </div>
)}
        

        <hr style={styles.hr} />

        {/* ================================================================
              SECTION 4 — عنوان السكن الحالي
        ================================================================ */}
        <SectionTitle>4- عنوان السكن الحالي</SectionTitle>
<hr style={styles.fullBlackLine} />

        <div style={styles.twoCols}>
          {/* RIGHT */}
          <div style={styles.col}>
            <div style={styles.fieldRow}>
              <span style={styles.label}>المحافظة:</span>
              <span style={styles.value}>{person.province2}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>هاتف المحمول:</span>
              <span style={styles.value}>{person.telephone}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>اسم شخص الطوارئ:</span>
              <span style={styles.value}>{person.name_emergency_person}</span>
            </div>
            <div style={styles.fieldRow}>
              <span style={styles.label}>البلدة:</span>
              <span style={styles.value}>{person.city_name}</span>
            </div>
          </div>

          {/* LEFT */}
          <div style={styles.col}>
            <div style={styles.fieldRow}>
              <span style={styles.label}>القضاء:</span>
              <span style={styles.value}>{person.judicature2}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>الخط الأرضي:</span>
              <span style={styles.value}>{person.land_line}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>رقم هاتف الطوارئ:</span>
              <span style={styles.value}>{person.emergency_phone}</span>
            </div>
            <div style={styles.fieldRow}>
              <span style={styles.label}>اسم الشارع:</span>
              <span style={styles.value}>{person.street_name}</span>
            </div>
          </div>
        </div>

        

        <hr style={styles.hr} />

        {/* ================================================================
              SECTION 5 — معلومات عن الخدمة العسكرية
        ================================================================ */}
        <SectionTitle>5- معلومات عن الخدمة العسكرية</SectionTitle>
<hr style={styles.fullBlackLine} />

        <div style={styles.twoCols}>
          {/* RIGHT */}
          <div style={styles.col}>
            <div style={styles.fieldRow}>
              <span style={styles.label}>السلك:</span>
              <span style={styles.value}>{person.wire}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>تاريخ نهاية الخدمة:</span>
              <span style={styles.value}>{person.service_end_date}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>الوضع الإداري الحالي:</span>
              <span style={styles.value}>{person.current_administrative_situation}</span>
            </div>
            <div style={styles.fieldRow}>
              <span style={styles.label}>الرتبة في نهاية الخدمة:</span>
              <span style={styles.value}>{person.Rank_at_the_end_of_service}</span>
            </div>
          </div>

          {/* LEFT */}
          <div style={styles.col}>
            <div style={styles.fieldRow}>
              <span style={styles.label}>الاختصاص:</span>
              <span style={styles.value}>{person.Jurisdiction}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>مدة الخدمة:</span>
              <span style={styles.value}>{person.Length_of_service}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>سبب انتهاء الخدمة:</span>
              <span style={styles.value}>{person.Reason_for_termination_of_service}</span>
            </div>
<div style={styles.fieldRow}>
              <span style={styles.label}>تاريخ بداية الخدمة:</span>
              <span style={styles.value}>{person.Service_start_date}</span>
            </div>
          </div>
        </div>

        
        <hr style={styles.hr} />

        {/* ================================================================
              SECTION 6 — معلومات مختلفة
        ================================================================ */}
        <SectionTitle>6- معلومات مختلفة</SectionTitle>
<hr style={styles.fullBlackLine} />

        <div style={styles.twoCols}>
          {/* RIGHT */}
          <div style={styles.col}>

            <div style={styles.fieldRow}>
              <span style={styles.label}>الوظيفة والعمل الحالي:</span>
              <span style={styles.value}>{person.current_work}</span>
            </div>
<div style={styles.fieldRow}>
              <span style={styles.label}>مكان العمل الحالي:</span>
              <span style={styles.value}>{person.current_place_work}</span>
            </div>
            <div style={styles.fieldRow}>
              <span style={styles.label}>العمل المفضل بعد الخدمة:</span>
              <span style={styles.value}>{person.Favorite_job_after_service}</span>
            </div>

            

            {hasSkill("حامل إجازة جامعية") && (
  <div style={styles.fieldRow}>
    <span style={styles.label}>اجازة جامعية:</span>
    <span style={styles.value}>نعم</span>
  </div>
)}

{hasSkill("رخصة قيادة") && (
  <div style={styles.fieldRow}>
    <span style={styles.label}>رخصة قيادة:</span>
    <span style={styles.value}>نعم</span>
  </div>
)}

{hasSkill("الرغبة في العمل") && (
  <div style={styles.fieldRow}>
    <span style={styles.label}>رغبة في العمل:</span>
    <span style={styles.value}>نعم</span>
  </div>
)}

{hasSkill("حامل إجازة فنية") && (
  <div style={styles.fieldRow}>
    <span style={styles.label}>اجازة فنية:</span>
    <span style={styles.value}>نعم</span>
  </div>
)}


           

          </div>

          {/* LEFT */}
          <div style={styles.col}>


            

            <div style={styles.fieldRow}>
              <span style={styles.label}>رقم هاتف العمل:</span>
              <span style={styles.value}>{person.current_phonenumber_work}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>هل لديه دخل آخر؟</span>
              <span style={styles.value}>{person.income}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>اسم البنك:</span>
              <span style={styles.value}>{person.name_of_the_bank}</span>
            </div>
             <div style={styles.fieldRow}>
              <span style={styles.label}>هل لديه ودائع في البنك؟</span>
              <span style={styles.value}>{person.Deposit_of_the_bank}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>هل لديه دعاوي قضائية؟</span>
              <span style={styles.value}>{person.Lawsuits}</span>
            </div>

          </div>
        </div>

        <hr style={styles.hr} />

        {/* ================================================================
              SECTION 7 — معلومات صحية و اجتماعية
        ================================================================ */}
        <SectionTitle>7- معلومات صحية و اجتماعية</SectionTitle>
<hr style={styles.fullBlackLine} />

        <div>
          <span style={styles.label}>الوضع الصحي:</span>
          <span style={styles.value}>{person.health_status}</span>
        </div>

        <div style={{ marginTop: 10 }}>
          <span style={styles.label}>الأقارب على العاتق:</span>
          <span style={styles.value}>{person.Relatives_on_the_shoulder}</span>
        </div>

        <div style={{ marginTop: 10 }}>
          <span style={styles.label}>الحالات الاجتماعية:</span>
          <span style={styles.value}>{person.social_situations}</span>
        </div>

        

        <hr style={styles.hr} />

        {/* ================================================================
              SECTION 8 — معلومات خاصة
        ================================================================ */}
        <SectionTitle>8- معلومات خاصة</SectionTitle>
<hr style={styles.fullBlackLine} />

        <div style={styles.twoCols}>

          {/* RIGHT */}
          <div style={styles.col}>

            <div style={styles.fieldRow}>
              <span style={styles.label}>الالمام في الكمبيوتر:</span>
              <span style={styles.value}>{person.computer}</span>
            </div>

            <div style={styles.fieldRow}>
              <span style={styles.label}>اللغة الممارسة بطلاقة:</span>
              <span style={styles.value}>{person.practice_language}</span>
            </div>
<div style={styles.fieldRow}>
              <span style={styles.label}>الهوايات:</span>
              <span style={styles.value}>{person.hobbies}</span>
            </div>
            

          </div>

          {/* LEFT */}
          <div style={styles.col}>
            

            <div style={styles.fieldRow}>
              <span style={styles.label}>مكان الانتساب:</span>
              <span style={styles.value}>{person.affiliation_place}</span>
            </div>
<div style={styles.fieldRow}>
              <span style={styles.label}>التاريخ:</span>
              <span style={styles.value}>{person.date}</span>
            </div>
            <div style={styles.fieldRow}>
              <span style={styles.label}>الرتبة والاسم الكامل لمعبّيء الاستمارة:</span>
              <span style={styles.value}>{person.person_who_filled}</span>
            </div>
          </div>

        </div>
{cars.length > 0 && (
  <>
    <hr style={styles.fullBlackLine} />

    <h4 style={styles.subSectionTitle}>السيارات</h4>

    {cars.map((car, index) => (
      <div key={index} style={styles.carBox}>
        <div style={styles.fieldRow}>
          <span style={styles.label}>نوع السيارة:</span>
          <span style={styles.value}>{car.car_type}</span>
        </div>

        <div style={styles.fieldRow}>
          <span style={styles.label}>رقم اللوحة:</span>
          <span style={styles.value}>{car.car_number}</span>
        </div>

        

        <div style={styles.fieldRow}>
          <span style={styles.label}>لون السيارة:</span>
          <span style={styles.value}>{car.color}</span>
        </div>
      </div>
    ))}
  </>
)}

        {/* RECEIPTS */}
        <div style={{ marginTop: 20 }}>
          <h4>الإيصالات</h4>

          <div style={styles.fieldRow}>
            <span style={styles.label}>رقم الإيصال:</span>
            <span style={styles.value}>{person.receiptnumber}</span>
          </div>

          <div style={styles.fieldRow}>
            <span style={styles.label}>تاريخ الإيصال:</span>
            <span style={styles.value}>{person.receiptdate}</span>
          </div>
        </div>

        <hr style={styles.hr} />

        {/* ================================================================
              ATTACHMENTS
        ================================================================ */}
        <h3 style={styles.sectionTitle}>المرفقات</h3>
<hr style={styles.fullBlackLine} />

        <div style={styles.attachRow}>
       <div style={styles.attachItem}>
            <span style={styles.attachLabel}>   image user</span>
            <img src={IMG + person.image_user} style={styles.attachImg} alt="" />
          </div>
          <div style={styles.attachItem}>
            <span style={styles.attachLabel}>صورة عن بطاقة الهوية</span>
            <img src={IMG + person.photo_id_card} style={styles.attachImg} alt="" />
          </div>

          <div style={styles.attachItem}>
            <span style={styles.attachLabel}>صورة عن بطاقة الخدمات</span>
            <img src={IMG + person.photo_service_card} style={styles.attachImg} alt="" />
          </div>

          <div style={styles.attachItem}>
            <span style={styles.attachLabel}>صورة عن إخراج القيد</span>
            <img src={IMG + person.photo_ekhraj_kayd} style={styles.attachImg} alt="" />
          </div>

        </div>

      </div>
    </div>
  );
}


// =====================================================
// STYLES
// =====================================================
const styles = {

  page: {
    backgroundColor: "#f2f2f2",
    minHeight: "100vh",
    padding: "30px 0",
    display: "flex",
    justifyContent: "center",
  },
fullBlackLine: {
  width: "25%",
  height: "2px",
  backgroundColor: "black",
  border: "none",
  margin: "28px 0",
},
subSectionTitle: {
  fontSize: 16,
  marginBottom: 10,
  color: "#000",
  fontWeight: "bold",
},

carBox: {
  border: "1px solid #ccc",
  padding: "12px",
  marginBottom: "10px",
  borderRadius: "6px",
  backgroundColor: "#fafafa",
},

  paper: {
    backgroundColor: "#fff",
    width: "85%",
    maxWidth: "1100px",
    padding: "30px 50px",
    boxShadow: "0 0 8px rgba(0,0,0,0.15)",
    boxSizing: "border-box",
  },

  headerBar: {
    backgroundColor: "#e9dfb5",
    padding: "8px 15px",
    textAlign: "right",
    marginBottom: 10,
  },

  headerTitle: {
    color: "#000",
    fontSize: 18,
    fontWeight: "bold",
  },
childBox: {
  border: "1px solid #ddd",
  padding: "12px",
  marginTop: "10px",
  borderRadius: "6px",
  backgroundColor: "#fafafa",
},

childTitle: {
  fontWeight: "bold",
  color: "#047025ff",
  marginBottom: "6px",
},

childGrid: {
  display: "flex",
  gap: "20px",
  flexWrap: "wrap",
},

  photoRow: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  photoPlaceholder: {
    width: "140px",
    height: "140px",
    objectFit: "cover",
    border: "1px solid #ccc",
  },

  photoBanner: {
    flex: 1,
    marginRight: 20,
    backgroundColor: "#1b4d2a",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 18,
    fontWeight: "bold",
  },

  sectionTitle: {
    fontSize: 18,
    marginBottom: 10,
    marginTop: 20,
    color: "#000",
  },

  twoCols: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 10,
    gap: "25px",
  },

  threeCols: {
    display: "flex",
    justifyContent: "space-between",
    gap: "25px",
    marginBottom: 10,
  },

  col: {
    flex: 1,
  },

  fieldRow: {
    display: "flex",
    justifyContent: "flex-start",
    gap: 6,
    marginBottom: 4,
  },

  label: {
    color: "red",
    fontWeight: "normal",
    minWidth: "150px",
  },

  value: {
    color: "#000",
    fontWeight: "bold",
  },

  hr: {
    border: "none",
    borderTop: "2px solid #ddd",
    margin: "18px 0",
  },

  attachRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: 25,
    marginTop: 15,
  },

  attachItem: {
    flex: 1,
    textAlign: "center",
  },

  attachImg: {
    width: "100%",
    maxWidth: "160px",
    border: "1px solid #ccc",
  },

  attachLabel: {
    fontSize: 14,
    color: "#A94438",
    marginBottom: 5,
    display: "block",
  },

};
