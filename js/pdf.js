// pdf.js
/* ==========================================================================
   js/pdf.js - PDF Generation module for Ultrasound Reporting System
   ========================================================================== */

var defaultLogoDataUrl = null;

(function loadDefaultLogo() {
  try {
    var xhr = new XMLHttpRequest();
    xhr.open("GET", "assets/logo.png", true);
    xhr.responseType = "blob";
    xhr.onload = function () {
      if (xhr.status === 200) {
        var reader = new FileReader();
        reader.onload = function (e) { defaultLogoDataUrl = e.target.result; };
        reader.readAsDataURL(xhr.response);
      }
    };
    xhr.send();
  } catch (e) {}
})();

async function generateAndSavePdf() {
  try {
    if (typeof window.html2canvas !== "function") {
      throw new Error("The offline PDF renderer is not available.");
    }
    if (typeof updatePreview === "function") updatePreview();
    var preview = document.getElementById("reportPreview");
    if (!preview || !preview.firstElementChild) {
      throw new Error("The report preview is not available to export.");
    }
    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    var pageWidth = doc.internal.pageSize.getWidth();
    var pageHeight = doc.internal.pageSize.getHeight();
    var canvas = await window.html2canvas(preview, {
      scale: 2,
      backgroundColor: "#ffffff",
      logging: false,
      useCORS: true,
      width: preview.scrollWidth,
      height: preview.scrollHeight,
      windowWidth: preview.scrollWidth,
      windowHeight: preview.scrollHeight
    });
    if (!canvas.width || !canvas.height) {
      throw new Error("The report preview could not be rendered.");
    }

    var imageHeight = canvas.height * pageWidth / canvas.width;
    var pageCount = Math.max(1, Math.ceil((imageHeight - 0.1) / pageHeight));
    var imageData = canvas.toDataURL("image/jpeg", 0.95);
    for (var pageIndex = 0; pageIndex < pageCount; pageIndex++) {
      if (pageIndex > 0) doc.addPage();
      doc.addImage(imageData, "JPEG", 0, -pageIndex * pageHeight, pageWidth, imageHeight);
    }
    await savePdf(doc, buildFilename());
    canvas.width = 0;
    canvas.height = 0;
  } catch (err) {
    console.error(err);
    alert("PDF generation failed: " + (err && err.message ? err.message : err));
  }
}

function buildFilename() {
  var p = getPatientData();
  var name = (p.name || "PATIENT").toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  if (!name) name = "PATIENT";
  var date = p.date || new Date().toISOString().slice(0, 10);
  return name + "_USS_" + date + ".pdf";
}

