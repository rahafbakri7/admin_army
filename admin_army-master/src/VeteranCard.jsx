import {API} from "./apiConfig.js";
import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import Swal from "sweetalert2";

export default function VeteranCard() {
  const { id } = useParams();

  const [card, setCard] = useState(null);

  const [showManualPrint, setShowManualPrint] = useState(false);
  const [assetsReady, setAssetsReady] = useState(false);
  const [photoRendered, setPhotoRendered] = useState(false);

  const printedOnceRef = useRef(false);
  const afterPrintFiredRef = useRef(false);

  const shouldAutoPrint =
    new URLSearchParams(window.location.search).get("autoprint") === "1";

  // Small helper: wait
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // ✅ close swal completely, then wait a bit so it won't appear in print
  const closeSwalBeforePrint = async () => {
    try {
      Swal.close();
    } catch {}
    // give time for swal DOM/animation to disappear
    await sleep(120);
    // extra frame to ensure repaint
    await new Promise((resolve) => requestAnimationFrame(() => resolve()));
  };

  // Fetch data
  useEffect(() => {
    if (!id) return;

    fetch(`${API.get_MilitaryById}?id=${id}`)
      .then((res) => res.json())
      .then((response) => {
        if (response.success) setCard(response.data);
      })
      .catch((err) => console.error("Fetch error:", err));
  }, [id]);

  // ✅ Ask user if card printed before
  const confirmReprintIfNeeded = async () => {
    if (!card) return false;

    const printedFlag = String(card.printcard ?? "").trim();
    const wasPrintedBefore = printedFlag === "1";
    if (!wasPrintedBefore) return true;

    const res = await Swal.fire({
      title: "تنبيه",
      text: "هذه البطاقة تم طباعتها سابقاً. هل تريد طباعتها مرة أخرى؟",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "نعم، اطبع",
      cancelButtonText: "لا",
      confirmButtonColor: "#003366",
      cancelButtonColor: "#d33",
      allowOutsideClick: false,
      allowEscapeKey: false,
    });

    // make sure swal is fully gone before continuing
    if (res.isConfirmed) {
      await closeSwalBeforePrint();
      return true;
    }

    await closeSwalBeforePrint();
    return false;
  };

  // ✅ preload important images before print
  useEffect(() => {
    if (!card) return;

    const photoURL = `${API.UPLOAD}${card.photo}`;
    const assets = [photoURL, "/shield.png", "/flag.png", "/s1.png", "/s2.png"];

    let cancelled = false;

    const loadImg = (url) =>
      new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(true);
        img.onerror = () => resolve(false);
        img.src = url;
      });

    (async () => {
      try {
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
      } catch {}

      const timeoutMs = 2500;
      const preloadPromise = Promise.all(assets.map(loadImg));
      const timeoutPromise = new Promise((resolve) =>
        setTimeout(() => resolve("timeout"), timeoutMs)
      );

      await Promise.race([preloadPromise, timeoutPromise]);

      if (!cancelled) setAssetsReady(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [card]);

  // ✅ After print dialog closes -> ask printed? -> update
  useEffect(() => {
    if (!id) return;

    const onAfterPrint = async () => {
      afterPrintFiredRef.current = true;

      const result = await Swal.fire({
        title: "هل تم طباعة البطاقة؟",
        text: "اختر نعم إذا تمت الطباعة بنجاح",
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "نعم",
        cancelButtonText: "لا",
        confirmButtonColor: "#1b8f34",
        cancelButtonColor: "#d33",
        allowOutsideClick: false,
        allowEscapeKey: false,
      });

      if (!result.isConfirmed) return;

      const fd = new FormData();
      fd.append("id", id);

      try {
        await fetch(API.card, {
          method: "POST",
          body: fd,
        });
      } catch (err) {
        console.error("Failed to mark card as printed:", err);
      }

      window.close();
    };

    window.addEventListener("afterprint", onAfterPrint);
    return () => window.removeEventListener("afterprint", onAfterPrint);
  }, [id]);

  // ✅ Manual print
  const handleManualPrint = async () => {
    const ok = await confirmReprintIfNeeded();
    if (!ok) {
      window.close(); // or just return;
      return;
    }

    // ensure swal not printed even if something re-opened
    await closeSwalBeforePrint();

    // print after 2 frames (more stable)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.print();
      });
    });
  };

  // ✅ Auto print when ready
  useEffect(() => {
    if (!shouldAutoPrint) return;
    if (!id || !card) return;
    if (!assetsReady) return;
    if (!photoRendered) return;
    if (printedOnceRef.current) return;

    printedOnceRef.current = true;

    (async () => {
      const ok = await confirmReprintIfNeeded();
      if (!ok) {
        window.close();
        return;
      }

      await closeSwalBeforePrint();

      // print after 2 frames (prevents swal snapshot)
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.print();
        });
      });

      // if afterprint doesn't fire (some browsers), show manual print button
      setTimeout(() => {
        if (!afterPrintFiredRef.current) setShowManualPrint(true);
      }, 1400);
    })();
  }, [shouldAutoPrint, id, card, assetsReady, photoRendered]);

  if (!card) return <h2 style={{ textAlign: "center" }}>Loading...</h2>;

  const fullName = `${card.Name || ""} ${card.father_name || ""} ${card.surname || ""}`.trim();
  const birthYear = card.date_of_birth ? new Date(card.date_of_birth).getFullYear() : "";
  const photoURL = `${API.UPLOAD}${card.photo}`;

  return (
    <div className="print-background">
      {shouldAutoPrint && (!assetsReady || !photoRendered) && (
        <div style={{ position: "fixed", top: 10, right: 10, zIndex: 9999 }}>
          جاري تحميل الصور...
        </div>
      )}

      {showManualPrint && (
        <div style={{ position: "fixed", top: 10, left: 10, zIndex: 9999 }}>
          <button
            onClick={handleManualPrint}
            style={{
              padding: "10px 14px",
              background: "#003366",
              color: "#fff",
              border: "none",
              cursor: "pointer",
              fontFamily: "Tajawal, Arial",
            }}
          >
            اضغط للطباعة
          </button>
        </div>
      )}

      <div className="card-container">
        <img
          src={photoURL}
          className="photo-box"
          alt="person"
          onLoad={() => setPhotoRendered(true)}
          onError={() => setPhotoRendered(true)}
        />

        <div className="flag-box" />

        <h2 className="title-text" id="bbi">
          رابطة قدماء القوى المسلحة
          <br />
          اللبنانية
        </h2>

        <div className="number-row" dir="rtl">
          <span className="blue-label">رقم :</span>
          <span className="big-number">{card.military_affiliation_number}</span>
        </div>

        <div className="main-area" dir="rtl">
          <div className="right-col">
            <div className="line">
              <span className="blue-label">الإسم و الشهرة:</span>
              <span className="value-text">{fullName}</span>
            </div>

            <div className="line">
              <span className="blue-label">السلك:</span>
              <span className="value-text">{card.wire}</span>
            </div>

            <div className="line">
              <span className="blue-label">الرتبة:</span>
              <span className="value-text">{card.Rank_at_the_end_of_service} متقاعد</span>
            </div>

            <div className="line">
              <span className="blue-label">تاريخ و محل الولادة:</span>
              <span className="value-text">
                {card.place_of_birth} {birthYear}
              </span>
            </div>

            <div className="line">
              <span className="blue-label">رقم سجل النفوس:</span>
              <span className="value-text">{card.souls_registry}</span>
            </div>
          </div>

          <div className="left-col">
            <div className="line blood-line">
              <span className="blue-label">فئة الدم:</span>
              <span className="blood">{card.blood_type}</span>
            </div>

            <div className="line date-line">
              <span className="beirut-blue">بيروت</span>
              <span className="blue-label"> في :</span>
              <span className="value-text">{card.date}</span>
            </div>
          </div>
        </div>

        <div className="signatures" dir="rtl">
          <div className="sig-block sig-right">
            أمين اللجنة الادارية
            <img src="/s1.png" className="sig-img sig1" alt="signature1" />
          </div>

          <div className="sig-block sig-left">
            رئيس الهيئة التنفيذية
            <img src="/s2.png" className="sig-img sig2" alt="signature2" />
          </div>
        </div>
      </div>

      <style>{`
        :root{
          --blue:#1E4ED8;
          --border:#a6a1a1;
          --sig:#A94438;
        }

        .print-background{
          background: none !important;
          padding: 10px;
          display: flex;
          justify-content: center;
        }

        .card-container{
          width: 650px;
          height: 500px;
          max-width: 650px;
          background: #fff;
          border: 2px solid var(--border);
          box-sizing: border-box;
          overflow: hidden;
          position: relative;

          background-image: url('/shield.png');
          background-repeat: no-repeat;
          background-size: 63%;
          background-position: center 22px;

          font-family: Tajawal, Arial, sans-serif;
        }

        .photo-box{
          position: absolute;
          top: 18px;
          left: 18px;
          width: 120px;
          height: 150px;
          border: 1px solid #9b9b9b;
          object-fit: cover;
          background: #fff;
        }

        .flag-box{
          position: absolute;
          top: 10px;
          right: 10px;
          width: 160px;
          height: 160px;
          background-image: url('/flag.png');
          background-repeat: no-repeat;
          background-size: contain;
          background-position: top right;
          pointer-events: none;
        }

        #bbi{
          position: absolute;
          top: 18px;
          left: 50%;
          transform: translateX(-50%);
          width: 360px;
          text-align: center;
          margin: 0;
          font-size: 22px;
          font-weight: 900;
          line-height: 1.15;
          color: #111;
        }

        .number-row{
          position: absolute;
          top: 135px;
          left: 50%;
          transform: translateX(-58%);
          display: flex;
          align-items: baseline;
          gap: 8px;
          z-index: 5;
          white-space: nowrap;
        }

        .blue-label{
          color: var(--blue);
          font-weight: 900;
          font-size: 20px;
        }

        .big-number{
          color: #111;
          font-weight: 900;
          font-size: 30px;
        }

        .value-text{
          color:#111;
          font-weight: 900;
          font-size: 20px;
          margin-right: 6px;
        }

        .blood{
          color: #e10000;
          font-weight: 900;
          font-size: 20px;
          margin-right: 6px;
        }

        .beirut-blue{
          color: var(--blue);
          font-weight: 900;
          font-size: 22px;
          margin-left: 6px;
        }

        .main-area{
          position: absolute;
          top: 185px;
          left: 16px;
          right: 16px;
          display: flex;
          gap: 18px;
          z-index: 5;
        }

        .right-col{
          flex: 1.25;
          text-align: right;
        }

        .left-col{
          flex: 0.75;
          text-align: left;
          padding-top: 92px;
        }

        .line{
          margin-bottom: 14px;
          line-height: 1.35;
        }

        .blood-line{
          margin-bottom: 18px;
        }

        .signatures{
          position: absolute;
          left: 16px;
          right: 16px;
          bottom: 18px;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          z-index: 5;
        }

        .sig-block{
          color: var(--sig);
          font-weight: 900;
          font-size: 16px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .sig-right{ text-align: right; }
        .sig-left{ text-align: left; }

        .sig-img{ display: block; height: auto; }
        .sig1{ width: 120px; }
        .sig2{ width: 80px; }

        /* ✅ CRITICAL: never print sweetalert */
        @media print{
          *{
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body{ margin:0; }
          .print-background{ padding:0; }

          .swal2-container,
          .swal2-popup,
          .swal2-backdrop-show{
            display:none !important;
            visibility:hidden !important;
            opacity:0 !important;
          }
        }
      `}</style> 
    </div>
  );
}
