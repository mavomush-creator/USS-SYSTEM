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
    updateReportPrintFooter();
    updateReportPreviewWarning(container);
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

function escapeHtml(s) {
  if (s == null) return "";
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

function updateReportPreviewWarning(container) {
  var warning = document.getElementById("reportPreviewWarning");
  if (!warning || !container) return;
  var twoPageHeight = 2 * 270 * 96 / 25.4;
  var exceedsTwoPages = container.scrollHeight > twoPageHeight + 2;
  warning.textContent = exceedsTwoPages
    ? "This report will span more than two A4 pages when saved as PDF."
    : "";
  warning.hidden = !exceedsTwoPages;
}

function updateReportPrintFooter() {
  var footer = document.getElementById("reportPrintFooter");
  if (!footer) return;
  var settings = typeof appSettings !== "undefined" ? appSettings : {};
  footer.textContent = (settings.facilityName || "ALPHA HEALTH CENTRE III") + ", USS REPORTING SYSTEM";
}

var reportPrintOriginalTitle = null;
var reportPrintOriginalLayout = null;

function fitReportForPrint() {
  var report = document.getElementById("reportPreview");
  if (!report) throw new Error("The report preview is not available for printing.");

  var watermark = report.querySelector(".report-watermark-container");
  reportPrintOriginalLayout = {
    report: report,
    reportStyles: {
      width: report.style.width,
      minHeight: report.style.minHeight,
      margin: report.style.margin,
      padding: report.style.padding,
      boxSizing: report.style.boxSizing,
      zoom: report.style.zoom
    },
    watermark: watermark,
    watermarkMinHeight: watermark ? watermark.style.minHeight : ""
  };

  report.style.width = "186mm";
  report.style.minHeight = "0";
  report.style.margin = "0";
  report.style.padding = "0";
  report.style.boxSizing = "border-box";
  report.style.zoom = "1";
  if (watermark) watermark.style.minHeight = "0";
}

function restoreReportPrintLayout() {
  if (!reportPrintOriginalLayout) return;
  var state = reportPrintOriginalLayout;
  Object.keys(state.reportStyles).forEach(function (property) {
    state.report.style[property] = state.reportStyles[property];
  });
  if (state.watermark) state.watermark.style.minHeight = state.watermarkMinHeight;
  reportPrintOriginalLayout = null;
}

function printReportPreview(filename) {
  updatePreview();
  if (filename) {
    if (reportPrintOriginalTitle === null) reportPrintOriginalTitle = document.title;
    document.title = filename;
  }
  document.body.classList.add("printing-report");
  try {
    fitReportForPrint();
    window.print();
  } catch (err) {
    document.body.classList.remove("printing-report");
    restoreReportPrintLayout();
    if (reportPrintOriginalTitle !== null) {
      document.title = reportPrintOriginalTitle;
      reportPrintOriginalTitle = null;
    }
    throw err;
  }
}

window.addEventListener("afterprint", function () {
  document.body.classList.remove("printing-report");
  restoreReportPrintLayout();
  if (reportPrintOriginalTitle !== null) {
    document.title = reportPrintOriginalTitle;
    reportPrintOriginalTitle = null;
  }
});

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
  var nextOfKin = safeVal("nextOfKin");
  var contact = safeVal("contactNumber");
  var examType = (typeof appState !== "undefined" && appState.examType) ? appState.examType : (typeof currentExamType !== "undefined" && currentExamType ? currentExamType : safeVal("examTypeDisplay"));
  if (examType && examType.toString().toUpperCase().indexOf("OBSTETRIC") >= 0 && examType.toString().toLowerCase().indexOf("uss") >= 0 && examType.toString().toLowerCase() !== "obstetric") {
    examType = "obstetric";
  } else if (examType && examType.toString().toUpperCase().indexOf("PELVIC") >= 0 && examType.toString().toLowerCase().indexOf("uss") >= 0 && examType.toString().toLowerCase() !== "pelvic") {
    examType = "pelvic";
  } else if (examType && examType.toString().toUpperCase().indexOf("ABDOMINAL") >= 0 && examType.toString().toLowerCase().indexOf("uss") >= 0 && examType.toString().toLowerCase() !== "abdominal") {
    examType = "abdominal";
  }
  var tech = safeVal("examTechnique");
  var technique = tech === "Other" ? safeVal("customTechnique") : tech;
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
  var examType = (typeof appState !== "undefined" && appState.examType) ? appState.examType : (typeof currentExamType !== "undefined" && currentExamType ? currentExamType : safeVal("examTypeDisplay"));
  if (examType && examType.toString().toUpperCase().indexOf("OBSTETRIC") >= 0 && examType.toString().toLowerCase().indexOf("uss") >= 0 && examType.toString().toLowerCase() !== "obstetric") {
    examType = "obstetric";
  } else if (examType && examType.toString().toUpperCase().indexOf("PELVIC") >= 0 && examType.toString().toLowerCase().indexOf("uss") >= 0 && examType.toString().toLowerCase() !== "pelvic") {
    examType = "pelvic";
  } else if (examType && examType.toString().toUpperCase().indexOf("ABDOMINAL") >= 0 && examType.toString().toLowerCase().indexOf("uss") >= 0 && examType.toString().toLowerCase() !== "abdominal") {
    examType = "abdominal";
  }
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
  } catch (e) {
    console.error("Could not read ultrasound images for the live preview:", e);
  }

  var html = `
    <div class="report-watermark-container">
      <img class="report-watermark" src="${escapeHtml(logoSrc)}" alt="" aria-hidden="true" />
      <div class="report-content-layer">
    <header class="report-letterhead">
      <div class="report-letterhead-logo">
        <img class="report-logo" src="${logoSrc}" alt="Facility Logo" />
      </div>
      <div class="report-letterhead-details">
        <div class="report-facility">${escapeHtml(s.facilityName || 'ALPHA HEALTH CENTRE III')}</div>
        <div class="report-address">${escapeHtml(s.address || '')}</div>
        <div class="report-contact">Tel: ${escapeHtml(s.phone || '')}</div>
        <div class="report-contact">Email: ${escapeHtml(s.email || '')}</div>
      </div>
    </header>
    <div class="report-document-title">ULTRASOUND SCAN REPORT</div>
    <div class="report-subtitle">SONOGRAPHIC EXAMINATION</div>

    <div style="font-size:0.85rem; font-weight:bold; color:#1e3a8a; border-bottom:1px solid #0d9488; padding-bottom:2px; margin:10px 0 6px 0;">PATIENT & EXAMINATION DETAILS</div>
    <table style="width:100%; border-collapse:collapse; font-size:0.85rem; margin-bottom:10px;">
      <tr>
        <td style="font-weight:bold; color:#1e3a8a; width:22%; padding:2px 0;">Patient name</td><td style="width:28%; padding:2px 0;">${name}</td>
        <td style="font-weight:bold; color:#1e3a8a; width:22%; padding:2px 0;">Age</td><td style="width:28%; padding:2px 0;">${age}</td>
      </tr>
      <tr>
        <td style="font-weight:bold; color:#1e3a8a; padding:2px 0;">Sex</td><td style="padding:2px 0;">${sex}</td>
        <td style="font-weight:bold; color:#1e3a8a; padding:2px 0;">Examination date</td><td style="padding:2px 0;">${date}</td>
      </tr>
      <tr>
        <td style="font-weight:bold; color:#1e3a8a; padding:2px 0;">Examination type</td><td style="padding:2px 0;">${examType ? (examType.toString().toLowerCase().indexOf('uss') >= 0 ? examType.toString().toUpperCase() : examType.toString().toUpperCase() + ' USS') : ''}</td>
        <td style="font-weight:bold; color:#1e3a8a; padding:0;">Technique</td><td style="padding:0;">${technique}</td>
      </tr>
      <tr>
        <td style="font-weight:bold; color:#1e3a8a; padding:2px 0;">Address</td><td style="padding:2px 0;" colspan="3">${address || ''}</td>
      </tr>
      <tr>
        <td style="font-weight:bold; color:#1e3a8a; padding:2px 0;">Next of kin</td><td style="padding:2px 0;">${nextOfKin || ''}</td>
        <td style="font-weight:bold; color:#1e3a8a; padding:0;">Contact number</td><td style="padding:0;">${contact}</td>
      </tr>
      <tr>
        <td style="font-weight:bold; color:#1e3a8a; padding:2px 0;">Clinical indication</td><td style="padding:2px 0;" colspan="3">${indication || ''}</td>
      </tr>
    </table>

    ${findings.trim() ? `
      <div style="font-size:0.85rem; font-weight:bold; color:#1e3a8a; border-bottom:1px solid #0d9488; padding-bottom:2px; margin:10px 0 6px 0;">ULTRASOUND FINDINGS</div>
      <div style="font-size:0.85rem; white-space:pre-wrap; margin-bottom:10px;">${escapeHtml(findings)}</div>
    ` : ''}

    ${imgs.length > 0 ? `
      <div style="font-size:0.85rem; font-weight:bold; color:#1e3a8a; border-bottom:1px solid #0d9488; padding-bottom:2px; margin:10px 0 6px 0;">ULTRASOUND IMAGES</div>
      <div class="report-images ultrasound-images-grid image-count-${imgs.length}">
        ${imgs.map(function(img, i) {
          var imageSize = ["small", "medium", "large"].indexOf(img.size) >= 0 ? img.size : "medium";
          return `
            <figure class="report-image-item ultrasound-image-wrapper img-size-${imageSize}">
              <img src="${escapeHtml(img.dataUrl)}" alt="Ultrasound image ${i + 1}" />
              <figcaption class="img-caption">${escapeHtml(img.description || 'IMAGE ' + (i + 1))}</figcaption>
            </figure>
          `;
        }).join('')}
      </div>
    ` : ''}

    ${buildPreviewMeasurementsHtml(examType)}

    <section class="report-ending-block">
    <div style="font-size:0.85rem; font-weight:bold; color:#1e3a8a; border-bottom:1px solid #0d9488; padding-bottom:2px; margin:10px 0 6px 0;">CONCLUSION</div>
    <div style="font-size:0.85rem; white-space:pre-wrap; margin-bottom:10px;">${conclusion || 'N/A'}</div>

    <div style="font-size:0.85rem; font-weight:bold; color:#1e3a8a; border-bottom:1px solid #0d9488; padding-bottom:2px; margin:10px 0 6px 0;">REPORTED BY</div>
    <div style="font-size:0.85rem; margin-bottom:10px;">
      <div><strong>Name:</strong> ${clinicianName || ''}</div>
      <div><strong>Date & time:</strong> ${reportDT || ''}</div>
      ${signature ? `<div><strong>Signature:</strong> ${signature}</div>` : ''}
    </div>

    <div style="font-size:0.75rem; color:#6b7280; font-style:italic; margin-top:12px; border-top:1px solid #e5e7eb; padding-top:4px;">
      Disclaimer: This report is based on the sonographic findings obtained during the examination. All measurements and interpretations should be considered in conjunction with clinical presentation.
    </div>

    <div style="font-size:0.75rem; color:#6b7280; text-align:center; margin-top:8px;">
      <span class="report-facility-signoff">${escapeHtml(s.facilityName || 'Alpha Health Centre III')} - Ultrasound Reporting System</span>
    </div>
    </section>
      </div>
    </div>
  `;

  return html;
}

