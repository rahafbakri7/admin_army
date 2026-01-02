import React, { useMemo, useEffect, useRef } from "react";

export default function Section4({ formData, setFormData, provinces, judiciary, cities }) {
  const clean = (v) => String(v ?? "").replace(/\s+/g, " ").trim();

  const normalizeGov = (v) => {
    let s = clean(v);
    s = s.replace(/^محافظة\s*/g, "");
    return clean(s);
  };

  // ✅ flags to know if change came from USER (not edit-load)
  const userChangedProvinceRef = useRef(false);
  const userChangedJudRef = useRef(false);

  // ✅ 1) link judiciary to selected governorate (province2)
  const filteredJudiciary = useMemo(() => {
    const gov = clean(formData.province2);
    if (!gov) return judiciary || [];

    const govNorm = normalizeGov(gov);

    return (judiciary || []).filter((j) => {
      const rowGovRaw = clean(j?.Governorate);
      const rowGovNorm = normalizeGov(rowGovRaw);
      return rowGovRaw === gov || rowGovNorm === govNorm;
    });
  }, [judiciary, formData.province2]);

  // ✅ 2) link cities to selected judicature (judicature2)
  const filteredCities = useMemo(() => {
    const jud = clean(formData.judicature2);
    if (!jud) return cities || [];
    return (cities || []).filter((c) => clean(c?.Judiciary) === jud);
  }, [cities, formData.judicature2]);

  // ✅ reset judicature + city ONLY when USER changes governorate
  useEffect(() => {
    if (!userChangedProvinceRef.current) return;
    userChangedProvinceRef.current = false;

    setFormData((prev) => ({
      ...prev,
      judicature2: "",
      city_name: "",
    }));
  }, [formData.province2, setFormData]);

  // ✅ reset city ONLY when USER changes judicature
  useEffect(() => {
    if (!userChangedJudRef.current) return;
    userChangedJudRef.current = false;

    setFormData((prev) => ({
      ...prev,
      city_name: "",
    }));
  }, [formData.judicature2, setFormData]);

  // ✅ fallback option so old city shows in edit mode even if list loads later
  const selectedCity = clean(formData.city_name);
  const cityExistsInOptions = selectedCity
    ? filteredCities.some((c) => clean(c?.city_name) === selectedCity)
    : true;

  return (
    <div className="section4" dir="rtl">
      <h2 className="section-title">4- عنوان السكن الحالي</h2>

      <div className="s4-grid">
        {/* Row 1 */}
        <div className="field">
          <label>المحافظة:</label>
          <select
            value={formData.province2 || ""}
            onChange={(e) => {
              userChangedProvinceRef.current = true; // ✅ user change
              setFormData((prev) => ({ ...prev, province2: e.target.value }));
            }}
          >
            <option value="">اختر المحافظة</option>
            {(provinces || []).map((item, index) => (
              <option key={item?.id ?? index} value={item.Governorate}>
                {item.Governorate}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>القضاء:</label>
          <select
            value={formData.judicature2 || ""}
            onChange={(e) => {
              userChangedJudRef.current = true; // ✅ user change
              setFormData((prev) => ({ ...prev, judicature2: e.target.value }));
            }}
            disabled={!clean(formData.province2)}
          >
            <option value="">
              {!clean(formData.province2) ? "اختر المحافظة أولاً" : "اختر القضاء"}
            </option>
            {filteredJudiciary.map((item, index) => (
              <option key={item?.id ?? index} value={item.Judiciary}>
                {item.Judiciary}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>البلدة:</label>
          <select
            value={formData.city_name || ""}
            onChange={(e) => setFormData((prev) => ({ ...prev, city_name: e.target.value }))}
            disabled={!clean(formData.judicature2)}
          >
            <option value="">
              {!clean(formData.judicature2) ? "اختر القضاء أولاً" : "اختر البلدة"}
            </option>

            {/* ✅ show saved city in edit mode even if not in list yet */}
            {selectedCity && !cityExistsInOptions && (
              <option value={selectedCity}>{selectedCity}</option>
            )}

            {filteredCities.map((item, index) => (
              <option key={item?.id ?? index} value={item.city_name}>
                {item.city_name}
              </option>
            ))}
          </select>
        </div>

        {/* Row 2 */}
        <div className="field">
          <label>اسم الشارع:</label>
          <input
            type="text"
            value={formData.street_name || ""}
            onChange={(e) => setFormData((prev) => ({ ...prev, street_name: e.target.value }))}
          />
        </div>

  <div className="field">
  <label>هاتف المحمول:</label>
  <input
    type="text"
    inputMode="numeric"
    pattern="[0-9]*"
    value={formData.telephone || ""}
    onChange={(e) => {
      const onlyDigits = e.target.value.replace(/\D/g, "");
      setFormData((prev) => ({ ...prev, telephone: onlyDigits }));
    }}
  />
</div>

     <div className="field">
  <label>الخط الارضي:</label>
  <input
    type="text"
    inputMode="numeric"
    pattern="[0-9]*"
    value={formData.land_line || ""}
    onChange={(e) => {
      const onlyDigits = e.target.value.replace(/\D/g, "");
      setFormData((prev) => ({ ...prev, land_line: onlyDigits }));
    }}
  />
</div>
        {/* Row 3 */}
        <div className="field">
          <label>اسم شخص للطوارئ:</label>
          <input
            type="text"
            value={formData.name_emergency_person || ""}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, name_emergency_person: e.target.value }))
            }
          />
        </div>

<div className="field ">
  <label>رقم الهاتف لهذا الشخص:</label>
  <input
    type="text"
    inputMode="numeric"
    pattern="[0-9]*"
    value={formData.emergency_phone || ""}
    onChange={(e) => {
      const onlyDigits = e.target.value.replace(/\D/g, "");
      setFormData((prev) => ({ ...prev, emergency_phone: onlyDigits }));
    }}
  />
</div>
      </div>

      <style>{`
        .section4{
          background: transparent;
          padding: 25px 30px 20px;
          box-sizing: border-box;
        }

        .section-title{
          font-size: 30px;
          font-weight: 800;
          margin: 0 0 18px 0;
          text-align: right;
          color: #000;
        }

        .s4-grid{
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

        .wide-center{
          grid-column: span 1;
        }

        .wide-center:nth-last-child(2){
          grid-column: 2 / 3;
        }
        .wide-center:nth-last-child(1){
          grid-column: 3 / 4;
        }

        @media (max-width: 1100px){
          .section4{ padding: 20px 20px; }
          .s4-grid{ grid-template-columns: 1fr; }
          .wide-center:nth-last-child(2),
          .wide-center:nth-last-child(1){
            grid-column: auto;
          }
        }
      `}</style>

      <hr style={{ border: "1px solid black", height: "1px", backgroundColor: "black", color:"black" }} />
    </div>
  );
}
