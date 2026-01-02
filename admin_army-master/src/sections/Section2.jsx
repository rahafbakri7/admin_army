import React, { useState } from "react";

export default function Section2({ formData, setFormData, provinces = [] }) {
  const [emailError, setEmailError] = useState("");

  const validateEmail = (value) => {
    const v = (value || "").trim();

    if (v === "") return "";

    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

    if (!emailRegex.test(v)) {
      return "البريد الإلكتروني غير صالح. مثال: name@gmail.com";
    }

    return "";
  };

  return (
    <div className="section2" dir="rtl">
      <h2 className="section-title">2- معلومات شخصية</h2>

      <div className="s2-grid">
        {/* Row 1 */}
        <div className="s2-field">
          <label>الاسم:</label>
          <input
            type="text"
            value={formData.Name || ""}
            onChange={(e) => setFormData({ ...formData, Name: e.target.value })}
          />
        </div>

        <div className="s2-field">
          <label>الشهرة:</label>
          <input
            type="text"
            value={formData.surname || ""}
            onChange={(e) => setFormData({ ...formData, surname: e.target.value })}
          />
        </div>

        <div className="s2-field">
          <label>اسم الاب:</label>
          <input
            type="text"
            value={formData.father_name || ""}
            onChange={(e) => setFormData({ ...formData, father_name: e.target.value })}
          />
        </div>

        {/* Row 2 */}
        <div className="s2-field">
          <label>اسم الأم و شهرتها:</label>
          <input
            type="text"
            value={formData.mother_name || ""}
            onChange={(e) => setFormData({ ...formData, mother_name: e.target.value })}
          />
        </div>

        <div className="s2-field s2-gender">
          <label>الجنس :</label>
          <div className="s2-gender-box">
            <label className="s2-gender-item">
              <input
                type="radio"
                name="sex"
                value="ذكر"
                checked={formData.sex === "ذكر"}
                onChange={(e) => setFormData({ ...formData, sex: e.target.value })}
              />
              ذكر
            </label>

            <label className="s2-gender-item">
              <input
                type="radio"
                name="sex"
                value="أنثى"
                checked={formData.sex === "أنثى"}
                onChange={(e) => setFormData({ ...formData, sex: e.target.value })}
              />
              أنثى
            </label>
          </div>
        </div>

        <div className="s2-field">
          <label>مكان الولادة:</label>
          <input
            type="text"
            value={formData.place_of_birth || ""}
            onChange={(e) => setFormData({ ...formData, place_of_birth: e.target.value })}
          />
        </div>

        {/* Row 3 */}
        <div className="s2-field">
          <label>قضاء سجل النفوس:</label>
          <input
            type="text"
            value={formData.judicature || ""}
            onChange={(e) => setFormData({ ...formData, judicature: e.target.value })}
          />
        </div>

        <div className="s2-field">
          <label>رقم سجل النفوس :</label>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={formData.souls_registry || ""}
            onChange={(e) => {
              const onlyDigits = e.target.value.replace(/\D/g, "");
              setFormData({ ...formData, souls_registry: onlyDigits });
            }}
            required
          />
        </div>

        <div className="s2-field">
          <label>بلدة سجل النفوس :</label>
          <input
            type="text"
            value={formData.the_township_register_of_souls || ""}
            onChange={(e) =>
              setFormData({ ...formData, the_township_register_of_souls: e.target.value })
            }
          />
        </div>

        {/* Row 4 */}
        <div className="s2-field">
          <label>تاريخ الولادة:</label>
          <input
            type="date"
            value={formData.date_of_birth || ""}
            onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
          />
        </div>

        <div className="s2-field">
          <label>فئة الدم :</label>
          <select
            value={formData.blood_type || ""}
            onChange={(e) => setFormData({ ...formData, blood_type: e.target.value })}
          >
            <option value="">اختر الفئة</option>
            <option value="A+">A+</option>
            <option value="A-">A-</option>
            <option value="B+">B+</option>
            <option value="B-">B-</option>
            <option value="AB+">AB+</option>
            <option value="AB-">AB-</option>
            <option value="O+">O+</option>
            <option value="O-">O-</option>
          </select>
        </div>

        <div className="s2-field">
          <label>المحافظة:</label>
          <select
            value={formData.Governorate || ""}
            onChange={(e) => setFormData({ ...formData, Governorate: e.target.value })}
          >
            <option value="">اختر المحافظة</option>
            {provinces.map((item, i) => (
              <option key={item?.id ?? i} value={item.Governorate}>
                {item.Governorate}
              </option>
            ))}
          </select>
        </div>

        <div className="s2-field ">
          <label>البريد الالكتروني :</label>
          <input
            type="text"
            placeholder="name@gmail.com"
            value={formData.email_address || ""}
            onChange={(e) => {
              const v = e.target.value;
              setFormData({ ...formData, email_address: v });

              // live validate (optional)
              const err = validateEmail(v);
              setEmailError(err);
            }}
            onBlur={(e) => {
              const err = validateEmail(e.target.value);
              setEmailError(err);
            }}
            className={emailError ? "s2-invalid" : ""}
          />

          {emailError && <small className="s2-error">{emailError}</small>}
        </div>

        <div className="s2-empty" />
        <div className="s2-empty" />
      </div>

      <style>{`
        .section2{
          background: transparent;
          padding: 35px 30px 20px;
          margin-top: 10px;
          box-sizing: border-box;
        }

        .section-title{
          font-size: 30px;
          font-weight: 800;
          text-align: right;
          margin: 0 0 28px 0;
          color: #000;
        }

        .s2-grid{
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          column-gap: 46px;
          row-gap: 22px;
          align-items: start;
        }

        .s2-field{
          display: flex;
          flex-direction: column;
        }

        .s2-field label{
          font-weight: 800;
          font-size: 15px;
          margin-bottom: 8px;
          color: #000;
          text-align: right;
        }

        .s2-field input,
        .s2-field select{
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

        .s2-field input:focus,
        .s2-field select:focus{
          border-color: rgba(0,0,0,0.65);
        }

        .s2-gender .s2-gender-box{
          display: flex;
          gap: 18px;
          align-items: center;
          height: 38px;
          padding-right: 6px;
        }
        .s2-gender-item{
          display: inline-flex;
          gap: 8px;
          align-items: center;
          font-weight: 800;
          color: #000;
          font-size: 14px;
        }

        .s2-email{
          grid-column: 3 / 4;
          margin-top: 4px;
        }

        /* ✅ email error styles */
        .s2-error{
          color: #c40000;
          font-weight: 700;
          font-size: 12px;
          margin-top: 6px;
          text-align: right;
        }
        .s2-invalid{
          border-color: #c40000 !important;
        }

        .s2-empty{ display:block; }

        @media (max-width: 1100px){
          .section2{ padding: 25px 20px 20px; }
          .s2-grid{ grid-template-columns: 1fr; }
          .s2-email{ grid-column: auto; }
          .s2-empty{ display:none; }
        }
      `}</style>

      <hr style={{ border: "1px solid black", backgroundColor: "black" }} />
    </div>
  );
}