function initInsertStructuredFindings() {
  var btn = document.getElementById("insertStructuredFindings");
  if (btn && !btn._structuredInit) {
    btn._structuredInit = true;
    btn.addEventListener("click", function () {
      var ta = document.getElementById("findingsText");
      if (!ta) return;
      var structured = "";
      var examType = (typeof appState !== "undefined" && appState.examType) ? appState.examType : "";
      if (examType === "obstetric" && typeof getObstetricStructuredFindings === "function") structured = getObstetricStructuredFindings();
      else if (examType === "pelvic" && typeof getPelvicStructuredFindings === "function") structured = getPelvicStructuredFindings();
      else if (examType === "abdominal" && typeof getAbdominalStructuredFindings === "function") structured = getAbdominalStructuredFindings();
      if (!structured || !structured.trim()) { alert("No structured findings to insert."); return; }
      var current = ta.value;
      if (current && current.trim() !== "") ta.value = current + "\n\n" + structured;
      else ta.value = structured;
      if (typeof updatePreview === "function") updatePreview();
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initInsertStructuredFindings);
} else {
  initInsertStructuredFindings();
}


function buildPreviewMeasurementsHtml(examType) {
  if (!examType) return '';

  var et = examType.toString().toLowerCase();
  if (et.indexOf("obstetric") >= 0) et = "obstetric";
  else if (et.indexOf("pelvic") >= 0) et = "pelvic";
  else if (et.indexOf("abdominal") >= 0) et = "abdominal";

  try {
    if (et === "obstetric" && typeof getObstetricData === "function") {
      var d = getObstetricData();
      if (!d) return '';
      var obstetricHtml = '<div style="font-size:0.85rem;font-weight:bold;color:#1e3a8a;border-bottom:1px solid #0d9488;padding-bottom:2px;margin:10px 0 6px;">RELEVANT STRUCTURED EXAMINATION MEASUREMENTS</div>';
      obstetricHtml += '<div>Number of gestations / fetuses: ' + d.fetusCount + '</div>';
      var relevantMeasurementDefs = (d.measurementDefs || []).filter(function (measurement) {
        return d.fetuses.slice(0, d.fetusCount).some(function (fetus) {
          var value = fetus.measurements[measurement.key];
          return value != null && String(value).trim() !== "" && isFinite(Number(value)) && Number(value) >= 0;
        });
      });
      if (d.fetusCount > 1) {
        var measurementHeaders = ["Parameter"];
        for (var headerIndex = 0; headerIndex < d.fetusCount; headerIndex++) {
          measurementHeaders.push("Fetus " + (headerIndex + 1));
        }
        measurementHeaders.push("Average");
        if (relevantMeasurementDefs.length) {
          obstetricHtml += '<table style="width:100%;border-collapse:collapse;table-layout:fixed;font-size:0.72rem;margin:5px 0 6px;"><thead><tr style="background:#eaf2fb;color:#1e3a8a;">';
          measurementHeaders.forEach(function (header, index) {
            obstetricHtml += '<th style="text-align:' + (index === 0 ? 'left' : 'center') + ';padding:3px;border:1px solid #cbd5e1;overflow-wrap:anywhere;">' + escapeHtml(header) + '</th>';
          });
          obstetricHtml += '</tr></thead><tbody>';
          relevantMeasurementDefs.forEach(function (measurement) {
            obstetricHtml += '<tr><td style="padding:2px 3px;border:1px solid #cbd5e1;">' + escapeHtml(measurement.label) + '</td>';
            d.fetuses.slice(0, d.fetusCount).forEach(function (fetus) {
              var valueWithUnit = getObstetricMeasurementText(measurement, fetus.measurements[measurement.key]);
              obstetricHtml += '<td style="padding:2px 3px;text-align:center;border:1px solid #cbd5e1;overflow-wrap:anywhere;">' + escapeHtml(valueWithUnit) + '</td>';
            });
            var averageExcluded = measurement.key === 'EFW' || measurement.key === 'FHR';
            var average = averageExcluded ? null : getObstetricAverage(d.fetuses.slice(0, d.fetusCount).map(function (item) { return item.measurements[measurement.key]; }));
            var averageWithUnit = average == null ? '-' : getObstetricMeasurementText(measurement, average.toFixed(1));
            obstetricHtml += '<td style="padding:2px 3px;text-align:center;border:1px solid #cbd5e1;overflow-wrap:anywhere;">' + escapeHtml(averageWithUnit) + '</td></tr>';
          });
          obstetricHtml += '</tbody></table>';
        }
      } else {
        if (relevantMeasurementDefs.length) {
          obstetricHtml += '<table style="width:100%;border-collapse:collapse;font-size:0.8rem;margin-bottom:6px;"><thead><tr style="background:#eaf2fb;color:#1e3a8a;"><th style="text-align:left;padding:3px;border:1px solid #cbd5e1;">Parameter</th><th style="text-align:left;padding:3px;border:1px solid #cbd5e1;">Measurement</th></tr></thead><tbody>';
          var singleFetusRows = relevantMeasurementDefs.map(function (measurement) {
            var value = getObstetricMeasurementText(measurement, d.fetuses[0].measurements[measurement.key]);
            return [measurement.label, value];
          });
          singleFetusRows = formatReportDimensionRows(singleFetusRows);
          singleFetusRows.forEach(function (row) {
            obstetricHtml += '<tr><td style="padding:2px 3px;border:1px solid #cbd5e1;font-weight:bold;color:#1e3a8a;">' + escapeHtml(row[0]) + '</td><td style="padding:2px 3px;border:1px solid #cbd5e1;">' + escapeHtml(row[1]) + '</td></tr>';
          });
          obstetricHtml += '</tbody></table>';
        }
      }
      if (d.trimester !== 'first') {
        obstetricHtml += buildObstetricStructuredPreviewHtml(d);
      } else {
        var firstTrimesterFindingRows = getObstetricFindingRows(d);
        if (firstTrimesterFindingRows.length) {
          obstetricHtml += '<div class="report-section-title">OBSTETRIC FINDINGS</div>';
          obstetricHtml += '<table class="report-table"><thead><tr><th>Finding</th><th>Result</th></tr></thead><tbody>';
          firstTrimesterFindingRows.forEach(function (row) {
            obstetricHtml += '<tr><td><strong>' + escapeHtml(row[0]) + '</strong></td><td>' + escapeHtml(row[1]) + '</td></tr>';
          });
          obstetricHtml += '</tbody></table>';
        }
      }
      function buildObstetricStructuredPreviewHtml(data) {
        var report = getObstetricStructuredReportData(data);
        var multipleTables = data.fetusCount > 1 ? getObstetricMultipleTableData(data, report) : null;
        var html = "";
        function addRows(title, rows) {
          if (!rows.length) return;
          rows = formatReportDimensionRows(rows);
          html += '<div class="report-section-title">' + escapeHtml(title) + '</div>';
          html += '<table class="report-table"><thead><tr><th>Finding</th><th>Result</th></tr></thead><tbody>';
          rows.forEach(function (row) {
            html += '<tr><td><strong>' + escapeHtml(row[0]) + '</strong></td><td>' + escapeHtml(row[1]) + '</td></tr>';
          });
          html += '</tbody></table>';
        }
        function addMultipleRows(title, table, summary) {
          if (!table || (!table.rows.length && !summary)) return;
          html += '<div class="report-section-title">' + escapeHtml(title) + '</div>';
          if (summary) html += '<div class="report-text"><strong>Number of sacs:</strong> ' + escapeHtml(summary) + '</div>';
          html += '<table class="report-table"><thead><tr>';
          table.headers.forEach(function (header) { html += '<th>' + escapeHtml(header) + '</th>'; });
          html += '</tr></thead><tbody>';
          table.rows.forEach(function (row) {
            var totalRow = title === "BIOPHYSICAL PROFILE (BPP)" && row[0] === "Total BPP Score";
            html += '<tr><th>' + (totalRow ? '<strong>Total BPP Score</strong>' : escapeHtml(row[0])) + '</th>';
            for (var valueIndex = 1; valueIndex < row.length; valueIndex++) {
              html += '<td>' + (totalRow ? '<strong>' : '') + escapeHtml(row[valueIndex]) + (totalRow ? '</strong>' : '') + '</td>';
            }
            html += '</tr>';
          });
          html += '</tbody></table>';
        }
        function addFindingRows(rows) {
          if (!rows.length) return;
          html += '<div class="report-section-title">OBSTETRIC FINDINGS</div>';
          html += '<table class="report-table"><thead><tr><th>Finding</th><th>Result</th></tr></thead><tbody>';
          rows.forEach(function (row) {
            var emphasized = /gestational age|estimated date of delivery \(edd\)/i.test(row[0]);
            html += '<tr><td><strong>' + escapeHtml(row[0]) + '</strong></td><td' +
              (emphasized ? ' style="font-weight:bold;"' : '') + '>' + escapeHtml(row[1]) + '</td></tr>';
          });
          html += '</tbody></table>';
        }
        var columns = ["", "", ""];
        function captureHtml(render) {
          var previousHtml = html;
          html = "";
          try {
            render();
            return html;
          } finally {
            html = previousHtml;
          }
        }
        function addToColumn(index, render) {
          var content = captureHtml(render);
          if (content) columns[index] += '<section class="report-measurement-card">' + content + '</section>';
        }
        function addWide(render) {
          html += captureHtml(render);
        }
        function appendColumns() {
          if (!columns.some(function (column) { return column; })) return;
          html += '<div class="report-measurement-row">';
          columns.forEach(function (column) {
            html += '<div class="report-measurement-column">' + column + '</div>';
          });
          html += '</div>';
          columns = ["", "", ""];
        }

        if (report.anatomy.length) {
          addWide(function () {
            html += '<div class="report-section-title">FETAL ANATOMY</div>';
            report.anatomy.forEach(function (fetus) {
              if (fetus.title) html += '<div class="report-text"><strong>' + escapeHtml(fetus.title) + '</strong></div>';
              html += '<table class="report-table ob-report-anatomy"><tbody>';
              fetus.rows.forEach(function (row) {
                var firstEmphasized = /^(Presentation|Lie|Position)$/i.test(row[0]);
                var secondEmphasized = /^(Presentation|Lie|Position)$/i.test(row[2]);
                html += '<tr><th>' + escapeHtml(row[0]) + '</th><td>' + (firstEmphasized ? '<strong>' : '') + escapeHtml(row[1]) + (firstEmphasized ? '</strong>' : '') +
                  '</td><th>' + escapeHtml(row[2]) + '</th><td>' + (secondEmphasized ? '<strong>' : '') + escapeHtml(row[3]) + (secondEmphasized ? '</strong>' : '') + '</td></tr>';
              });
              html += '</tbody></table>';
            });
          });
        }
        if (multipleTables) addWide(function () { addMultipleRows("PLACENTA", multipleTables.placenta); });
        else addToColumn(0, function () { addRows("PLACENTA", report.placenta); });
        var findingRows = getObstetricFindingRows(data);
        addToColumn(1, function () { addRows("CERVIX", report.cervix); });
        addToColumn(2, function () { addFindingRows(findingRows); });
        appendColumns();
        if (multipleTables) {
          addWide(function () {
            addMultipleRows("AMNIOTIC FLUID", multipleTables.amniotic, multipleTables.amniotic.sacCount);
          });
        } else {
          addToColumn(0, function () { addRows("AMNIOTIC FLUID", report.amniotic); });
        }
        if (report.bpp.length) {
          if (multipleTables) {
            addWide(function () { addMultipleRows("BIOPHYSICAL PROFILE (BPP)", multipleTables.bpp); });
          } else {
            addToColumn(1, function () {
              html += '<div class="report-section-title">BIOPHYSICAL PROFILE (BPP)</div>';
              report.bpp.forEach(function (fetus) {
                if (fetus.title) html += '<div class="report-text"><strong>' + escapeHtml(fetus.title) + '</strong></div>';
                html += '<table class="report-table"><thead><tr><th>Component</th><th>Score</th></tr></thead><tbody>';
                fetus.rows.forEach(function (row) {
                  html += '<tr><td><strong>' + escapeHtml(row[0]) + '</strong></td><td>' + escapeHtml(row[1]) + '</td></tr>';
                });
                html += '</tbody></table>';
              });
            });
          }
        }
        addToColumn(multipleTables ? 0 : 2, function () { addRows("ADDITIONAL FINDINGS", report.additional); });
        appendColumns();
        return html;
      }
      return obstetricHtml;
    } else if (et === "pelvic" && typeof getPelvicData === "function") {
      var pelvicSections = getPelvicReportSections();
      if (!pelvicSections.length) return "";
      var html = '<div class="report-section-title pelvic-report-title">PELVIC ULTRASOUND — ANATOMICAL ASSESSMENT</div><div class="pelvic-report-grid">';
      var pelvicSingleDimensionSections = ["Uterus", "Right Ovary", "Left Ovary", "Prostate Gland",
        "Right Kidney", "Left Kidney", "Testes",
        "Right Adnexa", "Left Adnexa", "Right Adnexal Region", "Left Adnexal Region", "Urinary Bladder", "Pelvic Cavity",
        "Additional Pelvic Observations"];
      var pelvicColumns = [[], [], []];
      var pelvicKidneys = [];
      var pelvicAdnexa = [];
      pelvicSections.forEach(function (section) {
        if (section.title === "Right Kidney" || section.title === "Left Kidney") {
          pelvicKidneys.push(section);
          return;
        }
        if (section.title === "Right Adnexa" || section.title === "Left Adnexa") {
          pelvicAdnexa.push(section);
          return;
        }
        var columnIndex = 0;
        if (section.title === "Endometrium" || section.title === "Urinary Bladder Assessment" || section.title === "Prostate Gland") {
          columnIndex = 1;
        } else if (section.title === "Cervix" || section.title === "Pouch of Douglas" || section.title === "Seminal Vesicles & Space") {
          columnIndex = 2;
        }
        pelvicColumns[columnIndex].push(section);
      });
      html += '<div class="report-measurement-row">';
      pelvicColumns.forEach(function (columnSections) {
        html += '<div class="report-measurement-column">';
        columnSections.forEach(function (section) {
          html += renderPelvicReportSection(section, pelvicSingleDimensionSections);
        });
        html += '</div>';
      });
      html += '</div>';
      if (pelvicAdnexa.length) {
        html += '<div class="report-measurement-row pelvic-adnexa-row">';
        pelvicAdnexa.forEach(function (section) {
          html += '<div class="report-measurement-column">' +
            renderPelvicReportSection(section, pelvicSingleDimensionSections) + '</div>';
        });
        html += '</div>';
      }
      if (pelvicKidneys.length) {
        html += '<div class="report-measurement-row pelvic-kidney-row">';
        pelvicKidneys.forEach(function (section) {
          html += '<div class="report-measurement-column">' +
            renderPelvicReportSection(section, pelvicSingleDimensionSections) + '</div>';
        });
        html += '</div>';
      }
      return html;
    } else if (et === "abdominal" && typeof getAbdominalData === "function") {
      var abdominalSections = getAbdominalReportSections();
      if (!abdominalSections.length) return '';
      var html = '<div class="report-section-title">RELEVANT STRUCTURED EXAMINATION MEASUREMENTS</div><div class="report-measurement-row">';
      var abdominalColumns = [[], [], []];
      abdominalSections.forEach(function (section, sectionIndex) {
        var sectionHtml = '<section class="report-measurement-card"><div class="report-section-title">' + escapeHtml(section.title) + '</div>';
        section.groups.forEach(function (group) {
          if (group.title) sectionHtml += '<div class="report-text abd-report-subtitle"><strong>' + escapeHtml(group.title) + '</strong></div>';
          sectionHtml += '<table class="report-table"><tbody>';
          var isRenalDimensions = section.key === "rightKidney" || section.key === "leftKidney";
          var isGallbladderDimensions = section.key === "gallbladder" && group.title === "Size and wall";
          formatReportDimensionRows(group.rows, {
            allowSingleDimension: isRenalDimensions || isGallbladderDimensions
          }).forEach(function (row) {
            sectionHtml += '<tr><th>' + escapeHtml(row[0]) + '</th><td>' + escapeHtml(row[1]) + '</td></tr>';
          });
          sectionHtml += '</tbody></table>';
        });
        sectionHtml += '</section>';
        abdominalColumns[sectionIndex % abdominalColumns.length].push(sectionHtml);
      });
      abdominalColumns.forEach(function (column) {
        html += '<div class="report-measurement-column">' + column.join("") + '</div>';
      });
      html += '</div>';
      return html;
    }
  } catch (e) {
    console.warn("Could not parse measurement data for preview:", e);
  }
  return '';
}

function renderPelvicReportSection(section, singleDimensionSections) {
  var reportRows = formatReportDimensionRows(section.rows, {
    allowSingleDimension: singleDimensionSections.indexOf(section.title) >= 0,
    widthAsAp: section.title === "Right Ovary" || section.title === "Left Ovary",
    textOrder: section.title === "Uterus" || section.title === "Prostate Gland" ? "lengthWidthAp" : "",
    requireCompleteDimensionsForVolumes: true
  });
  var html = '<section class="report-measurement-card pelvic-report-organ"><div class="pelvic-report-organ-title">' +
    escapeHtml(section.title) + '</div><table class="report-table pelvic-report-table"><tbody>';
  reportRows.forEach(function (row) {
    html += '<tr><th>' + escapeHtml(row[0]) + '</th><td>' + escapeHtml(row[1]).replace(/\n/g, "<br>") + '</td></tr>';
  });
  return html + '</tbody></table></section>';
}
