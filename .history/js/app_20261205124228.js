/* ==========================================================================
   js/app.js - Main Application Core & Event Bindings
   ========================================================================== */

var currentExamType = null;
var appSettings = {
  facilityName: "ALPHA HEALTH CENTRE III",
  address: "Lwampanga T/C, Mbaari Ward, Namutakula, Nakasongola District.",
  phone: "0393252500",
  email: "alphahciii@gmail.com",
  defaultClinician: "MUGISHA MARVINE",
  logoDataUrl: null
};

document.addEventListener("DOMContentLoaded", function () {
  initNavigation();
  initExamCards();
  initFormListeners();
  initButtons();
  loadSettings();
  setDefaultDateTime();
  updatePreview();
});

function initNavigation() {
  var navBtns = document.querySelectorAll(".nav-btn");
  navBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var viewName = btn.getAttribute("data-view");
      document.querySelectorAll(".nav-btn").forEach(function (b) { b.classList.remove("active"); });
      document.querySelectorAll(".app-main .view").forEach(function (v) { v.classList.remove("active"); });
      btn.classList.add("active");
      var targetView = document.getElementById("view-" + viewName);
      if (targetView) targetView.classList.add("active");
      if (viewName === "drafts" && typeof renderDraftsList === "function") {
        renderDraftsList();
      }
    });
  });
}

function initExamCards() {
  var cards = document.querySelectorAll(".exam-card");
  cards.forEach(function (card) {
    card.addEventListener("click", function () {
      cards.forEach(function (c) { c.classList.remove("active"); });
      card.classList.add("active");
      var exam = card.getAttribute("data-exam");
      setExamType(exam);
    });
  });
}

function setExamType(exam) {
  currentExamType = exam;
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
      renderObstetricModule(container);
    } else if (exam === "pelvic" && typeof renderPelvicModule === "function") {
      renderPelvicModule(container);
    } else if (exam === "abdominal" && typeof renderAbdominalModule === "function") {
      renderAbdominalModule(container);
    }
  }
  updatePreview();
}

function initFormListeners() {
  var inputs = document.querySelectorAll("input, select, textarea");
  inputs.forEach(function (input) {
    input.addEventListener("input", function () {
      updatePreview();
    });
    input.addEventListener("change", function () {
      updatePreview();
    });
  });

  // Dynamic listener for Sex change to re-render Pelvic module if active
  var sexSelect = document.getElementById("patientSex");
  if (sexSelect) {
    sexSelect.addEventListener("change", function () {
      if (currentExamType === "pelvic") {
        var container = document.getElementById("examModuleContainer");
        if (container && typeof renderPelvicModule === "function") {
          renderPelvicModule(container);
        }
      }
      updatePreview();
    });
  }

  var structuredBtn = document.getElementById("insertStructuredFindings");
  if (structuredBtn) {
    structuredBtn.addEventListener("click", function () {
      var findingsBox = document.getElementById("findingsText");
      if (!findingsBox) return;
      var text = "";
      if (currentExamType === "obstetric" && typeof getStructuredObstetricFindings === "function") {
        text = getStructuredObstetricFindings();
      } else if (currentExamType === "pelvic" && typeof getStructuredPelvicFindings === "function") {
        text = getStructuredPelvicFindings();
      } else if (currentExamType === "abdominal" && typeof getStructuredAbdominalFindings === "function") {
        text = getStructuredAbdominalFindings();
      }
      if (text) {
        findingsBox.value = text;
        updatePreview();
      }
    });
  }
}

function initButtons() {
  var genPdfBtn = document.getElementById("generatePdfBtn");
  if (genPdfBtn) {
    genPdfBtn.addEventListener("click", function () {
      if (typeof generateAndSavePdf === "function") generateAndSavePdf();
    });
  }

  var clearBtn = document.getElementById("clearReportBtn");
  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      if (confirm("Are you sure you want to clear the current report?")) {
        clearReportForm();
      }
    });
  }

  var saveDraftBtn = document.getElementById("saveDraftBtn");
  if (saveDraftBtn) {
    saveDraftBtn.addEventListener("click", function () {
      if (typeof saveCurrentDraft === "function") saveCurrentDraft();
    });
  }

  var saveSettingsBtn = document.getElementById("saveSettingsBtn");
  if (saveSettingsBtn) {
    saveSettingsBtn.addEventListener("click", function () {
      if (typeof saveSettings === "function") saveSettings();
    });
  }

  var resetSettingsBtn = document.getElementById("resetSettingsBtn");
  if (resetSettingsBtn) {
    resetSettingsBtn.addEventListener("click", function () {
      if (typeof resetSettings === "function") resetSettings();
    });
  }
}

function clearReportForm() {
  document.querySelectorAll("input:not([readonly]), textarea, select").forEach(function (el) {
    if (el.type === "checkbox" || el.type === "radio") {
      el.checked = false;
    } else {
      el.value = "";
    }
  });
  setDefaultDateTime();
  currentExamType = null;
  document.querySelectorAll(".exam-card").forEach(function (c) { c.classList.remove("active"); });
  var moduleCard = document.getElementById("examModuleCard");
  if (moduleCard) moduleCard.style.display = "none";
  var display = document.getElementById("examTypeDisplay");
  if (display) display.value = "";
  if (typeof clearImages === "function") clearImages();
  updatePreview();
}

function setDefaultDateTime() {
  var dtInput = document.getElementById("reportDateTime");
  var dateInput = document.getElementById("examDate");
  var now = new Date();
  var isoLocal = now.toISOString().slice(0, 16);
  var isoDate = now.toISOString().slice(0, 10);
  if (dtInput && !dtInput.value) dtInput.value = isoLocal;
  if (dateInput && !dateInput.value) dateInput.value = isoDate;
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
      for (var k in parsed) {
        if (appSettings.hasOwnProperty(k)) appSettings[k] = parsed[k];
      }
    }
  } catch (e) {
    console.warn("Could not load settings from localStorage", e);
  }
  applySettingsToUI();
}

function applySettingsToUI() {
  var hHeader = document.getElementById("facilityNameHeader");
  if (hHeader) hHeader.textContent = appSettings.facilityName;
  var sFac = document.getElementById("settingsFacilityName");
  if (sFac) sFac.value = appSettings.facilityName;
  var sAddr = document.getElementById("settingsAddress");
  if (sAddr) sAddr.value = appSettings.address;
  var sPhone = document.getElementById("settingsPhone");
  if (sPhone) sPhone.value = appSettings.phone;
  var sEmail = document.getElementById("settingsEmail");
  if (sEmail) sEmail.value = appSettings.email;
  var sClin = document.getElementById("settingsClinician");
  if (sClin) sClin.value = appSettings.defaultClinician;
}