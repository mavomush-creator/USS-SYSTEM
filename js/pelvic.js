// pelvic.js
/* ==========================================================================
   js/pelvic.js - Pelvic Ultrasound Module (Female & Male Protocols)
   ========================================================================== */

var pelvicRepeaters = {
  fibroids: [],
  rightOvarianLesions: [],
  leftOvarianLesions: [],
  rightAdnexalLesions: [],
  leftAdnexalLesions: []
};
var pelvicCanonicalMeasurements = {};
var pelvicCanonicalTextMeasurements = {};

function pelvicTooltip(text) {
  return '<span class="abd-tooltip" tabindex="0" aria-label="Information" aria-expanded="false"><span aria-hidden="true">i</span><span class="abd-tooltip-bubble">' +
    escapeHtml(text) + '</span></span>';
}

function pelvicSelect(id, label, options, tooltip, selectedValue) {
  var html = '<div class="form-field pelvic-field"><label for="' + id + '">' + escapeHtml(label) +
    (tooltip ? pelvicTooltip(tooltip) : "") + '</label><select id="' + id + '"><option value="">-- Select --</option>';
  options.forEach(function (option) {
    html += '<option value="' + escapeHtml(option) + '"' + (String(selectedValue || "") === option ? " selected" : "") +
      '>' + escapeHtml(option) + '</option>';
  });
  html += '</select></div>';
  return html;
}

function pelvicNumber(id, label, tooltip, value, suffix) {
  var linear = LINEAR_MEASUREMENT_UNITS[suffix] ? suffix : "";
  var canonical = Object.prototype.hasOwnProperty.call(pelvicCanonicalMeasurements, id) ?
    pelvicCanonicalMeasurements[id] : "";
  var existing = document.getElementById(id);
  if (linear && canonical === "" && existing && existing.hasAttribute("data-canonical-value")) {
    canonical = existing.getAttribute("data-canonical-value");
  }
  var displayValue = value == null ? "" : value;
  if (linear && canonical !== "") displayValue = formatLinearNumber(canonical, getMeasurementUnit());
  if (linear && canonical === "" && displayValue !== "") {
    canonical = canonicalLinearValue(displayValue, getMeasurementUnit());
    pelvicCanonicalMeasurements[id] = canonical;
  }
  var unitHint = linear ? LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation : suffix;
  return '<div class="form-field pelvic-field"><label for="' + id + '">' + escapeHtml(label) +
    (tooltip ? pelvicTooltip(tooltip) : "") + '</label><input type="number" min="0" step="any" inputmode="decimal" data-numeric-only="true"' +
    (linear ? ' data-linear-measurement="true" data-canonical-value="' + escapeHtml(canonical) + '"' : "") +
    ' data-rendered-value="' + escapeHtml(displayValue) + '" id="' + id + '" value="' +
    escapeHtml(displayValue) + '"' + (unitHint ? ' aria-describedby="' + id + '-unit"' : "") + ' />' +
    (unitHint ? '<span id="' + id + '-unit" class="pelvic-unit-hint">' + escapeHtml(unitHint) + '</span>' : "") + '</div>';
}

function pelvicDimensionInputs(prefix, label, tooltip, unit) {
  return pelvicNumber(prefix + "_length", label + " — Length", tooltip, val(prefix + "_length"), unit) +
    pelvicNumber(prefix + "_ap", label + " — AP diameter", tooltip, val(prefix + "_ap"), unit) +
    pelvicNumber(prefix + "_transverse", label + " — Transverse diameter", tooltip, val(prefix + "_transverse"), unit);
}

function pelvicDimensionText(prefix) {
  var values = [val(prefix + "_length"), val(prefix + "_ap"), val(prefix + "_transverse")];
  return formatThreeDimensions(values[0], values[1], values[2], getMeasurementUnit());
}

function pelvicDimensionVolume(prefix) {
  var values = [val(prefix + "_length"), val(prefix + "_ap"), val(prefix + "_transverse")].map(function (value) {
    return value === "" ? "" : String(linearFromMillimetres(canonicalLinearValue(value, getMeasurementUnit()), getMeasurementUnit()));
  });
  var volume = calculateEllipsoidVolume(values[0], values[1], values[2], getMeasurementUnit(), 0.523);
  return volume == null ? "" : formatCalculatedVolume(volume);
}

function capturePelvicLinearMeasurement(input) {
  if (!input) return;
  if (input.hasAttribute("data-linear-measurement") &&
      (input.value !== input.getAttribute("data-rendered-value") || !input.hasAttribute("data-canonical-value"))) {
    pelvicCanonicalMeasurements[input.id] = input.value === "" ? "" :
      canonicalLinearValue(input.value, getMeasurementUnit());
    input.setAttribute("data-canonical-value", pelvicCanonicalMeasurements[input.id] || "");
    input.setAttribute("data-rendered-value", input.value);
  }
  if (input.hasAttribute("data-linear-text") &&
      (input.value !== input.getAttribute("data-rendered-value") || !input.hasAttribute("data-canonical-linear-text"))) {
    pelvicCanonicalTextMeasurements[input.id] = input.value === "" ? "" :
      canonicalizeLinearText(input.value, getMeasurementUnit(), false);
    input.setAttribute("data-canonical-linear-text", pelvicCanonicalTextMeasurements[input.id] || "");
    input.setAttribute("data-rendered-value", input.value);
  }
}

function capturePelvicLinearMeasurements(container) {
  container = container || document.getElementById("examModuleContainer");
  if (!container) return;
  container.querySelectorAll("[data-linear-measurement], [data-linear-text]").forEach(capturePelvicLinearMeasurement);
}

function pelvicText(id, label, tooltip, value, placeholder) {
  var linearText = /dimension|thickness/i.test(label);
  var canonicalText = Object.prototype.hasOwnProperty.call(pelvicCanonicalTextMeasurements, id) ?
    pelvicCanonicalTextMeasurements[id] : "";
  var existing = document.getElementById(id);
  if (linearText && canonicalText === "" && existing && existing.hasAttribute("data-canonical-linear-text")) {
    canonicalText = existing.getAttribute("data-canonical-linear-text");
  }
  var displayValue = value == null ? "" : value;
  if (linearText && canonicalText !== "") displayValue = displayCanonicalLinearText(canonicalText, getMeasurementUnit());
  if (linearText && canonicalText === "" && displayValue !== "") {
    canonicalText = canonicalizeLinearText(displayValue, getMeasurementUnit(), false);
    pelvicCanonicalTextMeasurements[id] = canonicalText;
  }
  return '<div class="form-field pelvic-field"><label for="' + id + '">' + escapeHtml(label) +
    (tooltip ? pelvicTooltip(tooltip) : "") + '</label><input type="text" id="' + id + '"' +
    (linearText ? ' data-linear-text="true" data-canonical-linear-text="' + escapeHtml(canonicalText) +
      '" data-rendered-value="' + escapeHtml(displayValue) + '"' : "") + ' value="' +
    escapeHtml(displayValue) + '"' + (placeholder ? ' placeholder="' + escapeHtml(placeholder) + '"' : "") + ' /></div>';
}

function pelvicTextArea(id, label, tooltip, value, placeholder) {
  return '<div class="form-field pelvic-field"><label for="' + id + '">' + escapeHtml(label) +
    (tooltip ? pelvicTooltip(tooltip) : "") + '</label><textarea id="' + id + '" rows="3"' +
    (placeholder ? ' placeholder="' + escapeHtml(placeholder) + '"' : "") + '>' + escapeHtml(value == null ? "" : value) +
    '</textarea></div>';
}

function renderPelvicModule(container) {
  container = container || document.getElementById("examModuleContainer");
  if (!container) return;
  var sex = (val("patientSex") || "").toLowerCase();
  if (sex === "male") {
    renderMalePelvicModule(container);
  } else {
    renderFemalePelvicModule(container);
  }
}

