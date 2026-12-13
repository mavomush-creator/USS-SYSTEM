// storage.js
var DB_NAME = "uss_drafts_db";
var DB_VERSION = 2;
var STORE_NAME = "drafts";
var WORKING_STORE_NAME = "working";
var db = null;
var workingCopyTimer = null;
var workingCopyDirty = false;
var savedDrafts = [];

function initStorage() {
  initDraftBackupControls();
  if (!window.indexedDB) { console.warn("IndexedDB not supported."); return; }
  var req = indexedDB.open(DB_NAME, DB_VERSION);
  req.onupgradeneeded = function (e) {
    var d = e.target.result;
    if (!d.objectStoreNames.contains(STORE_NAME)) d.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
    if (!d.objectStoreNames.contains(WORKING_STORE_NAME)) d.createObjectStore(WORKING_STORE_NAME, { keyPath: "id" });
  };
  req.onsuccess = function (e) {
    db = e.target.result;
    db.onversionchange = function () { db.close(); db = null; };
    renderDraftsList();
    restoreWorkingCopy();
  };
  req.onerror = function (e) { console.error("IndexedDB error:", e); };
  var form = document.querySelector(".form-column");
  if (form && !form._workingCopyInit) {
    form._workingCopyInit = true;
    form.addEventListener("input", scheduleWorkingCopySave);
    form.addEventListener("change", scheduleWorkingCopySave);
  }
  window.addEventListener("pagehide", function () {
    if (workingCopyTimer) window.clearTimeout(workingCopyTimer);
    if (workingCopyDirty) saveWorkingCopy();
  });
}

function openDb() {
  return new Promise(function (resolve, reject) {
    if (db) { resolve(db); return; }
    var req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = function (e) {
      var d = e.target.result;
      if (!d.objectStoreNames.contains(STORE_NAME)) d.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
      if (!d.objectStoreNames.contains(WORKING_STORE_NAME)) d.createObjectStore(WORKING_STORE_NAME, { keyPath: "id" });
    };
    req.onsuccess = function (e) {
      db = e.target.result;
      db.onversionchange = function () { db.close(); db = null; };
      resolve(db);
    };
    req.onerror = function (e) { reject(e); };
  });
}

function scheduleWorkingCopySave() {
  workingCopyDirty = true;
  if (workingCopyTimer) window.clearTimeout(workingCopyTimer);
  workingCopyTimer = window.setTimeout(function () {
    workingCopyTimer = null;
    saveWorkingCopy();
  }, 350);
}

async function saveWorkingCopy() {
  if (!window.indexedDB) return;
  try {
    var data = collectAllData();
    var d = await openDb();
    var tx = d.transaction(WORKING_STORE_NAME, "readwrite");
    tx.objectStore(WORKING_STORE_NAME).put({
      id: "current",
      updatedAt: new Date().toISOString(),
      data: data
    });
    tx.onerror = function (e) { console.error("Could not save the working examination:", e); };
  } catch (e) {
    console.error("Could not save the working examination:", e);
  }
}

function restoreWorkingCopy() {
  if (!db || workingCopyDirty) return;
  try {
    var tx = db.transaction(WORKING_STORE_NAME, "readonly");
    var req = tx.objectStore(WORKING_STORE_NAME).get("current");
    req.onsuccess = function (e) {
      var record = e.target.result;
      if (!record || workingCopyDirty) return;
      restoreAllData(record.data);
      workingCopyDirty = false;
    };
    req.onerror = function (e) { console.error("Could not restore the working examination:", e); };
  } catch (e) {
    console.error("Could not restore the working examination:", e);
  }
}

async function clearWorkingCopy() {
  if (workingCopyTimer) window.clearTimeout(workingCopyTimer);
  workingCopyTimer = null;
  workingCopyDirty = false;
  if (!window.indexedDB) return;
  try {
    var d = await openDb();
    var tx = d.transaction(WORKING_STORE_NAME, "readwrite");
    tx.objectStore(WORKING_STORE_NAME).delete("current");
    tx.onerror = function (e) { console.error("Could not clear the working examination:", e); };
  } catch (e) {
    console.error("Could not clear the working examination:", e);
  }
}

