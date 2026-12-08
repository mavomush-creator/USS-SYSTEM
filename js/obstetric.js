// obstetric.js
function createObstetricFetus() {
  return { measurements: {}, gaWeeks: "", gaDays: "", gaErrorMarginDays: "7", findings: {} };
}

var obstetricState = { trimester: "first", fetusCount: 1, fetuses: [createObstetricFetus()], fields: {}, structured: createObstetricStructuredFindings() };
var OB_FETUS_FINDINGS = [
  { key: "presentation", label: "Fetal presentation" },
  { key: "lie", label: "Fetal lie" },
  { key: "position", label: "Fetal position" },
  { key: "tone", label: "Fetal tone" },
  { key: "placentaLoc", label: "Placental location" },
  { key: "af", label: "Amniotic fluid assessment" }
];

var OB_MEAS = {
  first: [
    { key: "GS", label: "Gestational Sac (GS)", unit: "mm" },
    { key: "CRL", label: "Crown Rump Length (CRL)", unit: "mm" },
    { key: "YS", label: "Yolk Sac", unit: "mm" },
    { key: "MSD", label: "Mean Sac Diameter (MSD)", unit: "mm" },
    { key: "FHR", label: "Fetal Heart Rate (FHR)", unit: "bpm" }
  ],
  second: [
    { key: "BPD", label: "Biparietal Diameter (BPD)", unit: "mm" },
    { key: "HC", label: "Head Circumference (HC)", unit: "mm" },
    { key: "AC", label: "Abdominal Circumference (AC)", unit: "mm" },
    { key: "FL", label: "Femur Length (FL)", unit: "mm" },
    { key: "HL", label: "Humerus Length (HL)", unit: "mm" },
    { key: "EFW", label: "Estimated Fetal Weight (EFW)", unit: "g" },
    { key: "FHR", label: "Fetal Heart Rate (FHR)", unit: "bpm" }
  ],
  third: [
    { key: "BPD", label: "Biparietal Diameter (BPD)", unit: "mm" },
    { key: "HC", label: "Head Circumference (HC)", unit: "mm" },
    { key: "AC", label: "Abdominal Circumference (AC)", unit: "mm" },
    { key: "FL", label: "Femur Length (FL)", unit: "mm" },
    { key: "HL", label: "Humerus Length (HL)", unit: "mm" },
    { key: "EFW", label: "Estimated Fetal Weight (EFW)", unit: "g" },
    { key: "FHR", label: "Fetal Heart Rate (FHR)", unit: "bpm" }
  ]
};

function getObAdditionalFields(tri) {
  var common = [
    { key: "lmp", label: "Last menstrual period (LMP)", type: "date" },
    { key: "gaByLmp", label: "Gestational age by LMP", type: "text" },
    { key: "edd", label: "Estimated date of delivery (EDD)", type: "date" },
    { key: "previousScanGa", label: "Gestational age by previous scan", type: "text" }
  ];
  if (tri === "first") {
    return common.concat([
      { key: "uterine", label: "Uterine findings", type: "textarea" },
      { key: "adnexal", label: "Adnexal findings", type: "textarea" },
      { key: "other", label: "Other observations", type: "textarea" }
    ]);
  }
  return common.concat([
    { key: "movements", label: "Fetal movements", type: "text" },
    { key: "other", label: "Other observations", type: "textarea" }
  ]);
}

function createObstetricStructuredFindings() {
  return {
    fetuses: [],
    placenta: {},
    cervix: {},
    amniotic: {}
  };
}

function ensureObstetricStructuredFindings() {
  if (!obstetricState.structured) obstetricState.structured = createObstetricStructuredFindings();
  if (!Array.isArray(obstetricState.structured.fetuses)) obstetricState.structured.fetuses = [];
  while (obstetricState.structured.fetuses.length < obstetricState.fetusCount) {
    obstetricState.structured.fetuses.push({ anatomy: {}, bpp: {} });
  }
  for (var i = 0; i < obstetricState.structured.fetuses.length; i++) {
    if (!obstetricState.structured.fetuses[i]) obstetricState.structured.fetuses[i] = { anatomy: {}, bpp: {} };
    if (!obstetricState.structured.fetuses[i].anatomy) obstetricState.structured.fetuses[i].anatomy = {};
    if (!obstetricState.structured.fetuses[i].bpp) obstetricState.structured.fetuses[i].bpp = {};
  }
  if (!obstetricState.structured.placenta) obstetricState.structured.placenta = {};
  if (!obstetricState.structured.cervix) obstetricState.structured.cervix = {};
  if (!obstetricState.structured.amniotic) obstetricState.structured.amniotic = {};
  return obstetricState.structured;
}

function getObstetricStructuredValue(path) {
  var parts = path.split(".");
  var value = ensureObstetricStructuredFindings();
  for (var i = 0; i < parts.length; i++) {
    if (value == null) return "";
    value = value[parts[i]];
  }
  return value == null ? "" : value;
}

function setObstetricStructuredValue(path, value) {
  var parts = path.split(".");
  var target = ensureObstetricStructuredFindings();
  for (var i = 0; i < parts.length - 1; i++) {
    if (!target[parts[i]] || typeof target[parts[i]] !== "object") target[parts[i]] = {};
    target = target[parts[i]];
  }
  target[parts[parts.length - 1]] = value;
}

function isObstetricLinearPath(path) {
  return path === "cervix.length" || /\.lowerEdgeDistance$/.test(path) ||
    /^(?:amniotic|amnioticSacs\.\d+)\.(?:afi|sdvp|volume)$/.test(path);
}

function obstetricStructuredDisplayValue(path, value) {
  return isObstetricLinearPath(path) && value !== "" && value != null ?
    formatLinearNumber(value, getMeasurementUnit()) : value;
}

function obstetricStructuredField(path, label, options, value, selectOptions) {
  var html = '<div class="form-field ob-structured-field"><label>' + escapeHtml(label) + '</label>';
  if (options) {
    html += '<select data-obstructured="' + escapeHtml(path) + '"><option value="">-- Select --</option>';
    for (var i = 0; i < options.length; i++) {
      var option = options[i];
      var optionValue = typeof option === "string" ? option : option.value;
      var optionLabel = typeof option === "string" ? option : option.label;
      var title = typeof option === "string" || !option.title ? "" : ' title="' + escapeHtml(option.title) + '"';
      html += '<option value="' + escapeHtml(optionValue) + '"' + title + (String(value) === String(optionValue) ? " selected" : "") + '>' + escapeHtml(optionLabel) + '</option>';
    }
    html += '</select>';
  } else {
    var type = selectOptions && selectOptions.type ? selectOptions.type : "text";
    var extra = selectOptions && selectOptions.extra ? selectOptions.extra : "";
    var renderedValue = value == null ? "" : String(value);
    if (type === "number" && isObstetricLinearPath(path)) {
      extra += ' inputmode="decimal" data-numeric-only="true"';
    }
    var renderedAttribute = isObstetricLinearPath(path) ?
      ' data-rendered-value="' + escapeHtml(renderedValue) + '"' : "";
    html += '<input type="' + type + '" data-obstructured="' + escapeHtml(path) + '" value="' + escapeHtml(renderedValue) + '"' + renderedAttribute + extra + ' />';
  }
  html += '</div>';
  return html;
}

function obstetricStructuredChecks(path, label, options, selectedValues) {
  var selected = Array.isArray(selectedValues) ? selectedValues : [];
  var html = '<fieldset class="ob-check-group"><legend>' + escapeHtml(label) + '</legend><div class="ob-check-options">';
  for (var i = 0; i < options.length; i++) {
    var option = options[i];
    html += '<label class="ob-check-option"><input type="checkbox" data-obarray="' + escapeHtml(path) + '" value="' + escapeHtml(option.value) + '"' +
      (selected.indexOf(option.value) >= 0 ? " checked" : "") + (option.title ? ' title="' + escapeHtml(option.title) + '"' : "") + ' /> ' +
      escapeHtml(option.label) + '</label>';
  }
  html += '</div></fieldset>';
  return html;
}

function obstetricStructuredOther(path, label, value) {
  return '<div class="form-field ob-structured-other"><label>' + escapeHtml(label || "Other finding") + '</label><input type="text" data-obstructured="' + escapeHtml(path) + '" value="' + escapeHtml(value || "") + '" /></div>';
}