// --------------------------------------------------------------------------
// FEMALE PELVIC MODULE
// --------------------------------------------------------------------------
function renderFemalePelvicModule(container) {
  var unit = LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation;
  var html = '<div class="module-section"><h3 class="module-subtitle">Uterus</h3><div class="form-grid">' +
    pelvicSelect("pelvic_u_visualisation","Visualisation",["Well visualised","Partially visualised","Poorly visualised","Not visualised"],"Record whether the uterus was adequately seen.") +
    pelvicSelect("pelvic_u_pos","Position",["Anteverted","Retroverted","Axial","Midline","Other"],"Uterine orientation.") +
    pelvicSelect("pelvic_u_shape","Shape",["Normal","Bulky","Enlarged","Distorted","Other"],"Overall uterine shape.") +
    pelvicSelect("pelvic_u_myo","Myometrial echotexture",["Homogeneous","Heterogeneous","Coarsened","Other"],"Overall myometrial appearance.") +
    pelvicSelect("pelvic_u_lesion","Myometrial lesions",["None seen","Present","Suspected","Not assessed"],"Select whether a focal myometrial lesion is identified.") +
    pelvicNumber("pelvic_u_endo","Endometrial thickness", "Endometrial thickness is context-dependent; assess relative to menstrual or menopausal status.", val("pelvic_u_endo"),unit) +
    pelvicTextArea("pelvic_u_other","Additional uterine observations","Describe additional uterine findings.",val("pelvic_u_other")) +
    '</div><div class="form-grid pelvic-measurements">' +
    pelvicNumber("pelvic_u_length","Length","Length of the uterus.",val("pelvic_u_length"),unit) +
    pelvicNumber("pelvic_u_ap","AP diameter","Anteroposterior uterine diameter.",val("pelvic_u_ap"),unit) +
    pelvicNumber("pelvic_u_transverse","Transverse diameter","Transverse uterine diameter.",val("pelvic_u_transverse"),unit) +
    '<div class="form-field pelvic-calculated-value"><label>Calculated uterine volume</label><output id="pelvic_u_vol_output">-</output></div>' +
    '</div></div>';

  html += '<div class="module-section pelvic-repeater"><h3 class="module-subtitle">Fibroids / Leiomyomas</h3>' +
    '<button type="button" class="btn-secondary btn-sm" id="addPelvicFibroid">Add Fibroid</button><div id="pelvicFibroids"></div></div>';

  html += '<div class="module-section"><h3 class="module-subtitle">Endometrium</h3><div class="form-grid">' +
    pelvicSelect("pelvic_em_status","Menstrual status",["Premenopausal","Perimenopausal","Postmenopausal","Not specified"],"Clinical context for interpretation.") +
    pelvicSelect("pelvic_em_visualisation","Visualisation",["Well visualised","Partially visualised","Poorly visualised","Not visualised"],"Whether the endometrium was adequately seen.") +
    pelvicSelect("pelvic_em_appearance","Appearance",["Homogeneous","Heterogeneous","Thickened","Thin","Irregular","Other"],"Endometrial appearance.") +
    pelvicNumber("pelvic_em_thickness","Thickness","Measured endometrial thickness.",val("pelvic_em_thickness"),unit) +
    pelvicNumber("pelvic_em_length","Length","Measured endometrial length when assessed.",val("pelvic_em_length"),unit) +
    pelvicNumber("pelvic_em_transverse","Transverse / width","Measured endometrial transverse width when assessed.",val("pelvic_em_transverse"),unit) +
    pelvicSelect("pelvic_em_fluid","Endometrial cavity fluid",["None","Present","Not assessed"],"Fluid within the endometrial cavity.") +
    pelvicSelect("pelvic_em_polyps","Polyps",["None seen","Present","Suspected"],"Endometrial focal lesions.") +
    pelvicSelect("pelvic_em_focal","Focal lesions",["None seen","Present","Suspected"],"Other focal endometrial abnormality.") +
    pelvicTextArea("pelvic_em_other","Additional description","Add details not covered above.",val("pelvic_em_other")) +
    '</div></div>';

  html += '<div class="module-section"><h3 class="module-subtitle">Cervix</h3><div class="form-grid">' +
    pelvicSelect("pelvic_cx_visualisation","Visualisation",["Well visualised","Partially visualised","Poorly visualised","Not visualised"],"Whether the cervix was adequately seen.") +
    pelvicNumber("pelvic_cx_length","Length","Cervical length when assessed.",val("pelvic_cx_length"),unit) +
    pelvicNumber("pelvic_cx_ap","AP diameter","Anteroposterior cervical diameter.",val("pelvic_cx_ap"),unit) +
    pelvicSelect("pelvic_cx_echo","Echotexture",["Homogeneous","Heterogeneous","Other"],"Cervical tissue appearance.") +
    pelvicSelect("pelvic_cx_canal","Cervical canal",["Normal","Distended","Irregular","Other"],"Appearance of the endocervical canal.") +
    pelvicSelect("pelvic_cx_nabothian","Nabothian cysts",["None seen","Present","Suspected"],"Small benign cervical mucus cysts.") +
    pelvicSelect("pelvic_cx_polyp","Cervical polyp",["None seen","Present","Suspected"],"Focal cervical polypoid lesion.") +
    pelvicSelect("pelvic_cx_mass","Cervical mass",["None seen","Present","Suspected"],"Any focal cervical mass.") +
    pelvicTextArea("pelvic_cx_other","Additional observations","Describe additional cervical findings.",val("pelvic_cx_other")) +
    '</div></div>';

  html += '<div class="module-section"><h3 class="module-subtitle">Right Ovary</h3>';
  html += pelvicOvaryHtml("right");
  html += '<button type="button" class="btn-secondary btn-sm add-ovarian-lesion" data-side="right">Add Right Ovarian Lesion</button><div id="rightOvarianLesions"></div></div>';

  html += '<div class="module-section"><h3 class="module-subtitle">Left Ovary</h3>';
  html += pelvicOvaryHtml("left");
  html += '<button type="button" class="btn-secondary btn-sm add-ovarian-lesion" data-side="left">Add Left Ovarian Lesion</button><div id="leftOvarianLesions"></div></div>';

  html += pelvicAdnexaHtml("right");
  html += pelvicAdnexaHtml("left");

  html += pelvicFemaleBladderHtml();
  html += '<div class="module-section"><h3 class="module-subtitle">Pouch of Douglas</h3><div class="form-grid">' +
    pelvicSelect("pelvic_pod_fluid","Free fluid",["None","Trace","Mild","Moderate","Large","Not assessed"],"Fluid depth and appearance should be described if present.") +
    pelvicNumber("pelvic_pod_depth","Fluid depth","Depth of free fluid.",val("pelvic_pod_depth"),"mm") +
    pelvicSelect("pelvic_pod_appearance","Appearance",["Anechoic","Low-level echoes","Complex","Other"],"Sonographic appearance of fluid.") +
    pelvicTextArea("pelvic_pod_other","Additional observations","Describe additional pouch findings.",val("pelvic_pod_other")) +
    '</div></div>';
  html += pelvicKidneysHtml();
  html += '<div class="module-section"><h3 class="module-subtitle">Additional Pelvic Observations</h3>' +
    pelvicTextArea("pelvic_add","Additional findings","Add observations that do not fit an organ section.",val("pelvic_add")) + '</div>';
  container.innerHTML = html;
  bindNumericMeasurementInputs(container);
  bindModuleInputs();
}

function pelvicOvaryHtml(side) {
  var prefix = side === "right" ? "pelvic_ro" : "pelvic_lo";
  var title = side === "right" ? "Right" : "Left";
  var unit = LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation;
  var html = '<div class="form-grid">';
  html += pelvicSelect(prefix + "_visualisation","Visualisation",["Well visualised","Partially visualised","Poorly visualised","Not visualised"],title + " ovary visualisation.");
  html += pelvicSelect(prefix + "_position","Position",["Normal anatomical position","High position","Low position","Other"],"Ovarian position.");
  html += pelvicSelect(prefix + "_echo","Echotexture",["Normal","Homogeneous","Heterogeneous","Other"],"Ovarian parenchymal appearance.");
  html += pelvicSelect(prefix + "_follicles","Follicles",["Normal follicular appearance","Multiple follicles","Dominant follicle","Other"],"Follicular appearance.");
  html += pelvicSelect(prefix + "_lesion","Lesions",["None seen","Simple cyst","Haemorrhagic cyst","Complex cyst","Endometrioma","Dermoid","Solid lesion","Other"],"Select the dominant ovarian finding.");
  html += pelvicTextArea(prefix + "_other","Additional observations","Describe other right or left ovarian findings.",val(prefix + "_other"));
  html += '</div><div class="form-grid pelvic-measurements">';
  html += pelvicNumber(prefix + "_length","Length","Ovarian length.",val(prefix + "_length"),unit);
  html += pelvicNumber(prefix + "_ap","AP diameter","Ovarian anteroposterior diameter.",val(prefix + "_ap"),unit);
  html += pelvicNumber(prefix + "_transverse","Transverse diameter","Ovarian transverse diameter.",val(prefix + "_transverse"),unit);
  html += '<div class="form-field pelvic-calculated-value"><label>Calculated ovarian volume</label><output id="' + prefix + '_vol_output">-</output></div>';
  html += '</div>';
  return html;
}

function pelvicAdnexaHtml(side) {
  var prefix = "pelvic_adn_" + (side === "right" ? "r" : "l");
  var title = side === "right" ? "Right" : "Left";
  var unit = LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation;
  var html = '<div class="module-section"><h3 class="module-subtitle">' + title + ' Adnexa</h3><div class="form-grid">';
  html += pelvicSelect(prefix + "_visualisation","Visualisation",["Well visualised","Partially visualised","Poorly visualised","Not visualised"],title + " adnexal visualisation.");
  html += pelvicSelect(prefix + "_appearance","Appearance",["Normal","Abnormal","Mass present","Not assessed"],title + " adnexal sonographic appearance.");
  html += pelvicSelect(prefix + "_mass","Adnexal mass",["None seen","Present","Suspected","Not assessed"],title + " adnexal mass status.");
  html += pelvicSelect(prefix + "_hydrosalpinx","Hydrosalpinx",["Absent","Present","Suspected","Not assessed"],"Fluid-filled dilated fallopian tube.");
  html += pelvicSelect(prefix + "_free_fluid","Free fluid / ectopic signs",["None identified","Free fluid present","Ectopic signs suspected","Not assessed"],"Record relevant free fluid or suspected ectopic signs.");
  html += pelvicTextArea(prefix,"Additional observations","Describe " + title.toLowerCase() + " adnexal findings.",val(prefix));
  html += '</div><div class="form-grid pelvic-measurements">';
  html += pelvicNumber(prefix + "_length","Length","Adnexal length.",val(prefix + "_length"),unit);
  html += pelvicNumber(prefix + "_ap","AP diameter","Adnexal anteroposterior diameter.",val(prefix + "_ap"),unit);
  html += pelvicNumber(prefix + "_transverse","Transverse diameter","Adnexal transverse diameter.",val(prefix + "_transverse"),unit);
  html += '<div class="form-field pelvic-calculated-value"><label>Calculated adnexal volume</label><output id="' + prefix + '_vol_output">-</output></div>';
  html += '</div><button type="button" class="btn-secondary btn-sm add-adnexal-lesion" data-side="' + side + '">Add ' + title + ' Adnexal Lesion</button>';
  html += '<div id="' + side + 'AdnexalLesions"></div></div>';
  return html;
}

function pelvicFemaleBladderHtml() {
  var unit = LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation;
  var html = '<div class="module-section"><h3 class="module-subtitle">Urinary Bladder</h3><div class="form-grid">';
  html += pelvicSelect("pelvic_b_visualisation","Visualisation",["Well visualised","Partially visualised","Poorly visualised","Not visualised"],"Whether the bladder was adequately seen.");
  html += pelvicSelect("pelvic_b_dist","Distension",["Well distended","Adequately distended","Under-distended","Over-distended"],"Bladder filling affects wall thickness assessment.");
  html += pelvicNumber("pelvic_b_wall_thickness","Wall thickness","Measure the bladder wall with the bladder appropriately distended.",val("pelvic_b_wall_thickness"),"mm");
  html += pelvicSelect("pelvic_b_wall_contour","Wall contour",["Smooth","Irregular","Trabeculated","Other"],"Bladder wall contour.");
  html += pelvicSelect("pelvic_b_lumen","Lumen",["Anechoic","Internal echoes","Debris","Clots","Other"],"Bladder lumen appearance.");
  html += pelvicSelect("pelvic_b_calculus","Calculi",["None seen","Present","Suspected","Not assessed"],"Bladder calculi status.");
  html += pelvicSelect("pelvic_b_mass","Masses",["None seen","Present","Suspected","Not assessed"],"Bladder mass status.");
  html += '<div class="pelvic-conditional" data-show-for="pelvic_b_calculus" data-show-values="Present,Suspected">' +
    pelvicText("pelvic_b_calculus_location","Calculus location","Location of bladder calculus.",val("pelvic_b_calculus_location")) +
    pelvicNumber("pelvic_b_calculus_size","Calculus size","Maximum calculus size.",val("pelvic_b_calculus_size"),"mm") +
    pelvicTextArea("pelvic_b_calculus_description","Calculus description","Describe number and sonographic features.",val("pelvic_b_calculus_description")) +
    '</div>';
  html += '<div class="pelvic-conditional" data-show-for="pelvic_b_mass" data-show-values="Present,Suspected">' +
    pelvicText("pelvic_b_mass_location","Mass location","Location of bladder mass.",val("pelvic_b_mass_location")) +
    pelvicDimensionInputs("pelvic_b_mass","Mass dimensions","Measure each dimension separately.",unit) +
    pelvicTextArea("pelvic_b_mass_description","Mass description","Describe wall attachment and appearance.",val("pelvic_b_mass_description")) +
    '</div>';
  html += pelvicNumber("pelvic_b_prevoid","Pre-void volume","Urine volume before voiding.",val("pelvic_b_prevoid"),"mL");
  html += pelvicNumber("pelvic_b_pvr","Post-void residual","Urine remaining after voiding.",val("pelvic_b_pvr"),"mL");
  html += pelvicTextArea("pelvic_b_other","Additional bladder observations","Describe abnormal bladder findings.",val("pelvic_b_other"));
  html += '</div></div>';
  return html;
}

