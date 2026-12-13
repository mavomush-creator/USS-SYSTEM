/* ==========================================================================
   js/app.js - Main Application Core & Event Bindings
   ========================================================================== */

var currentExamType = null;
var appState = {
  examType: null,
  images: [null, null, null]
};
var appSettings = {
  facilityName: "ALPHA HEALTH CENTRE III",
  address: "Lwampanga T/C, Mbaari Ward, Namutakula, Nakasongola District.",
  phone: "0393252500",
  email: "alphahciii@gmail.com",
  defaultClinician: "MUGISHA MARVINE",
  measurementUnit: "mm",
  logoDataUrl: null
};

document.addEventListener("DOMContentLoaded", function () {
  initNavigation();
  initExamCards();
  initFormListeners();
  initButtons();
  loadSettings();
  setDefaultDateTime();
  if (typeof initImages === "function") initImages();
  if (typeof initStorage === "function") initStorage();
  updatePreview();
});

function initNavigation() {
  document.querySelectorAll(".nav-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      showView(btn.getAttribute("data-view"));
    });
  });
}

function initExamCards() {
  var cards = document.querySelectorAll(".exam-card");
  cards.forEach(function (card) {
    card.addEventListener("click", function () {
      selectExamType(card.getAttribute("data-exam"));
    });
  });
}

function setExamType(exam) {
  currentExamType = exam || null;
  appState.examType = currentExamType;
  var display = document.getElementById("examTypeDisplay");
  if (display) display.value = exam ? exam.toUpperCase() : "";

  var moduleCard = document.getElementById("examModuleCard");
  var moduleTitle = document.getElementById("examModuleTitle");
  var container = document.getElementById("examModuleContainer");
  if (!exam) {
    if (moduleCard) moduleCard.style.display = "none";
    if (container) container.innerHTML = "";
    updatePreview();
    return;
  }

  if (moduleCard) moduleCard.style.display = "block";
  if (moduleTitle) moduleTitle.textContent = exam.toUpperCase() + " EXAMINATION DETAILS";
  if (container) {
    container.innerHTML = "";
    if (exam === "obstetric" && typeof renderObstetricModule === "function") {
      renderObstetricModule();
    } else if (exam === "pelvic" && typeof renderPelvicModule === "function") {
      renderPelvicModule(container);
    } else if (exam === "abdominal" && typeof renderAbdominalModule === "function") {
      renderAbdominalModule();
    }
  }
  updatePreview();
  if (typeof scheduleWorkingCopySave === "function") scheduleWorkingCopySave();
}

function selectExamType(exam) {
  exam = normalizeExamType(exam);
  if (!exam) return;
  document.querySelectorAll(".exam-card").forEach(function (card) {
    card.classList.toggle("active", card.getAttribute("data-exam") === exam);
  });
  setExamType(exam);
}

function normalizeExamType(exam) {
  var value = exam == null ? "" : String(exam).trim().toLowerCase();
  if (value.indexOf("obstetric") >= 0) return "obstetric";
  if (value.indexOf("pelvic") >= 0) return "pelvic";
  if (value.indexOf("abdominal") >= 0) return "abdominal";
  return null;
}

function showView(viewName) {
  document.querySelectorAll(".nav-btn").forEach(function (btn) {
    btn.classList.toggle("active", btn.getAttribute("data-view") === viewName);
  });
  document.querySelectorAll(".app-main .view").forEach(function (view) {
    view.classList.toggle("active", view.id === "view-" + viewName);
  });
  if (viewName === "drafts" && typeof renderDraftsList === "function") renderDraftsList();
}

function initFormListeners() {
  document.querySelectorAll("input, select, textarea").forEach(function (input) {
    input.addEventListener("input", updatePreview);
    input.addEventListener("change", updatePreview);
  });

  var sexSelect = document.getElementById("patientSex");
  if (sexSelect) {
    sexSelect.addEventListener("change", function () {
      if (currentExamType === "pelvic") {
        var container = document.getElementById("examModuleContainer");
        if (container && typeof renderPelvicModule === "function") renderPelvicModule(container);
      }
      updatePreview();
    });
  }

  var technique = document.getElementById("examTechnique");
  if (technique) technique.addEventListener("change", updateCustomTechniqueVisibility);

  var unit = document.getElementById("settingsMeasurementUnit");
  if (unit) {
    unit.addEventListener("change", function () {
      if (typeof captureCurrentExaminationMeasurements === "function") {
        captureCurrentExaminationMeasurements();
      }
      appSettings.measurementUnit = unit.value;
      if (typeof renderCurrentExaminationForMeasurementUnit === "function") {
        renderCurrentExaminationForMeasurementUnit(true);
      }
    });
  }
}