function renderObstetricStructuredFields() {
  var structured = ensureObstetricStructuredFindings();
  var html = '<h3 class="ob-structured-title">Fetal anatomy</h3>';
  for (var fetusIndex = 0; fetusIndex < obstetricState.fetusCount; fetusIndex++) {
    var base = "fetuses." + fetusIndex;
    var anatomy = structured.fetuses[fetusIndex].anatomy;
    html += '<section class="ob-structured-card"><h4>Fetus ' + (fetusIndex + 1) + '</h4>';
    html += '<div class="ob-structured-grid">';

    html += '<fieldset class="ob-anatomy-group"><legend>Skull</legend>';
    html += obstetricStructuredField(base + ".anatomy.skull.shape", "Shape", ["Round and symmetrical", "Asymmetrical"], anatomy.skull && anatomy.skull.shape);
    html += obstetricStructuredField(base + ".anatomy.skull.integrity", "Integrity", ["Smooth and Regular", "Irregular"], anatomy.skull && anatomy.skull.integrity);
    html += obstetricStructuredField(base + ".anatomy.skull.ossification", "Ossification", ["Normal", "Abnormal"], anatomy.skull && anatomy.skull.ossification);
    html += '<div data-ob-show="' + escapeHtml(base + ".anatomy.skull.ossification") + '|Abnormal"' + (anatomy.skull && anatomy.skull.ossification === "Abnormal" ? "" : " hidden") + '>';
    html += obstetricStructuredOther(base + ".anatomy.skull.ossificationOther", "Specify abnormal ossification", anatomy.skull && anatomy.skull.ossificationOther) + '</div></fieldset>';

    html += '<fieldset class="ob-anatomy-group"><legend>Spine</legend>';
    html += obstetricStructuredField(base + ".anatomy.spine.alignment", "Alignment", ["Straight", "Not straight"], anatomy.spine && anatomy.spine.alignment);
    html += '<div data-ob-show="' + escapeHtml(base + ".anatomy.spine.alignment") + '|Not straight"' + (anatomy.spine && anatomy.spine.alignment === "Not straight" ? "" : " hidden") + '>';
    html += obstetricStructuredField(base + ".anatomy.spine.curvature", "Non-straight alignment", [
      { value: "Scoliosis", label: "Scoliosis", title: "Lateral curvature" },
      { value: "Kyphosis", label: "Kyphosis", title: "Excessive posterior curvature" },
      { value: "Lordosis", label: "Lordosis", title: "Excessive inward curvature" }
    ], anatomy.spine && anatomy.spine.curvature) + '</div>';
    html += obstetricStructuredField(base + ".anatomy.spine.continuity", "Continuity", [
      "Normal",
      { value: "Spina bifida", label: "Spina bifida", title: "Failure of vertebral arch closure." },
      { value: "Hemivertebra", label: "Hemivertebra", title: "Incomplete formation of vertebral body." },
      { value: "Vertebral segmentation abnormalities", label: "Vertebral segmentation abnormalities", title: "Failure of vertebral separation." }
    ], anatomy.spine && anatomy.spine.continuity);
    html += obstetricStructuredField(base + ".anatomy.spine.skin", "Overlying skin", ["Intact", "Defects in skin line", "Masses protrusion/sacs"], anatomy.spine && anatomy.spine.skin);
    html += '</fieldset>';

    html += '<fieldset class="ob-anatomy-group"><legend>Heart</legend>';
    html += obstetricStructuredChecks(base + ".anatomy.heart.chambers", "Heart chambers", [
      { value: "Right atrium", label: "R-atrium" }, { value: "Left atrium", label: "L-atrium" },
      { value: "Right ventricle", label: "R-ventricle" }, { value: "Left ventricle", label: "L-ventricle" }
    ], anatomy.heart && anatomy.heart.chambers);
    html += obstetricStructuredField(base + ".anatomy.heart.abnormality", "Abnormality", [
      { value: "VSD", label: "VSD", title: "Ventricular septal defect (Hole between ventricles)" },
      { value: "AVSD", label: "AVSD", title: "Atrioventricular septal defect (Abnormal central heart partition)" },
      { value: "Hypoplastic left heart", label: "Hypoplastic left heart", title: "Underdeveloped left heart (Small left-sided structures)" },
      { value: "Hypoplastic right heart", label: "Hypoplastic right heart", title: "Underdeveloped right heart (Small right-sided structures)" },
      { value: "Cardiac chamber disproportion", label: "Cardiac chamber disproportion", title: "Unequal chamber sizes (Abnormal chamber size differences)" },
      { value: "Pericardial effusion", label: "Pericardial effusion", title: "Pericardial fluid accumulation (Fluid around the heart)" },
      "Other"
    ], anatomy.heart && anatomy.heart.abnormality);
    html += '<div data-ob-show="' + escapeHtml(base + ".anatomy.heart.abnormality") + '|Other"' + (anatomy.heart && anatomy.heart.abnormality === "Other" ? "" : " hidden") + '>';
    html += obstetricStructuredOther(base + ".anatomy.heart.other", "Specify other heart abnormality", anatomy.heart && anatomy.heart.other) + '</div>';
    html += obstetricStructuredField(base + ".anatomy.heart.position", "Cardiac position", ["Left side Apex", "Dextrocardia", "Abnormal cardiac axis", "Cardiomegaly"], anatomy.heart && anatomy.heart.position);
    html += obstetricStructuredField(base + ".anatomy.heart.rhythm", "Rhythm", ["Normal", "Arrhythmia"], anatomy.heart && anatomy.heart.rhythm);
    html += '</fieldset>';

    html += '<fieldset class="ob-anatomy-group"><legend>Kidneys</legend>';
    html += obstetricStructuredField(base + ".anatomy.kidneys.right", "Right kidney", ["Seen", "Absent"], anatomy.kidneys && anatomy.kidneys.right);
    html += obstetricStructuredField(base + ".anatomy.kidneys.left", "Left kidney", ["Seen", "Absent"], anatomy.kidneys && anatomy.kidneys.left);
    html += obstetricStructuredField(base + ".anatomy.kidneys.abnormality", "Abnormal finding", [
      { value: "Unilateral renal agenesis", label: "Unilateral renal agenesis", title: "Missing one kidney (Congenital absence of one kidney)" },
      { value: "Bilateral renal agenesis", label: "Bilateral renal agenesis", title: "Missing both kidneys (Congenital absence of both kidneys)" },
      { value: "Ectopic kidney", label: "Ectopic kidney", title: "Abnormally positioned kidney (Kidney outside normal location)." },
      { value: "Horseshoe kidney", label: "Horseshoe kidney", title: "Fused lower kidneys (Kidneys joined at lower poles)" },
      "Other"
    ], anatomy.kidneys && anatomy.kidneys.abnormality);
    html += '<div data-ob-show="' + escapeHtml(base + ".anatomy.kidneys.abnormality") + '|Other"' + (anatomy.kidneys && anatomy.kidneys.abnormality === "Other" ? "" : " hidden") + '>';
    html += obstetricStructuredOther(base + ".anatomy.kidneys.other", "Specify other renal finding", anatomy.kidneys && anatomy.kidneys.other) + '</div></fieldset>';

    html += '<fieldset class="ob-anatomy-group"><legend>Urinary bladder</legend>';
    html += obstetricStructuredField(base + ".anatomy.bladder.status", "Present / absent", ["Present", "Absent"], anatomy.bladder && anatomy.bladder.status);
    html += obstetricStructuredField(base + ".anatomy.bladder.filling", "Filling", ["Empty", "Distended"], anatomy.bladder && anatomy.bladder.filling);
    html += obstetricStructuredField(base + ".anatomy.bladder.abnormality", "Abnormal finding", [
      { value: "Megacystis", label: "Megacystis", title: "Enlarged fetal bladder (Abnormally distended urinary bladder)" },
      { value: "Persistent bladder distension", label: "Persistent bladder distension", title: "Persistent bladder distension" },
      { value: "Suspected lower urinary tract obstruction", label: "Suspected lower urinary tract obstruction", title: "Suspected lower urinary tract obstruction" },
      "Other"
    ], anatomy.bladder && anatomy.bladder.abnormality);
    html += '<div data-ob-show="' + escapeHtml(base + ".anatomy.bladder.abnormality") + '|Other"' + (anatomy.bladder && anatomy.bladder.abnormality === "Other" ? "" : " hidden") + '>';
    html += obstetricStructuredOther(base + ".anatomy.bladder.other", "Specify other bladder finding", anatomy.bladder && anatomy.bladder.other) + '</div></fieldset>';

    html += '<fieldset class="ob-anatomy-group"><legend>Limbs</legend>';
    html += obstetricStructuredChecks(base + ".anatomy.limbs", "Visualised", [
      { value: "Upper limbs", label: "Upper limbs" }, { value: "Lower limbs", label: "Lower limbs" },
      { value: "Feet", label: "Feet" }, { value: "Hands", label: "Hands" }
    ], anatomy.limbs);
    html += '</fieldset>';

    html += '<fieldset class="ob-anatomy-group"><legend>Genitals</legend>';
    html += obstetricStructuredField(base + ".anatomy.genitals.sex", "External genital appearance", ["Male", "Female"], anatomy.genitals && anatomy.genitals.sex || "Male");
    html += '<div data-ob-show="' + escapeHtml(base + ".anatomy.genitals.sex") + '|Male"' + (anatomy.genitals && anatomy.genitals.sex === "Female" ? " hidden" : "") + '>';
    html += obstetricStructuredChecks(base + ".anatomy.genitals.male", "Assess", [
      { value: "Penis", label: "Penis" }, { value: "Scrotum", label: "Scrotum" }
    ], anatomy.genitals && anatomy.genitals.male) + '</div>';
    html += '<div data-ob-show="' + escapeHtml(base + ".anatomy.genitals.sex") + '|Female"' + (anatomy.genitals && anatomy.genitals.sex === "Female" ? "" : " hidden") + '>';
    html += obstetricStructuredChecks(base + ".anatomy.genitals.female", "Assess", [
      { value: "Labia", label: "Labia" }, { value: "Typical fetal genitals", label: "Typical fetal genitals" }
    ], anatomy.genitals && anatomy.genitals.female) + '</div>';
    html += obstetricStructuredField(base + ".anatomy.genitals.abnormality", "Abnormal finding", [
      { value: "Ambiguous genitalia", label: "Ambiguous genitalia", title: "Unclear genital appearance (Indeterminate external genitalia)." },
      { value: "Hypospadias", label: "Hypospadias", title: "Abnormally located urethral opening (Opening on ventral penis)." },
      { value: "Micropenis", label: "Micropenis", title: "Abnormally small penis (Penile length below normal)." },
      "Abnormal genital development", "Other"
    ], anatomy.genitals && anatomy.genitals.abnormality);
    html += '<div data-ob-show="' + escapeHtml(base + ".anatomy.genitals.abnormality") + '|Other"' + (anatomy.genitals && anatomy.genitals.abnormality === "Other" ? "" : " hidden") + '>';
    html += obstetricStructuredOther(base + ".anatomy.genitals.other", "Specify other genital finding", anatomy.genitals && anatomy.genitals.other) + '</div></fieldset>';
    html += '</div></section>';
  }

  html += '<h3 class="ob-structured-title">Placenta</h3><section class="ob-structured-card"><div class="ob-structured-grid">';
  html += obstetricStructuredField("placenta.location", "Location", ["Anterior", "Posterior", "Fundal anterior", "Fundal posterior", "Right lateral", "Left lateral"], structured.placenta.location);
  html += obstetricStructuredField("placenta.maturity", "Maturity grade", ["Grade 0", "Grade I", "Grade II", "Grade III"], structured.placenta.maturity);
  html += obstetricStructuredField("placenta.abnormality", "Abnormal finding", [
    { value: "Infarction", label: "Infarction", title: "Focal areas of abnormal placental echogenicity, sometimes wedge-shaped" },
    { value: "Lakes", label: "Lakes", title: "Anechoic spaces within the placenta" },
    { value: "Cysts", label: "Cysts", title: "Fluid-filled spaces within or beneath the placenta" },
    { value: "Hematoma", label: "Hematoma", title: "Collection of blood associated with the placenta" },
    { value: "Chorioangioma", label: "Chorioangioma", title: "Vascular placental mass" },
    { value: "Extensive calcification", label: "Extensive calcification", title: "Increased echogenic foci within the placenta" },
    "Other"
  ], structured.placenta.abnormality);
  html += '<div data-ob-show="placenta.abnormality|Other"' + (structured.placenta.abnormality === "Other" ? "" : " hidden") + '>';
  html += obstetricStructuredOther("placenta.abnormalityOther", "Specify other placental finding", structured.placenta.abnormalityOther) + '</div>';
  html += obstetricStructuredOther("placenta.other", "Other placental findings", structured.placenta.other);
  html += '</div></section>';

  html += '<h3 class="ob-structured-title">Cervix</h3><section class="ob-structured-card"><div class="ob-structured-grid">';
  html += obstetricStructuredField("cervix.length", "Cervical length (" + LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation + ")", null,
    structured.cervix.length === "" ? "" : formatLinearNumber(structured.cervix.length, getMeasurementUnit()), { type: "number", extra: ' min="0" step="any" data-linear-unit="' + getMeasurementUnit() + '"' });
  html += obstetricStructuredField("cervix.canal", "Cervical canal appearance", ["Closed", "Open"], structured.cervix.canal);
  html += obstetricStructuredChecks("cervix.abnormalities", "Abnormal findings", [
    { value: "Dilated", label: "Dilated" }, { value: "Shortened", label: "Shortened" },
    { value: "Bulging membranes", label: "Bulging membranes" }, { value: "Funnelling", label: "Funnelling" }
  ], structured.cervix.abnormalities);
  html += '<div data-ob-show="cervix.abnormalities|Funnelling"' + ((structured.cervix.abnormalities || []).indexOf("Funnelling") >= 0 ? "" : " hidden") + '>';
  html += obstetricStructuredField("cervix.funnelType", "Funnel type", ["T", "Y", "V", "U"], structured.cervix.funnelType) + '</div>';
  html += obstetricStructuredOther("cervix.other", "Other cervical findings", structured.cervix.other);
  html += obstetricStructuredField("cervix.internalOs", "Internal OS status", ["Closed", "Open"], structured.cervix.internalOs);
  html += '</div><p class="ob-field-hint">Length interpretation: ' + escapeHtml(getObstetricCervicalLengthReferenceText()) + '.</p></section>';

  html += '<h3 class="ob-structured-title">Amniotic fluid</h3><section class="ob-structured-card"><div class="ob-structured-grid">';
  html += obstetricStructuredField("amniotic.volume", "Volume (" + LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation + ")", null,
    obstetricStructuredDisplayValue("amniotic.volume", structured.amniotic.volume), { type: "number", extra: ' min="0" step="any" data-linear-unit="' + getMeasurementUnit() + '"' });
  html += '<div class="form-field"><label>Volume interpretation</label><output id="obFluidVolumeInterpretation">' + escapeHtml(getObstetricFluidVolumeInterpretation(structured.amniotic.volume)) + '</output></div>';
  html += obstetricStructuredField("amniotic.sdvp", "SDVP (" + LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation + ")", null,
    obstetricStructuredDisplayValue("amniotic.sdvp", structured.amniotic.sdvp), { type: "number", extra: ' min="0" step="any" data-linear-unit="' + getMeasurementUnit() + '"' });
  html += '<div class="form-field"><label>SDVP interpretation</label><output id="obSdvpInterpretation">' + escapeHtml(getObstetricSdvpInterpretation(structured.amniotic.sdvp)) + '</output></div>';
  html += obstetricStructuredField("amniotic.afi", "AFI (" + LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation + ")", null,
    obstetricStructuredDisplayValue("amniotic.afi", structured.amniotic.afi), { type: "number", extra: ' min="0" step="any" data-linear-unit="' + getMeasurementUnit() + '"' });
  html += '</div></section>';

  html += '<h3 class="ob-structured-title">Biophysical profile (BPP)</h3>';
  for (var bppIndex = 0; bppIndex < obstetricState.fetusCount; bppIndex++) {
    var bpp = structured.fetuses[bppIndex].bpp;
    var bppBase = "fetuses." + bppIndex + ".bpp.";
    html += '<section class="ob-structured-card"><h4>Fetus ' + (bppIndex + 1) + '</h4><div class="ob-structured-grid">';
    html += obstetricStructuredField(bppBase + "breathing", "Fetal breathing movements (1–2)", null, bpp.breathing, { type: "number", extra: ' min="1" max="2" step="1"' });
    html += obstetricStructuredField(bppBase + "grossMovements", "Gross body movements (1–2)", null, bpp.grossMovements, { type: "number", extra: ' min="1" max="2" step="1"' });
    html += obstetricStructuredField(bppBase + "tone", "Fetal tone (1–2)", null, bpp.tone, { type: "number", extra: ' min="1" max="2" step="1"' });
    html += obstetricStructuredField(bppBase + "fluid", "Amniotic fluid volume (1–2)", null, bpp.fluid, { type: "number", extra: ' min="1" max="2" step="1"' });
    var bppTotal = getObstetricBppTotal(bpp);
    html += '<div class="form-field"><label>BPP total</label><output data-ob-bpp-total="' + bppIndex + '">' + (bppTotal == null ? "" : bppTotal + " / 8") + '</output></div>';
    html += '</div></section>';
  }
  return html;
}

function getObstetricBppTotal(bpp) {
  var keys = ["breathing", "grossMovements", "tone", "fluid"];
  var total = 0;
  var count = 0;
  for (var i = 0; i < keys.length; i++) {
    if (bpp[keys[i]] == null || String(bpp[keys[i]]).trim() === "") continue;
    var value = Number(bpp[keys[i]]);
    if (!isFinite(value) || value < 1 || value > 2 || Math.floor(value) !== value) continue;
    total += value;
    count++;
  }
  return count === keys.length ? total : null;
}

function getObstetricAnatomyEntries(anatomy) {
  anatomy = anatomy || {};
  var entries = [];
  function add(label, value) {
    if (value != null && String(value).trim()) entries.push([label, String(value)]);
  }
  var skull = anatomy.skull || {};
  var skullParts = [];
  if (skull.shape) skullParts.push("Shape: " + skull.shape);
  if (skull.integrity) skullParts.push("Integrity: " + skull.integrity);
  if (skull.ossification) skullParts.push("Ossification: " + skull.ossification + (skull.ossification === "Abnormal" && skull.ossificationOther ? " - " + skull.ossificationOther : ""));
  add("Skull", skullParts.join("; "));

  var spine = anatomy.spine || {};
  var spineParts = [];
  if (spine.alignment) spineParts.push("Alignment: " + spine.alignment + (spine.alignment === "Not straight" && spine.curvature ? " (" + spine.curvature + ")" : ""));
  if (spine.continuity) spineParts.push("Continuity: " + spine.continuity);
  if (spine.skin) spineParts.push("Overlying skin: " + spine.skin);
  add("Spine", spineParts.join("; "));

  var heart = anatomy.heart || {};
  var heartParts = [];
  if (Array.isArray(heart.chambers) && heart.chambers.length) heartParts.push(heart.chambers.length + "/4 chambers visualised");
  if (heart.abnormality) heartParts.push("Abnormality: " + heart.abnormality + (heart.abnormality === "Other" && heart.other ? " - " + heart.other : ""));
  if (heart.position) heartParts.push("Cardiac position: " + heart.position);
  if (heart.rhythm) heartParts.push("Rhythm: " + heart.rhythm);
  add("Heart", heartParts.join("; "));

  var kidneys = anatomy.kidneys || {};
  var kidneyParts = [];
  if (kidneys.right) kidneyParts.push("Right: " + kidneys.right);
  if (kidneys.left) kidneyParts.push("Left: " + kidneys.left);
  if (kidneys.abnormality) kidneyParts.push("Abnormality: " + kidneys.abnormality + (kidneys.abnormality === "Other" && kidneys.other ? " - " + kidneys.other : ""));
  add("Kidneys", kidneyParts.join("; "));

  var bladder = anatomy.bladder || {};
  var bladderParts = [];
  if (bladder.status) bladderParts.push("Status: " + bladder.status);
  if (bladder.filling) bladderParts.push("Filling: " + bladder.filling);
  if (bladder.abnormality) bladderParts.push("Abnormality: " + bladder.abnormality + (bladder.abnormality === "Other" && bladder.other ? " - " + bladder.other : ""));
  add("Urinary bladder", bladderParts.join("; "));

  add("Limbs", Array.isArray(anatomy.limbs) ? anatomy.limbs.join(", ") : "");

  var genitals = anatomy.genitals || {};
  var genitalParts = [];
  var visibleGenitals = genitals.sex === "Female" ? genitals.female : genitals.male;
  if ((Array.isArray(visibleGenitals) && visibleGenitals.length) || genitals.abnormality) {
    genitalParts.push("Appearance: " + (genitals.sex || "Male"));
  }
  if (Array.isArray(visibleGenitals) && visibleGenitals.length) genitalParts.push(visibleGenitals.join(", "));
  if (genitals.abnormality) genitalParts.push("Abnormality: " + genitals.abnormality + (genitals.abnormality === "Other" && genitals.other ? " - " + genitals.other : ""));
  add("Genitals", genitalParts.join("; "));
  return entries;
}