function pelvicKidneysHtml() {
  var unit = LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation;
  var html = '<div class="module-section"><h3 class="module-subtitle">Kidneys</h3>';
  ["right", "left"].forEach(function (side) {
    var prefix = "pelvic_" + (side === "right" ? "rk" : "lk");
    var title = side === "right" ? "Right Kidney" : "Left Kidney";
    html += '<fieldset class="pelvic-lesion-card"><legend>' + title + '</legend>';
    html += '<div class="form-grid">';
    html += pelvicSelect(prefix + "_visualisation", "Visualisation",
      ["Well visualised", "Partially visualised", "Poorly visualised", "Not visualised"],
      "Whether the kidney was adequately seen.");
    html += pelvicSelect(prefix + "_echo", "Echotexture",
      ["Normal", "Increased echogenicity", "Decreased echogenicity", "Heterogeneous", "Other"],
      "Renal parenchymal appearance.");
    html += pelvicSelect(prefix + "_cmd", "Corticomedullary differentiation",
      ["Normal", "Reduced", "Obscured", "Not assessed"],
      "Differentiation between renal cortex and medulla.");
    html += pelvicSelect(prefix + "_collecting", "Collecting system",
      ["Not dilated", "Pelvicalyceal dilatation", "Hydronephrosis", "Not adequately visualised"],
      "Status of the renal pelvis and calyces.");
    html += pelvicSelect(prefix + "_calculus", "Calculus",
      ["None seen", "Present", "Suspected", "Not assessed"],
      "Renal calculus status.");
    html += pelvicSelect(prefix + "_cyst", "Cyst",
      ["None seen", "Present", "Suspected", "Not assessed"],
      "Renal cyst status.");
    html += pelvicSelect(prefix + "_mass", "Mass",
      ["None seen", "Present", "Suspected", "Not assessed"],
      "Renal mass status.");
    html += pelvicTextArea(prefix + "_other", "Additional observations",
      "Describe additional renal findings.", val(prefix + "_other"));
    html += '</div><div class="form-grid pelvic-measurements">';
    html += pelvicNumber(prefix + "_length", "Length", "Renal length.", val(prefix + "_length"), unit);
    html += pelvicNumber(prefix + "_ap", "AP diameter", "Anteroposterior renal diameter.", val(prefix + "_ap"), unit);
    html += pelvicNumber(prefix + "_transverse", "Transverse diameter", "Transverse renal diameter.", val(prefix + "_transverse"), unit);
    html += '<div class="form-field pelvic-calculated-value"><label>Calculated renal volume</label><output id="' + prefix + '_vol_output">-</output></div>';
    html += '</div></fieldset>';
  });
  html += '</div>';
  return html;
}

function renderPelvicRepeaters() {
  renderFibroidRepeaters();
  renderOvarianLesionRepeaters("right");
  renderOvarianLesionRepeaters("left");
  renderAdnexalLesionRepeaters("right");
  renderAdnexalLesionRepeaters("left");
}

function renderFibroidRepeaters() {
  var container = document.getElementById("pelvicFibroids");
  if (!container) return;
  var unit = LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation;
  var html = "";
  pelvicRepeaters.fibroids.forEach(function (fibroid, index) {
    html += '<fieldset class="pelvic-lesion-card"><legend>Fibroid ' + (index + 1) + '</legend><div class="form-grid">';
    html += pelvicSelect("pelvic_fibroid_" + index + "_location","Location",["Fundal","Anterior wall","Posterior wall","Right lateral wall","Left lateral wall","Cervical","Other"],"Fibroid location.");
    html += pelvicSelect("pelvic_fibroid_" + index + "_type","Type",["Intramural","Submucosal","Subserosal","Pedunculated","Other"],"Relationship to the myometrium.");
    html += pelvicNumber("pelvic_fibroid_" + index + "_length","Length","Fibroid length.",fibroid.length,unit);
    html += pelvicNumber("pelvic_fibroid_" + index + "_ap","AP diameter","Fibroid anteroposterior diameter.",fibroid.ap,unit);
    html += pelvicNumber("pelvic_fibroid_" + index + "_transverse","Transverse diameter","Fibroid transverse diameter.",fibroid.transverse,unit);
    html += '<div class="form-field pelvic-calculated-value"><label>Calculated volume</label><output id="pelvic_fibroid_' + index + '_volume">-</output></div>';
    html += pelvicTextArea("pelvic_fibroid_" + index + "_description","Description","Describe echotexture and additional features.",fibroid.description);
    html += '</div><button type="button" class="btn-danger btn-sm remove-pelvic-fibroid" data-index="' + index + '">Remove Fibroid</button></fieldset>';
  });
  container.innerHTML = html;
  bindPelvicRepeaterEvents();
  updatePelvicRepeaterVolumes();
}

function renderOvarianLesionRepeaters(side) {
  var container = document.getElementById(side + "OvarianLesions");
  if (!container) return;
  var unit = LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation;
  var lesions = side === "right" ? pelvicRepeaters.rightOvarianLesions : pelvicRepeaters.leftOvarianLesions;
  var html = "";
  lesions.forEach(function (lesion, index) {
    var prefix = "pelvic_" + side + "_lesion_" + index;
    html += '<fieldset class="pelvic-lesion-card"><legend>' + (side === "right" ? "Right" : "Left") + ' ovarian lesion ' + (index + 1) + '</legend><div class="form-grid">';
    html += pelvicSelect(prefix + "_type","Lesion type",["Simple cyst","Haemorrhagic cyst","Complex cyst","Endometrioma","Dermoid","Solid lesion","Other"],"Dominant lesion type.");
    html += pelvicNumber(prefix + "_length","Length","Lesion length.",lesion.length,unit);
    html += pelvicNumber(prefix + "_ap","AP diameter","Lesion anteroposterior diameter.",lesion.ap,unit);
    html += pelvicNumber(prefix + "_transverse","Transverse diameter","Lesion transverse diameter.",lesion.transverse,unit);
    html += pelvicText(prefix + "_location","Location","Location within or relative to the ovary.",lesion.location);
    html += pelvicTextArea(prefix + "_description","Description","Wall, septations, contents and solid components.",lesion.description);
    html += '<div class="form-field pelvic-calculated-value"><label>Calculated volume</label><output id="' + prefix + '_volume">-</output></div>';
    html += '</div><button type="button" class="btn-danger btn-sm remove-ovarian-lesion" data-side="' + side + '" data-index="' + index + '">Remove Lesion</button></fieldset>';
  });
  container.innerHTML = html;
  bindPelvicRepeaterEvents();
  updatePelvicRepeaterVolumes();
}

function renderAdnexalLesionRepeaters(side) {
  var container = document.getElementById(side + "AdnexalLesions");
  if (!container) return;
  var unit = LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation;
  var lesions = side === "right" ? pelvicRepeaters.rightAdnexalLesions : pelvicRepeaters.leftAdnexalLesions;
  var html = "";
  lesions.forEach(function (lesion, index) {
    var prefix = "pelvic_" + side + "_adnexal_lesion_" + index;
    html += '<fieldset class="pelvic-lesion-card"><legend>' + (side === "right" ? "Right" : "Left") + ' adnexal lesion ' + (index + 1) + '</legend><div class="form-grid">';
    html += pelvicSelect(prefix + "_type","Lesion type",["Simple cyst","Haemorrhagic cyst","Complex cyst","Endometrioma","Hydrosalpinx","Solid lesion","Other"],"Adnexal lesion type.");
    html += pelvicText(prefix + "_location","Location","Location within the adnexa.",lesion.location);
    html += pelvicNumber(prefix + "_length","Length","Lesion length.",lesion.length,unit);
    html += pelvicNumber(prefix + "_ap","AP diameter","Lesion anteroposterior diameter.",lesion.ap,unit);
    html += pelvicNumber(prefix + "_transverse","Transverse diameter","Lesion transverse diameter.",lesion.transverse,unit);
    html += '<div class="form-field pelvic-calculated-value"><label>Calculated lesion volume</label><output id="' + prefix + '_volume">-</output></div>';
    html += pelvicTextArea(prefix + "_description","Additional observations","Describe the lesion.",lesion.description);
    html += '</div><button type="button" class="btn-danger btn-sm remove-adnexal-lesion" data-side="' + side + '" data-index="' + index + '">Remove Lesion</button></fieldset>';
  });
  container.innerHTML = html;
  bindPelvicRepeaterEvents();
  bindNumericMeasurementInputs(container);
  updatePelvicRepeaterVolumes();
}

