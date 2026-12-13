// patient.js
// What this file does:
//   - Manages patient & examination detail fields.
//   - Provides getPatientData() used by preview.js and pdf.js.
//   - Handles examination technique "Other" custom input.
// Data produced: a patient data object.
// Communicates with: app.js (init), preview.js, pdf.js.

function initPatient() {
  // Nothing special beyond wiring; live preview handled globally.
}

// Collect patient information into one object.
function getPatientData() {
  var technique = document.getElementById("examTechnique").value;
  if (technique === "Other") {
    technique = document.getElementById("customTechnique").value || "Other";
  }
  return {
    name: val("patientName"),
    age: val("patientAge"),
    sex: val("patientSex"),
    address: val("patientAddress"),
    number: val("patientNumber"),
    date: val("examDate"),
    referring: val("referringClinician"),
    indication: val("clinicalIndication"),
    nextOfKin: val("nextOfKin"),
    contact: val("contactNumber"),
    examType: appState.examType,
    technique: technique
  };
}

function val(id) {
  var el = document.getElementById(id);
  return el ? el.value.trim() : "";
}

// Helper to set patient fields from a data object (used by storage import).
function setPatientData(d) {
  if (!d) return;
  setVal("patientName", d.name);
  setVal("patientAge", d.age);
  setVal("patientSex", d.sex);
  setVal("patientAddress", d.address);
  setVal("patientNumber", d.number);
  setVal("examDate", d.date);
  setVal("referringClinician", d.referring);
  setVal("clinicalIndication", d.indication);
  setVal("nextOfKin", d.nextOfKin);
  setVal("contactNumber", d.contact);
  if (d.examType) selectExamType(d.examType);
  var sel = document.getElementById("examTechnique");
  if (sel) sel.value = "";
  setVal("customTechnique", "");
  if (d.technique) {
    var opts = ["Transabdominal","Transvaginal","Both"];
    if (sel && opts.indexOf(d.technique) >= 0) sel.value = d.technique;
    else if (sel) {
      sel.value = "Other";
      setVal("customTechnique", d.technique);
    }
  }
  if (typeof updateCustomTechniqueVisibility === "function") updateCustomTechniqueVisibility();
}

function setVal(id, v) {
  var el = document.getElementById(id);
  if (el) el.value = (v == null) ? "" : v;
}