function getObstetricStructuredReportData(data) {
  var structured = data.structured || createObstetricStructuredFindings();
  var report = { anatomy: [], placenta: [], cervix: [], amniotic: [], bpp: [] };
  for (var i = 0; i < data.fetusCount; i++) {
    var fetalData = structured.fetuses && structured.fetuses[i] ? structured.fetuses[i] : {};
    var anatomyRows = getObstetricAnatomyEntries(fetalData.anatomy);
    if (anatomyRows.length) {
      var pairedRows = [];
      for (var anatomyIndex = 0; anatomyIndex < anatomyRows.length; anatomyIndex += 2) {
        var first = anatomyRows[anatomyIndex];
        var second = anatomyRows[anatomyIndex + 1] || ["", ""];
        pairedRows.push([first[0], first[1], second[0], second[1]]);
      }
      report.anatomy.push({ title: data.fetusCount > 1 ? "Fetus " + (i + 1) : "", rows: pairedRows });
    }

    var bpp = fetalData.bpp || {};
    var bppRows = [];
    [["Fetal breathing movements", bpp.breathing], ["Gross body movements", bpp.grossMovements], ["Fetal tone", bpp.tone], ["Amniotic fluid volume", bpp.fluid]].forEach(function (item) {
      if (item[1] != null && String(item[1]).trim()) bppRows.push([item[0], String(item[1]) + " / 2"]);
    });
    var total = getObstetricBppTotal(bpp);
    if (total != null) bppRows.push(["Total BPP", total + " / 8"]);
    if (bppRows.length) report.bpp.push({ title: data.fetusCount > 1 ? "Fetus " + (i + 1) : "", rows: bppRows });
  }

  var placenta = structured.placenta || {};
  if (placenta.location) report.placenta.push(["Location", placenta.location]);
  if (placenta.maturity) report.placenta.push(["Maturity", placenta.maturity]);
  if (placenta.abnormality) report.placenta.push(["Abnormal finding", placenta.abnormality + (placenta.abnormality === "Other" && placenta.abnormalityOther ? " - " + placenta.abnormalityOther : "")]);
  if (placenta.other) report.placenta.push(["Other placental findings", placenta.other]);

  var cervix = structured.cervix || {};
  if (cervix.length != null && String(cervix.length).trim()) {
    var length = Number(cervix.length);
    var interpretation = length <= 20 ? "Very short cervix" : (length < 25 ? "Short cervix" : "Reassuring");
    report.cervix.push(["Cervical length", formatLinearValue(cervix.length, getMeasurementUnit())]);
    report.cervix.push(["Interpretation", interpretation + " (" + getObstetricCervicalLengthReferenceText() + ")"]);
  }
  if (cervix.canal) report.cervix.push(["Cervical canal", cervix.canal]);
  if (Array.isArray(cervix.abnormalities) && cervix.abnormalities.length) {
    report.cervix.push(["Abnormal findings", cervix.abnormalities.join(", ") + (cervix.abnormalities.indexOf("Funnelling") >= 0 && cervix.funnelType ? " (" + cervix.funnelType + " funnel)" : "")]);
  }
  if (cervix.other) report.cervix.push(["Other cervical findings", cervix.other]);
  if (cervix.internalOs) report.cervix.push(["Internal OS status", cervix.internalOs]);

  var amniotic = structured.amniotic || {};
  if (amniotic.volume != null && String(amniotic.volume).trim()) {
    report.amniotic.push(["Volume", formatLinearValue(amniotic.volume, getMeasurementUnit()) +
      " (" + getObstetricFluidVolumeInterpretation(amniotic.volume) + ")"]);
  }
  if (amniotic.sdvp != null && String(amniotic.sdvp).trim()) {
    report.amniotic.push(["SDVP", formatLinearValue(amniotic.sdvp, getMeasurementUnit()) +
      " (" + getObstetricSdvpInterpretation(amniotic.sdvp) + ")"]);
  }
  if (amniotic.afi != null && String(amniotic.afi).trim()) {
    report.amniotic.push(["AFI", formatLinearValue(amniotic.afi, getMeasurementUnit())]);
  }
  return report;
}

function getObstetricFluidVolumeInterpretation(value) {
  if (value == null || String(value).trim() === "") return "";
  var amount = linearFromMillimetres(value, "cm");
  if (!isFinite(amount)) return "";
  if (amount < 2) return "Severe oligohydramnios";
  if (amount < 5) return "Moderate oligohydramnios";
  if (amount < 10) return "Mild oligohydramnios";
  if (amount <= 24) return "Normal";
  if (amount <= 30) return "Polyhydramnios";
  return "Severe polyhydramnios";
}

function getObstetricSdvpInterpretation(value) {
  if (value == null || String(value).trim() === "") return "";
  var amount = linearFromMillimetres(value, "cm");
  if (!isFinite(amount)) return "";
  if (amount < 2) return "Oligohydramnios";
  if (amount <= 8) return "Normal";
  return "Polyhydramnios";
}

function getObstetricAverage(values) {
  var total = 0;
  var count = 0;
  for (var i = 0; i < values.length; i++) {
    var value = String(values[i] == null ? "" : values[i]).trim();
    if (!value) continue;
    var number = Number(value);
    if (isFinite(number) && number >= 0) {
      total += number;
      count++;
    }
  }
  return count ? total / count : null;
}

function getObstetricGestationalAge(fetuses) {
  var totalDays = [];
  for (var i = 0; i < fetuses.length; i++) {
    var weeksText = String(fetuses[i].gaWeeks || "").trim();
    var daysText = String(fetuses[i].gaDays || "").trim();
    if (!weeksText && !daysText) continue;
    var weeks = weeksText ? Number(weeksText) : 0;
    var days = daysText ? Number(daysText) : 0;
    if (!isFinite(weeks) || !isFinite(days) || weeks < 0 || days < 0 || days > 6) continue;
    totalDays.push(weeks * 7 + days);
  }
  if (!totalDays.length) return null;
  var averageDays = Math.round(totalDays.reduce(function (sum, value) { return sum + value; }, 0) / totalDays.length);
  return { weeks: Math.floor(averageDays / 7), days: averageDays % 7 };
}

function getObstetricGestationalAgeErrorMargin(fetuses) {
  var margins = [];
  for (var i = 0; i < fetuses.length; i++) {
    var weeksText = String(fetuses[i].gaWeeks || "").trim();
    var daysText = String(fetuses[i].gaDays || "").trim();
    if (!weeksText && !daysText) continue;
    var weeks = weeksText ? Number(weeksText) : 0;
    var days = daysText ? Number(daysText) : 0;
    if (!isFinite(weeks) || !isFinite(days) || weeks < 0 || days < 0 || days > 6) continue;
    var margin = getObstetricAgeErrorMargin(fetuses[i]);
    margins.push(margin);
  }
  return margins.length ? Math.round(margins.reduce(function (sum, value) { return sum + value; }, 0) / margins.length) : 7;
}

function getObstetricAgeErrorMargin(fetus) {
  var margin = Number(fetus.gaErrorMarginDays);
  return isFinite(margin) && Math.floor(margin) === margin && margin >= 7 && margin <= 36 ? margin : 7;
}

function getObstetricAgeText(fetus) {
  if (!fetus.gaWeeks && !fetus.gaDays) return "";
  return (fetus.gaWeeks || "0") + " weeks " + (fetus.gaDays || "0") + " days (+/- " + getObstetricAgeErrorMargin(fetus) + " days)";
}

function getObstetricMeasurementText(measurement, value) {
  if (value == null || String(value).trim() === "") return "-";
  var amount = Number(value);
  if (!isFinite(amount) || amount < 0) return "-";
  var text = measurement.unit === "mm" ? formatLinearValue(amount, getMeasurementUnit()) :
    String(value) + " " + measurement.unit;
  return text + (measurement.key === "EFW" ? " (+/- 15%)" : "");
}

function getObstetricFindingRows(data) {
  var rows = [];
  for (var i = 0; i < data.fetusCount; i++) {
    var ageText = getObstetricAgeText(data.fetuses[i]);
    if (ageText) rows.push([data.fetusCount > 1 ? "Fetus " + (i + 1) + " gestational age" : "Gestational age", ageText]);
  }
  if (data.fetusCount > 1) {
    var averageAge = getObstetricGestationalAge(data.fetuses.slice(0, data.fetusCount));
    if (averageAge) {
      rows.push(["Average gestational age", averageAge.weeks + " weeks " + averageAge.days + " days (+/- " + getObstetricGestationalAgeErrorMargin(data.fetuses.slice(0, data.fetusCount)) + " days)"]);
    }
  }
  var fields = data.fields || {};
  getObAdditionalFields(data.trimester).forEach(function (field) {
    if (fields[field.key] && String(fields[field.key]).trim()) rows.push([field.label, String(fields[field.key])]);
  });
  if (fields.typeOfTwins && String(fields.typeOfTwins).trim()) {
    rows.push(["Type of twins / multiple gestation", String(fields.typeOfTwins)]);
  }
  return rows;
}