// --------------------------------------------------------------------------
// MALE PELVIC MODULE
// --------------------------------------------------------------------------
function renderMalePelvicModule(container) {
  var unit = LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation;
  var html = '<div class="module-section"><h3 class="module-subtitle">Urinary Bladder Assessment</h3><div class="form-grid">' +
    pelvicSelect("mpelvic_b_visualisation","Visualisation",["Well visualised","Partially visualised","Poorly visualised","Not visualised"],"Do not report a normal bladder if it was not adequately seen.") +
    pelvicSelect("mpelvic_b_dist","Distension",["Well distended","Adequately distended","Under-distended","Over-distended"],"Bladder filling affects wall thickness.") +
    pelvicNumber("mpelvic_b_wall_thickness","Wall thickness","Bladder wall thickness depends on distension.",val("mpelvic_b_wall_thickness"),"mm") +
    pelvicSelect("mpelvic_b_wall_contour","Wall contour",["Smooth","Irregular","Trabeculated","Other"],"Bladder wall contour.") +
    pelvicSelect("mpelvic_b_lumen","Lumen",["Anechoic","Internal echoes","Debris","Clots","Other"],"Bladder lumen appearance.") +
    pelvicSelect("mpelvic_b_calculus","Calculi",["None seen","Present","Suspected","Not assessed"],"Bladder calculi status.") +
    pelvicSelect("mpelvic_b_mass","Masses",["None seen","Present","Suspected","Not assessed"],"Bladder mass status.") +
    '<div class="pelvic-conditional" data-show-for="mpelvic_b_calculus" data-show-values="Present,Suspected">' +
    pelvicText("mpelvic_b_calculus_location","Calculus location","Location of bladder calculus.",val("mpelvic_b_calculus_location")) +
    pelvicNumber("mpelvic_b_calculus_size","Calculus size","Maximum calculus size.",val("mpelvic_b_calculus_size"),"mm") +
    pelvicTextArea("mpelvic_b_calculus_description","Calculus description","Describe number and sonographic features.",val("mpelvic_b_calculus_description")) +
    '</div><div class="pelvic-conditional" data-show-for="mpelvic_b_mass" data-show-values="Present,Suspected">' +
    pelvicText("mpelvic_b_mass_location","Mass location","Location of bladder mass.",val("mpelvic_b_mass_location")) +
    pelvicDimensionInputs("mpelvic_b_mass","Mass dimensions","Measure each dimension separately.",unit) +
    pelvicTextArea("mpelvic_b_mass_description","Mass description","Describe wall attachment and appearance.",val("mpelvic_b_mass_description")) +
    '</div>' +
    pelvicNumber("mpelvic_b_prevoid","Pre-void volume","Urine volume before voiding.",val("mpelvic_b_prevoid"),"mL") +
    pelvicNumber("mpelvic_b_pvr","Post-void residual","Urine remaining after voiding.",val("mpelvic_b_pvr"),"mL") +
    pelvicTextArea("mpelvic_b_other","Additional bladder observations","Describe abnormal findings.",val("mpelvic_b_other")) +
    '</div></div>';

  html += '<div class="module-section"><h3 class="module-subtitle">Prostate Gland</h3><div class="form-grid">';
  html += pelvicSelect("mpelvic_p_visualisation","Visualisation",["Well visualised","Partially visualised","Poorly visualised","Not visualised"],"Record prostate visualisation separately from findings.") +
    pelvicText("mpelvic_p_position","Position","Normal anatomical position or Other.",val("mpelvic_p_position"),"Normal anatomical position") +
    pelvicSelect("mpelvic_p_echo","Echotexture",["Homogeneous","Heterogeneous","Coarsened","Hypoechoic","Hyperechoic","Other"],"Uniformity and brightness of prostate parenchyma.") +
    pelvicSelect("mpelvic_p_capsule","Capsule / margins",["Well defined and intact","Ill-defined","Irregular","Disrupted","Other"],"Prostatic capsule and borders.") +
    pelvicSelect("mpelvic_p_median","Median lobe / intravesical protrusion",["No significant intravesical protrusion","Present","Not assessed"],"Protrusion of median lobe tissue into the bladder.") +
    pelvicSelect("mpelvic_p_lesion","Focal lesions / nodules",["None seen","Present","Suspected","Not assessed"],"No focal finding should be assumed from a normal volume.") +
    pelvicTextArea("mpelvic_p_other","Additional observations","Describe additional prostate findings.",val("mpelvic_p_other")) +
    '</div><div class="form-grid pelvic-measurements">' +
    pelvicNumber("mpelvic_p_length","Length","Prostate length.",val("mpelvic_p_length"),unit) +
    pelvicNumber("mpelvic_p_width","Width / transverse","Prostate transverse diameter.",val("mpelvic_p_width"),unit) +
    pelvicNumber("mpelvic_p_ap","Anteroposterior diameter","Prostate anteroposterior diameter.",val("mpelvic_p_ap"),unit) +
    '<div class="form-field pelvic-calculated-value"><label>Calculated prostate volume</label><output id="mpelvic_p_vol_output">-</output></div>' +
    '</div></div>';

  html += '<div class="module-section"><h3 class="module-subtitle">Seminal Vesicles</h3>';
  ["right","left"].forEach(function (side) {
    var prefix = "mpelvic_sv_" + side;
    html += '<fieldset class="pelvic-lesion-card"><legend>' + (side === "right" ? "Right" : "Left") + ' Seminal Vesicle</legend><div class="form-grid">';
    html += pelvicSelect(prefix + "_visualisation","Visualisation",["Well visualised","Partially visualised","Poorly visualised","Not visualised"],"Side-specific seminal vesicle visualisation.");
    html += pelvicSelect(prefix + "_appearance","Appearance",["Normal","Abnormal","Not assessed"],"Seminal vesicle appearance.");
    html += pelvicSelect(prefix + "_symmetry","Symmetry",["Symmetrical","Asymmetrical","Not assessed"],"Compare right and left appearance.");
    html += pelvicSelect(prefix + "_dilatation","Dilatation",["Absent","Present","Not assessed"],"Seminal vesicle dilatation.");
    html += pelvicSelect(prefix + "_cyst","Cystic lesion",["None seen","Present","Suspected"],"Side-specific cystic lesion.");
    html += pelvicNumber(prefix + "_length","Length","Seminal vesicle length.",val(prefix + "_length"),unit);
    html += pelvicNumber(prefix + "_ap","AP diameter","Seminal vesicle AP diameter.",val(prefix + "_ap"),unit);
    html += pelvicTextArea(prefix + "_other","Additional description","Describe side-specific findings.",val(prefix + "_other"));
    html += '</div></fieldset>';
  });
  html += '</div>';

  html += '<div class="module-section"><h3 class="module-subtitle">Distal Ureters</h3>';
  ["right","left"].forEach(function (side) {
    var prefix = "mpelvic_ur_" + side;
    html += '<fieldset class="pelvic-lesion-card"><legend>' + (side === "right" ? "Right" : "Left") + ' Distal Ureter</legend><div class="form-grid">';
    html += pelvicSelect(prefix + "_visualisation","Visualisation",["Well visualised","Partially visualised","Poorly visualised","Not visualised"],"Non-visualisation is not normality.");
    html += pelvicSelect(prefix + "_dilatation","Dilatation",["None","Present","Suspected","Not assessed"],"Distal ureter calibre.");
    html += pelvicSelect(prefix + "_calculus","Calculus",["None seen","Present","Suspected","Not assessed"],"Distal ureter calculus status.");
    html += pelvicText(prefix + "_location","Location","Location of dilatation or calculus.",val(prefix + "_location"));
    html += pelvicNumber(prefix + "_size","Size","Measured calculus or dilatation size.",val(prefix + "_size"),unit);
    html += pelvicTextArea(prefix + "_other","Additional findings","Describe side-specific findings.",val(prefix + "_other"));
    html += '</div></fieldset>';
  });
  html += '</div>';

  html += '<div class="module-section"><h3 class="module-subtitle">Pelvic Cavity</h3><div class="form-grid">' +
    pelvicSelect("mpelvic_pc_fluid","Free fluid",["None seen","Trace","Mild","Moderate","Large","Not assessed"],"Free-fluid amount.") +
    pelvicSelect("mpelvic_pc_collections","Collections",["None seen","Present","Suspected","Not assessed"],"Pelvic collection status.") +
    pelvicSelect("mpelvic_pc_masses","Pelvic masses",["None seen","Present","Suspected","Not assessed"],"Pelvic mass status.") +
    pelvicText("mpelvic_pc_location","Location","Location of collection or mass.",val("mpelvic_pc_location")) +
    pelvicDimensionInputs("mpelvic_pc","Dimensions","Measure each dimension separately.",unit) +
    pelvicTextArea("mpelvic_pc_other","Additional description","Describe collection or mass appearance.",val("mpelvic_pc_other")) +
    '</div></div>';
  html += pelvicKidneysHtml();
  html += '<div class="module-section"><h3 class="module-subtitle">Additional Findings</h3>' +
    pelvicTextArea("mpelvic_add","Additional observations","Add observations not covered above.",val("mpelvic_add")) + '</div>';
  container.innerHTML = html;
  bindNumericMeasurementInputs(container);
  bindModuleInputs();
}

function getPelvicLinearValues(prefix) {
  var length = document.getElementById(prefix + "_length");
  var ap = document.getElementById(prefix + "_ap");
  var transverse = document.getElementById(prefix + "_transverse") ||
    (prefix === "mpelvic_p" ? document.getElementById(prefix + "_width") : null);
  return {
    length: length ? length.value : "",
    ap: ap ? ap.value : "",
    transverse: transverse ? transverse.value : ""
  };
}

function updatePelvicCalculatedVolumes() {
  var unit = getMeasurementUnit();
  var structures = [
    { prefix:"pelvic_u", output:"pelvic_u_vol_output", factor:0.523 },
    { prefix:"pelvic_ro", output:"pelvic_ro_vol_output", factor:0.523 },
    { prefix:"pelvic_lo", output:"pelvic_lo_vol_output", factor:0.523 },
    { prefix:"pelvic_adn_r", output:"pelvic_adn_r_vol_output", factor:0.523 },
    { prefix:"pelvic_adn_l", output:"pelvic_adn_l_vol_output", factor:0.523 },
    { prefix:"pelvic_rk", output:"pelvic_rk_vol_output", factor:0.523 },
    { prefix:"pelvic_lk", output:"pelvic_lk_vol_output", factor:0.523 },
    { prefix:"mpelvic_p", output:"mpelvic_p_vol_output", factor:0.523 }
  ];
  structures.forEach(function (item) {
    var values = getPelvicLinearValues(item.prefix);
    var volumeWidth = item.prefix === "pelvic_ro" || item.prefix === "pelvic_lo" ? values.ap : values.transverse;
    var volumeAp = item.prefix === "pelvic_ro" || item.prefix === "pelvic_lo" ? values.transverse : values.ap;
    var volume = calculateEllipsoidVolume(values.length, volumeWidth, volumeAp, unit, item.factor);
    var output = document.getElementById(item.output);
    if (output) output.textContent = volume == null ? "-" : formatCalculatedVolume(volume);
    var legacy = document.getElementById(item.prefix === "pelvic_u" ? "pelvic_u_size" :
      item.prefix === "pelvic_ro" ? "pelvic_ro_dim" :
      item.prefix === "pelvic_lo" ? "pelvic_lo_dim" : "mpelvic_p_dim");
    if (legacy) {
      var legacyDimensions = item.prefix === "pelvic_ro" || item.prefix === "pelvic_lo"
        ? [values.length, values.ap, values.transverse]
        : [values.length, values.transverse, values.ap];
      legacy.value = legacyDimensions.filter(function (value) { return value !== ""; }).join(" x ");
    }
  });
  updatePelvicRepeaterVolumes();
}

function updatePelvicRepeaterVolumes() {
  pelvicRepeaters.fibroids.forEach(function (fibroid, index) {
    var prefix = "pelvic_fibroid_" + index;
    var volume = calculateEllipsoidVolume(
      document.getElementById(prefix + "_length") && document.getElementById(prefix + "_length").value,
      document.getElementById(prefix + "_transverse") && document.getElementById(prefix + "_transverse").value,
      document.getElementById(prefix + "_ap") && document.getElementById(prefix + "_ap").value,
      getMeasurementUnit(), 0.523);
    var output = document.getElementById(prefix + "_volume");
    if (output) output.textContent = volume == null ? "-" : formatCalculatedVolume(volume);
  });
  ["right","left"].forEach(function (side) {
    var lesions = side === "right" ? pelvicRepeaters.rightOvarianLesions : pelvicRepeaters.leftOvarianLesions;
    lesions.forEach(function (lesion, index) {
      var prefix = "pelvic_" + side + "_lesion_" + index;
      var volume = calculateEllipsoidVolume(
        document.getElementById(prefix + "_length") && document.getElementById(prefix + "_length").value,
        document.getElementById(prefix + "_transverse") && document.getElementById(prefix + "_transverse").value,
        document.getElementById(prefix + "_ap") && document.getElementById(prefix + "_ap").value,
        getMeasurementUnit(), 0.523);
      var output = document.getElementById(prefix + "_volume");
      if (output) output.textContent = volume == null ? "-" : formatCalculatedVolume(volume);
    });
    var adnexalLesions = side === "right" ? pelvicRepeaters.rightAdnexalLesions : pelvicRepeaters.leftAdnexalLesions;
    adnexalLesions.forEach(function (lesion, index) {
      var prefix = "pelvic_" + side + "_adnexal_lesion_" + index;
      var volume = calculateEllipsoidVolume(
        document.getElementById(prefix + "_length") && document.getElementById(prefix + "_length").value,
        document.getElementById(prefix + "_transverse") && document.getElementById(prefix + "_transverse").value,
        document.getElementById(prefix + "_ap") && document.getElementById(prefix + "_ap").value,
        getMeasurementUnit(), 0.523);
      var output = document.getElementById(prefix + "_volume");
      if (output) output.textContent = volume == null ? "-" : formatCalculatedVolume(volume);
    });
  });
}

