// preview.js
/* ==========================================================================
   js/preview.js - Live HTML Preview Generator (Guaranteed Field Capture)
   ========================================================================== */

function updatePreview() {
  try {
    var container = document.getElementById("reportPreview");
    var expanded = document.getElementById("expandedPreview");
    if (!container) return;

    var html = buildReportHtml();
    container.innerHTML = html;
    if (expanded) expanded.innerHTML = html;
  } catch (err) {
    console.error("Error generating Live Preview:", err);
    var container = document.getElementById("reportPreview");
    if (container) {
      container.innerHTML = '<div style="color:#dc2626; padding:15px; background:#fee2e2; border:1px solid #f87171; border-radius:6px;">' +
        '<strong>Preview Error:</strong> ' + (err && err.message ? err.message : err) +
        '<br/><small>Check browser Console (F12) for details.</small></div>';
    }
  }
}

function safeVal(id) {
  try {
    var el = document.getElementById(id);
    return el ? el.value.trim() : "";
  } catch (e) {
    return "";
  }
}

function buildReportHtml() {
  var s = typeof appSettings !== "undefined" ? appSettings : {};

  // Direct DOM retrieval to prevent missing fields or stale state
  var name = safeVal("patientName");
  var age = safeVal("patientAge");
  var sex = safeVal("patientSex");
  var address = safeVal("patientAddress");
  var number = safeVal("patientNumber");
  var date = safeVal("examDate");
  var referring = safeVal("referringClinician");
  var indication = safeVal("clinicalIndication");
  var contact = safeVal("contactNumber");
  var examType = typeof currentExamType !== "undefined" && currentExamType ? currentExamType : safeVal("examTypeDisplay");
  var tech = safeVal("examTechnique");
  var technique = tech === "Other" ? safeVal("customTechnique") : tech;

  var findings = safeVal("findingsText");
  var conclusion = safeVal("conclusionText");
  var clinicianName = safeVal("clinicianName");
  var reportDT = safeVal("reportDateTime");
  var signature = safeVal("signatureText");

  // Logo fallback chain
  var logoSrc = "assets/logo.png";
  if (s && s.logoDataUrl) {
    logoSrc = s.logoDataUrl;
  } else if (typeof defaultLogoDataUrl !== "undefined" && defaultLogoDataUrl) {
    logoSrc = defaultLogoDataUrl;
  } else {
    try {
      var headerImg = document.getElementById("headerLogo");
      if (headerImg && headerImg.src) logoSrc = headerImg.src;
    } catch (e) {}
  }

  var imgs = [];
  try {
    if (typeof appState !== "undefined" && appState.images && Array.isArray(appState.images)) {
      imgs = appState.images.filter(Boolean);
    }
  } catch (e) {}

  var html = `
    <div class="report-header" style="text-align:center; margin-bottom:12px;">
      <img class="report-logo" src="${logoSrc}" alt="Facility Logo" style="display:block; width:64px; height:64px; object-fit:contain; margin:0 auto 6px auto;" />
      <div style="font-size:1.1rem; font-weight:bold; color:#1e3a8a;">${s.facilityName || 'ALPHA HEALTH CENTRE III'}</div>
      <div style="font-size:0.8rem; color:#6b7280;">${s.address || ''}</div>
      <div style="font-size:0.8rem; color:#6b7280;">Tel: ${s.phone || ''} | Email: ${s.email || ''}</div>
      <div style="font-size:1rem; font-weight:bold; color:#1e3a8a; margin-top:6px;">ULTRASOUND SCAN REPORT</div>
      <div style="font-size:0.8rem; font-weight:bold; color:#0d9488;">SONOGRAPHIC EXAMINATION</div>
    </div>
    <hr style="border:none; border-top:1px solid #0d9488; margin:8px 0 12px 0;" />

    <div style="font-size:0.85rem; font-weight:bold; color:#1e3a8a; border-bottom:1px solid #0d9488; padding-bottom:2px; margin-bottom:6px;">PATIENT & EXAMINATION DETAILS</div>
    <table style="width:100%; border-collapse:collapse; font-size:0.85rem; margin-bottom:10px;">
      <tr>
        <td style="font-weight:bold; color:#1e3a8a; width:22%; padding:2px 0;">Patient name</td><td style="width:28%; padding:2px 0;">${name}</td>
        <td style="font-weight:bold; color:#1e3a8a; width:22%; padding:2px 0;">Age / Sex</td><td style="width:28%; padding:2px 0;">${(age ? age : '') + (sex ? ' / ' + sex : '')}</td>
      </tr>
      <tr>
        <td style="font-weight:bold; color:#1e3a8a; padding:2px 0;">OPD / Patient No</td><td style="padding:2px 0;">${number}</td>
        <td style="font-weight:bold; color:#1e3a8a; padding:2px 0;">Examination date</td><td style="padding:2px 0;">${date}</td>
      </tr>
      <tr>
        <td style="font-weight:bold; color:#1e3a8a; padding:2px 0;">Examination type</td><td style="padding:2px 0;">${examType ? examType.toUpperCase() + ' USS' : ''}</td>
        <td style="font-weight:bold; color:#1e3a8a; padding:2px 0;">Technique</td><td style="padding:2px 0;">${technique}</td>
      </tr>
      <tr>
        <td style="font-weight:bold; color:#1e3a8a; padding:2px 0;">Referring clinician</td><td style="padding:2px 0;">${referring}</td>
        <td style="font-weight:bold; color:#1e3a8a; padding:2px 0;">Contact number</td><td style="padding:2px 0;">${contact}</td>
      </tr>
    </table>

    <div style="font-size:0.85rem; font-weight:bold; color:#1e3a8a; border-bottom:1px solid #0d9488; padding-bottom:2px; margin:10px 0 6px 0;">CLINICAL INFORMATION</div>
    <div style="font-size:0.85rem; margin-bottom:10px;"><strong>Clinical indication:</strong> ${indication || 'N/A'}</div>

    <div style="font-size:0.85rem; font-weight:bold; color:#1e3a8a; border-bottom:1px solid #0d9488; padding-bottom:2px; margin:10px 0 6px 0;">ULTRASOUND FINDINGS</div>
    <div style="font-size:0.85rem; white-space:pre-wrap; margin-bottom:10px;">${findings || 'No findings recorded.'}</div>

    ${buildPreviewMeasurementsHtml(examType)}

    ${imgs.length > 0 ? `
      <div style="font-size:0.85rem; font-weight:bold; color:#1e3a8a; border-bottom:1px solid #0d9488; padding-bottom:2px; margin:10px 0 6px 0;">ULTRASOUND IMAGES</div>
      <div style="display:flex; gap:8px; margin-bottom:10px;">
        ${imgs.map(function(img, i) {
          return `
            <div style="flex:1; text-align:center;">
              <img src="${img.dataUrl}" style="max-width:100%; height:auto; border:1px solid #d1d5db; border-radius:4px;" />
              <div style="font-size:0.75rem; color:#6b7280; margin-top:2px;">${img.description || 'IMAGE ' + (i + 1)}</div>
            </div>
          `;
        }).join('')}
      </div>
    ` : ''}

    <div style="font-size:0.85rem; font-weight:bold; color:#1e3a8a; border-bottom:1px solid #0d9488; padding-bottom:2px; margin:10px 0 6px 0;">CONCLUSION</div>
    <div style="font-size:0.85rem; white-space:pre-wrap; margin-bottom:10px;">${conclusion || 'N/A'}</div>

    <div style="font-size:0.85rem; font-weight:bold; color:#1e3a8a; border-bottom:1px solid #0d9488; padding-bottom:2px; margin:10px 0 6px 0;">REPORTING CLINICIAN</div>
    <div style="font-size:0.85rem; margin-bottom:10px;">
      <div><strong>Name:</strong> ${clinicianName || ''}</div>
      <div><strong>Date & time:</strong> ${reportDT || ''}</div>
      ${signature ? `<div><strong>Signature:</strong> ${signature}</div>` : ''}
    </div>

    <div style="font-size:0.75rem; color:#6b7280; margin-top:12px; border-top:1px solid #e5e7eb; padding-top:4px;">
      Disclaimer: This report is based on the sonographic findings obtained during the examination. All measurements and interpretations should be considered in conjunction with clinical presentation.
    </div>

    <div style="font-size:0.75rem; color:#6b7280; text-align:center; margin-top:8px;">
      ${s.facilityName || 'Alpha Health Centre III'} - Ultrasound Reporting System | Page 1 of 1
    </div>
  `;

  return html;
}