function escapeHtml(s) {
  if (s == null) return "";
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function renderObstetricModule() {
  var container = document.getElementById("examModuleContainer");
  var title = document.getElementById("examModuleTitle");
  title.textContent = "Obstetric Examination";
  var html = "";
  html += '<div class="form-field" style="margin-bottom:12px;"><label>Trimester</label>';
  html += '<select id="obTrimester">';
  html += '<option value="first"' + (obstetricState.trimester === "first" ? " selected" : "") + '>First trimester</option>';
  html += '<option value="second"' + (obstetricState.trimester === "second" ? " selected" : "") + '>Second trimester</option>';
  html += '<option value="third"' + (obstetricState.trimester === "third" ? " selected" : "") + '>Third trimester</option>';
  html += '</select></div>';
  html += '<div class="form-field" style="margin-bottom:12px;"><label for="obFetusCount">Number of gestations / fetuses</label>';
  html += '<select id="obFetusCount">';
  for (var count = 1; count <= 3; count++) {
    html += '<option value="' + count + '"' + (obstetricState.fetusCount === count ? " selected" : "") + '>' + count + (count === 1 ? " fetus" : " fetuses") + '</option>';
  }
  html += '</select></div>';

  var meas = OB_MEAS[obstetricState.trimester];
  html += '<h3 style="font-size:0.95rem;color:#1e3a8a;margin:8px 0 4px;">Measurements</h3>';
  for (var fetusIndex = 0; fetusIndex < obstetricState.fetusCount; fetusIndex++) {
    var fetus = obstetricState.fetuses[fetusIndex] || createObstetricFetus();
    html += '<h4 style="font-size:0.88rem;color:#1e3a8a;margin:8px 0 3px;">Fetus ' + (fetusIndex + 1) + '</h4>';
    html += '<table style="width:100%;border-collapse:collapse;margin-bottom:8px;">';
    html += '<thead><tr><th style="text-align:left;padding:4px;border-bottom:1px solid #d1d5db;">Parameter</th><th style="padding:4px;border-bottom:1px solid #d1d5db;">Measurement</th><th style="padding:4px;border-bottom:1px solid #d1d5db;">Unit</th></tr></thead><tbody>';
    for (var i = 0; i < meas.length; i++) {
      var m = meas[i];
      var rawValue = fetus.measurements[m.key];
      var v = rawValue == null || rawValue === "" ? "" :
        (m.unit === "mm" ? formatLinearNumber(rawValue, getMeasurementUnit()) : rawValue);
      var displayedUnit = m.unit === "mm" ? LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation : m.unit;
      var renderedAttribute = m.unit === "mm" ? ' data-rendered-value="' + escapeHtml(v) + '"' : "";
      html += '<tr><td style="padding:4px;">' + m.label + '</td>';
      html += '<td style="padding:4px;text-align:center;"><input type="number" min="0" step="any" inputmode="decimal" data-numeric-only="true" data-obmeas="' + fetusIndex + ':' + m.key + '"' +
        (m.unit === "mm" ? ' data-linear-unit="' + getMeasurementUnit() + '"' : "") + renderedAttribute + ' value="' + escapeHtml(v) + '" style="width:90px;padding:4px;border:1px solid #d1d5db;border-radius:4px;" />';
      if (m.key === "EFW") html += ' <span>(+/- 15%)</span>';
      html += '</td><td style="padding:4px;text-align:center;">' + displayedUnit + '</td></tr>';
    }
    html += '</tbody></table>';
  }
  if (obstetricState.fetusCount > 1) {
    html += '<h4 style="font-size:0.88rem;color:#1e3a8a;margin:8px 0 3px;">Average measurements</h4>';
    html += '<table style="width:100%;border-collapse:collapse;margin-bottom:8px;">';
    html += '<thead><tr><th style="text-align:left;padding:4px;border-bottom:1px solid #d1d5db;">Parameter</th><th style="padding:4px;border-bottom:1px solid #d1d5db;">Average</th><th style="padding:4px;border-bottom:1px solid #d1d5db;">Unit</th></tr></thead><tbody>';
    for (var avgIndex = 0; avgIndex < meas.length; avgIndex++) {
      var averageValue = getObstetricAverage(obstetricState.fetuses.map(function (item) { return item.measurements[meas[avgIndex].key]; }));
      html += '<tr><td style="padding:4px;">' + meas[avgIndex].label + '</td>';
      html += '<td style="padding:4px;text-align:center;" data-obavg="' + meas[avgIndex].key + '">' +
        (averageValue == null ? "-" : meas[avgIndex].unit === "mm" ? formatLinearNumber(averageValue, getMeasurementUnit()) : averageValue.toFixed(1)) + '</td>';
      html += '<td style="padding:4px;text-align:center;">' + (meas[avgIndex].unit === "mm" ? LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation : meas[avgIndex].unit) +
        (meas[avgIndex].key === "EFW" ? " (+/- 15%)" : "") + '</td></tr>';
    }
    html += '</tbody></table>';
  }

  html += '<h3 style="font-size:0.95rem;color:#1e3a8a;margin:8px 0 4px;">Gestational age</h3>';
  for (var ageIndex = 0; ageIndex < obstetricState.fetusCount; ageIndex++) {
    var ageFetus = obstetricState.fetuses[ageIndex] || createObstetricFetus();
    html += '<div class="form-field" style="margin-bottom:8px;"><label>Fetus ' + (ageIndex + 1) + '</label>';
    html += '<div style="display:flex;gap:8px;align-items:center;">';
    html += '<input type="number" min="0" step="1" aria-label="Fetus ' + (ageIndex + 1) + ' gestational age in weeks" placeholder="Weeks" data-obga="' + ageIndex + ':weeks" value="' + escapeHtml(ageFetus.gaWeeks) + '" style="width:100px;padding:6px;border:1px solid #d1d5db;border-radius:4px;" />';
    html += '<span>weeks</span>';
    html += '<input type="number" min="0" max="6" step="1" aria-label="Fetus ' + (ageIndex + 1) + ' gestational age in days" placeholder="Days" data-obga="' + ageIndex + ':days" value="' + escapeHtml(ageFetus.gaDays) + '" style="width:100px;padding:6px;border:1px solid #d1d5db;border-radius:4px;" />';
    html += '<span>days</span></div>';
    html += '<div class="form-field" style="margin-top:5px;"><label for="obGaErrorMargin' + ageIndex + '">Gestational age error margin</label>';
    html += '<select id="obGaErrorMargin' + ageIndex + '" data-obga-error="' + ageIndex + '" aria-label="Fetus ' + (ageIndex + 1) + ' gestational age error margin">';
    for (var marginDays = 7; marginDays <= 36; marginDays++) {
      html += '<option value="' + marginDays + '"' + (String(ageFetus.gaErrorMarginDays || "7") === String(marginDays) ? " selected" : "") + '>+/- ' + marginDays + ' days</option>';
    }
    html += '</select></div></div>';
  }
  if (obstetricState.fetusCount > 1) {
    var averageAge = getObstetricGestationalAge(obstetricState.fetuses.slice(0, obstetricState.fetusCount));
    html += '<p><strong>Average gestational age:</strong> <span id="obAverageGestationalAge">' + (averageAge ? averageAge.weeks + ' weeks ' + averageAge.days + ' days (+/- ' + getObstetricGestationalAgeErrorMargin(obstetricState.fetuses.slice(0, obstetricState.fetusCount)) + ' days)' : '-') + '</span></p>';
  }
  html += '<h3 style="font-size:0.95rem;color:#1e3a8a;margin:8px 0 4px;">Additional Findings</h3>';
  if (obstetricState.fetusCount > 1) {
    html += '<div class="form-field" style="margin-bottom:8px;"><label for="obTypeOfTwins">Type of twins / multiple gestation</label>';
    html += '<input type="text" id="obTypeOfTwins" data-obfield="typeOfTwins" value="' + escapeHtml(obstetricState.fields.typeOfTwins || "") + '" /></div>';
  }
  if (obstetricState.trimester !== "first") html += renderObstetricStructuredFields();
  var fields = getObAdditionalFields(obstetricState.trimester);
  for (var f = 0; f < fields.length; f++) {
    var fld = fields[f];
    var fv = obstetricState.fields[fld.key] || "";
    html += '<div class="form-field" style="margin-bottom:8px;"><label>' + fld.label + '</label>';
    if (fld.type === "textarea") {
      html += '<textarea data-obfield="' + fld.key + '" rows="3" style="width:100%;padding:6px;border:1px solid #d1d5db;border-radius:4px;">' + escapeHtml(fv) + '</textarea>';
    } else {
      html += '<input type="' + (fld.type === "date" ? "date" : "text") + '" data-obfield="' + fld.key + '" value="' + escapeHtml(fv) + '" style="width:100%;padding:6px;border:1px solid #d1d5db;border-radius:4px;" />';
    }
    html += '</div>';
  }
  container.innerHTML = html;
  bindNumericMeasurementInputs(container);
  updateObstetricConditionalFields();

  document.getElementById("obTrimester").addEventListener("change", function () {
    collectObstetricInputs();
    obstetricState.trimester = this.value;
    renderObstetricModule();
    if (typeof updatePreview === "function") updatePreview();
  });

  document.getElementById("obFetusCount").addEventListener("change", function () {
    collectObstetricInputs();
    var previousCount = obstetricState.fetusCount;
    obstetricState.fetusCount = Math.max(1, Math.min(3, parseInt(this.value, 10) || 1));
    if (obstetricState.fetusCount < previousCount) {
      obstetricState.fetuses.length = obstetricState.fetusCount;
      ensureObstetricStructuredFindings().fetuses.length = obstetricState.fetusCount;
    }
    while (obstetricState.fetuses.length < obstetricState.fetusCount) obstetricState.fetuses.push(createObstetricFetus());
    renderObstetricModule();
    if (typeof updatePreview === "function") updatePreview();
  });

  container.oninput = function (e) {
    var t = e.target;
    var structuredPath = t.getAttribute("data-obstructured");
    if (structuredPath) setObstetricStructuredValue(structuredPath,
      isObstetricLinearPath(structuredPath) && t.value !== "" ? canonicalLinearValue(t.value, getMeasurementUnit()) : t.value);
    if (structuredPath && isObstetricLinearPath(structuredPath)) t.setAttribute("data-rendered-value", t.value);
    var arrayPath = t.getAttribute("data-obarray");
    if (arrayPath) {
      var selected = getObstetricStructuredValue(arrayPath);
      if (!Array.isArray(selected)) selected = [];
      var arrayValue = t.value;
      var selectedIndex = selected.indexOf(arrayValue);
      if (t.checked && selectedIndex < 0) selected.push(arrayValue);
      if (!t.checked && selectedIndex >= 0) selected.splice(selectedIndex, 1);
      setObstetricStructuredValue(arrayPath, selected);
    }
    var measurementAttr = t.getAttribute("data-obmeas");
    if (measurementAttr) {
      var measurementParts = measurementAttr.split(":");
      var fetusIndex = parseInt(measurementParts[0], 10);
      if (!obstetricState.fetuses[fetusIndex]) obstetricState.fetuses[fetusIndex] = createObstetricFetus();
      var definition = (OB_MEAS[obstetricState.trimester] || []).filter(function (item) { return item.key === measurementParts[1]; })[0];
      obstetricState.fetuses[fetusIndex].measurements[measurementParts[1]] =
        definition && definition.unit === "mm" && t.value !== "" ? canonicalLinearValue(t.value, getMeasurementUnit()) : t.value;
      if (definition && definition.unit === "mm") t.setAttribute("data-rendered-value", t.value);
    }
    var ageAttr = t.getAttribute("data-obga");
    if (ageAttr) {
      var ageParts = ageAttr.split(":");
      var ageIndex = parseInt(ageParts[0], 10);
      if (!obstetricState.fetuses[ageIndex]) obstetricState.fetuses[ageIndex] = createObstetricFetus();
      obstetricState.fetuses[ageIndex][ageParts[1] === "weeks" ? "gaWeeks" : "gaDays"] = t.value;
    }
    var ageErrorAttr = t.getAttribute("data-obga-error");
    if (ageErrorAttr) {
      var errorFetusIndex = parseInt(ageErrorAttr, 10);
      if (!obstetricState.fetuses[errorFetusIndex]) obstetricState.fetuses[errorFetusIndex] = createObstetricFetus();
      obstetricState.fetuses[errorFetusIndex].gaErrorMarginDays = t.value;
    }
    var fetusFindingAttr = t.getAttribute("data-obfetusfield");
    if (fetusFindingAttr) {
      var findingParts = fetusFindingAttr.split(":");
      var findingFetusIndex = parseInt(findingParts[0], 10);
      if (!obstetricState.fetuses[findingFetusIndex]) obstetricState.fetuses[findingFetusIndex] = createObstetricFetus();
      obstetricState.fetuses[findingFetusIndex].findings[findingParts[1]] = t.value;
    }
    if (t.getAttribute("data-obfield")) obstetricState.fields[t.getAttribute("data-obfield")] = t.value;
    updateObstetricConditionalFields();
    updateObstetricStructuredCalculatedValues();
    updateObstetricCalculatedValues();
    if (typeof updatePreview === "function") updatePreview();
  };
  container.onchange = function (e) {
    var numericPath = e.target.getAttribute("data-obstructured");
    var measurementAttr = e.target.getAttribute("data-obmeas");
    var countType = e.target.getAttribute("data-obcount");
    if (countType) {
      var enteredCount = Number(e.target.value);
      if (e.target.value !== "" && (!isFinite(enteredCount) || Math.floor(enteredCount) !== enteredCount)) {
        e.target.setCustomValidity("Enter a whole number.");
        e.target.reportValidity();
        e.target.setCustomValidity("");
        e.target.value = getObstetricStructuredValue(numericPath) || 1;
        return;
      }
      var selectedCount = Math.max(1, Math.min(obstetricState.fetusCount, enteredCount || 1));
      e.target.value = selectedCount;
      setObstetricStructuredValue(numericPath, selectedCount);
      if (countType === "placenta") {
        obstetricState.structured.fetusPlacentaAssignments =
          obstetricState.structured.fetusPlacentaAssignments.map(function (assignment) {
            return Math.min(Number(assignment) || 1, selectedCount);
          });
      }
      renderObstetricModule();
      if (typeof updatePreview === "function") updatePreview();
      return;
    }
    if ((numericPath || measurementAttr) && e.target.type === "number" && e.target.value !== "" && !e.target.checkValidity()) {
      e.target.setCustomValidity("Enter a non-negative measurement; BPP scores must be 0 or 2.");
      e.target.reportValidity();
      e.target.setCustomValidity("");
      e.target.value = "";
      if (numericPath) setObstetricStructuredValue(numericPath, "");
      if (measurementAttr) {
        var invalidParts = measurementAttr.split(":");
        var invalidFetusIndex = parseInt(invalidParts[0], 10);
        if (obstetricState.fetuses[invalidFetusIndex]) {
          obstetricState.fetuses[invalidFetusIndex].measurements[invalidParts[1]] = "";
        }
      }
    }
    var structuredPath = e.target.getAttribute("data-obstructured");
    if (structuredPath) setObstetricStructuredValue(structuredPath,
      isObstetricLinearPath(structuredPath) && e.target.value !== "" ? canonicalLinearValue(e.target.value, getMeasurementUnit()) : e.target.value);
    if (structuredPath && isObstetricLinearPath(structuredPath)) e.target.setAttribute("data-rendered-value", e.target.value);
    var arrayPath = e.target.getAttribute("data-obarray");
    if (arrayPath) {
      var selected = getObstetricStructuredValue(arrayPath);
      if (!Array.isArray(selected)) selected = [];
      var selectedIndex = selected.indexOf(e.target.value);
      if (e.target.checked && selectedIndex < 0) selected.push(e.target.value);
      if (!e.target.checked && selectedIndex >= 0) selected.splice(selectedIndex, 1);
      setObstetricStructuredValue(arrayPath, selected);
    }
    if (measurementAttr) {
      var changedParts = measurementAttr.split(":");
      var changedDefinition = (OB_MEAS[obstetricState.trimester] || []).filter(function (item) { return item.key === changedParts[1]; })[0];
      if (changedDefinition && changedDefinition.unit === "mm") e.target.setAttribute("data-rendered-value", e.target.value);
    }
    updateObstetricConditionalFields();
    updateObstetricStructuredCalculatedValues();
    var ageErrorAttr = e.target.getAttribute("data-obga-error");
    if (ageErrorAttr) {
      var errorFetusIndex = parseInt(ageErrorAttr, 10);
      if (!obstetricState.fetuses[errorFetusIndex]) obstetricState.fetuses[errorFetusIndex] = createObstetricFetus();
      obstetricState.fetuses[errorFetusIndex].gaErrorMarginDays = e.target.value;
    }
    if (typeof updatePreview === "function") updatePreview();
  };
}

function updateObstetricConditionalFields() {
  var conditionalFields = document.querySelectorAll("[data-ob-show]");
  for (var i = 0; i < conditionalFields.length; i++) {
    var condition = conditionalFields[i].getAttribute("data-ob-show").split("|");
    var current = getObstetricStructuredValue(condition[0]);
    var matches = Array.isArray(current) ? current.indexOf(condition[1]) >= 0 : String(current) === condition[1];
    conditionalFields[i].hidden = !matches;
  }
}

function updateObstetricStructuredCalculatedValues() {
  var structured = ensureObstetricStructuredFindings();
  var volumeResult = document.getElementById("obFluidVolumeInterpretation");
  if (volumeResult) volumeResult.textContent = getObstetricFluidVolumeInterpretation(structured.amniotic.volume);
  var sdvpResult = document.getElementById("obSdvpInterpretation");
  if (sdvpResult) sdvpResult.textContent = getObstetricSdvpInterpretation(structured.amniotic.sdvp);
  for (var i = 0; i < obstetricState.fetusCount; i++) {
    var totalElement = document.querySelector('[data-ob-bpp-total="' + i + '"]');
    if (totalElement) {
      var total = getObstetricBppTotal(structured.fetuses[i].bpp);
      totalElement.textContent = total == null ? "" : total + " / 8";
    }
  }
}

function collectObstetricInputs() {
  var measInputs = document.querySelectorAll("[data-obmeas]");
  for (var i = 0; i < measInputs.length; i++) {
    var measurementParts = measInputs[i].getAttribute("data-obmeas").split(":");
    var fetusIndex = parseInt(measurementParts[0], 10);
    if (!obstetricState.fetuses[fetusIndex]) obstetricState.fetuses[fetusIndex] = createObstetricFetus();
    var definition = (OB_MEAS[obstetricState.trimester] || []).filter(function (item) { return item.key === measurementParts[1]; })[0];
    if (definition && definition.unit === "mm" &&
        measInputs[i].value === measInputs[i].getAttribute("data-rendered-value")) continue;
    obstetricState.fetuses[fetusIndex].measurements[measurementParts[1]] =
      definition && definition.unit === "mm" && measInputs[i].value !== "" ?
        canonicalLinearValue(measInputs[i].value, getMeasurementUnit()) : measInputs[i].value;
    if (definition && definition.unit === "mm") measInputs[i].setAttribute("data-rendered-value", measInputs[i].value);
  }
  var ageInputs = document.querySelectorAll("[data-obga]");
  for (var a = 0; a < ageInputs.length; a++) {
    var ageParts = ageInputs[a].getAttribute("data-obga").split(":");
    var ageIndex = parseInt(ageParts[0], 10);
    if (!obstetricState.fetuses[ageIndex]) obstetricState.fetuses[ageIndex] = createObstetricFetus();
    obstetricState.fetuses[ageIndex][ageParts[1] === "weeks" ? "gaWeeks" : "gaDays"] = ageInputs[a].value;
  }
  var ageErrorInputs = document.querySelectorAll("[data-obga-error]");
  for (var errorIndex = 0; errorIndex < ageErrorInputs.length; errorIndex++) {
    var errorFetusIndex = parseInt(ageErrorInputs[errorIndex].getAttribute("data-obga-error"), 10);
    if (!obstetricState.fetuses[errorFetusIndex]) obstetricState.fetuses[errorFetusIndex] = createObstetricFetus();
    obstetricState.fetuses[errorFetusIndex].gaErrorMarginDays = ageErrorInputs[errorIndex].value;
  }
  var fetusFindingInputs = document.querySelectorAll("[data-obfetusfield]");
  for (var k = 0; k < fetusFindingInputs.length; k++) {
    var findingParts = fetusFindingInputs[k].getAttribute("data-obfetusfield").split(":");
    var findingFetusIndex = parseInt(findingParts[0], 10);
    if (!obstetricState.fetuses[findingFetusIndex]) obstetricState.fetuses[findingFetusIndex] = createObstetricFetus();
    obstetricState.fetuses[findingFetusIndex].findings[findingParts[1]] = fetusFindingInputs[k].value;
  }
  var fieldInputs = document.querySelectorAll("[data-obfield]");
  for (var j = 0; j < fieldInputs.length; j++) obstetricState.fields[fieldInputs[j].getAttribute("data-obfield")] = fieldInputs[j].value;
  var structuredInputs = document.querySelectorAll("[data-obstructured]");
  for (var structuredIndex = 0; structuredIndex < structuredInputs.length; structuredIndex++) {
    var structuredPath = structuredInputs[structuredIndex].getAttribute("data-obstructured");
    if (isObstetricLinearPath(structuredPath) &&
        structuredInputs[structuredIndex].value === structuredInputs[structuredIndex].getAttribute("data-rendered-value")) continue;
    setObstetricStructuredValue(structuredPath,
      isObstetricLinearPath(structuredPath) && structuredInputs[structuredIndex].value !== "" ?
        canonicalLinearValue(structuredInputs[structuredIndex].value, getMeasurementUnit()) : structuredInputs[structuredIndex].value);
    if (isObstetricLinearPath(structuredPath)) structuredInputs[structuredIndex].setAttribute("data-rendered-value", structuredInputs[structuredIndex].value);
  }
  var structuredChecks = document.querySelectorAll("[data-obarray]");
  var checkPaths = {};
  for (var checkIndex = 0; checkIndex < structuredChecks.length; checkIndex++) {
    var path = structuredChecks[checkIndex].getAttribute("data-obarray");
    if (!checkPaths[path]) checkPaths[path] = [];
    if (structuredChecks[checkIndex].checked) checkPaths[path].push(structuredChecks[checkIndex].value);
  }
  for (var checkPath in checkPaths) {
    if (Object.prototype.hasOwnProperty.call(checkPaths, checkPath)) setObstetricStructuredValue(checkPath, checkPaths[checkPath]);
  }
}

function updateObstetricCalculatedValues() {
  var averageCells = document.querySelectorAll("[data-obavg]");
  for (var i = 0; i < averageCells.length; i++) {
    var key = averageCells[i].getAttribute("data-obavg");
    var average = getObstetricAverage(obstetricState.fetuses.slice(0, obstetricState.fetusCount).map(function (fetus) {
      return fetus.measurements[key];
    }));
    var definition = (OB_MEAS[obstetricState.trimester] || []).filter(function (item) { return item.key === key; })[0];
    averageCells[i].textContent = average == null ? "-" :
      (definition && definition.unit === "mm" ? formatLinearNumber(average, getMeasurementUnit()) : average.toFixed(1));
  }
  var averageAgeElement = document.getElementById("obAverageGestationalAge");
  if (averageAgeElement) {
    var averageAge = getObstetricGestationalAge(obstetricState.fetuses.slice(0, obstetricState.fetusCount));
    averageAgeElement.textContent = averageAge ? averageAge.weeks + " weeks " + averageAge.days + " days (+/- " + getObstetricGestationalAgeErrorMargin(obstetricState.fetuses.slice(0, obstetricState.fetusCount)) + " days)" : "-";
  }
}

function resetObstetricState() {
  obstetricState = { trimester: "first", fetusCount: 1, fetuses: [createObstetricFetus()], fields: {}, structured: createObstetricStructuredFindings() };
}

function getObstetricData() {
  collectObstetricInputs();
  return {
    trimester: obstetricState.trimester,
    fetusCount: obstetricState.fetusCount,
    fetuses: JSON.parse(JSON.stringify(obstetricState.fetuses.slice(0, obstetricState.fetusCount))),
    fields: Object.assign({}, obstetricState.fields),
    structured: JSON.parse(JSON.stringify(ensureObstetricStructuredFindings())),
    measurementDefs: OB_MEAS[obstetricState.trimester],
    linearMeasurementsCanonical: true
  };
}

function getObstetricStructuredFindings() {
  var d = getObstetricData();
  var lines = [];
  lines.push("Obstetric ultrasound (" + trimesterLabel(d.trimester) + "):");
  lines.push("Number of gestations/fetuses: " + d.fetusCount);
  for (var fetusIndex = 0; fetusIndex < d.fetusCount; fetusIndex++) {
    if (d.fetusCount > 1) lines.push("Fetus " + (fetusIndex + 1) + ":");
    for (var i = 0; i < d.measurementDefs.length; i++) {
      var m = d.measurementDefs[i];
      var v = d.fetuses[fetusIndex].measurements[m.key];
      if (v && String(v).trim() !== "") lines.push("  " + m.label + ": " + getObstetricMeasurementText(m, v));
    }
    var fetus = d.fetuses[fetusIndex];
    if (fetus.gaWeeks || fetus.gaDays) lines.push("  Gestational age: " + getObstetricAgeText(fetus));
    OB_FETUS_FINDINGS.forEach(function (finding) {
      var value = fetus.findings[finding.key];
      if (value) lines.push("  " + finding.label + ": " + value);
    });
  }
  if (d.fetusCount > 1) {
    lines.push("Average measurements:");
    for (var avgIndex = 0; avgIndex < d.measurementDefs.length; avgIndex++) {
      var avgDefinition = d.measurementDefs[avgIndex];
      var average = getObstetricAverage(d.fetuses.map(function (fetus) { return fetus.measurements[avgDefinition.key]; }));
      if (average != null) lines.push(avgDefinition.label + ": " + getObstetricMeasurementText(avgDefinition, average.toFixed(1)));
    }
    var averageAge = getObstetricGestationalAge(d.fetuses);
    if (averageAge) lines.push("Average gestational age: " + averageAge.weeks + " weeks " + averageAge.days + " days (+/- " + getObstetricGestationalAgeErrorMargin(d.fetuses) + " days)");
  }
  var f = d.fields;
  if (f.edd) lines.push("EDD: " + f.edd);
  if (f.typeOfTwins) lines.push("Type of twins / multiple gestation: " + f.typeOfTwins);
  if (f.movements) lines.push("Fetal movements: " + f.movements);
  if (f.placentaMat) lines.push("Placental maturity: " + f.placentaMat);
  if (f.afi) lines.push("AFI: " + f.afi);
  if (f.dvp) lines.push("DVP: " + f.dvp);
  if (f.cervical) lines.push("Cervical assessment: " + f.cervical);
  if (f.uterine) lines.push("Uterine findings: " + f.uterine);
  if (f.adnexal) lines.push("Adnexal findings: " + f.adnexal);
  if (f.other) lines.push("Other observations: " + f.other);
  var report = getObstetricStructuredReportData(d);
  report.anatomy.forEach(function (section) {
    if (section.title) lines.push(section.title + " anatomy:");
    section.rows.forEach(function (row) {
      if (row[0] && row[1]) lines.push("  " + row[0] + ": " + row[1]);
      if (row[2] && row[3]) lines.push("  " + row[2] + ": " + row[3]);
    });
  });
  [
    ["Placenta", report.placenta],
    ["Cervix", report.cervix],
    ["Amniotic fluid", report.amniotic],
    ["Additional structured findings", report.additional]
  ].forEach(function (entry) {
    if (!entry[1].length) return;
    lines.push(entry[0] + ":");
    entry[1].forEach(function (row) {
      if (row[0] || row[1]) lines.push("  " + row[0] + (row[1] ? ": " + row[1] : ""));
    });
  });
  report.bpp.forEach(function (section) {
    lines.push((section.title ? section.title + " " : "") + "Biophysical profile:");
    section.rows.forEach(function (row) { lines.push("  " + row[0] + ": " + row[1]); });
  });
  return lines.join("\n");
}

function trimesterLabel(t) {
  if (t === "first") return "First trimester";
  if (t === "second") return "Second trimester";
  if (t === "third") return "Third trimester";
  return t || "";
}


function setObstetricData(d) {
  if (!d) return;
  obstetricState.trimester = d.trimester || "first";
  obstetricState.fields = Object.assign({}, d.fields || {});
  obstetricState.structured = d.structured ? JSON.parse(JSON.stringify(d.structured)) : createObstetricStructuredFindings();
  if (Array.isArray(d.fetuses) && d.fetuses.length) {
    obstetricState.fetuses = d.fetuses.slice(0, 3).map(function (fetus) {
      return {
        measurements: Object.assign({}, fetus.measurements || {}),
        gaWeeks: fetus.gaWeeks == null ? "" : String(fetus.gaWeeks),
        gaDays: fetus.gaDays == null ? "" : String(fetus.gaDays),
        gaErrorMarginDays: String(fetus.gaErrorMarginDays || "7"),
        findings: Object.assign({}, fetus.findings || {})
      };
    });
    obstetricState.fetusCount = Math.max(1, Math.min(3, parseInt(d.fetusCount, 10) || obstetricState.fetuses.length));
  } else {
    obstetricState.fetusCount = Math.max(1, Math.min(3, parseInt(d.fields && d.fields.numGest, 10) || 1));
    obstetricState.fetuses = [createObstetricFetus()];
    obstetricState.fetuses[0].measurements = Object.assign({}, d.measurements || {});
    while (obstetricState.fetuses.length < obstetricState.fetusCount) obstetricState.fetuses.push(createObstetricFetus());
    var legacyAge = String(d.fields && d.fields.ga || "");
    var ageMatch = legacyAge.match(/^\s*(\d+)\s*(?:weeks?|w)?\s*(?:(?:\+|,|\s)\s*(\d+)\s*(?:days?|d)?)?\s*$/i);
    if (ageMatch) {
      obstetricState.fetuses[0].gaWeeks = ageMatch[1];
      obstetricState.fetuses[0].gaDays = ageMatch[2] || "";
    }
    delete obstetricState.fields.numGest;
    delete obstetricState.fields.cardiac;
    delete obstetricState.fields.ga;
  }
  OB_FETUS_FINDINGS.forEach(function (finding) {
    if (obstetricState.fields[finding.key]) {
      obstetricState.fetuses[0].findings[finding.key] = obstetricState.fields[finding.key];
      delete obstetricState.fields[finding.key];
    }
  });
  while (obstetricState.fetuses.length < obstetricState.fetusCount) obstetricState.fetuses.push(createObstetricFetus());
  if (obstetricState.fetusCount < 2) delete obstetricState.fields.typeOfTwins;
  var structured = ensureObstetricStructuredFindings();
  function migrateFluidMeasurement(fieldKey, targetKey, label) {
    var legacyValue = obstetricState.fields[fieldKey];
    if (legacyValue == null || String(legacyValue).trim() === "") return;
    if (structured.amniotic[targetKey] == null || String(structured.amniotic[targetKey]).trim() === "") {
      var amount = Number(legacyValue);
      if (isFinite(amount) && amount >= 0) structured.amniotic[targetKey] = String(legacyValue);
      else structured.amniotic.other = (structured.amniotic.other ? structured.amniotic.other + "\n" : "") +
        label + ": " + String(legacyValue);
    }
    delete obstetricState.fields[fieldKey];
  }
  migrateFluidMeasurement("afi", "afi", "Legacy AFI");
  migrateFluidMeasurement("dvp", "sdvp", "Legacy SDVP");
  if (obstetricState.fields.af && !structured.amniotic.other) {
    structured.amniotic.other = "Amniotic fluid assessment: " + obstetricState.fields.af;
    delete obstetricState.fields.af;
  }
  if (obstetricState.fields.placentaMat && !structured.placenta.maturity) {
    structured.placenta.maturity = obstetricState.fields.placentaMat;
    delete obstetricState.fields.placentaMat;
  }
  var oldCervicalFinding = obstetricState.fields.cervical;
  if (oldCervicalFinding && !structured.cervix.abnormality && !structured.cervix.length) {
    var cervicalLength = Number(oldCervicalFinding);
    if (isFinite(cervicalLength) && cervicalLength >= 0) structured.cervix.length = String(oldCervicalFinding);
    else structured.additional = (structured.additional ? structured.additional + "\n" : "") +
      "Previous cervical assessment: " + String(oldCervicalFinding);
    delete obstetricState.fields.cervical;
  }
  for (var legacyIndex = 0; legacyIndex < obstetricState.fetusCount; legacyIndex++) {
    var legacyFinding = obstetricState.fetuses[legacyIndex].findings || {};
    if (legacyFinding.af && !structured.amniotic.other) {
      structured.amniotic.other = "Amniotic fluid assessment: " + legacyFinding.af;
      delete legacyFinding.af;
    }
    if (legacyFinding.placentaLoc) {
      var knownLocations = ["Anterior", "Posterior", "Fundal anterior", "Fundal posterior", "Right lateral", "Left lateral", "Other"];
      if (!structured.placenta.location) {
        structured.placenta.location = knownLocations.indexOf(legacyFinding.placentaLoc) >= 0 ? legacyFinding.placentaLoc : "Other";
        if (structured.placenta.location === "Other") structured.placenta.locationOther = legacyFinding.placentaLoc;
      } else if (structured.placenta.location !== legacyFinding.placentaLoc) {
        structured.additional = (structured.additional ? structured.additional + "\n" : "") +
          "Fetus " + (legacyIndex + 1) + " placental location: " + legacyFinding.placentaLoc;
      }
      delete legacyFinding.placentaLoc;
    }
  }
  if (!d.linearMeasurementsCanonical) {
    function migrateAmnioticUnits(amniotic) {
      if (!amniotic) return;
      ["afi", "sdvp", "volume"].forEach(function (key) {
        var value = amniotic[key];
        if (value == null || String(value).trim() === "") return;
        var amount = Number(value);
        if (isFinite(amount) && amount >= 0) amniotic[key] = canonicalLinearValue(value, "cm");
      });
    }
    migrateAmnioticUnits(structured.amniotic);
    (structured.amnioticSacs || []).forEach(migrateAmnioticUnits);
  }
}

function createObstetricStructuredFindings() {
  return {
    fetuses: [],
    placenta: {},
    cervix: {},
    amniotic: {},
    placentaCount: 1,
    placentas: [],
    fetusPlacentaAssignments: [],
    sacCount: 1,
    amnioticSacs: [],
    additional: ""
  };
}

function ensureObstetricStructuredFindings() {
  if (!obstetricState.structured) obstetricState.structured = createObstetricStructuredFindings();
  var structured = obstetricState.structured;
  if (!Array.isArray(structured.fetuses)) structured.fetuses = [];
  while (structured.fetuses.length < obstetricState.fetusCount) {
    structured.fetuses.push({ anatomy: {}, bpp: {} });
  }
  for (var i = 0; i < structured.fetuses.length; i++) {
    if (!structured.fetuses[i]) structured.fetuses[i] = { anatomy: {}, bpp: {} };
    if (!structured.fetuses[i].anatomy) structured.fetuses[i].anatomy = {};
    if (!structured.fetuses[i].bpp) structured.fetuses[i].bpp = {};
  }
  if (!structured.placenta) structured.placenta = {};
  if (!structured.cervix) structured.cervix = {};
  if (!structured.amniotic) structured.amniotic = {};
  if (!Array.isArray(structured.placentas)) {
    structured.placentas = [JSON.parse(JSON.stringify(structured.placenta))];
  }
  if (!Array.isArray(structured.fetusPlacentaAssignments)) structured.fetusPlacentaAssignments = [];
  structured.placentaCount = Math.max(1, Math.min(obstetricState.fetusCount,
    parseInt(structured.placentaCount, 10) || 1));
  while (structured.placentas.length < structured.placentaCount) structured.placentas.push({});
  for (var assignmentIndex = 0; assignmentIndex < obstetricState.fetusCount; assignmentIndex++) {
    if (!structured.fetusPlacentaAssignments[assignmentIndex]) {
      structured.fetusPlacentaAssignments[assignmentIndex] = Math.min(assignmentIndex + 1, structured.placentaCount);
    }
    structured.fetusPlacentaAssignments[assignmentIndex] = Math.max(1, Math.min(structured.placentaCount,
      parseInt(structured.fetusPlacentaAssignments[assignmentIndex], 10) || 1));
  }
  structured.sacCount = Math.max(1, Math.min(obstetricState.fetusCount,
    parseInt(structured.sacCount, 10) || 1));
  if (!Array.isArray(structured.amnioticSacs)) {
    structured.amnioticSacs = [JSON.parse(JSON.stringify(structured.amniotic))];
  }
  while (structured.amnioticSacs.length < structured.sacCount) structured.amnioticSacs.push({});
  if (!structured.cervix.abnormality && Array.isArray(structured.cervix.abnormalities) &&
      structured.cervix.abnormalities.length) {
    if (structured.cervix.abnormalities.length === 1) {
      structured.cervix.abnormality = structured.cervix.abnormalities[0];
    } else {
      structured.cervix.abnormality = "Others";
      if (!structured.cervix.other) structured.cervix.other = structured.cervix.abnormalities.join(", ");
    }
    delete structured.cervix.abnormalities;
  }
  if (!structured.cervix.abnormality && structured.cervix.other) structured.cervix.abnormality = "Others";
  if (structured.cervix.abnormality === "Other") structured.cervix.abnormality = "Others";
  if (structured.cervix.funnelType === "T") structured.cervix.funnelType = "T-shaped";
  if (structured.cervix.funnelType === "Y") structured.cervix.funnelType = "Y-shaped";
  if (structured.cervix.funnelType === "V") structured.cervix.funnelType = "V-shaped";
  if (structured.cervix.funnelType === "U") structured.cervix.funnelType = "U-shaped";
  if (structured.placenta.abnormality === "Other") structured.placenta.abnormality = "Others";
  for (var fetusIndex = 0; fetusIndex < structured.fetuses.length; fetusIndex++) {
    var anatomy = structured.fetuses[fetusIndex].anatomy;
    ["heart", "kidneys", "bladder", "genitals"].forEach(function (categoryKey) {
      var category = anatomy[categoryKey];
      if (category && category.abnormality === "Other") category.abnormality = "Others";
    });
    if (anatomy.skull && anatomy.skull.integrity === "Smooth and Regular") anatomy.skull.integrity = "Smooth and regular";
    if (anatomy.spine && anatomy.spine.skin === "Defects in skin line") anatomy.spine.skin = "Defect in skin line";
    if (anatomy.spine && anatomy.spine.skin === "Masses protrusion/sacs") anatomy.spine.skin = "Mass protrusion/sac";
    if (anatomy.heart && anatomy.heart.position === "Left side Apex") anatomy.heart.position = "Left-sided apex";
    if (anatomy.genitals && Array.isArray(anatomy.genitals.female)) {
      anatomy.genitals.female = anatomy.genitals.female.map(function (item) {
        return item === "Typical fetal genitals" ? "Typical female external genitalia" : item;
      });
    }
  }
  if (structured.amniotic.afi == null && structured.amniotic.volume != null) {
    structured.amniotic.afi = structured.amniotic.volume;
  }
  delete structured.amniotic.volume;
  if (structured.additional == null) structured.additional = "";
  return structured;
}

function renderObstetricStructuredFields() {
  var structured = ensureObstetricStructuredFindings();
  var html = '<h3 class="ob-structured-title">Fetal Anatomy</h3>';
  function field(path, label, options, value, inputOptions) {
    return obstetricStructuredField(path, label, options, value, inputOptions);
  }
  function show(path, expected, content, value) {
    var match = Array.isArray(value) ? value.indexOf(expected) >= 0 :
      (String(value || "") === expected || (expected === "Others" && String(value || "") === "Other"));
    return '<div data-ob-show="' + escapeHtml(path) + '|' + escapeHtml(expected) + '"' +
      (match ? "" : " hidden") + '>' + content + '</div>';
  }
  function otherOption(value, label) {
    return { value: "Others", label: label || "Others", title: value || "" };
  }
  for (var fetusIndex = 0; fetusIndex < obstetricState.fetusCount; fetusIndex++) {
    var base = "fetuses." + fetusIndex;
    var anatomy = structured.fetuses[fetusIndex].anatomy;
    html += '<section class="ob-structured-card">';
    if (obstetricState.fetusCount > 1) html += '<h4>Fetus ' + (fetusIndex + 1) + '</h4>';
    html += '<div class="ob-structured-grid">';

    html += '<fieldset class="ob-anatomy-group"><legend>Fetal presentation and position</legend>';
    html += field(base + ".anatomy.presentation", "Presentation", null, anatomy.presentation);
    html += field(base + ".anatomy.lie", "Lie", null, anatomy.lie);
    html += field(base + ".anatomy.position", "Position", null, anatomy.position);
    html += '</fieldset>';

    var skull = anatomy.skull || {};
    html += '<fieldset class="ob-anatomy-group"><legend>Skull</legend>';
    html += field(base + ".anatomy.skull.shape", "Shape", ["Round and symmetrical", "Asymmetrical"], skull.shape);
    html += field(base + ".anatomy.skull.integrity", "Integrity", ["Smooth and regular", "Irregular"], skull.integrity);
    html += field(base + ".anatomy.skull.ossification", "Ossification", ["Normal", "Abnormal"], skull.ossification);
    html += show(base + ".anatomy.skull.ossification", "Abnormal",
      obstetricStructuredOther(base + ".anatomy.skull.ossificationOther", "Specify abnormality", skull.ossificationOther), skull.ossification);
    html += '</fieldset>';

    var spine = anatomy.spine || {};
    html += '<fieldset class="ob-anatomy-group"><legend>Spine</legend>';
    html += field(base + ".anatomy.spine.alignment", "Alignment", ["Straight", "Not straight"], spine.alignment);
    html += show(base + ".anatomy.spine.alignment", "Not straight", field(base + ".anatomy.spine.curvature", "Curvature", [
      { value: "Scoliosis", label: "Scoliosis", title: "Lateral curvature" },
      { value: "Kyphosis", label: "Kyphosis", title: "Excessive posterior curvature" },
      { value: "Lordosis", label: "Lordosis", title: "Excessive inward curvature" }
    ], spine.curvature), spine.alignment);
    html += field(base + ".anatomy.spine.continuity", "Continuity", [
      "Normal",
      { value: "Spina bifida", label: "Spina bifida", title: "Failure of vertebral arch closure" },
      { value: "Hemivertebra", label: "Hemivertebra", title: "Incomplete formation of vertebral body" },
      { value: "Vertebral segmentation abnormalities", label: "Vertebral segmentation abnormalities", title: "Failure of vertebral separation" }
    ], spine.continuity);
    html += field(base + ".anatomy.spine.skin", "Overlying skin", ["Intact", "Defect in skin line", "Mass protrusion/sac"], spine.skin);
    html += '</fieldset>';

    var heart = anatomy.heart || {};
    html += '<fieldset class="ob-anatomy-group"><legend>Heart</legend>';
    html += obstetricStructuredChecks(base + ".anatomy.heart.chambers", "Four-chamber view", [
      { value: "Right atrium", label: "Right atrium" }, { value: "Left atrium", label: "Left atrium" },
      { value: "Right ventricle", label: "Right ventricle" }, { value: "Left ventricle", label: "Left ventricle" }
    ], heart.chambers);
    html += '<div class="form-field"><label>Chambers selected</label><output data-ob-chamber-count="' + fetusIndex + '">' +
      ((heart.chambers || []).length || 0) + '/4</output></div>';
    html += field(base + ".anatomy.heart.abnormality", "Abnormal findings", [
      { value: "VSD", label: "VSD", title: "Ventricular septal defect - hole between ventricles" },
      { value: "AVSD", label: "AVSD", title: "Atrioventricular septal defect - abnormal central heart partition" },
      { value: "Hypoplastic left heart", label: "Hypoplastic left heart", title: "Underdeveloped left-sided heart structures" },
      { value: "Hypoplastic right heart", label: "Hypoplastic right heart", title: "Underdeveloped right-sided heart structures" },
      { value: "Cardiac chamber disproportion", label: "Cardiac chamber disproportion", title: "Unequal chamber sizes" },
      { value: "Pericardial effusion", label: "Pericardial effusion", title: "Fluid accumulation around the heart" },
      otherOption("", "Others")
    ], heart.abnormality);
    html += show(base + ".anatomy.heart.abnormality", "Others",
      obstetricStructuredOther(base + ".anatomy.heart.other", "Specify abnormality", heart.other), heart.abnormality);
    html += field(base + ".anatomy.heart.position", "Cardiac position and axis", ["Left-sided apex", "Dextrocardia", "Abnormal cardiac axis", "Cardiomegaly"], heart.position);
    html += field(base + ".anatomy.heart.rhythm", "Cardiac rhythm", ["Normal", "Arrhythmia"], heart.rhythm);
    html += '</fieldset>';

    var kidneys = anatomy.kidneys || {};
    html += '<fieldset class="ob-anatomy-group"><legend>Kidneys</legend>';
    html += field(base + ".anatomy.kidneys.right", "Right kidney", ["Seen", "Absent"], kidneys.right);
    html += field(base + ".anatomy.kidneys.left", "Left kidney", ["Seen", "Absent"], kidneys.left);
    html += field(base + ".anatomy.kidneys.abnormality", "Abnormal findings", [
      { value: "Unilateral renal agenesis", label: "Unilateral renal agenesis", title: "Congenital absence of one kidney" },
      { value: "Bilateral renal agenesis", label: "Bilateral renal agenesis", title: "Congenital absence of both kidneys" },
      { value: "Ectopic kidney", label: "Ectopic kidney", title: "Kidney outside its normal anatomical location" },
      { value: "Horseshoe kidney", label: "Horseshoe kidney", title: "Fusion of the lower poles of both kidneys" },
      otherOption("", "Others")
    ], kidneys.abnormality);
    html += show(base + ".anatomy.kidneys.abnormality", "Others",
      obstetricStructuredOther(base + ".anatomy.kidneys.other", "Specify abnormality", kidneys.other), kidneys.abnormality);
    html += '</fieldset>';

    var bladder = anatomy.bladder || {};
    html += '<fieldset class="ob-anatomy-group"><legend>Urinary bladder</legend>';
    html += field(base + ".anatomy.bladder.status", "Presence", ["Present", "Absent"], bladder.status);
    html += field(base + ".anatomy.bladder.filling", "Filling", ["Empty", "Distended"], bladder.filling);
    html += field(base + ".anatomy.bladder.abnormality", "Abnormal findings", [
      { value: "Megacystis", label: "Megacystis", title: "Abnormally enlarged fetal urinary bladder" },
      "Persistent bladder distension",
      "Suspected lower urinary tract obstruction",
      otherOption("", "Others")
    ], bladder.abnormality);
    html += show(base + ".anatomy.bladder.abnormality", "Others",
      obstetricStructuredOther(base + ".anatomy.bladder.other", "Specify abnormality", bladder.other), bladder.abnormality);
    html += '</fieldset>';

    html += '<fieldset class="ob-anatomy-group"><legend>Limbs</legend>';
    html += obstetricStructuredChecks(base + ".anatomy.limbs", "Assessed structures", [
      { value: "Upper limbs", label: "Upper limbs" }, { value: "Lower limbs", label: "Lower limbs" },
      { value: "Hands", label: "Hands" }, { value: "Feet", label: "Feet" }
    ], anatomy.limbs);
    html += obstetricStructuredOther(base + ".anatomy.limbOther", "Additional limb findings", anatomy.limbOther);
    html += '</fieldset>';

    var genitals = anatomy.genitals || {};
    html += '<fieldset class="ob-anatomy-group"><legend>Genitals</legend>';
    html += field(base + ".anatomy.genitals.sex", "External genitalia", ["Male", "Female", "Not assessed"], genitals.sex);
    html += show(base + ".anatomy.genitals.sex", "Male", obstetricStructuredChecks(base + ".anatomy.genitals.male", "Assessment", [
      { value: "Penis", label: "Penis" }, { value: "Scrotum", label: "Scrotum" }
    ], genitals.male), genitals.sex);
    html += show(base + ".anatomy.genitals.sex", "Female", obstetricStructuredChecks(base + ".anatomy.genitals.female", "Assessment", [
      { value: "Labia", label: "Labia" }, { value: "Typical female external genitalia", label: "Typical female external genitalia" }
    ], genitals.female), genitals.sex);
    html += field(base + ".anatomy.genitals.abnormality", "Abnormal findings", [
      { value: "Ambiguous genitalia", label: "Ambiguous genitalia", title: "Unclear external genital appearance" },
      { value: "Hypospadias", label: "Hypospadias", title: "Abnormally located urethral opening on the ventral penis" },
      { value: "Micropenis", label: "Micropenis", title: "Abnormally small penile length" },
      "Abnormal genital development",
      otherOption("", "Others")
    ], genitals.abnormality);
    html += show(base + ".anatomy.genitals.abnormality", "Others",
      obstetricStructuredOther(base + ".anatomy.genitals.other", "Specify abnormality", genitals.other), genitals.abnormality);
    html += obstetricStructuredOther(base + ".anatomy.genitals.observations", "Additional observations", genitals.observations);
    html += '</fieldset></div></section>';
  }

  if (obstetricState.fetusCount > 1) {
    html += '<h3 class="ob-structured-title">Placenta</h3><section class="ob-structured-card"><div class="ob-structured-grid">';
    html += field("placentaCount", "Number of placentas", null, structured.placentaCount, {
      type: "number", extra: ' min="1" max="' + obstetricState.fetusCount + '" step="1" data-obcount="placenta"'
    });
    for (var assignmentIndex = 0; assignmentIndex < obstetricState.fetusCount; assignmentIndex++) {
      var placentaOptions = [];
      for (var optionIndex = 1; optionIndex <= structured.placentaCount; optionIndex++) {
        placentaOptions.push({ value: String(optionIndex), label: "Placenta " + optionIndex });
      }
      html += field("fetusPlacentaAssignments." + assignmentIndex, "Placenta for fetus " + (assignmentIndex + 1),
        placentaOptions, String(structured.fetusPlacentaAssignments[assignmentIndex]));
    }
    html += '</div></section>';
  }
  var placentaCount = obstetricState.fetusCount > 1 ? structured.placentaCount : 1;
  for (var placentaIndex = 0; placentaIndex < placentaCount; placentaIndex++) {
    var placentaPath = obstetricState.fetusCount > 1 ? "placentas." + placentaIndex : "placenta";
    var placenta = obstetricState.fetusCount > 1 ? structured.placentas[placentaIndex] : structured.placenta;
    var placentaTitle = obstetricState.fetusCount > 1 ? "Placenta " + (placentaIndex + 1) : "Placenta";
    html += '<h3 class="ob-structured-title">' + placentaTitle + '</h3><section class="ob-structured-card"><div class="ob-structured-grid">';
    html += field(placentaPath + ".location", "Location", ["Anterior", "Posterior", "Fundal anterior", "Fundal posterior", "Right lateral", "Left lateral", "Other"], placenta.location);
    html += show(placentaPath + ".location", "Other",
      obstetricStructuredOther(placentaPath + ".locationOther", "Specify location", placenta.locationOther), placenta.location);
    html += field(placentaPath + ".lowerEdgeDistance", "Lower edge to internal cervical os (" +
      LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation + ")", null,
      obstetricStructuredDisplayValue(placentaPath + ".lowerEdgeDistance", placenta.lowerEdgeDistance), { type: "number", extra: ' min="0" step="any"' });
    html += field(placentaPath + ".maturity", "Maturity", ["Grade 0", "Grade I", "Grade II", "Grade III"], placenta.maturity);
    html += field(placentaPath + ".abnormality", "Abnormal findings", [
      { value: "Infarction", label: "Infarction", title: "Focal areas of abnormal placental echogenicity, sometimes wedge-shaped" },
      { value: "Lakes", label: "Lakes", title: "Anechoic spaces within the placenta" },
      { value: "Cysts", label: "Cysts", title: "Fluid-filled spaces within or beneath the placenta" },
      { value: "Hematoma", label: "Hematoma", title: "Collection of blood associated with the placenta" },
      { value: "Chorioangioma", label: "Chorioangioma", title: "Vascular placental mass" },
      { value: "Extensive calcification", label: "Extensive calcification", title: "Increased echogenic foci within the placenta" },
      otherOption("", "Others")
    ], placenta.abnormality);
    html += show(placentaPath + ".abnormality", "Others",
      obstetricStructuredOther(placentaPath + ".abnormalityOther", "Specify abnormality", placenta.abnormality), placenta.abnormality);
    html += obstetricStructuredOther(placentaPath + ".other", "Additional placental observations", placenta.other);
    html += '</div></section>';
  }

  html += '<h3 class="ob-structured-title">Cervix</h3><section class="ob-structured-card"><div class="ob-structured-grid">';
  html += field("cervix.length", "Cervical length (" + LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation + ")", null,
    obstetricStructuredDisplayValue("cervix.length", structured.cervix.length), { type: "number", extra: ' min="0" step="any"' });
  html += '<div class="form-field"><label>Cervical length interpretation</label><output id="obCervicalLengthInterpretation">' +
    escapeHtml(getObstetricCervicalLengthInterpretation(structured.cervix.length)) + '</output></div>';
  html += field("cervix.canal", "Cervical canal status", ["Closed", "Open"], structured.cervix.canal);
  html += field("cervix.abnormality", "Abnormal findings", ["Dilated", "Shortened", "Bulging membranes", "Funnelling", "Others"], structured.cervix.abnormality);
  html += show("cervix.abnormality", "Funnelling",
    field("cervix.funnelType", "Funnel shape", ["T-shaped", "Y-shaped", "V-shaped", "U-shaped"], structured.cervix.funnelType), structured.cervix.abnormality);
  html += show("cervix.abnormality", "Others",
    obstetricStructuredOther("cervix.other", "Specify abnormality", structured.cervix.other), structured.cervix.abnormality);
  html += field("cervix.internalOs", "Internal os status", ["Closed", "Open"], structured.cervix.internalOs);
  html += '</div></section>';

  html += '<h3 class="ob-structured-title">Number of sacs</h3><section class="ob-structured-card"><div class="ob-structured-grid">';
  html += field("sacCount", "Number of sacs", null, structured.sacCount, {
    type: "number", extra: ' min="1" max="' + obstetricState.fetusCount + '" step="1" data-obcount="sac"'
  });
  html += '</div></section>';
  for (var sacIndex = 0; sacIndex < structured.sacCount; sacIndex++) {
    var amnioticPath = obstetricState.fetusCount > 1 ? "amnioticSacs." + sacIndex : "amniotic";
    var amniotic = obstetricState.fetusCount > 1 ? structured.amnioticSacs[sacIndex] : structured.amniotic;
    var amnioticTitle = obstetricState.fetusCount > 1 ? "Amniotic fluid " + (sacIndex + 1) : "Amniotic fluid";
    html += '<h3 class="ob-structured-title">' + amnioticTitle + '</h3><section class="ob-structured-card"><div class="ob-structured-grid">';
    html += field(amnioticPath + ".afi", "Amniotic fluid index (AFI, " +
      LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation + ")", null,
      obstetricStructuredDisplayValue(amnioticPath + ".afi", amniotic.afi),
      { type: "number", extra: ' min="0" step="any" data-linear-unit="' + getMeasurementUnit() + '"' });
    html += '<div class="form-field"><label>AFI interpretation</label><output id="obFluidVolumeInterpretation' + sacIndex + '">' +
      escapeHtml(getObstetricFluidVolumeInterpretation(amniotic.afi)) + '</output></div>';
    html += field(amnioticPath + ".afiSeverity", "AFI severity / additional interpretation", null, amniotic.afiSeverity);
    html += field(amnioticPath + ".sdvp", "Single deepest vertical pocket (SDVP, " +
      LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation + ")", null,
      obstetricStructuredDisplayValue(amnioticPath + ".sdvp", amniotic.sdvp),
      { type: "number", extra: ' min="0" step="any" data-linear-unit="' + getMeasurementUnit() + '"' });
    html += '<div class="form-field"><label>SDVP interpretation</label><output id="obSdvpInterpretation' + sacIndex + '">' +
      escapeHtml(getObstetricSdvpInterpretation(amniotic.sdvp)) + '</output></div>';
    html += '<div class="form-field ob-structured-field"><label>Additional amniotic fluid observations</label><textarea data-obstructured="' + amnioticPath + '.other" rows="2">' +
      escapeHtml(amniotic.other || "") + '</textarea></div></div></section>';
  }

  html += '<h3 class="ob-structured-title">Biophysical Profile (BPP)</h3>';
  for (var bppIndex = 0; bppIndex < obstetricState.fetusCount; bppIndex++) {
    var bpp = structured.fetuses[bppIndex].bpp;
    var bppBase = "fetuses." + bppIndex + ".bpp.";
    html += '<section class="ob-structured-card"><h4>Fetus ' + (bppIndex + 1) + '</h4><div class="ob-structured-grid">';
    html += field(bppBase + "breathing", "Fetal breathing movements (0 or 2)", null, bpp.breathing, { type: "number", extra: ' min="0" max="2" step="2"' });
    html += field(bppBase + "grossMovements", "Gross body movements (0 or 2)", null, bpp.grossMovements, { type: "number", extra: ' min="0" max="2" step="2"' });
    html += field(bppBase + "tone", "Fetal tone (0 or 2)", null, bpp.tone, { type: "number", extra: ' min="0" max="2" step="2"' });
    html += field(bppBase + "fluid", "Amniotic fluid volume (0 or 2)", null, bpp.fluid, { type: "number", extra: ' min="0" max="2" step="2"' });
    var total = getObstetricBppTotal(bpp);
    html += '<div class="form-field"><label>Total BPP</label><output data-ob-bpp-total="' + bppIndex + '">' +
      (total == null ? "" : total + '/8') + '</output></div></div></section>';
  }
  html += '<h3 class="ob-structured-title">Additional Findings</h3><section class="ob-structured-card"><div class="form-field ob-structured-field">' +
    '<label for="obAdditionalFindings">Additional obstetric observations</label><textarea id="obAdditionalFindings" data-obstructured="additional" rows="3">' +
    escapeHtml(structured.additional || "") + '</textarea></div></section>';
  return html;
}

function getObstetricBppTotal(bpp) {
  var keys = ["breathing", "grossMovements", "tone", "fluid"];
  var total = 0;
  for (var i = 0; i < keys.length; i++) {
    var value = bpp && bpp[keys[i]] != null && String(bpp[keys[i]]).trim() !== "" ? Number(bpp[keys[i]]) : NaN;
    if (value !== 0 && value !== 2) return null;
    total += value;
  }
  return total;
}

function getObstetricCervicalLengthInterpretation(value) {
  if (value == null || String(value).trim() === "") return "";
  var length = Number(value);
  if (!isFinite(length) || length < 0) return "";
  if (length <= 20) return "Very short cervix";
  if (length < 25) return "Short cervix";
  return "Reassuring cervical length";
}

function getObstetricCervicalLengthReferenceText() {
  var reassuringThreshold = formatLinearValue(25, getMeasurementUnit());
  var veryShortThreshold = formatLinearValue(20, getMeasurementUnit());
  return ">=" + reassuringThreshold + " reassuring; <" + reassuringThreshold +
    " short cervix; <=" + veryShortThreshold + " very short cervix";
}

function getObstetricFluidVolumeInterpretation(value) {
  if (value == null || String(value).trim() === "") return "";
  var amount = linearFromMillimetres(value, "cm");
  if (!isFinite(amount) || amount < 0) return "";
  if (amount < 5) return "Oligohydramnios";
  if (amount <= 24) return "Normal";
  return "Polyhydramnios";
}

function getObstetricSdvpInterpretation(value) {
  if (value == null || String(value).trim() === "") return "";
  var amount = linearFromMillimetres(value, "cm");
  if (!isFinite(amount) || amount < 0) return "";
  if (amount < 2) return "Oligohydramnios";
  if (amount <= 8) return "Normal";
  return "Polyhydramnios";
}

function getObstetricAnatomyEntries(anatomy) {
  anatomy = anatomy || {};
  var entries = [];
  function add(label, value) {
    if (value != null && String(value).trim()) entries.push([label, String(value)]);
  }
  function finding(label, value, other, selected) {
    if (!value) return "";
    var result = String(value);
    if ((value === "Others" || value === "Other") && other && selected !== false) result += ": " + other;
    return label + ": " + result;
  }
  add("Presentation", anatomy.presentation && String(anatomy.presentation).trim().toUpperCase());
  add("Lie", anatomy.lie && String(anatomy.lie).trim().toUpperCase());
  add("Position", anatomy.position && String(anatomy.position).trim().toUpperCase());
  var skull = anatomy.skull || {};
  var parts = [];
  if (skull.shape) parts.push("Shape: " + skull.shape);
  if (skull.integrity) parts.push("Integrity: " + skull.integrity);
  if (skull.ossification) parts.push(finding("Ossification", skull.ossification, skull.ossificationOther));
  add("Skull", parts.join("; "));

  var spine = anatomy.spine || {};
  parts = [];
  if (spine.alignment) parts.push("Alignment: " + spine.alignment +
    (spine.alignment === "Not straight" && spine.curvature ? " (" + spine.curvature + ")" : ""));
  if (spine.continuity) parts.push("Continuity: " + spine.continuity);
  if (spine.skin) parts.push("Overlying skin: " + spine.skin);
  add("Spine", parts.join("; "));

  var heart = anatomy.heart || {};
  parts = [];
  if (Array.isArray(heart.chambers) && heart.chambers.length) {
    parts.push("Chambers selected: " + heart.chambers.length + "/4 (" + heart.chambers.join(", ") + ")");
  }
  if (heart.abnormality) parts.push(finding("Abnormality", heart.abnormality, heart.other));
  if (heart.position) parts.push("Cardiac position and axis: " + heart.position);
  if (heart.rhythm) parts.push("Cardiac rhythm: " + heart.rhythm);
  add("Heart", parts.join("; "));

  var kidneys = anatomy.kidneys || {};
  parts = [];
  if (kidneys.right) parts.push("Right kidney: " + kidneys.right);
  if (kidneys.left) parts.push("Left kidney: " + kidneys.left);
  if (kidneys.abnormality) parts.push(finding("Abnormality", kidneys.abnormality, kidneys.other));
  add("Kidneys", parts.join("; "));

  var bladder = anatomy.bladder || {};
  parts = [];
  if (bladder.status) parts.push("Presence: " + bladder.status);
  if (bladder.filling) parts.push("Filling: " + bladder.filling);
  if (bladder.abnormality) parts.push(finding("Abnormality", bladder.abnormality, bladder.other));
  add("Urinary bladder", parts.join("; "));

  parts = [];
  if (Array.isArray(anatomy.limbs) && anatomy.limbs.length) parts.push(anatomy.limbs.join(", "));
  if (anatomy.limbOther) parts.push(anatomy.limbOther);
  add("Limbs", parts.join("; "));

  var genitals = anatomy.genitals || {};
  parts = [];
  if (genitals.sex) {
    parts.push("External genitalia: " + genitals.sex);
    var visible = genitals.sex === "Female" ? genitals.female : (genitals.sex === "Male" ? genitals.male : []);
    if (Array.isArray(visible) && visible.length) parts.push(visible.join(", "));
  }
  if (genitals.abnormality) parts.push(finding("Abnormality", genitals.abnormality, genitals.other));
  if (genitals.observations) parts.push("Additional observations: " + genitals.observations);
  add("Genitals", parts.join("; "));
  return entries;
}

function getObstetricStructuredReportData(data) {
  var structured = data.structured || createObstetricStructuredFindings();
  var report = { anatomy: [], placenta: [], cervix: [], amniotic: [], bpp: [], additional: [] };
  for (var i = 0; i < data.fetusCount; i++) {
    var fetalData = structured.fetuses && structured.fetuses[i] ? structured.fetuses[i] : {};
    var anatomyRows = getObstetricAnatomyEntries(fetalData.anatomy);
    if (anatomyRows.length) {
      var pairedRows = [];
      for (var anatomyIndex = 0; anatomyIndex < anatomyRows.length; anatomyIndex += 2) {
        var first = anatomyRows[anatomyIndex];
        var second = anatomyRows[anatomyIndex + 1] || ["", ""];
        pairedRows.push([first[0], first[1], second[0], second[1]]);
      }
      report.anatomy.push({ title: data.fetusCount > 1 ? "Fetus " + (i + 1) : "", rows: pairedRows });
    }

    var bpp = fetalData.bpp || {};
    var bppRows = [];
    [["Fetal breathing movements", bpp.breathing], ["Gross body movements", bpp.grossMovements],
      ["Fetal tone", bpp.tone], ["Amniotic fluid volume", bpp.fluid]].forEach(function (item) {
      if (item[1] != null && String(item[1]).trim() !== "" && (Number(item[1]) === 0 || Number(item[1]) === 2)) {
        bppRows.push([item[0], String(item[1]) + "/2"]);
      }
    });
    var total = getObstetricBppTotal(bpp);
    if (total != null) bppRows.push(["Total BPP", total + "/8"]);
    if (bppRows.length) report.bpp.push({ title: data.fetusCount > 1 ? "Fetus " + (i + 1) : "", rows: bppRows });
  }

  function addPlacentaRows(placenta, prefix) {
    placenta = placenta || {};
    function add(label, value) {
      if (value != null && String(value).trim()) report.placenta.push([prefix + label, String(value)]);
    }
    if (placenta.location) add("Location", placenta.location === "Other" && placenta.locationOther ?
      "Other: " + placenta.locationOther : placenta.location);
    if (placenta.lowerEdgeDistance != null && String(placenta.lowerEdgeDistance).trim() !== "" &&
        isFinite(Number(placenta.lowerEdgeDistance)) && Number(placenta.lowerEdgeDistance) >= 0) {
      add("Lower placental edge to internal cervical os", formatLinearValue(placenta.lowerEdgeDistance, getMeasurementUnit()));
    }
    add("Maturity", placenta.maturity);
    if (placenta.abnormality) add("Abnormal finding", placenta.abnormality +
      ((placenta.abnormality === "Others" || placenta.abnormality === "Other") && placenta.abnormalityOther ?
        ": " + placenta.abnormalityOther : ""));
    add("Additional placental observations", placenta.other);
  }
  if (data.fetusCount > 1) {
    var placentas = Array.isArray(structured.placentas) ? structured.placentas : [];
    var placentaCount = Math.max(1, Math.min(data.fetusCount, parseInt(structured.placentaCount, 10) || 1));
    var assignments = structured.fetusPlacentaAssignments || [];
    for (var placentaIndex = 0; placentaIndex < placentaCount; placentaIndex++) {
      var sharingFetuses = [];
      for (var fetusIndex = 0; fetusIndex < data.fetusCount; fetusIndex++) {
        if ((parseInt(assignments[fetusIndex], 10) || Math.min(fetusIndex + 1, placentaCount)) === placentaIndex + 1) {
          sharingFetuses.push("Fetus " + (fetusIndex + 1));
        }
      }
      var placentaLabel = "Placenta " + (placentaIndex + 1) +
        (sharingFetuses.length ? " (" + sharingFetuses.join(", ") + ")" : "");
      report.placenta.push([placentaLabel, ""]);
      var placentaPrefix = placentaLabel + " - ";
      addPlacentaRows(placentas[placentaIndex], placentaPrefix);
    }
  } else {
    addPlacentaRows(structured.placenta, "");
  }

  var cervix = structured.cervix || {};
  var cervicalInterpretation = getObstetricCervicalLengthInterpretation(cervix.length);
  if (cervicalInterpretation) {
    report.cervix.push(["Cervical length", formatLinearValue(cervix.length, getMeasurementUnit())]);
    report.cervix.push(["Interpretation", cervicalInterpretation]);
  }
  if (cervix.canal) report.cervix.push(["Cervical canal status", cervix.canal]);
  if (cervix.abnormality) {
    var abnormality = cervix.abnormality;
    if (abnormality === "Funnelling" && cervix.funnelType) abnormality += " (" + cervix.funnelType + ")";
    if ((abnormality === "Others" || abnormality === "Other") && cervix.other) abnormality += ": " + cervix.other;
    report.cervix.push(["Abnormal findings", abnormality]);
  }
  if (cervix.internalOs) report.cervix.push(["Internal os status", cervix.internalOs]);

  var sacCount = Math.max(1, Math.min(data.fetusCount, parseInt(structured.sacCount, 10) || 1));
  report.amniotic.push(["Number of sacs", String(sacCount)]);
  for (var sacIndex = 0; sacIndex < sacCount; sacIndex++) {
    var amniotic = data.fetusCount > 1 ?
      ((structured.amnioticSacs || [])[sacIndex] || {}) : (structured.amniotic || {});
    var fluidLabel = "Amniotic fluid " + (sacIndex + 1);
    var fluidPrefix = data.fetusCount > 1 ? fluidLabel + " - " : "";
    if (data.fetusCount > 1) report.amniotic.push([fluidLabel, ""]);
    var afiInterpretation = getObstetricFluidVolumeInterpretation(amniotic.afi);
    if (afiInterpretation) {
      report.amniotic.push([fluidPrefix + "AFI", formatLinearValue(amniotic.afi, getMeasurementUnit()) + " (" + afiInterpretation +
        (amniotic.afiSeverity ? "; " + amniotic.afiSeverity : "") + ")"]);
    } else if (amniotic.afiSeverity) {
      report.amniotic.push([fluidPrefix + "AFI severity / additional interpretation", amniotic.afiSeverity]);
    }
    var sdvpInterpretation = getObstetricSdvpInterpretation(amniotic.sdvp);
    if (sdvpInterpretation) report.amniotic.push([fluidPrefix + "SDVP",
      formatLinearValue(amniotic.sdvp, getMeasurementUnit()) + " (" + sdvpInterpretation + ")"]);
    if (amniotic.other) report.amniotic.push([fluidPrefix + "Additional observations", amniotic.other]);
  }
  if (structured.additional && String(structured.additional).trim()) {
    report.additional.push(["Additional obstetric observations", String(structured.additional).trim()]);
  }
  var legacyAdditional = data.fields && data.fields.other;
  if (legacyAdditional && String(legacyAdditional).trim() &&
      String(legacyAdditional).trim() !== String(structured.additional || "").trim()) {
    report.additional.push(["Other observations", String(legacyAdditional).trim()]);
  }
  return report;
}

function getObstetricMultipleTableData(data, report) {
  function collectRows(source, labelPattern, columnCount, getColumnIndexes) {
    var labels = [];
    var valuesByLabel = {};
    source.forEach(function (row) {
      var match = row[0].match(labelPattern);
      if (!match) return;
      var label = match[2];
      if (!Object.prototype.hasOwnProperty.call(valuesByLabel, label)) {
        labels.push(label);
        valuesByLabel[label] = [];
      }
      getColumnIndexes(match).forEach(function (columnIndex) {
        valuesByLabel[label][columnIndex] = row[1] || "-";
      });
    });
    return labels.map(function (label) {
      var values = [];
      for (var i = 0; i < columnCount; i++) values.push(valuesByLabel[label][i] || "-");
      return [label].concat(values);
    });
  }

  var structured = data.structured || {};
  var placentaCount = Math.max(1, Math.min(data.fetusCount, parseInt(structured.placentaCount, 10) || 1));
  var placentaAssignments = structured.fetusPlacentaAssignments || [];
  var placentaHeaders = [];
  for (var fetusIndex = 0; fetusIndex < data.fetusCount; fetusIndex++) {
    var placentaIndex = Math.max(1, Math.min(placentaCount,
      parseInt(placentaAssignments[fetusIndex], 10) || Math.min(fetusIndex + 1, placentaCount)));
    placentaHeaders.push("Fetus " + (fetusIndex + 1) + " (Placenta " + placentaIndex + ")");
  }

  var sacCount = Math.max(1, Math.min(data.fetusCount, parseInt(structured.sacCount, 10) || 1));
  var amnioticHeaders = [];
  for (var amnioticFetusIndex = 0; amnioticFetusIndex < data.fetusCount; amnioticFetusIndex++) {
    var sacIndex = Math.min(amnioticFetusIndex + 1, sacCount);
    amnioticHeaders.push("Fetus " + (amnioticFetusIndex + 1) + " (Sac " + sacIndex + ")");
  }
  var sacSummary = report.amniotic.filter(function (row) {
    return row[0] === "Number of sacs";
  });
  var bppHeaders = [];
  for (var bppFetusIndex = 0; bppFetusIndex < data.fetusCount; bppFetusIndex++) {
    bppHeaders.push("Fetus " + (bppFetusIndex + 1));
  }
  var bppSourceRows = [];
  report.bpp.forEach(function (fetus) {
    var fetusMatch = fetus.title.match(/^Fetus (\d+)$/);
    if (!fetusMatch) return;
    fetus.rows.forEach(function (row) {
      bppSourceRows.push(["Fetus " + fetusMatch[1] + " - " + row[0], row[1]]);
    });
  });
  var bppRows = collectRows(bppSourceRows, /^Fetus (\d+) - (.+)$/, data.fetusCount, function (match) {
    return [Number(match[1]) - 1];
  });
  bppRows.forEach(function (row) {
    if (row[0] === "Total BPP") row[0] = "Total BPP Score";
  });

  return {
    placenta: {
      headers: ["Parameter / Finding"].concat(placentaHeaders),
      rows: collectRows(report.placenta, /^Placenta (\d+)(?: \([^)]*\))? - (.+)$/, data.fetusCount, function (match) {
        var columns = [];
        for (var index = 0; index < data.fetusCount; index++) {
          var assignment = parseInt(placentaAssignments[index], 10) || Math.min(index + 1, placentaCount);
          if (assignment === Number(match[1])) columns.push(index);
        }
        return columns;
      })
    },
    amniotic: {
      headers: ["Parameter / Finding"].concat(amnioticHeaders),
      sacCount: sacSummary.length ? sacSummary[0][1] : String(sacCount),
      rows: collectRows(getObstetricAmnioticRows(report.amniotic), /^Amniotic fluid (\d+) - (.+)$/, data.fetusCount, function (match) {
        var columns = [];
        for (var index = 0; index < data.fetusCount; index++) {
          if (Math.min(index + 1, sacCount) === Number(match[1])) columns.push(index);
        }
        return columns;
      })
    },
    bpp: {
      headers: ["Parameter / Component"].concat(bppHeaders),
      rows: bppRows
    }
  };
}