function initButtons() {
  var genPdfBtn = document.getElementById("generatePdfBtn");
  if (genPdfBtn) genPdfBtn.addEventListener("click", function () {
    if (typeof generateAndSavePdf === "function") generateAndSavePdf();
  });

  var clearBtn = document.getElementById("clearReportBtn");
  if (clearBtn) clearBtn.addEventListener("click", function () {
    if (confirm("Are you sure you want to clear the current report?")) clearReportForm();
  });

  var saveDraftBtn = document.getElementById("saveDraftBtn");
  if (saveDraftBtn) saveDraftBtn.addEventListener("click", function () {
    if (typeof saveDraft === "function") saveDraft();
  });

  var saveSettingsBtn = document.getElementById("saveSettingsBtn");
  if (saveSettingsBtn) saveSettingsBtn.addEventListener("click", saveSettings);
  var resetSettingsBtn = document.getElementById("resetSettingsBtn");
  if (resetSettingsBtn) resetSettingsBtn.addEventListener("click", resetSettings);

  var exportJsonBtn = document.getElementById("exportJsonBtn");
  if (exportJsonBtn && typeof exportJson === "function") exportJsonBtn.addEventListener("click", exportJson);
  var importJsonBtn = document.getElementById("importJsonBtn");
  var importJsonFile = document.getElementById("importJsonFile");
  if (importJsonBtn && importJsonFile && typeof importJson === "function") {
    importJsonBtn.addEventListener("click", function () { importJsonFile.click(); });
    importJsonFile.addEventListener("change", importJson);
  }

  var previewModal = document.getElementById("previewModal");
  var expandPreviewBtn = document.getElementById("expandPreviewBtn");
  var closePreviewModal = document.getElementById("closePreviewModal");
  if (expandPreviewBtn && previewModal) expandPreviewBtn.addEventListener("click", function () {
    updatePreview();
    previewModal.classList.add("open");
  });
  if (closePreviewModal && previewModal) {
    closePreviewModal.addEventListener("click", function () { previewModal.classList.remove("open"); });
    previewModal.addEventListener("click", function (event) {
      if (event.target === previewModal) previewModal.classList.remove("open");
    });
  }
  var refreshPreviewBtn = document.getElementById("refreshPreviewBtn");
  if (refreshPreviewBtn) refreshPreviewBtn.addEventListener("click", updatePreview);
  var printPreviewBtn = document.getElementById("printPreviewBtn");
  if (printPreviewBtn && typeof printReportPreview === "function") {
    printPreviewBtn.addEventListener("click", printReportPreview);
  }
}

function clearReportForm() {
  document.querySelectorAll(".form-column input:not([readonly]), .form-column textarea, .form-column select").forEach(function (el) {
    if (el.type === "checkbox" || el.type === "radio") el.checked = false;
    else el.value = "";
  });
  currentExamType = null;
  appState.examType = null;
  appState.images = [null, null, null];
  if (typeof resetObstetricState === "function") resetObstetricState();
  if (typeof resetPelvicState === "function") resetPelvicState();
  if (typeof resetAbdominalState === "function") resetAbdominalState();
  document.querySelectorAll(".exam-card").forEach(function (card) { card.classList.remove("active"); });
  var moduleCard = document.getElementById("examModuleCard");
  var container = document.getElementById("examModuleContainer");
  if (moduleCard) moduleCard.style.display = "none";
  if (container) container.innerHTML = "";
  var display = document.getElementById("examTypeDisplay");
  if (display) display.value = "";
  var clinician = document.getElementById("clinicianName");
  if (clinician) clinician.value = appSettings.defaultClinician;
  updateCustomTechniqueVisibility();
  setDefaultDateTime();
  if (typeof clearImages === "function") clearImages();
  if (typeof clearWorkingCopy === "function") clearWorkingCopy();
  updatePreview();
}

function updateCustomTechniqueVisibility() {
  var technique = document.getElementById("examTechnique");
  var customWrap = document.getElementById("customTechniqueWrap");
  if (customWrap) customWrap.style.display = technique && technique.value === "Other" ? "flex" : "none";
}