function buildPreviewMeasurementsHtml(examType) {
  if (!examType) return '';

  try {
    if (examType === "obstetric" && typeof getObstetricData === "function") {
      var d = getObstetricData();
      if (!d) return '';
      return `
        <div style="font-size:0.85rem; font-weight:bold; color:#1e3a8a; border-bottom:1px solid #0d9488; padding-bottom:2px; margin:10px 0 6px 0;">RELEVANT STRUCTURED EXAMINATION MEASUREMENTS</div>
        <table style="width:100%; border-collapse:collapse; font-size:0.8rem; margin-bottom:10px;">
          <thead>
            <tr style="background:#eaf2fb; color:#1e3a8a;">
              <th style="text-align:left; padding:3px;">Parameter</th>
              <th style="text-align:left; padding:3px;">Measurement</th>
              <th style="text-align:left; padding:3px;">Unit</th>
            </tr>
          </thead>
          <tbody>
            ${(d.measurementDefs || []).map(function(m) {
              return `<tr><td style="padding:2px 3px;">${m.label}</td><td style="padding:2px 3px;">${d.measurements[m.key] || '-'}</td><td style="padding:2px 3px;">${m.unit}</td></tr>`;
            }).join('')}
          </tbody>
        </table>
      `;
    } else if (examType === "pelvic" && typeof getPelvicData === "function") {
      var pd = getPelvicData();
      if (!pd) return '';

      var html = `<div style="font-size:0.85rem; font-weight:bold; color:#1e3a8a; border-bottom:1px solid #0d9488; padding-bottom:2px; margin:10px 0 6px 0;">RELEVANT STRUCTURED EXAMINATION MEASUREMENTS</div>`;

      var sections = pd.isMale ? [
        { title: "Urinary Bladder Assessment", obj: pd.bladder },
        { title: "Prostate Gland", obj: pd.prostate },
        { title: "Seminal Vesicles & Pelvic Cavity", obj: pd.seminalVesicles }
      ] : [
        { title: "Uterus", obj: pd.uterus },
        { title: "Right Ovary", obj: pd.rightOvary },
        { title: "Left Ovary", obj: pd.leftOvary },
        { title: "Adnexa", obj: pd.adnexa },
        { title: "Urinary Bladder Assessment", obj: pd.bladder },
        { title: "Pouch of Douglas", obj: pd.pod }
      ];

      sections.forEach(function(sec) {
        var rows = [];
        for (var k in sec.obj) {
          if (sec.obj[k]) rows.push(`<tr><td style="font-weight:bold; color:#1e3a8a; width:40%; padding:2px 0;">${k}</td><td style="padding:2px 0;">${sec.obj[k]}</td></tr>`);
        }
        if (rows.length > 0) {
          html += `<div style="font-weight:bold; color:#1e3a8a; font-size:0.8rem; margin-top:4px;">${sec.title}</div><table style="width:100%; border-collapse:collapse; font-size:0.8rem; margin-bottom:6px;">${rows.join('')}</table>`;
        }
      });

      if (pd.additional) {
        html += `<div style="font-weight:bold; color:#1e3a8a; font-size:0.8rem; margin-top:4px;">Additional Findings</div><div style="font-size:0.8rem; margin-bottom:6px;">${pd.additional}</div>`;
      }
      return html;
    } else if (examType === "abdominal" && typeof getAbdominalData === "function") {
      var ad = getAbdominalData();
      if (!ad) return '';

      var html = `<div style="font-size:0.85rem; font-weight:bold; color:#1e3a8a; border-bottom:1px solid #0d9488; padding-bottom:2px; margin:10px 0 6px 0;">RELEVANT STRUCTURED EXAMINATION MEASUREMENTS</div>`;
      var aSecs = [
        { title: "Liver", obj: ad.liver },
        { title: "Gallbladder", obj: ad.gallbladder },
        { title: "Common Bile Duct", obj: ad.cbd },
        { title: "Pancreas", obj: ad.pancreas },
        { title: "Spleen", obj: ad.spleen },
        { title: "Right Kidney", obj: ad.rightKidney },
        { title: "Left Kidney", obj: ad.leftKidney },
        { title: "Urinary Bladder", obj: ad.bladder }
      ];

      aSecs.forEach(function(sec) {
        var rows = [];
        for (var k in sec.obj) {
          if (sec.obj[k]) rows.push(`<tr><td style="font-weight:bold; color:#1e3a8a; width:40%; padding:2px 0;">${k}</td><td style="padding:2px 0;">${sec.obj[k]}</td></tr>`);
        }
        if (rows.length > 0) {
          html += `<div style="font-weight:bold; color:#1e3a8a; font-size:0.8rem; margin-top:4px;">${sec.title}</div><table style="width:100%; border-collapse:collapse; font-size:0.8rem; margin-bottom:6px;">${rows.join('')}</table>`;
        }
      });
      return html;
    }
  } catch (e) {
    console.warn("Could not parse measurement data for preview:", e);
  }
  return '';
}