function getObstetricAmnioticRows(rows) {
  return rows.filter(function (row) {
    return /^Amniotic fluid \d+ - /.test(row[0]);
  });
}

function getObAdditionalFields(tri) {
  var common = [{ key: "edd", label: "Estimated date of delivery (EDD)", type: "date" }];
  if (tri === "first") {
    return common.concat([
      { key: "uterine", label: "Uterine findings", type: "textarea" },
      { key: "adnexal", label: "Adnexal findings", type: "textarea" },
      { key: "other", label: "Other observations", type: "textarea" }
    ]);
  }
  return common.concat([{ key: "movements", label: "Fetal movements", type: "text" }]);
}

function updateObstetricConditionalFields() {
  var conditionalFields = document.querySelectorAll("[data-ob-show]");
  for (var i = 0; i < conditionalFields.length; i++) {
    var condition = conditionalFields[i].getAttribute("data-ob-show").split("|");
    var current = getObstetricStructuredValue(condition[0]);
    var expected = condition[1];
    var matches = Array.isArray(current) ? current.indexOf(expected) >= 0 :
      (String(current) === expected || (expected === "Others" && String(current) === "Other"));
    conditionalFields[i].hidden = !matches;
    if (!matches) {
      var paths = {};
      var inputs = conditionalFields[i].querySelectorAll("[data-obstructured], [data-obarray]");
      for (var inputIndex = 0; inputIndex < inputs.length; inputIndex++) {
        var input = inputs[inputIndex];
        var arrayPath = input.getAttribute("data-obarray");
        var fieldPath = input.getAttribute("data-obstructured");
        if (arrayPath) {
          input.checked = false;
          paths[arrayPath] = [];
        } else if (fieldPath) {
          input.value = "";
          paths[fieldPath] = "";
        }
      }
      for (var path in paths) {
        if (Object.prototype.hasOwnProperty.call(paths, path)) setObstetricStructuredValue(path, paths[path]);
      }
    }
  }
  updateObstetricStructuredCalculatedValues();
}