async function buildPdf() {
  var jsPDF = window.jspdf.jsPDF;
  var doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  var pageW = doc.internal.pageSize.getWidth();
  var pageH = doc.internal.pageSize.getHeight();
  
  var margin = 10;
  var contentW = pageW - margin * 2;
  var y = margin;

  var s = typeof appSettings !== "undefined" ? appSettings : {};
  var p = getPatientData();
  var findings = val("findingsText");
  var conclusion = val("conclusionText");
  var clinicianName = val("clinicianName");
  var reportDT = val("reportDateTime");
  var signature = val("signatureText");
  var logoSrc = s.logoDataUrl || defaultLogoDataUrl;

  function ensureSpace(needed) {
    if (y + needed > pageH - margin - 8) {
      doc.addPage();
      y = margin;
    }
  }

  function addText(text, size, bold, color) {
    if (!text) return;
    doc.setFontSize(size || 9.5);
    doc.setFont("helvetica", bold ? "bold" : "normal");
    if (color) doc.setTextColor.apply(doc, color); else doc.setTextColor(31, 41, 55);
    var lines = doc.splitTextToSize(text, contentW);
    for (var i = 0; i < lines.length; i++) {
      ensureSpace(4.5);
      doc.text(lines[i], margin, y);
      y += 4.5;
    }
  }

  function addSectionTitle(title) {
    ensureSpace(8);
    y += 1.5;
    doc.setFontSize(10.5);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 58, 138);
    doc.text(title, margin, y);
    y += 1.5;
    doc.setDrawColor(13, 148, 136);
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageW - margin, y);
    y += 4;
  }

  // ==========================================
  // FIXED HEADER (PREVENTS OVERLAP IN ALL CASES)
  // ==========================================
  var headerCenter = pageW / 2;
  var logoRendered = false;
  var logoAreaHeight = 18;

  if (logoSrc) {
    try {
      var imgProps = doc.getImageProperties(logoSrc);
      var logoW = 18;
      var logoH = (imgProps.height / imgProps.width) * logoW;

      if (logoH > logoAreaHeight) {
        logoH = logoAreaHeight;
        logoW = (imgProps.width / imgProps.height) * logoH;
      }

      doc.addImage(
        logoSrc,
        imgProps.fileType || "PNG",
        headerCenter - logoW / 2,
        y,
        logoW,
        logoH
      );
      
      logoRendered = true;
      y += logoH + 4;
    } catch (e) {
      console.warn("Logo rendering failed:", e);
    }
  }

  if (!logoRendered) {
    y += 2;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(30, 58, 138);
  doc.text(s.facilityName || "ALPHA HEALTH CENTRE III", headerCenter, y, { align: "center" });
  y += 5;

  if (s.address) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(107, 114, 128);
    doc.text(s.address, headerCenter, y, { align: "center" });
    y += 4;
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(107, 114, 128);
  var contactStr = "Tel: " + (s.phone || "") + "  |  Email: " + (s.email || "");
  doc.text(contactStr, headerCenter, y, { align: "center" });
  y += 5;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(30, 58, 138);
  doc.text("ULTRASOUND SCAN REPORT", headerCenter, y, { align: "center" });
  y += 4;

  doc.setFontSize(8.5);
  doc.setTextColor(13, 148, 136);
  doc.text("SONOGRAPHIC EXAMINATION", headerCenter, y, { align: "center" });
  y += 3.5;

  doc.setDrawColor(13, 148, 136);
  doc.setLineWidth(0.6);
  doc.line(margin, y, pageW - margin, y);
  y += 5;

  doc.setTextColor(31, 41, 55);

  // ==========================================
  // PATIENT & EXAMINATION DETAILS
  // ==========================================
  addSectionTitle("PATIENT & EXAMINATION DETAILS");
  var kvRows = [
    ["Patient name", p.name || "", "Age / Sex", (p.age || "") + " / " + (p.sex || "")],
    ["OPD / Patient No", p.number || "", "Examination date", p.date || ""],
    ["Examination type", p.examType ? p.examType.toUpperCase() + " USS" : "", "Technique", p.technique || ""],
    ["Referring clinician", p.referring || "", "Contact number", p.contact || ""]
  ];

  doc.autoTable({
    startY: y,
    head: [],
    body: kvRows,
    theme: "plain",
    styles: { fontSize: 8.5, cellPadding: 1 },
    columnStyles: {
      0: { fontStyle: "bold", textColor: [30, 58, 138], cellWidth: 35 },
      1: { cellWidth: 55 },
      2: { fontStyle: "bold", textColor: [30, 58, 138], cellWidth: 35 },
      3: { cellWidth: contentW - 125 }
    },
    margin: { left: margin, right: margin }
  });
  y = doc.lastAutoTable.finalY + 2;

  // ==========================================
  // CLINICAL INDICATION & FINDINGS
  // ==========================================
  if (p.indication) {
    addSectionTitle("CLINICAL INFORMATION");
    addText("Clinical indication: " + p.indication, 9);
  }

  addSectionTitle("ULTRASOUND FINDINGS");
  addText(findings || "No findings recorded.", 9);

  // ==========================================
  // MEASUREMENTS & EXTRAS MODULE
  // ==========================================
  if (p.examType) {
    y = renderMeasurementsPdf(doc, p.examType, margin, contentW, pageW, pageH, y, addSectionTitle, ensureSpace);
  }

  // ==========================================
  // ULTRASOUND IMAGES
  // ==========================================
  var imgs = (appState && appState.images) ? appState.images.filter(Boolean) : [];
  if (imgs.length > 0) {
    addSectionTitle("ULTRASOUND IMAGES");
    y = renderImagesPdf(doc, imgs, margin, contentW, pageW, pageH, y, ensureSpace);
  }

  // ==========================================
  // CONCLUSION & CLINICIAN
  // ==========================================
  addSectionTitle("CONCLUSION");
  addText(conclusion || "N/A", 9);

  addSectionTitle("REPORTING CLINICIAN");
  addText("Name: " + clinicianName, 9);
  addText("Date & time: " + reportDT, 9);
  if (signature) addText("Signature: " + signature, 9);
  
  y += 2;
  addText("Disclaimer: This report is based on the sonographic findings obtained during the examination. All measurements and interpretations should be considered in conjunction with clinical presentation.", 7.5, false, [107, 114, 128]);

  // ==========================================
  // FOOTER & PAGE NUMBERING
  // ==========================================
  var totalPages = doc.getNumberOfPages();
  for (var pg = 1; pg <= totalPages; pg++) {
    doc.setPage(pg);
    doc.setFontSize(7.5);
    doc.setTextColor(107, 114, 128);
    var facilityTitle = s.facilityName || "Alpha Health Centre III";
    doc.text(facilityTitle + " - Ultrasound Reporting System | Page " + pg + " of " + totalPages, pageW / 2, pageH - 5, { align: "center" });
  }

  return doc;
}