function bindPelvicRepeaterEvents() {
  document.querySelectorAll(".remove-pelvic-fibroid").forEach(function (button) {
    button.addEventListener("click", function () {
      pelvicRepeaters.fibroids.splice(parseInt(this.getAttribute("data-index"), 10), 1);
      renderFibroidRepeaters();
      if (typeof updatePreview === "function") updatePreview();
    });
  });
  document.querySelectorAll(".remove-ovarian-lesion").forEach(function (button) {
    button.addEventListener("click", function () {
      var side = this.getAttribute("data-side");
      var list = side === "right" ? pelvicRepeaters.rightOvarianLesions : pelvicRepeaters.leftOvarianLesions;
      list.splice(parseInt(this.getAttribute("data-index"), 10), 1);
      renderOvarianLesionRepeaters(side);
      if (typeof updatePreview === "function") updatePreview();
    });
  });
  document.querySelectorAll(".remove-adnexal-lesion").forEach(function (button) {
    button.addEventListener("click", function () {
      var list = this.getAttribute("data-side") === "right" ?
        pelvicRepeaters.rightAdnexalLesions : pelvicRepeaters.leftAdnexalLesions;
      list.splice(parseInt(this.getAttribute("data-index"), 10), 1);
      renderAdnexalLesionRepeaters(this.getAttribute("data-side"));
      if (typeof updatePreview === "function") updatePreview();
    });
  });
  document.querySelectorAll("#pelvicFibroids input, #pelvicFibroids select, #pelvicFibroids textarea, " +
    "#rightOvarianLesions input, #rightOvarianLesions select, #rightOvarianLesions textarea, " +
    "#leftOvarianLesions input, #leftOvarianLesions select, #leftOvarianLesions textarea, " +
    "#rightAdnexalLesions input, #rightAdnexalLesions select, #rightAdnexalLesions textarea, " +
    "#leftAdnexalLesions input, #leftAdnexalLesions select, #leftAdnexalLesions textarea").forEach(function (input) {
      input.addEventListener("input", function () {
        capturePelvicLinearMeasurement(this);
        updatePelvicRepeaterVolumes();
        if (typeof updatePreview === "function") updatePreview();
      });
      input.addEventListener("change", function () {
        capturePelvicLinearMeasurement(this);
        updatePelvicRepeaterVolumes();
        if (typeof updatePreview === "function") updatePreview();
      });
  });
}

function updatePelvicConditionalFields() {
  document.querySelectorAll(".pelvic-conditional").forEach(function (wrapper) {
    var control = document.getElementById(wrapper.getAttribute("data-show-for"));
    var values = (wrapper.getAttribute("data-show-values") || "").split(",");
    var show = control && values.indexOf(control.value) >= 0;
    wrapper.style.display = show ? "grid" : "none";
  });
}

function bindModuleInputs() {
  var inputs = document.querySelectorAll("#examModuleContainer input, #examModuleContainer select");
  inputs.forEach(function (inp) {
    inp.addEventListener("input", function () {
      capturePelvicLinearMeasurement(this);
      updatePelvicCalculatedVolumes();
      updatePelvicConditionalFields();
      if (typeof updatePreview === "function") updatePreview();
    });
    inp.addEventListener("change", function () {
      capturePelvicLinearMeasurement(this);
      updatePelvicCalculatedVolumes();
      updatePelvicConditionalFields();
      if (typeof updatePreview === "function") updatePreview();
    });
  });
  var addFibroid = document.getElementById("addPelvicFibroid");
  if (addFibroid) addFibroid.addEventListener("click", function () {
    pelvicRepeaters.fibroids.push({ length:"", ap:"", transverse:"", location:"", type:"", description:"" });
    renderFibroidRepeaters();
  });
  document.querySelectorAll(".add-ovarian-lesion").forEach(function (button) {
    button.addEventListener("click", function () {
      var side = this.getAttribute("data-side");
      var list = side === "right" ? pelvicRepeaters.rightOvarianLesions : pelvicRepeaters.leftOvarianLesions;
      list.push({ length:"", ap:"", transverse:"", location:"", description:"", type:"" });
      renderOvarianLesionRepeaters(side);
    });
  });
  document.querySelectorAll(".add-adnexal-lesion").forEach(function (button) {
    button.addEventListener("click", function () {
      var list = this.getAttribute("data-side") === "right" ?
        pelvicRepeaters.rightAdnexalLesions : pelvicRepeaters.leftAdnexalLesions;
      list.push({ length:"", ap:"", transverse:"", location:"", description:"", type:"" });
      renderAdnexalLesionRepeaters(this.getAttribute("data-side"));
    });
  });
  bindPelvicRepeaterEvents();
  updatePelvicCalculatedVolumes();
  updatePelvicConditionalFields();
  renderPelvicRepeaters();
}

function capturePelvicRepeaters() {
  pelvicRepeaters.fibroids.forEach(function (fibroid, index) {
    var prefix = "pelvic_fibroid_" + index;
    ["location","type","description","length","ap","transverse"].forEach(function (key) {
      var el = document.getElementById(prefix + "_" + key);
      if (el) {
        capturePelvicLinearMeasurement(el);
        fibroid[key] = el.value;
      }
    });
  });
  ["right","left"].forEach(function (side) {
    var list = side === "right" ? pelvicRepeaters.rightOvarianLesions : pelvicRepeaters.leftOvarianLesions;
    list.forEach(function (lesion, index) {
      var prefix = "pelvic_" + side + "_lesion_" + index;
      ["type","location","description","length","ap","transverse"].forEach(function (key) {
        var el = document.getElementById(prefix + "_" + key);
        if (el) {
          capturePelvicLinearMeasurement(el);
          lesion[key] = el.value;
        }
      });
    });
  });
  ["right","left"].forEach(function (side) {
    var list = side === "right" ? pelvicRepeaters.rightAdnexalLesions : pelvicRepeaters.leftAdnexalLesions;
    list.forEach(function (lesion, index) {
      var prefix = "pelvic_" + side + "_adnexal_lesion_" + index;
      ["type","location","description","length","ap","transverse"].forEach(function (key) {
        var el = document.getElementById(prefix + "_" + key);
        if (el) {
          capturePelvicLinearMeasurement(el);
          lesion[key] = el.value;
        }
      });
    });
  });
}

function collectPelvicInputs() {
  capturePelvicLinearMeasurements();
  capturePelvicRepeaters();
}

function pelvicVolumeText(prefix, factor) {
  var values = getPelvicLinearValues(prefix);
  var volumeWidth = prefix === "pelvic_ro" || prefix === "pelvic_lo" ? values.ap : values.transverse;
  var volumeAp = prefix === "pelvic_ro" || prefix === "pelvic_lo" ? values.transverse : values.ap;
  var volume = calculateEllipsoidVolume(values.length, volumeWidth, volumeAp, getMeasurementUnit(), factor);
  return volume == null ? "" : formatCalculatedVolume(volume);
}

function getPelvicKidneyData(prefix) {
  var length = val(prefix + "_length");
  var ap = val(prefix + "_ap");
  var transverse = val(prefix + "_transverse");
  return {
    "Visualisation": val(prefix + "_visualisation"),
    "Length": length,
    "AP Diameter": ap,
    "Transverse Diameter": transverse,
    "Dimensions": [length, ap, transverse].filter(function (value) { return value !== ""; }).join(" x "),
    "Volume": pelvicVolumeText(prefix, 0.523),
    "Echotexture": val(prefix + "_echo"),
    "Corticomedullary differentiation": val(prefix + "_cmd"),
    "Collecting system": val(prefix + "_collecting"),
    "Calculus": val(prefix + "_calculus"),
    "Cyst": val(prefix + "_cyst"),
    "Mass": val(prefix + "_mass"),
    "Other Findings": val(prefix + "_other")
  };
}