function updateObstetricStructuredCalculatedValues() {
  var structured = ensureObstetricStructuredFindings();
  for (var sacIndex = 0; sacIndex < structured.sacCount; sacIndex++) {
    var amniotic = obstetricState.fetusCount > 1 ? structured.amnioticSacs[sacIndex] : structured.amniotic;
    var volumeResult = document.getElementById("obFluidVolumeInterpretation" + sacIndex);
    if (volumeResult) volumeResult.textContent = getObstetricFluidVolumeInterpretation(amniotic.afi);
    var sdvpResult = document.getElementById("obSdvpInterpretation" + sacIndex);
    if (sdvpResult) sdvpResult.textContent = getObstetricSdvpInterpretation(amniotic.sdvp);
  }
  var cervicalResult = document.getElementById("obCervicalLengthInterpretation");
  if (cervicalResult) cervicalResult.textContent = getObstetricCervicalLengthInterpretation(structured.cervix.length);
  for (var i = 0; i < obstetricState.fetusCount; i++) {
    var totalElement = document.querySelector('[data-ob-bpp-total="' + i + '"]');
    if (totalElement) {
      var total = getObstetricBppTotal(structured.fetuses[i].bpp);
      totalElement.textContent = total == null ? "" : total + "/8";
    }
    var chamberCount = document.querySelector('[data-ob-chamber-count="' + i + '"]');
    if (chamberCount) chamberCount.textContent = ((structured.fetuses[i].anatomy.heart || {}).chambers || []).length + "/4";
  }
}