function renderMeasurementsPdf(doc, examType, margin, contentW, pageW, pageH, y, addSectionTitle, ensureSpace) {
  if (examType === "obstetric") {
    var d = typeof getObstetricData === "function" ? getObstetricData() : null;
    if (!d) return y;

    addSectionTitle("RELEVANT STRUCTURED EXAMINATION MEASUREMENTS");

    if (d.trimester) {
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(30, 58, 138);
      ensureSpace(4);
      doc.text("Trimester: " + (typeof trimesterLabel === "function" ? trimesterLabel(d.trimester) : d.trimester), margin, y);
      y += 4;
      doc.setTextColor(31, 41, 55);
    }

    if (d.measurementDefs && d.measurementDefs.length > 0) {
      var relevantDefs = d.measurementDefs.filter(function (m) {
        return d.fetuses.slice(0, d.fetusCount).some(function (fetus) {
          var value = fetus.measurements[m.key];
          return value != null && String(value).trim() !== "";
        });
      });

      if (relevantDefs.length > 0) {
        if (d.fetusCount > 1) {
          var measurementHeaders = ["Parameter"];
          for (var fetusIndex = 0; fetusIndex < d.fetusCount; fetusIndex++) {
            measurementHeaders.push("Fetus " + (fetusIndex + 1));
          }
          measurementHeaders.push("Average");

          doc.autoTable({
            startY: y,
            head: [measurementHeaders],
            body: relevantDefs.map(function (m) {
              var row = [m.label];
              d.fetuses.slice(0, d.fetusCount).forEach(function (fetus) {
                var value = fetus.measurements[m.key];
                row.push(value ? (typeof getObstetricMeasurementText === "function"
                  ? getObstetricMeasurementText(m, value)
                  : value + " " + m.unit) : "-");
              });
              var averageExcluded = m.key === "EFW" || m.key === "FHR";
              var average = averageExcluded ? null : getObstetricAverage(
                d.fetuses.slice(0, d.fetusCount).map(function (fetus) { return fetus.measurements[m.key]; })
              );
              var averageText = average == null ? "-" : (typeof getObstetricMeasurementText === "function"
                ? getObstetricMeasurementText(m, average.toFixed(1))
                : average.toFixed(1) + " " + m.unit);
              row.push(averageText);
              return row;
            }),
            styles: { fontSize: 8, cellPadding: 1 },
            headStyles: { fillColor: [234, 242, 251], textColor: [30, 58, 138], fontStyle: "bold" },
            margin: { left: margin, right: margin }
          });
        } else {
          doc.autoTable({
            startY: y,
            head: [["Parameter", "Measurement", "Unit"]],
            body: relevantDefs.map(function (m) {
              var value = d.fetuses[0].measurements[m.key];
              var text = value ? (typeof getObstetricMeasurementText === "function"
                ? getObstetricMeasurementText(m, value)
                : value + " " + m.unit) : "-";
              return [m.label, text, m.unit];
            }),
            styles: { fontSize: 8, cellPadding: 1 },
            headStyles: { fillColor: [234, 242, 251], textColor: [30, 58, 138], fontStyle: "bold" },
            margin: { left: margin, right: margin }
          });
        }
        y = doc.lastAutoTable.finalY + 2;
      }
    }

    var f = d.fields || {};
    var extras = [];
    if (f.ga) extras.push(["Gestational age", f.ga]);
    if (f.edd) extras.push(["EDD", f.edd]);
    if (f.cardiac) extras.push(["Fetal cardiac activity", f.cardiac]);
    if (f.presentation) extras.push(["Fetal presentation", f.presentation]);
    if (f.lie) extras.push(["Fetal lie", f.lie]);
    if (f.placentaLoc) extras.push(["Placental location", f.placentaLoc]);
    if (f.af) extras.push(["Amniotic fluid", f.af]);

    if (extras.length) {
      doc.autoTable({
        startY: y,
        head: [],
        body: extras,
        theme: "plain",
        styles: { fontSize: 8, cellPadding: 1 },
        columnStyles: { 0: { fontStyle: "bold", textColor: [30, 58, 138], cellWidth: 45 }, 1: { cellWidth: contentW - 45 } },
        margin: { left: margin, right: margin }
      });
      y = doc.lastAutoTable.finalY + 2;
    }
  } else if (examType === "pelvic") {
    var pd = typeof getPelvicData === "function" ? getPelvicData() : null;
    if (pd) {
      addSectionTitle("RELEVANT STRUCTURED EXAMINATION MEASUREMENTS");

      if (pd.isMale) {
        var maleSections = [
          { title: "Urinary Bladder", obj: pd.bladder },
          { title: "Prostate Gland", obj: pd.prostate },
          { title: "Seminal Vesicles & Space", obj: pd.seminalVesicles }
        ];

        for (var msi = 0; msi < maleSections.length; msi++) {
          var msec = maleSections[msi];
          var mrows = [];
          for (var mk in msec.obj) {
            if (msec.obj[mk] && String(msec.obj[mk]).trim() !== "") {
              mrows.push([mk, msec.obj[mk]]);
            }
          }
          if (mrows.length) {
            doc.setFontSize(8.5); doc.setFont("helvetica", "bold"); doc.setTextColor(30, 58, 138);
            ensureSpace(5); doc.text(msec.title, margin, y); y += 4; doc.setTextColor(31, 41, 55);
            if (typeof formatReportDimensionRows === "function") {
              mrows = formatReportDimensionRows(mrows, {
                allowSingleDimension: true,
                widthAsAp: msec.title === "Prostate Gland",
                textOrder: msec.title === "Prostate Gland" ? "lengthWidthAp" : "",
                requireCompleteDimensionsForVolumes: true
              });
            }
            doc.autoTable({
              startY: y, head: [], body: mrows, theme: "plain",
              styles: { fontSize: 8, cellPadding: 1 },
              columnStyles: { 0: { fontStyle: "bold", textColor: [30, 58, 138], cellWidth: 45 }, 1: { cellWidth: contentW - 45 } },
              margin: { left: margin, right: margin }
            });
            y = doc.lastAutoTable.finalY + 2;
          }
        }
      } else {
        var femaleSections = [
          { title: "Uterus", obj: pd.uterus },
          { title: "Right Ovary", obj: pd.rightOvary },
          { title: "Left Ovary", obj: pd.leftOvary },
          { title: "Adnexa", obj: pd.adnexa },
          { title: "Urinary Bladder Assessment", obj: pd.bladder },
          { title: "Pouch of Douglas", obj: pd.pod }
        ];

        for (var fsi = 0; fsi < femaleSections.length; fsi++) {
          var fsec = femaleSections[fsi];
          var frows = [];
          for (var fk in fsec.obj) {
            if (fsec.obj[fk] && String(fsec.obj[fk]).trim() !== "") {
              frows.push([fk, fsec.obj[fk]]);
            }
          }
          if (frows.length) {
            doc.setFontSize(8.5); doc.setFont("helvetica", "bold"); doc.setTextColor(30, 58, 138);
            ensureSpace(5); doc.text(fsec.title, margin, y); y += 4; doc.setTextColor(31, 41, 55);
            if (typeof formatReportDimensionRows === "function") {
              frows = formatReportDimensionRows(frows, {
                allowSingleDimension: true,
                widthAsAp: fsec.title === "Right Ovary" || fsec.title === "Left Ovary",
                textOrder: fsec.title === "Uterus" ? "lengthWidthAp" : "",
                requireCompleteDimensionsForVolumes: true
              });
            }
            doc.autoTable({
              startY: y, head: [], body: frows, theme: "plain",
              styles: { fontSize: 8, cellPadding: 1 },
              columnStyles: { 0: { fontStyle: "bold", textColor: [30, 58, 138], cellWidth: 45 }, 1: { cellWidth: contentW - 45 } },
              margin: { left: margin, right: margin }
            });
            y = doc.lastAutoTable.finalY + 2;
          }
        }
      }

      if (pd.additional && pd.additional.trim() !== "") {
        doc.setFontSize(8.5); doc.setFont("helvetica", "bold"); doc.setTextColor(30, 58, 138);
        ensureSpace(5); doc.text("Additional Findings", margin, y); y += 4; doc.setTextColor(31, 41, 55);
        addText(pd.additional, 8.5);
      }
    }
  } else if (examType === "abdominal") {
    var abdominalSections = typeof getAbdominalReportSections === "function"
      ? getAbdominalReportSections()
      : [];
    for (var abdominalIndex = 0; abdominalIndex < abdominalSections.length; abdominalIndex++) {
      var abdominalSection = abdominalSections[abdominalIndex];
      addSectionTitle(abdominalSection.title);
      for (var abdominalGroupIndex = 0; abdominalGroupIndex < abdominalSection.groups.length; abdominalGroupIndex++) {
        var abdominalGroup = abdominalSection.groups[abdominalGroupIndex];
        if (abdominalGroup.title) {
          doc.setFontSize(8.5);
          doc.setFont("helvetica", "bold");
          doc.setTextColor(30, 58, 138);
          ensureSpace(5);
          doc.text(abdominalGroup.title, margin, y);
          y += 4;
          doc.setTextColor(31, 41, 55);
        }
        var abdominalRows = abdominalGroup.rows;
        if (typeof formatReportDimensionRows === "function") {
          var isRenalDimensions = abdominalSection.title === "Right kidney" || abdominalSection.title === "Left kidney";
          var isGallbladderDimensions = abdominalSection.title === "Gallbladder" && abdominalGroup.title === "Size and wall";
          abdominalRows = formatReportDimensionRows(abdominalRows, {
            allowSingleDimension: isRenalDimensions || isGallbladderDimensions,
            requireCompleteDimensionsForVolumes: true
          });
        }
        if (abdominalRows.length) {
          doc.autoTable({
            startY: y,
            head: [],
            body: abdominalRows,
            theme: "plain",
            styles: { fontSize: 8, cellPadding: 1 },
            columnStyles: { 0: { fontStyle: "bold", textColor: [30, 58, 138], cellWidth: 45 }, 1: { cellWidth: contentW - 45 } },
            margin: { left: margin, right: margin }
          });
          y = doc.lastAutoTable.finalY + 2;
        }
      }
    }
  }
  return y;
}

