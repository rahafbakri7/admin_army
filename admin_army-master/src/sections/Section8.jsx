import React from "react";
import Swal from "sweetalert2";

export default function Section8({ cars, setCars, formData, setFormData }) {
  // ADD CAR
  const addCar = () => {
    setCars([...cars, { car_type: "", car_number: "", color: "" }]);
  };

  // REMOVE CAR with confirmation
const removeCar = (index) => {
  Swal.fire({
    title: 'هل تريد ازالة السيارة؟',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'نعم',
    cancelButtonText: 'لا',
    reverseButtons: true,
  }).then((result) => {
    if (result.isConfirmed) {
      setCars(cars.filter((_, i) => i !== index));
      Swal.fire({
        title: 'تمت الازالة!',
        icon: 'success',
        timer: 1000,
        showConfirmButton: false,
      });
    }
  });
};


  // UPDATE CAR
  const updateCar = (index, field, value) => {
    const updated = [...cars];
    updated[index][field] = value;
    setCars(updated);
  };

  return (
    <div className="section8" dir="rtl">
      <h2 className="section-title">8- معلومات خاصة</h2>

      {/* ================= TOP (MATCH SCREENSHOT) ================= */}
      <div className="top-wrap">
        {/* Row 1 */}
        <div className="top-row top-row-1">
          <div className="field">
            <label>الهوايات :</label>
            <input
              type="text"
              value={formData.hobbies || ""}
              onChange={(e) => setFormData({ ...formData, hobbies: e.target.value })}
            />
          </div>

          <div className="field">
            <label>اللغة الأجنبية الممارسة بطلاقة :</label>
            <input
              type="text"
              value={formData.practice_language || ""}
              onChange={(e) =>
                setFormData({ ...formData, practice_language: e.target.value })
              }
            />
          </div>

          <div className="field computer-field">
            <label>الإلمام بالكمبيوتر :</label>
            <div className="computer-box">
              {["جيد جدا", "جيد", "متوسط", "لا إلمام"].map((label) => (
                <label key={label} className="radio-line">
                  <input
                    type="radio"
                    name="computer_skill"
                    value={label}
                    checked={formData.computer === label}
                    onChange={(e) => setFormData({ ...formData, computer: e.target.value })}
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>
        </div>
        <h3 className="sub-title">معلومات السيارات</h3>

      <button className="add-car-btn" onClick={addCar}>
        +  
      </button>

      <div className="cars-wrapper">
        {cars.map((car, index) => (
          <div key={index} className="car-box">
            <div className="car-grid">
              <div className="field">
                <label>نوع السيارة</label>
                <input
                  type="text"
                  value={car.car_type}
                  onChange={(e) => updateCar(index, "car_type", e.target.value)}
                />
              </div>

          <div className="field">
  <label>رقم السيارة</label>
  <input
    type="text"
    inputMode="numeric"
    pattern="[0-9]*"
    value={car.car_number}
    onChange={(e) => {
      const onlyDigits = e.target.value.replace(/\D/g, "");
      updateCar(index, "car_number", onlyDigits);
    }}
  />
</div>


              <div className="field">
                <label>لون السيارة</label>
                <input
                  type="text"
                  value={car.color}
                  onChange={(e) => updateCar(index, "color", e.target.value)}
                />
              </div>
            </div>

            <button className="remove-car-btn" onClick={() => removeCar(index)}>
               -
            </button>
          </div>
        ))}
      </div>
      
<hr className="full-black-line" />
        {/* Row 2 */}
        <div className="top-row top-row-2">
          <div className="field">
            <label>مكان الانتساب :</label>
            <input
              type="text"
              value={formData.affiliation_place || ""}
              onChange={(e) =>
                setFormData({ ...formData, affiliation_place: e.target.value })
              }
            />
          </div>

          <div className="field">
            <label>تاريخ تعبئة الاستمارة :</label>
            <input
              type="date"
              value={formData.date || ""}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            />
          </div>
        </div>

        {/* Row 3 */}
        <div className="top-row top-row-3">
          <div className="field">
            <label>الرتبة و الاسم الكامل لمعبّي الاستمارة :</label>
            <input
              type="text"
              value={formData.fullname || ""}
              onChange={(e) => setFormData({ ...formData, fullname: e.target.value })}
            />
          </div>

         <div className="field">
  <label>رقم الإيصال :</label>
  <input
    type="text"
    inputMode="numeric"
    pattern="[0-9]*"
    value={formData.receiptnumber || ""}
    onChange={(e) => {
      const onlyDigits = e.target.value.replace(/\D/g, "");
      setFormData({ ...formData, receiptnumber: onlyDigits });
    }}
  />
</div>

          <div className="field">
            <label>تاريخ الإيصال :</label>
            <input
              type="date"
              value={formData.receiptdate || ""}
              onChange={(e) =>
                setFormData({ ...formData, receiptdate: e.target.value })
              }
            />
          </div>
        </div>
      </div>

      
      

      {/* ================= CARS SECTION (KEEP SAME) ================= */}
      

      <style>{`
        .section8 {
          background: transparent;
  padding: 1px 30px 20px; /* same as section4 */
  box-sizing: border-box;
        }

        .section-title {
          font-size: 26px;
          font-weight: bold;
          margin-bottom: 18px;
          text-align: right;
        }

        .sub-title {
          font-size: 22px;
          font-weight: bold;
          margin-bottom: 15px;
          text-align: right;
        }

        /* ===== TOP LAYOUT (like screenshot) ===== */
        .top-wrap {
          width: 100%;
        }

        .top-row {
          display: grid;
          gap: 26px;
          align-items: start;
          margin-bottom: 18px;
        }

        /* hobbies (small) + language (medium) + computer radios (list) */
        .top-row-1 {
          grid-template-columns: 190px 320px 220px;
          justify-content: start; /* push group to the right */
        }

        /* place (right) + date (left) */
        .top-row-2 {
          grid-template-columns: 220px 230px;
          justify-content: start;
          margin-top: 10px;
        }

        /* fullname + receipt no + receipt date */
        .top-row-3 {
          grid-template-columns: 320px 220px 220px;
          justify-content: start;
          margin-top: 8px;
        }

        .field {
          display: flex;
          flex-direction: column;
          align-items: stretch;
        }

        .field label {
          font-size: 15px;
          font-weight: 700;
          margin-bottom: 6px;
          text-align: right;
          white-space: nowrap;
        }

        /* INPUTS: match your other sections look */
        .field input,
        .field select,
        .field textarea {
          width: 100%;
          height: 38px;
          padding: 10px 12px;
          border-radius: 12px;
          border: 1.6px solid #000;
          background: #fff;
          font-size: 15px;
          outline: none;
          box-shadow: 0 2px 4px rgba(0,0,0,0.08);
          box-sizing: border-box;
        }

        /* computer radios: small + no input styling */
        .computer-field input {
          height: auto;
          padding: 0;
          border: 0;
          box-shadow: none;
        }

        .computer-box {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-top: 2px;
          align-items: flex-start; /* keep list aligned nicely */
        }

        .radio-line {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          user-select: none;
        }

        .radio-line input[type="radio"] {
          width: 14px;
          height: 14px;
          accent-color: black;
          margin: 0;
          padding: 0;
          background: transparent;
          border: none;
          box-shadow: none;
        }

        .full-black-line {
          width: 100%;
          height: 2px;
          background: black;
          border: none;
          margin: 28px 0;
        }

        /* ====== CARS SECTION (UNCHANGED) ====== */
        .add-car-btn {
          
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

        .cars-wrapper {
          display: flex;
          flex-direction: column;
          gap: 22px;
        }

        .car-box {
          padding: 20px 10px;
          background: transparent;
          border-bottom: 2px solid #000;
        }

        .car-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
          gap: 20px;
        }

        .remove-car-btn {
          background: #d9534f;
          color: white;
          padding: 10px 16px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          margin-top: 15px;
          font-weight: bold;
        }

        @media (max-width: 1100px) {
          .top-row-1,
          .top-row-2,
          .top-row-3 {
            grid-template-columns: 1fr;
            justify-content: stretch;
          }

          .computer-box {
            align-items: flex-start;
          }
        }

        @media (max-width: 768px) {
          .car-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