function getObstetricFindingRows(data) {
  var rows = [];
  for (var i = 0; i < data.fetusCount; i++) {
    var ageText = getObstetricAgeText(data.fetuses[i]);
    if (ageText) rows.push([data.fetusCount > 1 ? "Fetus " + (i + 1) + " gestational age" : "Gestational age", ageText]);
  }
  if (data.fetusCount > 1) {
    var averageAge = getObstetricGestationalAge(data.fetuses.slice(0, data.fetusCount));
    if (averageAge) rows.push(["Average gestational age", averageAge.weeks + " weeks " + averageAge.days +
      " days (+/- " + getObstetricGestationalAgeErrorMargin(data.fetuses.slice(0, data.fetusCount)) + " days)"]);
  }
  var fields = data.fields || {};
  getObAdditionalFields(data.trimester).forEach(function (field) {
    if (fields[field.key] && String(fields[field.key]).trim()) rows.push([field.label, String(fields[field.key])]);
  });
  if (fields.typeOfTwins && String(fields.typeOfTwins).trim()) rows.push(["Type of twins / multiple gestation", String(fields.typeOfTwins)]);
  return rows;
}

function getObstetricStructuredFindings() {
  var data = getObstetricData();
  var report = getObstetricStructuredReportData(data);
  var lines = [];
  lines.push("Obstetric ultrasound (" + trimesterLabel(data.trimester) + "):");
  lines.push("Number of gestations/fetuses: " + data.fetusCount);
  for (var fetusIndex = 0; fetusIndex < data.fetusCount; fetusIndex++) {
    var fetus = data.fetuses[fetusIndex];
    var measurements = [];
    (data.measurementDefs || []).forEach(function (measurement) {
      var value = fetus.measurements[measurement.key];
      if (value != null && String(value).trim() !== "" && isFinite(Number(value)) && Number(value) >= 0) {
        measurements.push(measurement.label + ": " + getObstetricMeasurementText(measurement, value));
      }
    });
    var ageText = getObstetricAgeText(fetus);
    if (measurements.length || ageText) {
      if (data.fetusCount > 1) lines.push("Fetus " + (fetusIndex + 1) + ":");
      measurements.forEach(function (measurementText) { lines.push("  " + measurementText); });
      if (ageText) lines.push("  Gestational age: " + ageText);
    }
  }
  if (data.fetusCount > 1) {
    var averages = [];
    (data.measurementDefs || []).forEach(function (measurement) {
      var average = getObstetricAverage(data.fetuses.slice(0, data.fetusCount).map(function (fetus) {
        return fetus.measurements[measurement.key];
      }));
      if (average != null) averages.push(measurement.label + ": " + getObstetricMeasurementText(measurement, average.toFixed(1)));
    });
    if (averages.length) {
      lines.push("Average measurements:");
      averages.forEach(function (averageText) { lines.push(averageText); });
    }
  }
  function add(title, rows) {
    if (!rows.length) return;
    lines.push(title);
    rows.forEach(function (row) { lines.push(row.join(": ")); });
  }
  if (data.trimester !== "first") {
    report.anatomy.forEach(function (fetus) {
      lines.push("FETAL ANATOMY - " + fetus.title);
      fetus.rows.forEach(function (row) {
        for (var i = 0; i < row.length; i += 2) if (row[i]) lines.push(row[i] + ": " + row[i + 1]);
      });
    });
    add("PLACENTA", report.placenta);
    add("CERVIX", report.cervix);
    add("AMNIOTIC FLUID", report.amniotic);
    report.bpp.forEach(function (fetus) {
      lines.push("BIOPHYSICAL PROFILE - " + fetus.title);
      fetus.rows.forEach(function (row) { lines.push(row.join(": ")); });
    });
    add("ADDITIONAL FINDINGS", report.additional);
  }
  var findingRows = getObstetricFindingRows(data);
  add("OBSTETRIC FINDINGS", findingRows);
  return lines.join("\n");
}
