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
        '<strong>Preview Error:</strong> ' + escapeHtml(err && err.message ? err.message : err) +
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

function formatReportDateTime(value) {
  var match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!match) return value || "";
  var date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]),
    Number(match[4]), Number(match[5]));
  if (date.getFullYear() !== Number(match[1]) || date.getMonth() !== Number(match[2]) - 1 ||
      date.getDate() !== Number(match[3]) || date.getHours() !== Number(match[4]) ||
      date.getMinutes() !== Number(match[5])) return value;
  var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return ("0" + date.getDate()).slice(-2) + " " + months[date.getMonth()] + " " +
    date.getFullYear() + ", " + ("0" + date.getHours()).slice(-2) + ":" +
    ("0" + date.getMinutes()).slice(-2);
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
  var examTypeLabel = "";
  if (examType) {
    var examTypeText = examType.toString();
    examTypeLabel = examTypeText.toLowerCase().indexOf("uss") >= 0 ? examTypeText.toUpperCase() : examTypeText.toUpperCase() + " USS";
  }

  var findings = safeVal("findingsText");
  var conclusion = safeVal("conclusionText");
  var clinicianName = safeVal("clinicianName");
  var reportDT = formatReportDateTime(safeVal("reportDateTime"));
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
        <img class="report-logo" src="${escapeHtml(logoSrc)}" alt="Facility Logo" />
      </div>
      <div class="report-letterhead-details">
        <div class="report-facility">${escapeHtml(s.facilityName || 'ALPHA HEALTH CENTRE III')}</div>
        <div class="report-address">${escapeHtml(s.address || '')}</div>
        <div class="report-contact">Tel: ${escapeHtml(s.phone || '')}</div>
        <div class="report-contact">Email: ${escapeHtml(s.email || '')}</div>
      </div>
    </header>
    <div class="report-document-title">ULTRASOUND SCAN REPORT</div>
    <div class="report-subtitle">SONOGRAPHIC EXAMINATION &amp; ANATOMICAL ASSESSMENT</div>

    <div class="report-section-heading">PATIENT &amp; EXAMINATION DETAILS</div>
    <table class="report-table report-metadata-grid">
      <tr>
        <td style="font-weight:bold; color:#1e3a8a; width:22%; padding:2px 0;">Patient name</td><td style="width:28%; padding:2px 0;">${escapeHtml(name)}</td>
        <td style="font-weight:bold; color:#1e3a8a; width:22%; padding:2px 0;">Age</td><td style="width:28%; padding:2px 0;">${escapeHtml(age)}</td>
      </tr>
      <tr>
        <td style="font-weight:bold; color:#1e3a8a; padding:2px 0;">Sex</td><td style="padding:2px 0;">${escapeHtml(sex)}</td>
        <td style="font-weight:bold; color:#1e3a8a; padding:2px 0;">Examination date</td><td style="padding:2px 0;">${escapeHtml(date)}</td>
      </tr>
      <tr>
        <td style="font-weight:bold; color:#1e3a8a; padding:2px 0;">Examination type</td><td style="padding:2px 0;">${escapeHtml(examTypeLabel)}</td>
        <td style="font-weight:bold; color:#1e3a8a; padding:0;">Technique</td><td style="padding:0;">${escapeHtml(technique)}</td>
      </tr>
      <tr>
        <td style="font-weight:bold; color:#1e3a8a; padding:2px 0;">Address</td><td style="padding:2px 0;" colspan="3">${escapeHtml(address || '')}</td>
      </tr>
      <tr>
        <td style="font-weight:bold; color:#1e3a8a; padding:2px 0;">Next of kin</td><td style="padding:2px 0;">${escapeHtml(nextOfKin || '')}</td>
        <td style="font-weight:bold; color:#1e3a8a; padding:0;">Contact number</td><td style="padding:0;">${escapeHtml(contact)}</td>
      </tr>
      <tr>
        <td style="font-weight:bold; color:#1e3a8a; padding:2px 0;">Clinical indication</td><td style="padding:2px 0;" colspan="3">${escapeHtml(indication || '')}</td>
      </tr>
    </table>

    ${findings.trim() ? `
      <div class="report-section-heading">ULTRASOUND FINDINGS</div>
      <div class="report-free-text">${escapeHtml(findings)}</div>
    ` : ''}

    ${imgs.length > 0 ? `
      <div class="report-section-heading">ULTRASOUND IMAGES</div>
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
    <div class="report-section-heading">CONCLUSION</div>
    <div class="report-free-text">${escapeHtml(conclusion || 'N/A')}</div>

    <div class="report-section-heading">REPORTED BY</div>
    <div class="report-clinician-grid">
      <div><strong>Name:</strong> ${escapeHtml(clinicianName || '')}</div>
      <div><strong>Date &amp; time:</strong> ${escapeHtml(reportDT || '')}</div>
      <div class="report-signature"><strong>Signature:</strong> ${signature ? escapeHtml(signature) : ''}
        <div class="sig-line" aria-hidden="true"></div>
      </div>
    </div>

    <div class="disclaimer">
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


function reportHtmlWeight(html) {
  var text = String(html || "");
  var rows = (text.match(/<tr\b/gi) || []).length;
  var textLines = (text.match(/class="report-text"/g) || []).length;
  var images = (text.match(/<img\b/gi) || []).length;
  return rows + textLines * 0.75 + images * 4 + 0.5;
}

function buildReportMeasurementRow(items, extraClass) {
  var cards = (items || []).filter(function (item) {
    return item && item.html;
  }).map(function (item) {
    var weight = Number(item.weight);
    return {
      html: item.html,
      weight: isFinite(weight) && weight > 0 ? weight : reportHtmlWeight(item.html)
    };
  });
  if (!cards.length) return "";

  var classes = "report-measurement-row";
  if (extraClass) classes += " " + extraClass;
  if (cards.length === 1) classes += " report-measurement-row-single";

  var columns = [{ html: "", weight: 0 }, { html: "", weight: 0 }];
  cards.forEach(function (card) {
    var target = columns[0].weight <= columns[1].weight ? columns[0] : columns[1];
    target.html += card.html;
    target.weight += card.weight;
  });

  var html = '<div class="' + classes + '">';
  columns.forEach(function (column) {
    if (column.html) html += '<div class="report-measurement-column">' + column.html + '</div>';
  });
  return html + '</div>';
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
      // First-trimester reports contain ONLY biometry (GS, CRL, YS, MSD, FHR)
      // and obstetric dating (GA, LMP, EDD plus first-trimester observations).
      // Placenta, fetal anatomy, cervix, amniotic fluid and BPP belong to the
      // second/third trimester and must never leak into a first-trimester report.
      var isFirstTrimester = d.trimester === "first";
      var obstetricReport = getObstetricStructuredReportData(d);
      var obstetricHtml = '<div class="report-section-title">OBSTETRIC ULTRASOUND</div>';
      if (d.fetusCount > 1) {
        // Multiple pregnancy: every fetus is reported in its own column instead
        // of repeating a "Fetus X - " prefix on every row label.
        obstetricHtml += buildObstetricMultipleFetusHtml(d, isFirstTrimester, obstetricReport);
      } else {
        obstetricHtml += buildObstetricSingleFetusHtml(d, isFirstTrimester, obstetricReport);
      }
      // Never build the second/third-trimester structured sections for a
      // first-trimester report. The helper repeats this guard defensively.
      if (!isFirstTrimester) obstetricHtml += buildObstetricStructuredPreviewHtml(d);
      function buildObstetricStructuredPreviewHtml(data) {
        if (!data || data.trimester === "first") return "";
        var report = getObstetricStructuredReportData(data);
        var multipleTables = data.fetusCount > 1 ? getObstetricMultipleTableData(data, report) : null;
        var html = "";
        function addRows(title, rows) {
          if (!rows.length) return;
          rows = formatReportDimensionRows(rows);
          html += '<div class="report-section-title">' + escapeHtml(title) + '</div>';
          html += '<table class="report-table report-table-two-column"><thead><tr><th>Finding</th><th>Result</th></tr></thead><tbody>';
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
          html += '<table class="report-table report-table-two-column"><thead><tr><th>Finding</th><th>Result</th></tr></thead><tbody>';
          rows.forEach(function (row) {
            var emphasized = /gestational age|estimated date of delivery \(edd\)/i.test(row[0]);
            html += '<tr><td><strong>' + escapeHtml(row[0]) + '</strong></td><td' +
              (emphasized ? ' style="font-weight:bold;"' : '') + '>' + escapeHtml(row[1]) + '</td></tr>';
          });
          html += '</tbody></table>';
        }
        var pendingCards = [];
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
          if (content) pendingCards.push({ html: '<section class="report-measurement-card">' + content + '</section>' });
        }
        function addWide(render) {
          html += captureHtml(render);
        }
        function appendColumns() {
          if (!pendingCards.length) return;
          html += buildReportMeasurementRow(pendingCards);
          pendingCards = [];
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
        var findingRows = getObstetricFindingRows(data).filter(function (row) {
          if (/gestational age|estimated date of delivery|\bLMP\b/i.test(row[0])) return false;
          // Multiple pregnancies report the gestation type with the per-fetus
          // dating table, so it is not repeated as a standalone finding.
          if (data.fetusCount > 1 && /type of twins|multiple gestation|gestation type/i.test(row[0])) return false;
          return true;
        }).map(function (row) {
          // The report always calls this finding "Gestation type".
          return /type of twins|multiple gestation/i.test(row[0]) ? ["Gestation type", row[1]] : row;
        });
        addToColumn(0, function () { addFindingRows(findingRows); });
        addToColumn(1, function () { addRows("CERVIX", report.cervix); });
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
                html += '<table class="report-table report-table-two-column"><thead><tr><th>Component</th><th>Score</th></tr></thead><tbody>';
                fetus.rows.forEach(function (row) {
                  html += '<tr><td><strong>' + escapeHtml(row[0]) + '</strong></td><td>' + escapeHtml(row[1]) + '</td></tr>';
                });
                html += '</tbody></table>';
              });
            });
          }
        }
        addToColumn(multipleTables ? 0 : 1, function () { addRows("ADDITIONAL FINDINGS", report.additional); });
        appendColumns();
        return html;
      }
      return obstetricHtml;
    } else if (et === "pelvic" && typeof getPelvicData === "function") {
      var pelvicSections = getPelvicReportSections();
      if (!pelvicSections.length) return "";
      var pelvicData = getPelvicData();
      var html = '<div class="report-section-title pelvic-report-title">PELVIC ULTRASOUND — ANATOMICAL ASSESSMENT</div><div class="pelvic-report-grid">';
      var pelvicSingleDimensionSections = ["Uterus", "Right Ovary", "Left Ovary", "Prostate Gland",
        "Right Adnexa", "Left Adnexa", "Right Kidney", "Left Kidney", "Testes",
        "Right Adnexal Region", "Left Adnexal Region", "Urinary Bladder", "Pelvic Cavity",
        "Additional Pelvic Observations"];
      var usedPelvicSections = {};
      function getPelvicSection(title) {
        return pelvicSections.filter(function (section) {
          return section.title === title && !usedPelvicSections[title];
        })[0] || null;
      }
      function collectPelvicCards(sections) {
        return sections.map(function (section) {
          usedPelvicSections[section.title] = true;
          return { html: renderPelvicReportSection(section, pelvicSingleDimensionSections) };
        });
      }
      function appendPelvicPair(left, right, rowClass) {
        var leftSections = (Array.isArray(left) ? left : [left]).map(getPelvicSection).filter(Boolean);
        var rightSections = (Array.isArray(right) ? right : [right]).map(getPelvicSection).filter(Boolean);
        var cards = collectPelvicCards(leftSections).concat(collectPelvicCards(rightSections));
        if (!cards.length) return;
        html += buildReportMeasurementRow(cards, rowClass);
      }

      if (pelvicData.isMale) {
        appendPelvicPair("Urinary Bladder", "Prostate Gland");
        appendPelvicPair("Right Kidney", "Left Kidney", "pelvic-kidney-row");
        appendPelvicPair("Seminal Vesicles & Space", "Pelvic Cavity");
      } else {
        appendPelvicPair("Uterus", "Endometrium");
        appendPelvicPair("Cervix", "Urinary Bladder Assessment");
        appendPelvicPair("Right Ovary", "Left Ovary", "pelvic-ovary-row");
        appendPelvicPair("Right Adnexa", "Left Adnexa", "pelvic-adnexa-row");
        appendPelvicPair("Right Kidney", "Left Kidney", "pelvic-kidney-row");
      }

      var pouch = getPelvicSection("Pouch of Douglas");
      var additionalPelvicSections = pelvicSections.filter(function (section) {
        return !usedPelvicSections[section.title] && section !== pouch;
      });
      var leftoverPelvicSections = [];
      if (pouch) leftoverPelvicSections.push(pouch);
      leftoverPelvicSections = leftoverPelvicSections.concat(additionalPelvicSections);
      if (leftoverPelvicSections.length) {
        html += buildReportMeasurementRow(collectPelvicCards(leftoverPelvicSections));
      }
      html += '</div>';
      return html;
    } else if (et === "abdominal" && typeof getAbdominalData === "function") {
      var abdominalSections = getAbdominalReportSections();
      if (!abdominalSections.length) return '';
      var html = '<div class="report-section-title">ABDOMINAL ULTRASOUND — ANATOMICAL ASSESSMENT</div>';
      var abdominalByKey = {};
      abdominalSections.forEach(function (section) {
        abdominalByKey[section.key || section.title] = section;
      });
      var usedAbdominalSections = {};
      function renderAbdominalCard(sections, title) {
        if (!sections.length) return "";
        var cardTitle = title || sections[0].title;
        var sectionHtml = '<section class="report-measurement-card"><div class="report-section-title">' +
          escapeHtml(cardTitle) + '</div>';
        sections.forEach(function (section) {
          usedAbdominalSections[section.key || section.title] = true;
          section.groups.forEach(function (group) {
            var groupTitle = sections.length > 1 ?
              section.title + (group.title ? " — " + group.title : "") : group.title;
            if (groupTitle) sectionHtml += '<div class="report-text abd-report-subtitle"><strong>' +
              escapeHtml(groupTitle) + '</strong></div>';
            sectionHtml += '<table class="report-table report-table-two-column"><tbody>';
            var isRenalDimensions = section.key === "rightKidney" || section.key === "leftKidney";
            var isGallbladderDimensions = section.key === "gallbladder" && group.title === "Size and wall";
            formatReportDimensionRows(group.rows, {
              allowSingleDimension: isRenalDimensions || isGallbladderDimensions
            }).forEach(function (row) {
              sectionHtml += '<tr><th>' + escapeHtml(row[0]) + '</th><td>' + escapeHtml(row[1]) + '</td></tr>';
            });
            sectionHtml += '</tbody></table>';
          });
        });
        return sectionHtml + '</section>';
      }
      function appendAbdominalPair(leftKeys, rightKeys, rightTitle) {
        var leftSections = leftKeys.map(function (key) { return abdominalByKey[key]; }).filter(Boolean);
        var rightSections = rightKeys.map(function (key) { return abdominalByKey[key]; }).filter(Boolean);
        var cards = [
          { html: renderAbdominalCard(leftSections) },
          { html: renderAbdominalCard(rightSections, rightTitle) }
        ];
        var row = buildReportMeasurementRow(cards);
        if (row) html += row;
      }

      var scope = abdominalByKey["Examination Scope"];
      if (scope) {
        html += buildReportMeasurementRow([{ html: renderAbdominalCard([scope]) }]);
      }
      appendAbdominalPair(["liver"], ["gallbladder", "biliaryTree"], "Gallbladder & Biliary Tree");
      appendAbdominalPair(["spleen"], ["pancreas"]);
      appendAbdominalPair(["rightKidney"], ["leftKidney"]);
      appendAbdominalPair(["bladder"], ["prostate"]);
      appendAbdominalPair(["aortaIvc"], ["peritoneum"]);

      var otherAbdominalSections = abdominalSections.filter(function (section) {
        return !usedAbdominalSections[section.key || section.title];
      });
      if (otherAbdominalSections.length) {
        html += buildReportMeasurementRow(otherAbdominalSections.map(function (section) {
          return { html: renderAbdominalCard([section]) };
        }));
      }
      return html;
    }
  } catch (e) {
    console.warn("Could not parse measurement data for preview:", e);
  }
  return '';
}

// Single-gestation obstetric report (unchanged two-column card layout).
function buildObstetricSingleFetusHtml(d, isFirstTrimester, obstetricReport) {
  var biometryRows = [["Number of gestations", String(d.fetusCount)]];
  var biometryKeys = isFirstTrimester
    ? ["GS", "CRL", "YS", "MSD", "FHR"]
    : ["GS", "CRL", "BPD", "HC", "AC", "FL", "EFW"];
  d.fetuses.slice(0, d.fetusCount).forEach(function (fetus, fetusIndex) {
    (d.measurementDefs || []).forEach(function (measurement) {
      var amount = Number(fetus.measurements[measurement.key]);
      if (biometryKeys.indexOf(measurement.key) < 0 || !isFinite(amount) || amount <= 0) return;
      var label = d.fetusCount > 1 ? "Fetus " + (fetusIndex + 1) + " - " : "";
      biometryRows.push([label + measurement.label, getObstetricMeasurementText(measurement, amount)]);
    });
  });

  var datingRows = [];
  d.fetuses.slice(0, d.fetusCount).forEach(function (fetus, fetusIndex) {
    var prefix = d.fetusCount > 1 ? "Fetus " + (fetusIndex + 1) + " - " : "";
    var ageText = getObstetricAgeText(fetus);
    if (ageText) datingRows.push([prefix + "Gestational age", ageText]);
    if (!isFirstTrimester) {
      // In the first trimester FHR is reported with the biometry instead.
      var heartRate = (d.measurementDefs || []).filter(function (item) { return item.key === "FHR"; })[0];
      var heartRateValue = heartRate && Number(fetus.measurements[heartRate.key]);
      if (heartRate && isFinite(heartRateValue) && heartRateValue > 0) {
        datingRows.push([prefix + "Fetal heart rate / cardiac activity",
          getObstetricMeasurementText(heartRate, heartRateValue)]);
      }
      var presentation = fetus.findings && fetus.findings.presentation;
      if (presentation) datingRows.push([prefix + "Presentation", presentation]);
    }
  });
  if (d.fields.lmp) datingRows.push(["LMP", d.fields.lmp]);
  if (d.fields.gaByLmp) datingRows.push(["Gestational age by LMP", d.fields.gaByLmp]);
  if (d.fields.edd) datingRows.push(["EDD", d.fields.edd]);
  if (isFirstTrimester) {
    // First-trimester observations stay under Obstetric Dating so the report
    // keeps only its two first-trimester sections.
    if (d.fields.previousScanGa) datingRows.push(["Gestational age by previous scan", d.fields.previousScanGa]);
    if (d.fields.typeOfTwins) datingRows.push(["Gestation type", d.fields.typeOfTwins]);
    [["uterine", "Uterine findings"], ["adnexal", "Adnexal findings"], ["other", "Other observations"]]
      .forEach(function (row) {
        if (d.fields[row[0]]) datingRows.push([row[1], d.fields[row[0]]]);
      });
  } else {
    obstetricReport.placenta.forEach(function (row) {
      if (row[1]) datingRows.push(["Placenta - " + row[0], row[1]]);
    });
  }

  function renderObstetricCard(title, rows) {
    if (!rows.length) return "";
    var result = '<section class="report-measurement-card"><div class="report-section-title">' +
      escapeHtml(title) + '</div><table class="report-table report-table-two-column"><tbody>';
    rows.forEach(function (row) {
      result += '<tr><th>' + escapeHtml(row[0]) + '</th><td>' + escapeHtml(row[1]) + '</td></tr>';
    });
    return result + '</tbody></table></section>';
  }

  return buildReportMeasurementRow([
    { html: renderObstetricCard("OBSTETRIC BIOMETRY & MEASUREMENTS", biometryRows) },
    { html: renderObstetricCard("OBSTETRIC DATING & FINDINGS", datingRows) }
  ]);
}

// ---------------------------------------------------------------------------
// Multiple pregnancy (2 or more fetuses) report tables.
// Every fetus is rendered in its own column, so row labels no longer repeat a
// "Fetus X - " prefix. Weight (EFW) and fetal heart rate (FHR) are never
// averaged; linear measurements keep their average.
// ---------------------------------------------------------------------------
var OB_REPORT_UNAVERAGED_KEYS = ["EFW", "FHR"];

function getObstetricReportFetuses(data) {
  // Always returns exactly fetusCount entries so every row lines up with the
  // per-fetus columns, even when a fetus has not been filled in yet.
  var fetuses = [];
  for (var fetusIndex = 0; fetusIndex < data.fetusCount; fetusIndex++) {
    fetuses.push((data.fetuses || [])[fetusIndex] || { measurements: {}, findings: {} });
  }
  return fetuses;
}

function getObstetricReportFetusHeaders(fetusCount, withAverage) {
  var headers = [];
  for (var fetusIndex = 0; fetusIndex < fetusCount; fetusIndex++) {
    headers.push("Fetus " + (fetusIndex + 1));
  }
  if (withAverage) headers.push("Average");
  return headers;
}

function buildObstetricReportMultiFetusTable(firstHeader, columnHeaders, rows) {
  if (!rows.length) return "";
  var html = '<table class="report-table report-multi-fetus-table"><thead><tr><th>' +
    escapeHtml(firstHeader) + '</th>';
  columnHeaders.forEach(function (header) {
    html += '<th>' + escapeHtml(header) + '</th>';
  });
  html += '</tr></thead><tbody>';
  rows.forEach(function (row) {
    var title = row.title ? ' title="' + escapeHtml(row.title) + '"' : "";
    html += '<tr><th' + title + '>' + escapeHtml(row.label) + '</th>';
    if (row.span != null) {
      // Shared value (dating, gestation type, placenta, observations): spans
      // every fetus column plus the average column.
      html += '<td class="report-multi-fetus-shared" colspan="' + columnHeaders.length + '">' +
        escapeHtml(row.span) + '</td></tr>';
      return;
    }
    (row.values || []).forEach(function (value) {
      html += '<td>' + escapeHtml(value) + '</td>';
    });
    if (row.average != null) {
      html += '<td class="report-multi-fetus-average">' + escapeHtml(row.average) + '</td>';
    }
    html += '</tr>';
  });
  return html + '</tbody></table>';
}

function getObstetricReportAbbreviation(measurement) {
  // Canonical keys are the standard report abbreviations (GS, CRL, YS, MSD,
  // BPD, HC, AC, FL, HL, EFW, FHR).
  return (measurement && (measurement.key || measurement.label)) || "";
}

function getObstetricReportMultipleBiometryRows(data, isFirstTrimester) {
  var fetuses = getObstetricReportFetuses(data);
  var biometryKeys = isFirstTrimester
    ? ["GS", "CRL", "YS", "MSD", "FHR"]
    : ["GS", "CRL", "BPD", "HC", "AC", "FL", "HL", "EFW"];
  var rows = [];
  (data.measurementDefs || []).forEach(function (measurement) {
    if (biometryKeys.indexOf(measurement.key) < 0) return;
    var values = [];
    var measuredValues = [];
    fetuses.forEach(function (fetus) {
      var amount = Number(fetus.measurements[measurement.key]);
      if (isFinite(amount) && amount > 0) {
        values.push(getObstetricMeasurementText(measurement, amount));
        measuredValues.push(amount);
      } else {
        values.push("-");
      }
    });
    if (!measuredValues.length) return;
    var averageText = "-";
    if (OB_REPORT_UNAVERAGED_KEYS.indexOf(measurement.key) < 0) {
      var averageValue = getObstetricAverage(measuredValues);
      if (averageValue != null) averageText = getObstetricMeasurementText(measurement, averageValue);
    }
    rows.push({
      label: getObstetricReportAbbreviation(measurement),
      title: measurement.label,
      values: values,
      average: averageText
    });
  });
  return rows;
}

function getObstetricReportMultipleDatingRows(data, isFirstTrimester, obstetricReport) {
  var fetuses = getObstetricReportFetuses(data);
  var rows = [];

  // Gestational age per fetus plus the averaged gestational age.
  var ageValues = [];
  var hasAge = false;
  fetuses.forEach(function (fetus) {
    var ageText = getObstetricAgeText(fetus);
    if (ageText) hasAge = true;
    ageValues.push(ageText || "-");
  });
  if (hasAge) {
    var averageAgeText = "-";
    var averageAge = getObstetricGestationalAge(fetuses);
    if (averageAge) {
      averageAgeText = averageAge.weeks + " weeks " + averageAge.days + " days (+/- " +
        getObstetricGestationalAgeErrorMargin(fetuses) + " days)";
    }
    rows.push({ label: "GA", title: "Gestational age", values: ageValues, average: averageAgeText });
  }

  if (!isFirstTrimester) {
    // In the first trimester FHR is reported with the biometry instead.
    var heartRate = (data.measurementDefs || []).filter(function (item) { return item.key === "FHR"; })[0];
    if (heartRate) {
      var heartRateValues = fetuses.map(function (fetus) {
        var amount = Number(fetus.measurements[heartRate.key]);
        return isFinite(amount) && amount > 0 ? getObstetricMeasurementText(heartRate, amount) : "-";
      });
      if (heartRateValues.some(function (text) { return text !== "-"; })) {
        rows.push({ label: "FHR", title: "Fetal heart rate / cardiac activity", values: heartRateValues, average: "-" });
      }
    }
    var presentationValues = fetuses.map(function (fetus) {
      var presentation = fetus.findings && fetus.findings.presentation;
      return presentation || "-";
    });
    if (presentationValues.some(function (text) { return text !== "-"; })) {
      rows.push({ label: "Presentation", values: presentationValues, average: "-" });
    }
  }

  var fields = data.fields || {};
  if (fields.lmp) rows.push({ label: "LMP", title: "Last menstrual period", span: fields.lmp });
  if (fields.gaByLmp) rows.push({ label: "GA by LMP", title: "Gestational age by last menstrual period", span: fields.gaByLmp });
  if (fields.edd) rows.push({ label: "EDD", title: "Estimated date of delivery", span: fields.edd });
  if (isFirstTrimester) {
    // First-trimester observations stay under Obstetric Dating so the report
    // keeps only its two first-trimester sections.
    if (fields.previousScanGa) rows.push({ label: "GA by previous scan", span: fields.previousScanGa });
    // Gestation type belongs with the dating findings, not a standalone section.
    if (fields.typeOfTwins) rows.push({ label: "Gestation type", span: fields.typeOfTwins });
    [["uterine", "Uterine findings"], ["adnexal", "Adnexal findings"], ["other", "Other observations"]]
      .forEach(function (row) {
        if (fields[row[0]]) rows.push({ label: row[1], span: fields[row[0]] });
      });
  } else {
    if (fields.typeOfTwins) rows.push({ label: "Gestation type", span: fields.typeOfTwins });
    (obstetricReport.placenta || []).forEach(function (row) {
      // Placenta rows are already labelled per placenta/fetus, so no prefix.
      if (row[1]) rows.push({ label: row[0], span: row[1] });
    });
  }
  return rows;
}

function buildObstetricMultipleFetusHtml(data, isFirstTrimester, obstetricReport) {
  var columnHeaders = getObstetricReportFetusHeaders(data.fetusCount, true);
  var biometryRows = getObstetricReportMultipleBiometryRows(data, isFirstTrimester);
  var datingRows = getObstetricReportMultipleDatingRows(data, isFirstTrimester, obstetricReport);

  var biometryCard = '<section class="report-measurement-card">' +
    '<div class="report-section-title">OBSTETRIC BIOMETRY &amp; MEASUREMENTS</div>' +
    '<div class="report-text"><strong>Number of gestations:</strong> ' +
    escapeHtml(String(data.fetusCount)) + '</div>' +
    buildObstetricReportMultiFetusTable("Measurement", columnHeaders, biometryRows) +
    '</section>';

  var datingCard = datingRows.length
    ? '<section class="report-measurement-card">' +
      '<div class="report-section-title">OBSTETRIC DATING &amp; FINDINGS</div>' +
      buildObstetricReportMultiFetusTable("Parameter / Finding", columnHeaders, datingRows) +
      '</section>'
    : "";

  // Each table spans the full report width so the per-fetus columns fit.
  return buildReportMeasurementRow([{ html: biometryCard }]) +
    buildReportMeasurementRow([{ html: datingCard }]);
}

function renderPelvicReportSection(section, singleDimensionSections) {
  var reportRows = formatReportDimensionRows(section.rows, {
    allowSingleDimension: singleDimensionSections.indexOf(section.title) >= 0,
    widthAsAp: /^(Right|Left) (Ovary|Adnexa)$/.test(section.title),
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
