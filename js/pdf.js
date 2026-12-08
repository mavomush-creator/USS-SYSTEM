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
        reader.onload = function (event) { defaultLogoDataUrl = event.target.result; };
        reader.readAsDataURL(xhr.response);
      }
    };
    xhr.send();
  } catch (error) {
    console.warn("The default facility logo could not be loaded for PDF export.", error);
  }
})();

async function generateAndSavePdf() {
  try {
    if (!window.jspdf || typeof window.jspdf.jsPDF !== "function") {
      throw new Error("The PDF library is not available. Refresh the application and try again.");
    }
    var doc = await buildPdf();
    await savePdf(doc, buildFilename());
  } catch (error) {
    console.error(error);
    alert("PDF generation failed: " + (error && error.message ? error.message : error));
  }
}

function buildFilename() {
  var patient = getPatientData();
  var name = (patient.name || "PATIENT").toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  if (!name) name = "PATIENT";
  var examType = typeof normalizeExamType === "function" ? normalizeExamType(patient.examType) : patient.examType;
  var examLabel = examType ? String(examType).toUpperCase() + "_USS" : "USS";
  var trimester = "";
  if (examType === "obstetric" && typeof getObstetricData === "function") {
    var obstetricData = getObstetricData();
    if (obstetricData && obstetricData.trimester) {
      trimester = "_" + String(obstetricData.trimester).toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "");
    }
  }
  var date = String(patient.date || new Date().toISOString().slice(0, 10))
    .replace(/[^0-9]+/g, "_").replace(/^_+|_+$/g, "");
  return name + "_" + examLabel + trimester + "_" + date + ".pdf";
}

async function buildPdf() {
  if (!window.jspdf || typeof window.jspdf.jsPDF !== "function") {
    throw new Error("The PDF library is not available. Refresh the application and try again.");
  }

  var report = document.getElementById("reportPreview");
  if (!report || !report.firstElementChild || !report.offsetWidth) {
    throw new Error("The Live Report Preview is unavailable. Open the report preview and try again.");
  }
  if (document.fonts && document.fonts.ready) await document.fonts.ready;

  var clone = report.cloneNode(true);
  copyReportComputedStyles(report, clone);
  clone.style.width = report.offsetWidth + "px";
  clone.style.height = "auto";
  clone.style.minHeight = "297mm";
  clone.style.margin = "0";
  clone.style.boxShadow = "none";
  clone.style.overflow = "visible";
  clone.style.transform = "none";
  clone.style.zoom = "1";
  clone.setAttribute("xmlns", "http://www.w3.org/1999/xhtml");

  var signoffs = clone.querySelectorAll(".report-facility-signoff");
  for (var signoffIndex = 0; signoffIndex < signoffs.length; signoffIndex++) {
    signoffs[signoffIndex].style.display = "none";
  }
  await embedReportImages(report, clone);

  var stage = document.createElement("div");
  stage.style.position = "fixed";
  stage.style.left = "-100000px";
  stage.style.top = "0";
  stage.style.width = report.offsetWidth + "px";
  stage.style.zIndex = "-1";
  stage.appendChild(clone);
  document.body.appendChild(stage);

  try {
    await waitForReportImages(clone);
    var dimensions = measureReportClone(clone);
    var layout = chooseReportPdfLayout(dimensions.width, dimensions.height, dimensions.breaks);
    var naturalScale = 210 / dimensions.width;

    if (layout.scale < naturalScale * 0.92) {
      compactReportClone(clone);
      dimensions = measureReportClone(clone);
      layout = chooseReportPdfLayout(dimensions.width, dimensions.height, dimensions.breaks);
    }

    var rasterScale = Math.min(3, Math.sqrt(16000000 / (dimensions.width * dimensions.height)));
    rasterScale = Math.min(rasterScale, 30000 / dimensions.width, 30000 / dimensions.height);
    if (!isFinite(rasterScale) || rasterScale <= 0) {
      throw new Error("The report is too large to render as a high-resolution PDF.");
    }

    var canvas = await renderReportCloneToCanvas(clone, dimensions.width, dimensions.height, rasterScale);
    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
    var pageW = doc.internal.pageSize.getWidth();
    var pageH = doc.internal.pageSize.getHeight();
    var pageTop = 5;
    var pageBottom = 13;
    var segments = layout.pages === 1
      ? [{ start: 0, end: dimensions.height }]
      : [{ start: 0, end: layout.split }, { start: layout.split, end: dimensions.height }];
    var facilityName = typeof appSettings !== "undefined" && appSettings.facilityName
      ? appSettings.facilityName
      : "ALPHA HEALTH CENTRE III";

    segments.forEach(function (segment, index) {
      if (index > 0) doc.addPage();

      var sourceTop = Math.round(segment.start * rasterScale);
      var sourceBottom = Math.round(segment.end * rasterScale);
      var sliceHeight = Math.max(1, sourceBottom - sourceTop);
      var pageCanvas = document.createElement("canvas");
      pageCanvas.width = canvas.width;
      pageCanvas.height = sliceHeight;
      var context = pageCanvas.getContext("2d");
      if (!context) throw new Error("Could not prepare the PDF page image.");
      context.fillStyle = "#fff";
      context.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      context.drawImage(canvas, 0, sourceTop, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight);

      var imageWidth = dimensions.width * layout.scale;
      var imageHeight = sliceHeight / rasterScale * layout.scale;
      doc.addImage(pageCanvas.toDataURL("image/png"), "PNG", (pageW - imageWidth) / 2, pageTop, imageWidth, imageHeight);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(107, 114, 128);
      var footer = facilityName + ", USS REPORTING SYSTEM | Page " + (index + 1) + " of " + segments.length;
      doc.text(footer, pageW - 8, pageH - pageBottom / 2, {
        align: "right",
        maxWidth: pageW - 16
      });
    });

    return doc;
  } finally {
    if (stage.parentNode) stage.parentNode.removeChild(stage);
  }
}