function renderImagesPdf(doc, imgs, margin, contentW, pageW, pageH, y, ensureSpace) {
  var n = imgs.length;
  var gap = 4;
  var colW = (contentW - gap * (n - 1)) / n;
  var maxImgH = 35;

  var props = imgs.map(function (im) {
    try { return doc.getImageProperties(im.dataUrl); } catch (e) { return null; }
  });

  var heights = imgs.map(function (im, idx) {
    var pr = props[idx];
    if (!pr) return 25;
    var calcH = (pr.height / pr.width) * colW;
    return Math.min(calcH, maxImgH);
  });

  var rowH = Math.max.apply(null, heights);
  ensureSpace(rowH + 6);

  var startX = margin;
  for (var i = 0; i < n; i++) {
    var pr2 = props[i];
    var h2 = heights[i];
    var w2 = pr2 ? (pr2.width / pr2.height) * h2 : colW;
    if (w2 > colW) { w2 = colW; }
    
    var x = startX + i * (colW + gap) + (colW - w2) / 2;
    var imgY = y;

    try {
      var fmt = (pr2 && pr2.fileType) ? pr2.fileType : "JPEG";
      doc.addImage(imgs[i].dataUrl, fmt, x, imgY, w2, h2);
    } catch (e) {}

    doc.setFontSize(7.5);
    doc.setTextColor(107, 114, 128);
    var cap = imgs[i].description || ("IMAGE " + (i + 1));
    doc.text(cap, startX + i * (colW + gap) + colW / 2, y + rowH + 3, { align: "center" });
  }

  y += rowH + 6;
  return y;
}

async function savePdf(doc, filename) {
  if (window.showSaveFilePicker) {
    try {
      var handle = await window.showSaveFilePicker({
        suggestedName: filename,
        types: [{ description: "PDF Document", accept: { "application/pdf": [".pdf"] } }]
      });
      var writable = await handle.createWritable();
      var blob = doc.output("blob");
      await writable.write(blob);
      await writable.close();
      return;
    } catch (e) {
      if (e && e.name === "AbortError") return;
      console.warn("Save file picker bypassed, falling back to download:", e);
    }
  }
  doc.save(filename);
}