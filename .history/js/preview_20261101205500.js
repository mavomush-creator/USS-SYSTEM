// preview.js
function updatePreview() {
  var container = document.getElementById("reportPreview");
  if (!container) return;
  var html = buildReportHtml();
  container.innerHTML = html;
  var exp = document.getElementById("expandedPreview");
  if (exp && document.getElementById("previewModal").classList.contains("open")) exp.innerHTML = html;
}

function expandPreview() {
  var modal = document.getElementById("previewModal");
  var exp = document.getElementById("expandedPreview");
  exp.innerHTML = buildReportHtml();
  modal.classList.add("open");
}

function buildReportHtml() {
  var s = appSettings;
  var p = getPatientData();
  var findings = val("findingsText");
  var conclusion = val("conclusionText");
  var clinicianName = val("clinicianName");
  var designation = val("clinicianDesignation");
  var reportDT = val("reportDateTime");
  var signature = val("signatureText");
  var logoSrc = s.logoDataUrl ? s.logoDataUrl : "assets/logo.png";

  var html = "";
  html += '<div class="report-header">';
  html += '<img src="' + logoSrc + '" class="report-logo" alt="logo" />';
  html += '<p class="report-facility">' + escapeHtml(s.facilityName) + '</p>';
  html += '<p class="report-address">' + escapeHtml(s.address) + '</p>';
  html += '<p class="report-contact">Tel: ' + escapeHtml(s.phone) + ' | Email: ' + escapeHtml(s.email) + '</p>';
  html += '<p class="report-title">ULTRASOUND SCAN REPORT</p>';
  html += '<p class="report-subtitle">SONOGRAPHIC EXAMINATION</p>';
  html += '<hr class="report-divider" />';
  html += '</div>';

  html += '<p class="report-section-title">PATIENT &amp; EXAMINATION DETAILS</p>';
  html += '<table class="report-kv">';
  var kv = [];
  kv.push(["Patient name", p.name]);
  kv.push(["Age", p.age]);
  kv.push(["Sex", p.sex]);
  kv.push(["Address", p.address]);
  kv.push(["Patient / OPD number", p.number]);
  kv.push(["Examination date", p.date]);
  kv.push(["Referring clinician", p.referring]);
  kv.push(["Examination type", p.examType ? p.examType.toUpperCase() + " USS" : ""]);
  kv.push(["Examination technique", p.technique]);
  kv.push(["Next of kin", p.nextOfKin]);
  kv.push(["Contact number", p.contact]);
  for (var i = 0; i < kv.length; i++) {
    html += '<tr><td class="kv-label">' + escapeHtml(kv[i][0]) + '</td><td class="kv-value">' + escapeHtml(kv[i][1]) + '</td></tr>';
  }
  html += '</table>';

  html += '<p class="report-section-title">CLINICAL INFORMATION</p>';
  html += '<p class="report-text"><strong>Clinical indication:</strong> ' + escapeHtml(p.indication) + '</p>';

  html += '<p class="report-section-title">ULTRASOUND FINDINGS</p>';
  html += '<p class="report-text">' + escapeHtml(findings) + '</p>';

  var measHtml = buildMeasurementsHtml(p.examType);
  if (measHtml) {
    html += '<p class="report-section-title">RELEVANT STRUCTURED EXAMINATION MEASUREMENTS</p>';
    html += measHtml;
  }

  var imgs = appState.images.filter(function (x) { return x; });
  if (imgs.length > 0) {
    html += '<p class="report-section-title">ULTRASOUND IMAGES</p>';
    html += '<div class="report-images">';
    for (var j = 0; j < imgs.length; j++) {
      var sc = getImageSizeScale(imgs[j].size);
      var w = Math.round(sc * 100);
      html += '<div class="img-col" style="flex:' + w + ';"><img src="' + imgs[j].dataUrl + '" style="width:100%;" alt="img" />';
      html += '<p class="img-caption">' + escapeHtml(imgs[j].description || ("IMAGE " + (j + 1))) + '</p></div>';
    }
    html += '</div>';
  }

  html += '<p class="report-section-title">CONCLUSION</p>';
  html += '<p class="report-text">' + escapeHtml(conclusion) + '</p>';

  html += '<p class="report-section-title">REPORTING CLINICIAN</p>';
  html += '<div class="clinician-block">';
  html += '<p><strong>Name:</strong> ' + escapeHtml(clinicianName) + '</p>';
  html += '<p><strong>Date &amp; time:</strong> ' + escapeHtml(reportDT) + '</p>';
  if (signature) html += '<p><strong>Signature:</strong> ' + escapeHtml(signature) + '</p>';
  html += '</div>';

  html += '<p class="disclaimer"><strong>Disclaimer:</strong> This report is based on the sonographic findings obtained during the examination. All measurements and interpretations should be considered in conjunction with the patient\'s clinical presentation and relevant investigations. The findings and conclusions are subject to clinical correlation and review by the responsible clinician.</p>';
  html += '<p class="report-footer">Alpha Health Centre III - Ultrasound Reporting System | Offline mode</p>';
  return html;
}
function buildMeasurementsHtml(examType) {
  if (examType === "obstetric") {
    var d = getObstetricData();
    var html = '<p class="report-text"><strong>Trimester:</strong> ' + escapeHtml(trimesterLabel(d.trimester)) + '</p>';
    html += '<table class="report-table"><thead><tr><th>Parameter</th><th>Measurement</th><th>Unit</th></tr></thead><tbody>';
    for (var i = 0; i < d.measurementDefs.length; i++) {
      var m = d.measurementDefs[i];
      var v = d.measurements[m.key];
      html += '<tr><td>' + escapeHtml(m.label) + '</td><td>' + escapeHtml(v || "") + '</td><td>' + escapeHtml(m.unit) + '</td></tr>';
    }
    html += '</tbody></table>';
    var f = d.fields;
    var extras = [];
    if (f.ga) extras.push(["Gestational age", f.ga]);
    if (f.edd) extras.push(["EDD", f.edd]);
    if (f.numGest) extras.push(["Number of gestations/fetuses", f.numGest]);
    if (f.cardiac) extras.push(["Fetal cardiac activity", f.cardiac]);
    if (f.presentation) extras.push(["Fetal presentation", f.presentation]);
    if (f.lie) extras.push(["Fetal lie", f.lie]);
    if (f.movements) extras.push(["Fetal movements", f.movements]);
    if (f.placentaLoc) extras.push(["Placental location", f.placentaLoc]);
    if (f.placentaMat) extras.push(["Placental maturity", f.placentaMat]);
    if (f.af) extras.push(["Amniotic fluid", f.af]);
    if (f.afi) extras.push(["AFI", f.afi]);
    if (f.dvp) extras.push(["DVP", f.dvp]);
    if (f.cervical) extras.push(["Cervical assessment", f.cervical]);
    if (f.uterine) extras.push(["Uterine findings", f.uterine]);
    if (f.adnexal) extras.push(["Adnexal findings", f.adnexal]);
    if (f.other) extras.push(["Other observations", f.other]);
    if (extras.length) {
      html += '<table class="report-kv">';
      for (var e = 0; e < extras.length; e++) html += '<tr><td class="kv-label">' + escapeHtml(extras[e][0]) + '</td><td class="kv-value">' + escapeHtml(extras[e][1]) + '</td></tr>';
      html += '</table>';
    }
    return html;
  }
  if (examType === "pelvic") {
    var pd = getPelvicData();
    var html2 = "";
    var sections = [
      { title: "Uterus", obj: pd.uterus }, { title: "Right ovary", obj: pd.rightOvary },
      { title: "Left ovary", obj: pd.leftOvary }, { title: "Adnexa", obj: pd.adnexa },
      { title: "Pouch of Douglas", obj: pd.pod }
    ];
    for (var si = 0; si < sections.length; si++) {
      var sec = sections[si];
      var rows = [];
      for (var k in sec.obj) if (sec.obj[k] && String(sec.obj[k]).trim() !== "") rows.push([k, sec.obj[k]]);
      if (rows.length) {
        html2 += '<p class="report-text"><strong>' + escapeHtml(sec.title) + '</strong></p>';
        html2 += '<table class="report-kv">';
        for (var ri = 0; ri < rows.length; ri++) html2 += '<tr><td class="kv-label">' + escapeHtml(rows[ri][0]) + '</td><td class="kv-value">' + escapeHtml(rows[ri][1]) + '</td></tr>';
        html2 += '</table>';
      }
    }
    if (pd.additional && pd.additional.trim() !== "") html2 += '<p class="report-text"><strong>Additional findings:</strong> ' + escapeHtml(pd.additional) + '</p>';
    return html2;
  }
  if (examType === "abdominal") {
    var ad = getAbdominalData();
    var html3 = "";
    var secs2 = [
      { title: "Liver", obj: ad.liver }, { title: "Gallbladder", obj: ad.gallbladder },
      { title: "Common bile duct", obj: ad.cbd }, { title: "Pancreas", obj: ad.pancreas },
      { title: "Spleen", obj: ad.spleen }, { title: "Right kidney", obj: ad.rightKidney },
      { title: "Left kidney", obj: ad.leftKidney }, { title: "Urinary bladder", obj: ad.bladder }
    ];
    for (var s2 = 0; s2 < secs2.length; s2++) {
      var sec2 = secs2[s2];
      var rows2 = [];
      for (var k2 in sec2.obj) if (sec2.obj[k2] && String(sec2.obj[k2]).trim() !== "") rows2.push([k2, sec2.obj[k2]]);
      if (rows2.length) {
        html3 += '<p class="report-text"><strong>' + escapeHtml(sec2.title) + '</strong></p>';
        html3 += '<table class="report-kv">';
        for (var r2 = 0; r2 < rows2.length; r2++) html3 += '<tr><td class="kv-label">' + escapeHtml(rows2[r2][0]) + '</td><td class="kv-value">' + escapeHtml(rows2[r2][1]) + '</td></tr>';
        html3 += '</table>';
      }
    }
    if (ad.additional) {
      if (ad.additional.ascites) html3 += '<p class="report-text"><strong>Ascites:</strong> ' + escapeHtml(ad.additional.ascites) + '</p>';
      if (ad.additional.other) html3 += '<p class="report-text"><strong>Other abdominal findings:</strong> ' + escapeHtml(ad.additional.other) + '</p>';
      if (ad.additional.observations) html3 += '<p class="report-text"><strong>Observations:</strong> ' + escapeHtml(ad.additional.observations) + '</p>';
    }
    return html3;
  }
  return "";
}

document.addEventListener("DOMContentLoaded", function () {
  var btn = document.getElementById("insertStructuredFindings");
  if (btn) {
    btn.addEventListener("click", function () {
      var ta = document.getElementById("findingsText");
      var structured = "";
      if (appState.examType === "obstetric") structured = getObstetricStructuredFindings();
      else if (appState.examType === "pelvic") structured = getPelvicStructuredFindings();
      else if (appState.examType === "abdominal") structured = getAbdominalStructuredFindings();
      if (!structured.trim()) { alert("No structured findings to insert."); return; }
      var current = ta.value;
      if (current.trim() !== "") ta.value = current + "\n\n" + structured;
      else ta.value = structured;
      if (typeof updatePreview === "function") updatePreview();
    });
  }
});