function copyReportComputedStyles(source, clone) {
  var computed = window.getComputedStyle(source);
  for (var styleIndex = 0; styleIndex < computed.length; styleIndex++) {
    var property = computed[styleIndex];
    clone.style.setProperty(property, computed.getPropertyValue(property), computed.getPropertyPriority(property));
  }
  for (var childIndex = 0; childIndex < source.children.length; childIndex++) {
    if (clone.children[childIndex]) copyReportComputedStyles(source.children[childIndex], clone.children[childIndex]);
  }
}

async function embedReportImages(source, clone) {
  var originalImages = source.querySelectorAll("img");
  var clonedImages = clone.querySelectorAll("img");
  var settingsLogo = typeof appSettings !== "undefined" && typeof appSettings.logoDataUrl === "string"
    ? appSettings.logoDataUrl
    : defaultLogoDataUrl;

  for (var imageIndex = 0; imageIndex < clonedImages.length; imageIndex++) {
    var image = clonedImages[imageIndex];
    var sourceValue = image.getAttribute("src") || "";
    if (/^data:/i.test(sourceValue)) continue;

    if (settingsLogo && /^data:/i.test(settingsLogo) &&
        (image.classList.contains("report-logo") || image.classList.contains("report-watermark"))) {
      image.setAttribute("src", settingsLogo);
      continue;
    }

    var original = originalImages[imageIndex];
    if (!original) throw new Error("A report image could not be prepared for PDF export.");
    image.setAttribute("src", await reportImageToDataUrl(original));
  }
}

async function reportImageToDataUrl(image) {
  if (typeof image.decode === "function") {
    await image.decode();
  } else if (!image.complete) {
    await new Promise(function (resolve, reject) {
      image.onload = resolve;
      image.onerror = function () { reject(new Error("A report image could not be loaded.")); };
    });
  }
  if (!image.naturalWidth || !image.naturalHeight) {
    throw new Error("A report image could not be loaded for PDF export.");
  }

  var canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  var context = canvas.getContext("2d");
  if (!context) throw new Error("Could not prepare a report image for PDF export.");
  try {
    context.drawImage(image, 0, 0);
    return canvas.toDataURL("image/png");
  } catch (error) {
    throw new Error("A report image could not be embedded in the PDF.");
  }
}

async function waitForReportImages(report) {
  var images = report.querySelectorAll("img");
  for (var imageIndex = 0; imageIndex < images.length; imageIndex++) {
    var image = images[imageIndex];
    if (typeof image.decode === "function") await image.decode();
    if (!image.naturalWidth || !image.naturalHeight) {
      throw new Error("A report image could not be rendered in the PDF.");
    }
  }
}

function measureReportClone(report) {
  var width = Math.ceil(report.offsetWidth);
  var height = Math.ceil(Math.max(report.scrollHeight, report.offsetHeight));
  if (!width || !height) throw new Error("The report preview has no printable content.");

  var rootRect = report.getBoundingClientRect();
  var rectScale = rootRect.width ? width / rootRect.width : 1;
  var breakPositions = [];

  function addBreak(element, edge) {
    if (!element) return;
    var rect = element.getBoundingClientRect();
    var position = Math.round((rect[edge] - rootRect.top) * rectScale);
    if (position > 1 && position < height - 1) breakPositions.push(position);
  }

  var content = report.querySelector(".report-content-layer");
  if (content) {
    var contentChildren = Array.prototype.slice.call(content.children);
    contentChildren.forEach(function (element, index) {
      var text = element.textContent.replace(/\s+/g, " ").trim().toUpperCase();
      if (text.indexOf("PATIENT & EXAMINATION DETAILS") >= 0 ||
          text.indexOf("ULTRASOUND FINDINGS") >= 0) {
        addBreak(contentChildren[index + 1], "bottom");
      } else if (text.indexOf("ULTRASOUND IMAGES") >= 0) {
        addBreak(report.querySelector(".report-images"), "bottom");
      }
    });
  }

  var measurementRows = report.querySelectorAll(".report-measurement-row");
  for (var rowIndex = 0; rowIndex < measurementRows.length; rowIndex++) {
    addBreak(measurementRows[rowIndex], "bottom");
  }

  var tables = report.querySelectorAll("table");
  for (var tableIndex = 0; tableIndex < tables.length; tableIndex++) {
    if (!tables[tableIndex].closest(".report-measurement-row")) addBreak(tables[tableIndex], "bottom");
  }

  addBreak(report.querySelector(".report-ending-block"), "top");
  breakPositions = breakPositions.filter(function (position, index, positions) {
    return positions.indexOf(position) === index;
  }).sort(function (a, b) { return a - b; });

  return { width: width, height: height, breaks: breakPositions };
}