function getPelvicData() {
  collectPelvicInputs();
  var sex = (val("patientSex") || "").toLowerCase();

  if (sex === "male") {
    var maleRightKidney = getPelvicKidneyData("pelvic_rk");
    var maleLeftKidney = getPelvicKidneyData("pelvic_lk");
    return {
      isMale: true,
      linearMeasurements: Object.assign({}, pelvicCanonicalMeasurements),
      linearTextMeasurements: Object.assign({}, pelvicCanonicalTextMeasurements),
      bladder: {
        "Visualisation": val("mpelvic_b_visualisation"),
        "Distension": val("mpelvic_b_dist"),
        "Wall Thickness": val("mpelvic_b_wall_thickness"),
        "Wall Contour": val("mpelvic_b_wall_contour"),
        "Lumen / Content": val("mpelvic_b_lumen"),
        "Calculi": val("mpelvic_b_calculus"),
        "Masses": val("mpelvic_b_mass"),
        "Calculus details": [val("mpelvic_b_calculus_location"), val("mpelvic_b_calculus_size"), val("mpelvic_b_calculus_description")].filter(Boolean).join("; "),
        "Mass details": [val("mpelvic_b_mass_location"), val("mpelvic_b_mass_description")].filter(Boolean).join("; "),
        "Mass dimensions": pelvicDimensionText("mpelvic_b_mass"),
        "Calculated mass volume": pelvicDimensionVolume("mpelvic_b_mass"),
        measurementDimensions: {
          length: val("mpelvic_b_mass_length"),
          ap: val("mpelvic_b_mass_ap"),
          transverse: val("mpelvic_b_mass_transverse")
        },
        "Pre-Void Volume": val("mpelvic_b_prevoid"),
        "Post-Void Residual": val("mpelvic_b_pvr")
      },
      prostate: {
        "Visualisation": val("mpelvic_p_visualisation"),
        "Position": val("mpelvic_p_position"),
        "Length": val("mpelvic_p_length"),
        "Width": val("mpelvic_p_width"),
        "AP Diameter": val("mpelvic_p_ap"),
        "Dimensions": [val("mpelvic_p_length"), val("mpelvic_p_width"), val("mpelvic_p_ap")].filter(function (value) { return value !== ""; }).join(" x "),
        "Volume": pelvicVolumeText("mpelvic_p", 0.523),
        "Echotexture": val("mpelvic_p_echo"),
        "Capsule": val("mpelvic_p_capsule"),
        "Median Lobe Protrusion": val("mpelvic_p_median"),
        "Focal Lesions": val("mpelvic_p_lesion")
      },
      seminalVesicles: {
        "Right Seminal Vesicle": val("mpelvic_sv_right_other") || [
          val("mpelvic_sv_right_visualisation"), val("mpelvic_sv_right_appearance"),
          val("mpelvic_sv_right_symmetry"), val("mpelvic_sv_right_dilatation"),
          val("mpelvic_sv_right_cyst")
        ].filter(Boolean).join("; "),
        "Left Seminal Vesicle": val("mpelvic_sv_left_other") || [
          val("mpelvic_sv_left_visualisation"), val("mpelvic_sv_left_appearance"),
          val("mpelvic_sv_left_symmetry"), val("mpelvic_sv_left_dilatation"),
          val("mpelvic_sv_left_cyst")
        ].filter(Boolean).join("; "),
        "Right Distal Ureter": [
          val("mpelvic_ur_right_visualisation"), val("mpelvic_ur_right_dilatation"),
          val("mpelvic_ur_right_calculus"), val("mpelvic_ur_right_other")
        ].filter(Boolean).join("; "),
        "Left Distal Ureter": [
          val("mpelvic_ur_left_visualisation"), val("mpelvic_ur_left_dilatation"),
          val("mpelvic_ur_left_calculus"), val("mpelvic_ur_left_other")
        ].filter(Boolean).join("; "),
        "Rectovesical Pouch": val("mpelvic_pc_fluid"),
        "Rectovesical Pouch dimensions": pelvicDimensionText("mpelvic_pc"),
        "Calculated Rectovesical Pouch volume": pelvicDimensionVolume("mpelvic_pc"),
        rectovesicalPouchMeasurements: {
          length: val("mpelvic_pc_length"),
          ap: val("mpelvic_pc_ap"),
          transverse: val("mpelvic_pc_transverse")
        }
      },
      rightKidney: maleRightKidney,
      leftKidney: maleLeftKidney,
      additional: val("mpelvic_add")
    };
  } else {
    var femaleRightKidney = getPelvicKidneyData("pelvic_rk");
    var femaleLeftKidney = getPelvicKidneyData("pelvic_lk");
    return {
      isMale: false,
      linearMeasurements: Object.assign({}, pelvicCanonicalMeasurements),
      linearTextMeasurements: Object.assign({}, pelvicCanonicalTextMeasurements),
      uterus: {
        "Visualisation": val("pelvic_u_visualisation"),
        "Position": val("pelvic_u_pos"),
        "Length": val("pelvic_u_length"),
        "AP Diameter": val("pelvic_u_ap"),
        "Transverse Diameter": val("pelvic_u_transverse"),
        "Volume": pelvicVolumeText("pelvic_u", 0.523),
        "Shape": val("pelvic_u_shape"),
        "Myometrium": val("pelvic_u_myo"),
        "Endometrial Thickness": val("pelvic_u_endo"),
        "Other Findings": val("pelvic_u_other")
      },
      endometrium: {
        "Menstrual Status": val("pelvic_em_status"),
        "Visualisation": val("pelvic_em_visualisation"),
        "Thickness": val("pelvic_em_thickness"),
        "Length": val("pelvic_em_length"),
        "Transverse Diameter": val("pelvic_em_transverse"),
        "Appearance": val("pelvic_em_appearance"),
        "Other Findings": val("pelvic_em_other")
      },
      cervix: {
        "Visualisation": val("pelvic_cx_visualisation"),
        "Length": val("pelvic_cx_length"),
        "AP Diameter": val("pelvic_cx_ap"),
        "Echotexture / Canal": val("pelvic_cx_echo"),
        "Other Findings": val("pelvic_cx_other")
      },
      rightOvary: {
        "Visualisation": val("pelvic_ro_visualisation"),
        "Position": val("pelvic_ro_position"),
        "Length": val("pelvic_ro_length"),
        "AP Diameter": val("pelvic_ro_ap"),
        "Transverse Diameter": val("pelvic_ro_transverse"),
        "Dimensions": [val("pelvic_ro_length"), val("pelvic_ro_ap"), val("pelvic_ro_transverse")].filter(function (value) { return value !== ""; }).join(" x "),
        "Volume": pelvicVolumeText("pelvic_ro", 0.523),
        "Appearance": val("pelvic_ro_app"),
        "Other": val("pelvic_ro_other")
      },
      leftOvary: {
        "Visualisation": val("pelvic_lo_visualisation"),
        "Position": val("pelvic_lo_position"),
        "Length": val("pelvic_lo_length"),
        "AP Diameter": val("pelvic_lo_ap"),
        "Transverse Diameter": val("pelvic_lo_transverse"),
        "Dimensions": [val("pelvic_lo_length"), val("pelvic_lo_ap"), val("pelvic_lo_transverse")].filter(function (value) { return value !== ""; }).join(" x "),
        "Volume": pelvicVolumeText("pelvic_lo", 0.523),
        "Appearance": val("pelvic_lo_app"),
        "Other": val("pelvic_lo_other")
      },
      adnexa: {
        "Right Adnexa": val("pelvic_adn_r"),
        "Left Adnexa": val("pelvic_adn_l")
      },
      rightAdnexa: {
        "Visualisation": val("pelvic_adn_r_visualisation"),
        "Appearance": val("pelvic_adn_r_appearance"),
        "Adnexal mass": val("pelvic_adn_r_mass"),
        "Hydrosalpinx": val("pelvic_adn_r_hydrosalpinx"),
        "Free fluid / ectopic signs": val("pelvic_adn_r_free_fluid"),
        "Additional observations": val("pelvic_adn_r"),
        "Length": val("pelvic_adn_r_length"),
        "AP Diameter": val("pelvic_adn_r_ap"),
        "Transverse Diameter": val("pelvic_adn_r_transverse"),
        "Dimensions": [val("pelvic_adn_r_length"), val("pelvic_adn_r_ap"), val("pelvic_adn_r_transverse")].filter(Boolean).join(" x "),
        "Volume": pelvicVolumeText("pelvic_adn_r", 0.523)
      },
      leftAdnexa: {
        "Visualisation": val("pelvic_adn_l_visualisation"),
        "Appearance": val("pelvic_adn_l_appearance"),
        "Adnexal mass": val("pelvic_adn_l_mass"),
        "Hydrosalpinx": val("pelvic_adn_l_hydrosalpinx"),
        "Free fluid / ectopic signs": val("pelvic_adn_l_free_fluid"),
        "Additional observations": val("pelvic_adn_l"),
        "Length": val("pelvic_adn_l_length"),
        "AP Diameter": val("pelvic_adn_l_ap"),
        "Transverse Diameter": val("pelvic_adn_l_transverse"),
        "Dimensions": [val("pelvic_adn_l_length"), val("pelvic_adn_l_ap"), val("pelvic_adn_l_transverse")].filter(Boolean).join(" x "),
        "Volume": pelvicVolumeText("pelvic_adn_l", 0.523)
      },
      bladder: {
        "Visualisation": val("pelvic_b_visualisation"),
        "Distension": val("pelvic_b_dist"),
        "Wall Thickness": val("pelvic_b_wall_thickness"),
        "Wall Contour": val("pelvic_b_wall_contour"),
        "Lumen": val("pelvic_b_lumen"),
        "Calculi": val("pelvic_b_calculus"),
        "Masses": val("pelvic_b_mass"),
        "Calculus details": [val("pelvic_b_calculus_location"), val("pelvic_b_calculus_size"), val("pelvic_b_calculus_description")].filter(Boolean).join("; "),
        "Mass details": [val("pelvic_b_mass_location"), val("pelvic_b_mass_description")].filter(Boolean).join("; "),
        "Mass dimensions": pelvicDimensionText("pelvic_b_mass"),
        "Calculated mass volume": pelvicDimensionVolume("pelvic_b_mass"),
        measurementDimensions: {
          length: val("pelvic_b_mass_length"),
          ap: val("pelvic_b_mass_ap"),
          transverse: val("pelvic_b_mass_transverse")
        },
        "Pre-Void Volume": val("pelvic_b_prevoid"),
        "Post-Void Residual": val("pelvic_b_pvr")
      },
      pod: {
        "Free Fluid": val("pelvic_pod_fluid"),
        "Fluid Depth": val("pelvic_pod_depth"),
        "Appearance": val("pelvic_pod_appearance")
      },
      rightKidney: femaleRightKidney,
      leftKidney: femaleLeftKidney,
      fibroids: JSON.parse(JSON.stringify(pelvicRepeaters.fibroids)),
      rightOvarianLesions: JSON.parse(JSON.stringify(pelvicRepeaters.rightOvarianLesions)),
      leftOvarianLesions: JSON.parse(JSON.stringify(pelvicRepeaters.leftOvarianLesions)),
      rightAdnexalLesions: JSON.parse(JSON.stringify(pelvicRepeaters.rightAdnexalLesions)),
      leftAdnexalLesions: JSON.parse(JSON.stringify(pelvicRepeaters.leftAdnexalLesions)),
      additional: val("pelvic_add")
    };
  }
}