function collectAllData() {
  if (typeof collectObstetricInputs === "function") collectObstetricInputs();
  if (typeof collectPelvicInputs === "function") collectPelvicInputs();
  if (typeof collectAbdominalInputs === "function") collectAbdominalInputs();
  return {
    patient: getPatientData(),
    examType: appState.examType,
    measurementUnit: getMeasurementUnit(),
    obstetric: (typeof getObstetricData === "function") ? getObstetricData() : null,
    pelvic: (typeof getPelvicData === "function") ? getPelvicData() : null,
    abdominal: (typeof getAbdominalData === "function") ? getAbdominalData() : null,
    findings: val("findingsText"),
    conclusion: val("conclusionText"),
    clinicianName: val("clinicianName"),
    clinicianDesignation: val("clinicianDesignation"),
    reportDateTime: val("reportDateTime"),
    signature: val("signatureText"),
    images: appState.images
  };
}

function restoreAllData(data) {
  if (!data) return;
  if (typeof resetObstetricState === "function") resetObstetricState();
  if (typeof resetPelvicState === "function") resetPelvicState();
  if (typeof resetAbdominalState === "function") resetAbdominalState();
  if (data.measurementUnit && LINEAR_MEASUREMENT_UNITS[data.measurementUnit]) {
    appSettings.measurementUnit = data.measurementUnit;
    var unitSelect = document.getElementById("settingsMeasurementUnit");
    if (unitSelect) unitSelect.value = data.measurementUnit;
  }
  if (data.patient) setPatientData(data.patient);
  var savedExamType = normalizeExamType(data.examType || (data.patient && data.patient.examType));
  if (savedExamType) selectExamType(savedExamType);
  if (data.obstetric && typeof setObstetricData === "function") {
    setObstetricData(data.obstetric);
    if (appState.examType === "obstetric") renderObstetricModule();
  }
  if (data.pelvic && typeof setPelvicData === "function") {
    setPelvicData(data.pelvic);
  }
  if (data.abdominal && typeof setAbdominalData === "function") {
    setAbdominalData(data.abdominal);
    if (appState.examType === "abdominal") renderAbdominalModule();
  }
  setVal("findingsText", data.findings);
  setVal("conclusionText", data.conclusion);
  setVal("clinicianName", data.clinicianName);
  setVal("clinicianDesignation", data.clinicianDesignation);
  setVal("reportDateTime", data.reportDateTime);
  setVal("signatureText", data.signature);
  if (typeof setImagesData === "function") setImagesData(data.images);
  if (typeof updatePreview === "function") updatePreview();
  workingCopyDirty = false;
  if (typeof scheduleWorkingCopySave === "function") scheduleWorkingCopySave();
}
async function saveDraft() {
  var name = prompt("Draft name:", (val("patientName") || "Draft") + " - " + new Date().toLocaleDateString());
  if (name === null) return;
  if (!name.trim()) name = "Draft " + new Date().toLocaleString();
  var data = collectAllData();
  try {
    var d = await openDb();
    var tx = d.transaction(STORE_NAME, "readwrite");
    var store = tx.objectStore(STORE_NAME);
    store.add({ name: name.trim(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), data: data });
    tx.oncomplete = function () { alert("Draft saved."); renderDraftsList(); };
    tx.onerror = function (e) { console.error(e); alert("Could not save draft."); };
  } catch (e) { console.error(e); alert("Could not save draft: " + e); }
}

