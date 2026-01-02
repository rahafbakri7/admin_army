import React from "react";
import Swal from "sweetalert2";
export default function Section3({ formData, setFormData }) {
const isSingle = formData.marital_status === "عازب";

  // Add a new child row
  const addChild = () => {
    const newChild = {
      child_name: "",
      gender: "",
      date_of_birth: "",
      wifename: "",   // اسم الأم
    };

    setFormData({
      ...formData,
      children: [...formData.children, newChild],
      number_child: formData.children.length + 1,
    });
  };

 const removeChild = (index) => {
  Swal.fire({
    title: 'هل تريد ازالة ولد؟',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'نعم',
    cancelButtonText: 'لا',
    reverseButtons: true,
  }).then((result) => {
    if (result.isConfirmed) {
      const updated = [...formData.children];
      updated.splice(index, 1);

      setFormData({
        ...formData,
        children: updated,
        number_child: updated.length,
      });

      Swal.fire({
        title: 'تمت الازالة!',
        icon: 'success',
        timer: 1000,
        showConfirmButton: false,
      });
    }
  });
};
  

  // Update child values
  const updateChild = (index, field, value) => {
    const updated = [...formData.children];
    updated[index][field] = value;

    setFormData({
      ...formData,
      children: updated,
    });
  };

  return (
    <div className="section3" dir="rtl">
      <h2 className="section-title">3- الوضع العائلي</h2>

      {/* TOP SECTION */}
      <div className="top-grid">
        <div className="field">
          <label>الوضع العائلي :</label>
          <select
  value={formData.marital_status}
  onChange={(e) => {
    const value = e.target.value;

    if (value === "عازب") {
      setFormData({
        ...formData,
        marital_status: value,
        children: [],
        number_child: 0,
        number_wife: 0,
      });
    } else {
      setFormData({
        ...formData,
        marital_status: value,
      });
    }
  }}
>

            <option value="">اختر</option>
            <option value="عازب">عازب</option>
            <option value="متزوج">متزوج</option>
            <option value="مطلق">مطلق</option>
            <option value="أرمل">أرمل</option>
          </select>
        </div>

        <div className="field">
  <label>عدد الأولاد:</label>
  <input
    type="number"
    min="0"
    value={formData.number_child}
    readOnly={formData.marital_status === "عازب"}
    onChange={(e) => {
      if (formData.marital_status !== "عازب") {
        setFormData({
          ...formData,
          number_child: e.target.value,
        });
      }
    }}
  />
</div>



        <div className="field">
          <label>عدد الزوجات:</label>
          <input
  type="number"
  min="0"
  value={formData.number_wife}
  readOnly={isSingle}
  onChange={(e) =>
    setFormData({ ...formData, number_wife: e.target.value })
  }
/>

        </div>
      </div>

      {/* CHILDREN LIST */}
      {formData.children.map((child, index) => (
        <div key={index} className="child-row">

          <button className="remove-btn" onClick={() => removeChild(index)}>
            -
          </button>

          <div className="field">
            <label>اسم الولد:</label>
            <input
              type="text"
              value={child.child_name}
              onChange={(e) =>
                updateChild(index, "child_name", e.target.value)
              }
            />
          </div>

          <div className="field">
            <label>الجنس:</label>
            <select
              value={child.gender}
              onChange={(e) =>
                updateChild(index, "gender", e.target.value)
              }
            >
              <option value="">اختر</option>
              <option value="ذكر">ذكر</option>
              <option value="أنثى">أنثى</option>
            </select>
          </div>

          <div className="field">
            <label>تاريخ الولادة:</label>
            <input
              type="date"
              value={child.date_of_birth}
              onChange={(e) =>
                updateChild(index, "date_of_birth", e.target.value)
              }
            />
          </div>

          <div className="field">
            <label>اسم الأم:</label>
            <input
              type="text"
              value={child.wifename}
              onChange={(e) =>
                updateChild(index, "wifename", e.target.value)
              }
            />
          </div>
        </div>
      ))}

      <button
  className="add-btn"
  onClick={addChild}
  disabled={isSingle}
>
  + 
</button>


      <style>{`
      .section3 {
  background: transparent;
  padding: 25px 30px 20px; /* same as section4 */
  box-sizing: border-box;
}



        .section-title {
          font-size: 24px;
          font-weight: bold;
          margin-bottom: 25px;
          text-align: right;
          position: relative;
          
        }

        .top-grid {
          display: grid;
          grid-template-columns: repeat(3, 250px);
          gap: 30px;
          margin-bottom: 40px;
          
        }

        .child-row {
          display: grid;
          grid-template-columns: 40px repeat(4, 220px);
          gap: 20px;
          margin-bottom: 25px;
          align-items: center;
        }

        .field {
          display: flex;
          flex-direction: column;
        }

        .field label {
          margin-bottom: 6px;
          font-weight: 600;
        }
          .add-btn:disabled {
  background: #aaa;
  cursor: not-allowed;
}


        .field input, .field select {
          padding: 10px;
          border-radius: 8px;
          border: 1px solid #aaa;
          background: #fff;
          font-size: 15px;
        }

        .add-btn {
          margin-top: 10px;
          padding: 5px 7px;
          background: transparent;
          color: black;
          border: solid;
          border-color: black;
          border-radius: 8px;
          font-size: 13px;
          cursor: pointer;
        }

        .remove-btn {
          background: red;
          color: white;
          border: none;
          width: 32px;
          height: 32px;
          border-radius: 6px;
          cursor: pointer;
        }
      `}</style>
      <hr style={{ border: "1px solid black", height: "1px", backgroundColor: "black", color:"black" }} />
    </div>
  );
}