function setDefaultDateTime() {
  var dtInput = document.getElementById("reportDateTime");
  var dateInput = document.getElementById("examDate");
  var now = new Date();
  var pad = function (value) { return ("0" + value).slice(-2); };
  var localDate = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
  var localDateTime = localDate + "T" + pad(now.getHours()) + ":" + pad(now.getMinutes());
  if (dtInput && !dtInput.value) dtInput.value = localDateTime;
  if (dateInput && !dateInput.value) dateInput.value = localDate;
}

function val(id) {
  var el = document.getElementById(id);
  return el ? el.value.trim() : "";
}

function loadSettings() {
  try {
    var saved = localStorage.getItem("alpha_uss_settings");
    if (saved) {
      var parsed = JSON.parse(saved);
      for (var key in parsed) {
        if (appSettings.hasOwnProperty(key)) appSettings[key] = parsed[key];
      }
    }
  } catch (e) {
    console.warn("Could not load settings from localStorage", e);
  }
  applySettingsToUI();
}

function applySettingsToUI() {
  var header = document.getElementById("facilityNameHeader");
  if (header) header.textContent = appSettings.facilityName;
  var fields = {
    settingsFacilityName: appSettings.facilityName,
    settingsAddress: appSettings.address,
    settingsPhone: appSettings.phone,
    settingsEmail: appSettings.email,
    settingsClinician: appSettings.defaultClinician,
    settingsMeasurementUnit: getMeasurementUnit()
  };
  for (var id in fields) {
    var field = document.getElementById(id);
    if (field) field.value = fields[id];
  }
  var logo = document.getElementById("headerLogo");
  if (logo) logo.src = appSettings.logoDataUrl || "assets/logo.png";
  if (typeof updatePreview === "function") updatePreview();
}

function persistSettings() {
  try {
    localStorage.setItem("alpha_uss_settings", JSON.stringify(appSettings));
    applySettingsToUI();
    alert("Settings saved.");
  } catch (e) {
    console.error("Could not save settings to localStorage", e);
    alert("Could not save settings. Check available browser storage.");
  }
}

function saveSettings() {
  appSettings.facilityName = val("settingsFacilityName") || appSettings.facilityName;
  appSettings.address = val("settingsAddress");
  appSettings.phone = val("settingsPhone");
  appSettings.email = val("settingsEmail");
  appSettings.defaultClinician = val("settingsClinician") || appSettings.defaultClinician;
  var unit = document.getElementById("settingsMeasurementUnit");
  if (unit && LINEAR_MEASUREMENT_UNITS[unit.value]) appSettings.measurementUnit = unit.value;

  var logoInput = document.getElementById("settingsLogoFile");
  var file = logoInput && logoInput.files && logoInput.files[0];
  if (!file) {
    persistSettings();
    return;
  }
  if (!/^image\/(png|jpeg)$/i.test(file.type)) {
    alert("Unsupported logo format. Please use JPG or PNG.");
    return;
  }
  var reader = new FileReader();
  reader.onload = function () {
    appSettings.logoDataUrl = reader.result;
    persistSettings();
  };
  reader.onerror = function () {
    console.error("Could not read the selected facility logo.", reader.error);
    alert("Could not read the selected facility logo.");
  };
  reader.readAsDataURL(file);
}

function resetSettings() {
  if (typeof captureCurrentExaminationMeasurements === "function") {
    captureCurrentExaminationMeasurements();
  }
  appSettings = {
    facilityName: "ALPHA HEALTH CENTRE III",
    address: "Lwampanga T/C, Mbaari Ward, Namutakula, Nakasongola District.",
    phone: "0393252500",
    email: "alphahciii@gmail.com",
    defaultClinician: "MUGISHA MARVINE",
    measurementUnit: "mm",
    logoDataUrl: null
  };
  try {
    localStorage.removeItem("alpha_uss_settings");
  } catch (e) {
    console.error("Could not reset settings in localStorage", e);
    alert("Could not reset settings. Check browser storage permissions.");
    return;
  }
  var logoInput = document.getElementById("settingsLogoFile");
  if (logoInput) logoInput.value = "";
  applySettingsToUI();
  if (typeof renderCurrentExaminationForMeasurementUnit === "function") {
    renderCurrentExaminationForMeasurementUnit(true);
  }
}