function renderDraftsList() {
  var container = document.getElementById("draftsList");
  var hint = document.getElementById("draftsEmptyHint");
  var noResultsHint = document.getElementById("draftsNoResultsHint");
  var searchInput = document.getElementById("draftsSearchInput");
  if (!container) return;
  if (searchInput && !searchInput._draftSearchInit) {
    searchInput._draftSearchInit = true;
    searchInput.addEventListener("input", function () {
      renderFilteredDrafts();
    });
  }
  if (!db) {
    savedDrafts = [];
    container.innerHTML = "";
    if (hint) hint.style.display = "block";
    if (noResultsHint) noResultsHint.hidden = true;
    return;
  }
  var tx = db.transaction(STORE_NAME, "readonly");
  var store = tx.objectStore(STORE_NAME);
  var req = store.getAll();
  req.onsuccess = function (e) {
    savedDrafts = e.target.result || [];
    savedDrafts.sort(function (a, b) {
      var aTime = Date.parse(a.updatedAt || a.createdAt || "") || 0;
      var bTime = Date.parse(b.updatedAt || b.createdAt || "") || 0;
      return bTime - aTime || (Number(b.id) || 0) - (Number(a.id) || 0);
    });
    renderFilteredDrafts();
  };
}

function renderFilteredDrafts() {
  var container = document.getElementById("draftsList");
  var hint = document.getElementById("draftsEmptyHint");
  var noResultsHint = document.getElementById("draftsNoResultsHint");
  var searchInput = document.getElementById("draftsSearchInput");
  if (!container) return;

  if (savedDrafts.length === 0) {
    container.innerHTML = "";
    if (hint) hint.style.display = "block";
    if (noResultsHint) noResultsHint.hidden = true;
    return;
  }

  var query = searchInput ? searchInput.value.trim().toLocaleLowerCase() : "";
  var drafts = savedDrafts.filter(function (draft) {
    if (!query) return true;
    var patient = draft.data && draft.data.patient ? draft.data.patient : {};
    var searchable = [
      draft.name,
      patient.name,
      draft.data && draft.data.examType,
      draft.createdAt,
      draft.updatedAt
    ].join(" ").toLocaleLowerCase();
    return searchable.indexOf(query) >= 0;
  });

  if (hint) hint.style.display = "none";
  if (noResultsHint) noResultsHint.hidden = drafts.length !== 0;
  var html = "";
  for (var i = 0; i < drafts.length; i++) {
    var dr = drafts[i];
    var draftDate = new Date(dr.updatedAt || dr.createdAt || "");
    var dateLabel = isNaN(draftDate.getTime()) ? "" : draftDate.toLocaleString();
    html += '<div class="draft-item"><div><strong>' + escapeHtml(dr.name) + '</strong><br/><span class="draft-meta">' + escapeHtml(dateLabel) + '</span></div>';
    html += '<div class="draft-actions"><button type="button" class="btn-secondary btn-sm" data-open="' + dr.id + '">Open</button>';
    html += '<button type="button" class="btn-danger btn-sm" data-delete="' + dr.id + '">Delete</button></div></div>';
  }
  container.innerHTML = html;
  var opens = container.querySelectorAll("[data-open]");
  for (var o = 0; o < opens.length; o++) opens[o].addEventListener("click", function () {
    openDraft(parseInt(this.getAttribute("data-open"), 10));
  });
  var dels = container.querySelectorAll("[data-delete]");
  for (var dl = 0; dl < dels.length; dl++) dels[dl].addEventListener("click", function () {
    deleteDraft(parseInt(this.getAttribute("data-delete"), 10));
  });
}

function openDraft(id) {
  if (!db) return;
  var tx = db.transaction(STORE_NAME, "readonly");
  var store = tx.objectStore(STORE_NAME);
  var req = store.get(id);
  req.onsuccess = function (e) {
    var dr = e.target.result;
    if (!dr) { alert("Draft not found."); return; }
    if (!confirm("Open this draft? Current unsaved changes will be replaced.")) return;
    restoreAllData(dr.data);
    showView("newReport");
  };
}

function deleteDraft(id) {
  if (!confirm("Delete this draft permanently?")) return;
  var tx = db.transaction(STORE_NAME, "readwrite");
  var store = tx.objectStore(STORE_NAME);
  store.delete(id);
  tx.oncomplete = function () { renderDraftsList(); };
}