function compactReportClone(report) {
  report.style.paddingTop = "4mm";
  report.style.paddingBottom = "4mm";

  var compactRows = report.querySelectorAll(".report-measurement-row");
  for (var rowIndex = 0; rowIndex < compactRows.length; rowIndex++) {
    compactRows[rowIndex].style.gap = "2mm";
    compactRows[rowIndex].style.marginBottom = "1.5mm";
  }

  var columns = report.querySelectorAll(".report-measurement-column");
  for (var columnIndex = 0; columnIndex < columns.length; columnIndex++) {
    columns[columnIndex].style.gap = "1.5mm";
  }

  var titles = report.querySelectorAll(".report-section-title, .pelvic-report-organ-title");
  for (var titleIndex = 0; titleIndex < titles.length; titleIndex++) {
    titles[titleIndex].style.marginTop = "4px";
    titles[titleIndex].style.marginBottom = "2px";
  }

  var tables = report.querySelectorAll("table");
  for (var tableIndex = 0; tableIndex < tables.length; tableIndex++) {
    tables[tableIndex].style.marginTop = "2px";
    tables[tableIndex].style.marginBottom = "2px";
    var cells = tables[tableIndex].querySelectorAll("th, td");
    for (var cellIndex = 0; cellIndex < cells.length; cellIndex++) {
      cells[cellIndex].style.padding = "1.5px 4px";
      cells[cellIndex].style.lineHeight = "1.1";
    }
  }

  var images = report.querySelectorAll(".report-image-item img");
  for (var imageIndex = 0; imageIndex < images.length; imageIndex++) {
    var maxHeight = parseFloat(window.getComputedStyle(images[imageIndex]).maxHeight);
    if (isFinite(maxHeight) && maxHeight > 0) images[imageIndex].style.maxHeight = (maxHeight * 0.75) + "px";
  }

  var inlineHeadings = report.querySelectorAll(".report-content-layer > div[style]");
  for (var headingIndex = 0; headingIndex < inlineHeadings.length; headingIndex++) {
    if (inlineHeadings[headingIndex].style.borderBottom) {
      inlineHeadings[headingIndex].style.marginTop = "4px";
      inlineHeadings[headingIndex].style.marginBottom = "2px";
    }
  }
}

function chooseReportPdfLayout(width, height, breakPositions) {
  var pageWidth = 210;
  var pageHeight = 297;
  var pageTop = 5;
  var pageBottom = 13;
  var usableHeight = pageHeight - pageTop - pageBottom;
  var naturalScale = pageWidth / width;
  var onePageScale = Math.min(naturalScale, usableHeight / height);

  if (onePageScale >= naturalScale * 0.9) {
    return { pages: 1, scale: onePageScale, split: null };
  }

  var best = null;
  breakPositions.forEach(function (position) {
    var firstHeight = position;
    var secondHeight = height - position;
    var scale = Math.min(naturalScale, usableHeight / firstHeight, usableHeight / secondHeight);
    if (!best || scale > best.scale) best = { pages: 2, scale: scale, split: position };
  });

  if (best) return best;
  return { pages: 1, scale: onePageScale, split: null };
}

async function renderReportCloneToCanvas(report, width, height, scale) {
  var serialized = new XMLSerializer().serializeToString(report);
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height +
    '" viewBox="0 0 ' + width + " " + height + '">' +
    '<foreignObject x="0" y="0" width="' + width + '" height="' + height + '">' +
    '<div xmlns="http://www.w3.org/1999/xhtml" style="width:' + width + 'px;height:' + height +
    'px;overflow:visible;background:#fff">' + serialized + '</div></foreignObject></svg>';
  var image = new Image();
  await new Promise(function (resolve, reject) {
    image.onload = resolve;
    image.onerror = function () { reject(new Error("The report preview could not be rendered for PDF export.")); };
    image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  });

  var canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  var context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create the high-resolution PDF image.");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.scale(scale, scale);
  context.drawImage(image, 0, 0, width, height);
  return canvas;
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
    } catch (error) {
      if (error && error.name === "AbortError") return;
      console.warn("Save file picker bypassed, falling back to download:", error);
    }
  }
  doc.save(filename);
}
