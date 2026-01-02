import React from "react";

export default function Section6({ formData, setFormData }) {
  const skillsOptions = [
    "رخصة قيادة",
    "الرغبة في العمل",
    "حامل إجازة جامعية",
    "حامل إجازة فنية",
  ];

  const toggleSkill = (label) => {
    const current = formData.work_info
      ? formData.work_info.split("||").filter((s) => s.trim() !== "")
      : [];
    const exists = current.includes(label);
    const updated = exists
      ? current.filter((s) => s !== label)
      : [...current, label];

    setFormData({
      ...formData,
      work_info: updated.join("||"),
    });
  };

  const isSkillChecked = (label) => {
    const current = formData.work_info
      ? formData.work_info.split("||").filter((s) => s.trim() !== "")
      : [];
    return current.includes(label);
  };

  return ( 
    
    <div style={styles.section} dir="rtl">
      <h2 style={styles.title}>6- معلومات مختلفة</h2>

      {/* ===== TOP ROW ===== */}
      <div style={styles.grid3}>
        <div className="field">
          <label style={styles.label}>الوظيفة والعمل الحالي:</label>
          <input
            type="text"
            value={formData.current_work || ""}
            onChange={(e) =>
              setFormData({
                ...formData,
                current_work: e.target.value,
              })
            }
          />
        </div>

   


        <div className="field">
          <label style={styles.label}>مكان العمل الحالي:</label>
          <input
            type="text"
            value={formData.current_place_work || ""}
            onChange={(e) =>
              setFormData({
                ...formData,
                current_place_work: e.target.value,
              })
            }
          />
        </div>
<div className="field">
  <label style={styles.label}>رقم الهاتف:</label>
  <input
    type="text"
    inputMode="numeric"
    pattern="[0-9]*"
    value={formData.current_phonenumber_work || ""}
    onChange={(e) => {
      const onlyDigits = e.target.value.replace(/\D/g, "");
      setFormData({
        ...formData,
        current_phonenumber_work: onlyDigits,
      });
    }}
  />
</div>
        
      </div>

      {/* ===== FAVORITE JOB ===== */}
      <div className="field" style={{ maxWidth: "360px", marginTop: "20px" }}>
        <label style={styles.label}>العمل المفضل بعد الخدمة:</label>
        <input
          type="text"
          value={formData.Favorite_job_after_service || ""}
          onChange={(e) =>
            setFormData({
              ...formData,
              Favorite_job_after_service: e.target.value,
            })
          }
        />
      </div>

      {/* ===== BOTTOM RIGHT COLUMN ===== */}
      <div style={styles.bottomContainer}>
        <div style={styles.rightCol}>

          {/* Skills */}
          <div style={{ marginBottom: 25 }}>
            <div style={styles.rightLabel}>المهارات</div>
            <div style={styles.checkboxCol}>
              {skillsOptions.map((label) => (
                <label key={label} style={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={isSkillChecked(label)}
                    onChange={() => toggleSkill(label)}
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>

          {/* Retirement salary */}
          <div style={{ marginBottom: 25 }}>
            <div style={styles.rightLabel}>قيمة الراتب التقاعدي:</div>
            <div style={styles.radioCol}>
              {["دون ٣ مليون", "بين ٣ و٥ مليون", "بين ٥ و٦ مليون", "فوق ٦ مليون"].map(
                (label) => (
                  <label key={label} style={styles.radioLabel}>
                    <input
                      type="radio"
                      name="value_of_the_shoulder"
                      value={label}
                      checked={formData.value_of_the_shoulder === label}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          value_of_the_shoulder: e.target.value,
                        })
                      }
                    />
                    {label}
                  </label>
                )
              )}
            </div>
          </div>

          {/* Extra income */}
          <div style={{ marginBottom: 25 }}>
            <div style={styles.rightLabel}>هل لديك دخل آخر؟</div>
            <div style={styles.radioRow}>
              <label style={styles.radioLabel}>
                <input
                  type="radio"
                  name="income"
                  value="نعم"
                  checked={formData.income === "نعم"}
                  onChange={(e) =>
                    setFormData({ ...formData, income: e.target.value })
                  }
                />
                نعم
              </label>

              <label style={styles.radioLabel}>
                <input
                  type="radio"
                  name="income"
                  value="كلا"
                  checked={formData.income === "كلا"}
                  onChange={(e) =>
                    setFormData({ ...formData, income: e.target.value })
                  }
                />
                كلا
              </label>
            </div>
          </div>

          {/* Bank deposit */}
          <div style={{ marginBottom: 25 }}>
            <div style={styles.rightLabel}>هل لديك وديعة في البنك؟</div>
            <div style={styles.radioRow}>
              <label style={styles.radioLabel}>
                <input
                  type="radio"
                  name="Deposit_of_the_bank"
                  value="نعم"
                  checked={formData.Deposit_of_the_bank === "نعم"}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      Deposit_of_the_bank: e.target.value,
                    })
                  }
                />
                نعم
              </label>

              <label style={styles.radioLabel}>
                <input
                  type="radio"
                  name="Deposit_of_the_bank"
                  value="كلا"
                  checked={formData.Deposit_of_the_bank === "كلا"}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      Deposit_of_the_bank: e.target.value,
                    })
                  }
                />
                كلا
              </label>
            </div>
          </div>

          {/* Bank name */}
          <div className="field" style={{ marginBottom: 25 }}>
            <label style={styles.rightLabel}>اذا كان لديك ما اسم البنك؟</label>
            <select
              value={formData.name_of_the_bank || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  name_of_the_bank: e.target.value,
                })
              }
            >
              <option value="">اختر اسم البنك</option>
              <option value="بنك لبنان والمهجر">بنك لبنان والمهجر</option>
              <option value="بنك عودة">بنك عودة</option>
              <option value="فرنسبنك">فرنسبنك</option>
              <option value="البنك اللبناني الفرنسي">البنك اللبناني الفرنسي</option>
              <option value="بنك البحر المتوسط">بنك البحر المتوسط</option>
              <option value="بنك آخر">بنك آخر</option>
            </select>
          </div>

          {/* Lawsuits */}
          <div className="field" style={{ marginBottom: 10 }}>
            <label style={styles.rightLabel}>
              هل لديك دعاوى قضائية باسمك تجاه بنوك؟ إذا نعم اذكرها:
            </label>
            <textarea
              rows={3}
              value={formData.Lawsuits || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  Lawsuits: e.target.value,
                })
              }
            />
          </div>

        </div>
      </div>
      <hr style={{ border: "1px solid black", height: "1px", backgroundColor: "black", color:"black" }} />
    </div> 
  );
}

const styles = {
  section: {
    
    background: "transparent",
    padding: "25px 30px 20px",  // same as section4
    marginBottom: "50px",       // consistent spacing
    boxSizing: "border-box",
  },
  title: {
    fontSize: "27px",
    marginBottom: "20px",
    fontWeight: "bold",
  },
  grid3: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px",
  },

  label: {
    marginBottom: "6px",
    fontWeight: "600",
  },

  /* FIX: Push content FULLY to RIGHT */
bottomContainer: {
  marginTop: "35px",
  display: "flex",
  justifyContent: "flex-start",
},


  /* FIX: Right column width */
 rightCol: {
  width: "380px",
  marginLeft: "auto",   // THIS PUSHES IT TO THE RIGHT
},


  rightLabel: {
    fontWeight: "600",
    marginBottom: "6px",
    display: "block",
  },

  checkboxCol: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
  },

  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "14px",
  },

  radioCol: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
    marginTop: "6px",
  },

  radioRow: {
    display: "flex",
    gap: "25px",
    marginTop: "6px",
  },

  radioLabel: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "14px",
  },
};