function exportJson() {
  var data = collectAllData();
  var json = JSON.stringify(data, null, 2);
  var blob = new Blob([json], { type: "application/json" });
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url;
  a.download = buildFilename().replace(".pdf", ".json");
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function importJson(e) {
  var file = e.target.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function (ev) {
    try {
      var data = JSON.parse(ev.target.result);
      if (!confirm("Import this draft? Current unsaved changes will be replaced.")) return;
      restoreAllData(data);
      alert("Draft imported.");
    } catch (err) { alert("Invalid JSON file."); }
  };
  reader.readAsText(file);
  e.target.value = "";
}

function initDraftBackupControls() {
  var backupBtn = document.getElementById("backupDraftsBtn");
  var restoreBtn = document.getElementById("restoreDraftsBtn");
  var restoreFile = document.getElementById("restoreDraftsFile");
  if (backupBtn && !backupBtn._draftBackupInit) {
    backupBtn._draftBackupInit = true;
    backupBtn.addEventListener("click", exportDraftsBackup);
  }
  if (restoreBtn && restoreFile && !restoreBtn._draftBackupInit) {
    restoreBtn._draftBackupInit = true;
    restoreBtn.addEventListener("click", function () { restoreFile.click(); });
    restoreFile.addEventListener("change", importDraftsBackup);
  }
}

function draftBackupFilename() {
  var now = new Date();
  var pad = function (value) { return ("0" + value).slice(-2); };
  var stamp = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate()) +
    "T" + pad(now.getHours()) + "-" + pad(now.getMinutes());
  return "uss_drafts_backup_" + stamp + ".json";
}

async function exportDraftsBackup() {
  if (!window.indexedDB) { alert("Draft backup requires browser storage support."); return; }
  try {
    var d = await openDb();
    var drafts = await new Promise(function (resolve, reject) {
      var tx = d.transaction(STORE_NAME, "readonly");
      var req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = function () { resolve(req.result || []); };
      req.onerror = function () { reject(req.error); };
    });
    if (!drafts.length) { alert("There are no saved drafts to back up."); return; }
    var payload = {
      format: "uss-drafts-backup",
      version: 1,
      exportedAt: new Date().toISOString(),
      drafts: drafts
    };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = draftBackupFilename();
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (e) {
    console.error(e);
    alert("Could not back up drafts: " + (e && e.message ? e.message : e));
  }
}

function importDraftsBackup(event) {
  var input = event.target;
  var file = input.files && input.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = async function (ev) {
    try {
      var payload = JSON.parse(ev.target.result);
      var drafts = Array.isArray(payload) ? payload : (payload && Array.isArray(payload.drafts) ? payload.drafts : null);
      if (!drafts) throw new Error("This file is not a valid drafts backup.");
      var validDrafts = drafts.filter(function (draft) {
        return draft && typeof draft === "object" && draft.data && typeof draft.data === "object";
      });
      if (!validDrafts.length) throw new Error("The backup does not contain any drafts.");
      if (!confirm("Restore " + validDrafts.length + " draft(s)? Existing drafts will be kept.")) return;
      var d = await openDb();
      await new Promise(function (resolve, reject) {
        var tx = d.transaction(STORE_NAME, "readwrite");
        var store = tx.objectStore(STORE_NAME);
        validDrafts.forEach(function (draft) {
          store.add({
            name: String(draft.name || "Restored draft"),
            createdAt: draft.createdAt || new Date().toISOString(),
            updatedAt: draft.updatedAt || draft.createdAt || new Date().toISOString(),
            data: draft.data
          });
        });
        tx.oncomplete = resolve;
        tx.onerror = function () { reject(tx.error); };
        tx.onabort = function () { reject(tx.error); };
      });
      renderDraftsList();
      alert(validDrafts.length + " draft(s) restored.");
    } catch (err) {
      console.error(err);
      alert("Could not restore drafts: " + (err && err.message ? err.message : err));
    } finally {
      input.value = "";
    }
  };
  reader.onerror = function () {
    alert("Could not read the backup file.");
    input.value = "";
  };
  reader.readAsText(file);
}
