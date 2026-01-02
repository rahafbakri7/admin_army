import React from "react";

export default function Section7({ formData, setFormData }) {

  // Toggle checkbox values inside an array-like string
  const handleCheckbox = (field, value) => {
    let current = formData[field] ? formData[field].split(",") : [];

    if (current.includes(value)) {
      current = current.filter((item) => item !== value);
    } else {
      current.push(value);
    }

    setFormData({ ...formData, [field]: current.join(",") });
  };

  return (
    <div style={styles.section} dir="rtl">
      <h2 style={styles.title}>7- معلومات صحية وإجتماعية</h2>

      <div style={styles.container}>

        {/* LEFT SIDE - Relatives */}
        <div style={styles.box}>
          <h3 style={styles.subtitle}>الأقارب على العاتق :</h3>

          {["أب", "أم", "أولاد", "إخوة", "غير ذلك"].map((item) => (
            <label key={item} style={styles.row}>
              <input
                type="checkbox"
                checked={
                  formData.Relatives_on_the_shoulder?.includes(item) || false
                }
                onChange={() =>
                  handleCheckbox("Relatives_on_the_shoulder", item)
                }
              />
              {item}
            </label>
          ))}
        </div>

        {/* RIGHT SIDE - Health Status */}
        <div style={styles.box}>
          <h3 style={styles.subtitle}>الوضع الصحي:</h3>

          {[
            "جيد",
            "مقبول",
            "أعاني من أمراض مزمنة",
            "أعاني من إعاقة",
            "غير ذلك",
          ].map((item) => (
            <label key={item} style={styles.row}>
              <input
                type="radio"
                name="health_status"
                value={item}
                checked={formData.health_status === item}
                onChange={(e) =>
                  setFormData({ ...formData, health_status: e.target.value })
                }
              />
              {item}
            </label>
          ))}
        </div>

        {/* Bottom Social Situations */}
        <div style={styles.fullBox}>
          <h3 style={styles.subtitle}>الحالات الاجتماعية لمن هم على العاتق :</h3>

          {["رضيع", "إعاقة", "مدارس", "جامعات", "غير ذلك","أستفيد من دعم اجتماعي"].map((item) => (
            <label key={item} style={styles.row}>
              <input
                type="checkbox"
                checked={
                  formData.social_situations?.includes(item) || false
                }
                onChange={() =>
                  handleCheckbox("social_situations", item)
                }
              />
              {item}
            </label>
          ))}
        </div>

      </div> 
    <hr style={{ border: "1px solid black", height: "1px", backgroundColor: "black", color:"black" }} />


    </div>
  );  
}

/* =========== STYLES =========== */

const styles = {
  section: {
    background: "transparent",
    padding: "1px 30px 20px",  // same as section4
    marginBottom: "50px",       // consistent spacing
    boxSizing: "border-box",
  }, 
  title: {
    fontSize: "24px",
    fontWeight: "bold",
    marginBottom: "20px",
  }, 

  container: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "30px",
  },
  box: {
    background: "transparent",
    padding: "15px",
    borderRadius: "10px",
  },
  fullBox: {
    gridColumn: "span 2",
    background: "transparent",
    padding: "15px",
    borderRadius: "10px",
    marginTop: "10px",
  },
  subtitle: {
    fontSize: "18px",
    marginBottom: "10px",
    fontWeight: "600",
  },
  row: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "10px",
    fontSize: "16px",
  },
  
};