function getPelvicReportSections() {
  var data = getPelvicData();
  var sections = [];
  function addSection(title, fields) {
    var rows = [];
    if (fields) {
      var hasLinearDimensions = Object.keys(fields).some(function (label) {
        return /^(?:length|ap diameter|transverse diameter|width)$/i.test(label) &&
          fields[label] != null && String(fields[label]).trim() !== "";
      });
      for (var label in fields) {
        var value = fields[label];
        if (value && typeof value === "object" && !Array.isArray(value)) continue;
        if (hasLinearDimensions && label.toLowerCase() === "dimensions") continue;
        if (value != null && String(value).trim()) {
          var reportLabel = /^(?:length|ap diameter|transverse diameter|width|thickness|fluid depth)$/i.test(label) ?
            label + " (" + LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation + ")" : label;
          rows.push([reportLabel, String(value)]);
        }
      }
    }
    if (rows.length) sections.push({ title: title, rows: rows });
  }

  if (data.isMale) {
    addSection("Urinary Bladder", data.bladder);
    addSection("Prostate Gland", data.prostate);
    addSection("Seminal Vesicles & Space", data.seminalVesicles);
    addSection("Right Kidney", data.rightKidney);
    addSection("Left Kidney", data.leftKidney);
  } else {
    addSection("Uterus", data.uterus);
    addSection("Endometrium", data.endometrium);
    addSection("Cervix", data.cervix);
    addSection("Right Ovary", data.rightOvary);
    addSection("Left Ovary", data.leftOvary);
    addSection("Right Adnexa", data.rightAdnexa);
    addSection("Left Adnexa", data.leftAdnexa);
    addSection("Urinary Bladder Assessment", data.bladder);
    addSection("Pouch of Douglas", data.pod);
    addSection("Right Kidney", data.rightKidney);
    addSection("Left Kidney", data.leftKidney);
    if (data.fibroids) data.fibroids.forEach(function (fibroid, index) {
      if (!fibroid.type && !fibroid.location && !fibroid.length && !fibroid.ap && !fibroid.transverse) return;
      var rows = [];
      if (fibroid.location) rows.push(["Location", fibroid.location]);
      if (fibroid.type) rows.push(["Type", fibroid.type]);
      var formatted = formatThreeDimensions(fibroid.length, fibroid.ap, fibroid.transverse, getMeasurementUnit());
      if (formatted) rows.push(["Dimensions", formatted]);
      var volume = calculateEllipsoidVolume(fibroid.length, fibroid.transverse, fibroid.ap, getMeasurementUnit(), 0.523);
      if (volume != null) rows.push(["Calculated volume", formatCalculatedVolume(volume)]);
      if (fibroid.description) rows.push(["Description", fibroid.description]);
      if (rows.length) sections.push({ title:"Fibroid " + (index + 1), rows:rows });
    });
    ["rightOvarianLesions","leftOvarianLesions","rightAdnexalLesions","leftAdnexalLesions"].forEach(function (key) {
      var isAdnexalLesion = key.indexOf("Adnexal") >= 0;
      var sideLabel = key.indexOf("right") === 0 ? "Right" : "Left";
      var lesionLabel = isAdnexalLesion ? "adnexal lesion" : "ovarian lesion";
      if (data[key]) data[key].forEach(function (lesion, index) {
        if (!lesion.type && !lesion.location && !lesion.length && !lesion.ap && !lesion.transverse) return;
        var rows = [];
        if (lesion.type) rows.push(["Lesion type", lesion.type]);
        if (lesion.location) rows.push(["Location", lesion.location]);
        var formatted = formatThreeDimensions(lesion.length, lesion.ap, lesion.transverse, getMeasurementUnit());
        if (formatted) rows.push(["Dimensions", formatted]);
        var volume = calculateEllipsoidVolume(lesion.length, lesion.transverse, lesion.ap, getMeasurementUnit(), 0.523);
        if (volume != null) rows.push(["Calculated volume", formatCalculatedVolume(volume)]);
        if (lesion.description) rows.push(["Description", lesion.description]);
        if (rows.length) sections.push({ title:sideLabel + " " + lesionLabel + " " + (index + 1), rows:rows });
      });
    });
  }
  if (data.additional) addSection("Additional Pelvic Observations", { Findings: data.additional });
  return sections;
}

function pelvicLegacyLinearValue(value) {
  if (value == null || String(value).trim() === "") return value;
  var canonicalText = canonicalizeLinearText(value, getMeasurementUnit(), false);
  var match = canonicalText.match(/(?:\d+(?:\.\d*)?|\.\d+)/);
  return match ? String(linearFromMillimetres(match[0], getMeasurementUnit())) : value;
}

function pelvicLegacyDimensionValues(value) {
  if (value == null || String(value).trim() === "") return [];
  var match = String(value).match(/(?:\d+(?:\.\d*)?|\.\d+)\s*(?:mm|cm|in)?\s*[x×,]\s*(?:\d+(?:\.\d*)?|\.\d+)(?:\s*(?:mm|cm|in))?(?:\s*[x×,]\s*(?:\d+(?:\.\d*)?|\.\d+)(?:\s*(?:mm|cm|in))?)?/i);
  if (!match) return [];
  var canonicalText = canonicalizeLinearText(match[0], getMeasurementUnit(), false);
  var values = canonicalText.match(/(?:\d+(?:\.\d*)?|\.\d+)/g) || [];
  return values.slice(0, 3).map(function (number) {
    return String(linearFromMillimetres(number, getMeasurementUnit()));
  });
}

function setPelvicData(data) {
  if (!data) return;
  var container = document.getElementById("examModuleContainer");
  if (!container) return;
  pelvicCanonicalMeasurements = Object.assign({}, data.linearMeasurements || {});
  pelvicCanonicalTextMeasurements = Object.assign({}, data.linearTextMeasurements || {});
  pelvicRepeaters = {
    fibroids: Array.isArray(data.fibroids) ? JSON.parse(JSON.stringify(data.fibroids)) : [],
    rightOvarianLesions: Array.isArray(data.rightOvarianLesions) ? JSON.parse(JSON.stringify(data.rightOvarianLesions)) : [],
    leftOvarianLesions: Array.isArray(data.leftOvarianLesions) ? JSON.parse(JSON.stringify(data.leftOvarianLesions)) : [],
    rightAdnexalLesions: Array.isArray(data.rightAdnexalLesions) ? JSON.parse(JSON.stringify(data.rightAdnexalLesions)) : [],
    leftAdnexalLesions: Array.isArray(data.leftAdnexalLesions) ? JSON.parse(JSON.stringify(data.leftAdnexalLesions)) : []
  };
  container.querySelectorAll("input, textarea").forEach(function (field) {
    field.value = "";
    field.removeAttribute("data-canonical-value");
    field.removeAttribute("data-canonical-linear-text");
    field.removeAttribute("data-rendered-value");
  });
  container.querySelectorAll("select").forEach(function (field) { field.selectedIndex = 0; });
  renderPelvicModule(container);

  var fields = data.isMale ? {
    mpelvic_b_visualisation: data.bladder && data.bladder.Visualisation,
    mpelvic_b_wall_thickness: data.bladder && data.bladder["Wall Thickness"],
    mpelvic_b_wall_contour: data.bladder && data.bladder["Wall Contour"],
    mpelvic_b_calculus: data.bladder && data.bladder.Calculi,
    mpelvic_b_mass: data.bladder && data.bladder.Masses,
    mpelvic_b_mass_length: data.bladder && data.bladder.measurementDimensions && data.bladder.measurementDimensions.length,
    mpelvic_b_mass_ap: data.bladder && data.bladder.measurementDimensions && data.bladder.measurementDimensions.ap,
    mpelvic_b_mass_transverse: data.bladder && data.bladder.measurementDimensions && data.bladder.measurementDimensions.transverse,
    mpelvic_b_prevoid: data.bladder && data.bladder["Pre-Void Volume"],
    mpelvic_b_dist: data.bladder && data.bladder.Distension,
    mpelvic_b_wall: data.bladder && data.bladder["Wall Thickness"],
    mpelvic_b_lumen: data.bladder && data.bladder["Lumen / Content"],
    mpelvic_b_prevol: data.bladder && data.bladder["Pre-Void Volume"],
    mpelvic_b_pvr: data.bladder && data.bladder["Post-Void Residual"],
    mpelvic_p_visualisation: data.prostate && data.prostate.Visualisation,
    mpelvic_p_position: data.prostate && data.prostate.Position,
    mpelvic_p_length: data.prostate && data.prostate.Length,
    mpelvic_p_width: data.prostate && data.prostate.Width,
    mpelvic_p_ap: data.prostate && data.prostate["AP Diameter"],
    mpelvic_p_dim: data.prostate && data.prostate.Dimensions,
    mpelvic_p_vol: data.prostate && data.prostate.Volume,
    mpelvic_p_echo: data.prostate && data.prostate.Echotexture,
    mpelvic_p_capsule: data.prostate && data.prostate.Capsule,
    mpelvic_p_median: data.prostate && data.prostate["Median Lobe Protrusion"],
    mpelvic_p_lesion: data.prostate && data.prostate["Focal Lesions"],
    mpelvic_sv_r: data.seminalVesicles && (data.seminalVesicles["Right Seminal Vesicle"] || data.seminalVesicles["Seminal Vesicles"]),
    mpelvic_sv_l: data.seminalVesicles && data.seminalVesicles["Left Seminal Vesicle"],
    mpelvic_ur_r: data.seminalVesicles && data.seminalVesicles["Right Distal Ureter"],
    mpelvic_ur_l: data.seminalVesicles && data.seminalVesicles["Left Distal Ureter"],
    mpelvic_rvp: data.seminalVesicles && data.seminalVesicles["Rectovesical Pouch"],
    mpelvic_pc_length: data.seminalVesicles && data.seminalVesicles.rectovesicalPouchMeasurements && data.seminalVesicles.rectovesicalPouchMeasurements.length,
    mpelvic_pc_ap: data.seminalVesicles && data.seminalVesicles.rectovesicalPouchMeasurements && data.seminalVesicles.rectovesicalPouchMeasurements.ap,
    mpelvic_pc_transverse: data.seminalVesicles && data.seminalVesicles.rectovesicalPouchMeasurements && data.seminalVesicles.rectovesicalPouchMeasurements.transverse,
    pelvic_rk_visualisation: data.rightKidney && data.rightKidney.Visualisation,
    pelvic_rk_length: data.rightKidney && data.rightKidney.Length,
    pelvic_rk_ap: data.rightKidney && data.rightKidney["AP Diameter"],
    pelvic_rk_transverse: data.rightKidney && data.rightKidney["Transverse Diameter"],
    pelvic_rk_echo: data.rightKidney && data.rightKidney.Echotexture,
    pelvic_rk_cmd: data.rightKidney && data.rightKidney["Corticomedullary differentiation"],
    pelvic_rk_collecting: data.rightKidney && data.rightKidney["Collecting system"],
    pelvic_rk_calculus: data.rightKidney && data.rightKidney.Calculus,
    pelvic_rk_cyst: data.rightKidney && data.rightKidney.Cyst,
    pelvic_rk_mass: data.rightKidney && data.rightKidney.Mass,
    pelvic_rk_other: data.rightKidney && data.rightKidney["Other Findings"],
    pelvic_lk_visualisation: data.leftKidney && data.leftKidney.Visualisation,
    pelvic_lk_length: data.leftKidney && data.leftKidney.Length,
    pelvic_lk_ap: data.leftKidney && data.leftKidney["AP Diameter"],
    pelvic_lk_transverse: data.leftKidney && data.leftKidney["Transverse Diameter"],
    pelvic_lk_echo: data.leftKidney && data.leftKidney.Echotexture,
    pelvic_lk_cmd: data.leftKidney && data.leftKidney["Corticomedullary differentiation"],
    pelvic_lk_collecting: data.leftKidney && data.leftKidney["Collecting system"],
    pelvic_lk_calculus: data.leftKidney && data.leftKidney.Calculus,
    pelvic_lk_cyst: data.leftKidney && data.leftKidney.Cyst,
    pelvic_lk_mass: data.leftKidney && data.leftKidney.Mass,
    pelvic_lk_other: data.leftKidney && data.leftKidney["Other Findings"],
    mpelvic_add: data.additional
  } : {
    pelvic_u_visualisation: data.uterus && data.uterus.Visualisation,
    pelvic_u_pos: data.uterus && data.uterus.Position,
    pelvic_u_length: data.uterus && data.uterus.Length,
    pelvic_u_ap: data.uterus && data.uterus["AP Diameter"],
    pelvic_u_transverse: data.uterus && data.uterus["Transverse Diameter"],
    pelvic_u_size: data.uterus && data.uterus.Size,
    pelvic_u_vol: data.uterus && data.uterus.Volume,
    pelvic_u_shape: data.uterus && data.uterus.Shape,
    pelvic_u_myo: data.uterus && data.uterus.Myometrium,
    pelvic_u_endo: data.uterus && data.uterus["Endometrial Thickness"],
    pelvic_u_other: data.uterus && data.uterus["Other Findings"],
    pelvic_em_status: data.endometrium && data.endometrium["Menstrual Status"],
    pelvic_em_visualisation: data.endometrium && data.endometrium.Visualisation,
    pelvic_em_thickness: data.endometrium && data.endometrium.Thickness,
    pelvic_em_length: data.endometrium && data.endometrium.Length,
    pelvic_em_transverse: data.endometrium && data.endometrium["Transverse Diameter"],
    pelvic_em_appearance: data.endometrium && data.endometrium.Appearance,
    pelvic_em_other: data.endometrium && data.endometrium["Other Findings"],
    pelvic_cx_visualisation: data.cervix && data.cervix.Visualisation,
    pelvic_cx_length: data.cervix && data.cervix.Length,
    pelvic_cx_ap: data.cervix && data.cervix["AP Diameter"],
    pelvic_cx_echo: data.cervix && data.cervix["Echotexture / Canal"],
    pelvic_cx_other: data.cervix && data.cervix["Other Findings"],
    pelvic_ro_visualisation: data.rightOvary && data.rightOvary.Visualisation,
    pelvic_ro_position: data.rightOvary && data.rightOvary.Position,
    pelvic_ro_length: data.rightOvary && data.rightOvary.Length,
    pelvic_ro_ap: data.rightOvary && data.rightOvary["AP Diameter"],
    pelvic_ro_transverse: data.rightOvary && data.rightOvary["Transverse Diameter"],
    pelvic_ro_dim: data.rightOvary && data.rightOvary.Dimensions,
    pelvic_ro_vol: data.rightOvary && data.rightOvary.Volume,
    pelvic_ro_app: data.rightOvary && data.rightOvary.Appearance,
    pelvic_ro_other: data.rightOvary && data.rightOvary.Other,
    pelvic_lo_visualisation: data.leftOvary && data.leftOvary.Visualisation,
    pelvic_lo_position: data.leftOvary && data.leftOvary.Position,
    pelvic_lo_length: data.leftOvary && data.leftOvary.Length,
    pelvic_lo_ap: data.leftOvary && data.leftOvary["AP Diameter"],
    pelvic_lo_transverse: data.leftOvary && data.leftOvary["Transverse Diameter"],
    pelvic_lo_dim: data.leftOvary && data.leftOvary.Dimensions,
    pelvic_lo_vol: data.leftOvary && data.leftOvary.Volume,
    pelvic_lo_app: data.leftOvary && data.leftOvary.Appearance,
    pelvic_lo_other: data.leftOvary && data.leftOvary.Other,
    pelvic_adn_r_visualisation: data.rightAdnexa && data.rightAdnexa.Visualisation,
    pelvic_adn_r_appearance: data.rightAdnexa && data.rightAdnexa.Appearance,
    pelvic_adn_r_mass: data.rightAdnexa && data.rightAdnexa["Adnexal mass"],
    pelvic_adn_r_hydrosalpinx: data.rightAdnexa && data.rightAdnexa.Hydrosalpinx,
    pelvic_adn_r_free_fluid: data.rightAdnexa && data.rightAdnexa["Free fluid / ectopic signs"],
    pelvic_adn_r: (data.rightAdnexa && data.rightAdnexa["Additional observations"]) ||
      (data.adnexa && data.adnexa["Right Adnexa"]),
    pelvic_adn_r_length: data.rightAdnexa && data.rightAdnexa.Length,
    pelvic_adn_r_ap: data.rightAdnexa && data.rightAdnexa["AP Diameter"],
    pelvic_adn_r_transverse: data.rightAdnexa && data.rightAdnexa["Transverse Diameter"],
    pelvic_adn_l_visualisation: data.leftAdnexa && data.leftAdnexa.Visualisation,
    pelvic_adn_l_appearance: data.leftAdnexa && data.leftAdnexa.Appearance,
    pelvic_adn_l_mass: data.leftAdnexa && data.leftAdnexa["Adnexal mass"],
    pelvic_adn_l_hydrosalpinx: data.leftAdnexa && data.leftAdnexa.Hydrosalpinx,
    pelvic_adn_l_free_fluid: data.leftAdnexa && data.leftAdnexa["Free fluid / ectopic signs"],
    pelvic_adn_l: (data.leftAdnexa && data.leftAdnexa["Additional observations"]) ||
      (data.adnexa && data.adnexa["Left Adnexa"]),
    pelvic_adn_l_length: data.leftAdnexa && data.leftAdnexa.Length,
    pelvic_adn_l_ap: data.leftAdnexa && data.leftAdnexa["AP Diameter"],
    pelvic_adn_l_transverse: data.leftAdnexa && data.leftAdnexa["Transverse Diameter"],
    pelvic_b_dist: data.bladder && data.bladder.Distension,
    pelvic_b_wall: data.bladder && data.bladder["Wall Thickness"],
    pelvic_b_lumen: data.bladder && data.bladder.Lumen,
    pelvic_b_mass_length: data.bladder && data.bladder.measurementDimensions && data.bladder.measurementDimensions.length,
    pelvic_b_mass_ap: data.bladder && data.bladder.measurementDimensions && data.bladder.measurementDimensions.ap,
    pelvic_b_mass_transverse: data.bladder && data.bladder.measurementDimensions && data.bladder.measurementDimensions.transverse,
    pelvic_b_pvr: data.bladder && data.bladder["Post-Void Residual"],
    pelvic_pod_fluid: data.pod && data.pod["Free Fluid"],
    pelvic_pod_depth: data.pod && data.pod["Fluid Depth"],
    pelvic_rk_visualisation: data.rightKidney && data.rightKidney.Visualisation,
    pelvic_rk_length: data.rightKidney && data.rightKidney.Length,
    pelvic_rk_ap: data.rightKidney && data.rightKidney["AP Diameter"],
    pelvic_rk_transverse: data.rightKidney && data.rightKidney["Transverse Diameter"],
    pelvic_rk_echo: data.rightKidney && data.rightKidney.Echotexture,
    pelvic_rk_cmd: data.rightKidney && data.rightKidney["Corticomedullary differentiation"],
    pelvic_rk_collecting: data.rightKidney && data.rightKidney["Collecting system"],
    pelvic_rk_calculus: data.rightKidney && data.rightKidney.Calculus,
    pelvic_rk_cyst: data.rightKidney && data.rightKidney.Cyst,
    pelvic_rk_mass: data.rightKidney && data.rightKidney.Mass,
    pelvic_rk_other: data.rightKidney && data.rightKidney["Other Findings"],
    pelvic_lk_visualisation: data.leftKidney && data.leftKidney.Visualisation,
    pelvic_lk_length: data.leftKidney && data.leftKidney.Length,
    pelvic_lk_ap: data.leftKidney && data.leftKidney["AP Diameter"],
    pelvic_lk_transverse: data.leftKidney && data.leftKidney["Transverse Diameter"],
    pelvic_lk_echo: data.leftKidney && data.leftKidney.Echotexture,
    pelvic_lk_cmd: data.leftKidney && data.leftKidney["Corticomedullary differentiation"],
    pelvic_lk_collecting: data.leftKidney && data.leftKidney["Collecting system"],
    pelvic_lk_calculus: data.leftKidney && data.leftKidney.Calculus,
    pelvic_lk_cyst: data.leftKidney && data.leftKidney.Cyst,
    pelvic_lk_mass: data.leftKidney && data.leftKidney.Mass,
    pelvic_lk_other: data.leftKidney && data.leftKidney["Other Findings"],
    pelvic_add: data.additional
  };
  [
    { prefix: data.isMale ? "mpelvic_b_mass" : "pelvic_b_mass", values: data.bladder && data.bladder.measurementDimensions,
      legacy: data.bladder && (data.bladder["Mass dimensions"] || data.bladder["Mass details"]) },
    { prefix: "mpelvic_pc", values: data.seminalVesicles && data.seminalVesicles.rectovesicalPouchMeasurements,
      legacy: data.seminalVesicles && data.seminalVesicles["Rectovesical Pouch dimensions"] }
  ].forEach(function (item) {
    var dimensionValues = item.values || {};
    var parsed = pelvicLegacyDimensionValues(item.legacy);
    ["length", "ap", "transverse"].forEach(function (axis, index) {
      var id = item.prefix + "_" + axis;
      var value = dimensionValues[axis];
      if (value == null || String(value).trim() === "") value = parsed[index];
      if ((value == null || String(value).trim() === "") &&
          Object.prototype.hasOwnProperty.call(pelvicCanonicalMeasurements, id)) {
        value = linearFromMillimetres(pelvicCanonicalMeasurements[id], getMeasurementUnit());
      }
      if (value != null && String(value).trim() !== "") fields[id] = value;
    });
  });
  if (!data.isMale && fields.pelvic_u_endo != null &&
      !Object.prototype.hasOwnProperty.call(pelvicCanonicalMeasurements, "pelvic_u_endo")) {
    fields.pelvic_u_endo = pelvicLegacyLinearValue(fields.pelvic_u_endo);
  }
  for (var id in fields) {
    var field = document.getElementById(id);
    if (!field) continue;
    if (field.hasAttribute("data-linear-measurement")) {
      var canonical = Object.prototype.hasOwnProperty.call(pelvicCanonicalMeasurements, id) ?
        pelvicCanonicalMeasurements[id] :
        (fields[id] == null || String(fields[id]).trim() === "" ? "" :
          canonicalLinearValue(fields[id], getMeasurementUnit()));
      pelvicCanonicalMeasurements[id] = canonical;
      field.value = canonical === "" ? "" : formatLinearNumber(canonical, getMeasurementUnit());
      field.setAttribute("data-canonical-value", canonical);
      field.setAttribute("data-rendered-value", field.value);
    } else if (field.hasAttribute("data-linear-text")) {
      var canonicalText = Object.prototype.hasOwnProperty.call(pelvicCanonicalTextMeasurements, id) ?
        pelvicCanonicalTextMeasurements[id] :
        (fields[id] == null || String(fields[id]).trim() === "" ? "" :
          canonicalizeLinearText(fields[id], getMeasurementUnit(), false));
      pelvicCanonicalTextMeasurements[id] = canonicalText;
      field.value = canonicalText === "" ? "" : displayCanonicalLinearText(canonicalText, getMeasurementUnit());
      field.setAttribute("data-canonical-linear-text", canonicalText);
      field.setAttribute("data-rendered-value", field.value);
    } else if (fields[id] != null) {
      field.value = fields[id];
    }
  }
  renderPelvicRepeaters();
  updatePelvicCalculatedVolumes();
  updatePelvicConditionalFields();
}

function getStructuredPelvicFindings() {
  var sex = (val("patientSex") || "").toLowerCase();
  var sections = getPelvicReportSections();
  var lines = [];
  sections.forEach(function (section) {
    lines.push(section.title + ":");
    section.rows.forEach(function (row) {
      lines.push("  " + row[0] + ": " + row[1]);
    });
  });
  return lines.join("\n");
}