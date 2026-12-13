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

function resetPelvicState() {
  pelvicCanonicalMeasurements = {};
  pelvicRepeaters = {
    fibroids: [],
    rightOvarianLesions: [],
    leftOvarianLesions: [],
    rightAdnexalLesions: [],
    leftAdnexalLesions: []
  };
}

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
  var linear = !!LINEAR_MEASUREMENT_UNITS[suffix];
  var selectedUnit = getMeasurementUnit();
  var canonical = Object.prototype.hasOwnProperty.call(pelvicCanonicalMeasurements, id) ?
    pelvicCanonicalMeasurements[id] : (linear && value != null && String(value).trim() !== "" ?
      canonicalLinearValue(value, suffix) : null);
  var shownValue = linear && canonical != null ? formatLinearNumber(canonical, selectedUnit) :
    (value == null ? "" : value);
  var shownUnit = linear ? LINEAR_MEASUREMENT_UNITS[selectedUnit].abbreviation : suffix;
  return '<div class="form-field pelvic-field"><label for="' + id + '">' + escapeHtml(label) +
    (tooltip ? pelvicTooltip(tooltip) : "") + '</label><input type="number" min="0" step="any" inputmode="decimal" data-numeric-only="true" id="' + id + '" value="' +
    escapeHtml(shownValue) + '"' + (linear ? ' data-linear-measurement="true" data-linear-source-unit="' + escapeHtml(suffix) +
      '" data-linear-unit="' + escapeHtml(selectedUnit) + '"' : "") +
    (shownUnit ? ' aria-describedby="' + id + '-unit"' : "") + ' />' +
    (shownUnit ? '<span id="' + id + '-unit" class="pelvic-unit-hint">' + escapeHtml(shownUnit) + '</span>' : "") + '</div>';
}

function capturePelvicLinearMeasurements(container) {
  container = container || document.getElementById("examModuleContainer");
  if (!container) return;
  container.querySelectorAll("input[data-linear-measurement]").forEach(function (input) {
    if (input.value.trim() === "") {
      delete pelvicCanonicalMeasurements[input.id];
      return;
    }
    pelvicCanonicalMeasurements[input.id] = canonicalLinearValue(input.value, getMeasurementUnit());
  });
}

function pelvicLegacyDimensions(value) {
  var text = String(value == null ? "" : value);
  var matches = text.match(/\d+(?:[.,]\d+)?/g) || [];
  var sourceUnit = /\b(?:in|inch|inches)\b/i.test(text) ? "in" :
    (/\bcm\b/i.test(text) ? "cm" : (/\bmm\b/i.test(text) ? "mm" : getMeasurementUnit()));
  var values = matches.slice(0, 3).map(function (item) {
    var canonical = canonicalLinearValue(item.replace(",", "."), sourceUnit);
    return canonical === "" ? "" : formatLinearNumber(canonical, getMeasurementUnit());
  });
  return {
    length: values[0] || "",
    ap: values.length > 2 ? values[2] : "",
    transverse: values.length > 1 ? values[1] : ""
  };
}

function pelvicText(id, label, tooltip, value, placeholder) {
  return '<div class="form-field pelvic-field"><label for="' + id + '">' + escapeHtml(label) +
    (tooltip ? pelvicTooltip(tooltip) : "") + '</label><input type="text" id="' + id + '" value="' +
    escapeHtml(value == null ? "" : value) + '"' + (placeholder ? ' placeholder="' + escapeHtml(placeholder) + '"' : "") + ' /></div>';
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
    pelvicNumber("pelvic_em_length","Length","Endometrial length.",val("pelvic_em_length"),unit) +
    pelvicNumber("pelvic_em_transverse","Transverse / width","Endometrial transverse width.",val("pelvic_em_transverse"),unit) +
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
  var right = side === "right";
  var prefix = right ? "pelvic_adn_r" : "pelvic_adn_l";
  var title = right ? "Right" : "Left";
  var unit = LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation;
  var lesionContainer = right ? "rightAdnexalLesions" : "leftAdnexalLesions";
  return '<div class="module-section pelvic-adnexa-section"><h3 class="module-subtitle">' + title +
    ' Adnexa</h3><div class="form-grid">' +
    pelvicSelect(prefix + "_visualisation", "Visualisation",
      ["Well visualised", "Partially visualised", "Poorly visualised", "Not visualised"],
      "Whether the " + title.toLowerCase() + " adnexa was adequately seen.") +
    pelvicSelect(prefix + "_appearance", "Appearance",
      ["Normal", "Abnormal", "Mass present", "Not assessed"], title + " adnexal sonographic appearance.") +
    pelvicSelect(prefix + "_mass", "Adnexal mass",
      ["None seen", "Present", "Suspected", "Not assessed"], "Select the " + title.toLowerCase() + " adnexal mass status.") +
    pelvicSelect(prefix + "_hydrosalpinx", "Hydrosalpinx",
      ["Absent", "Present", "Suspected", "Not assessed"], "Fluid-filled dilated fallopian tube.") +
    pelvicSelect(prefix + "_freefluid", "Free fluid / ectopic signs",
      ["None seen", "Present", "Suspected", "Not assessed"], "Record adnexal free fluid or ectopic pregnancy signs.") +
    pelvicText(prefix + "_other", "Additional observations", "Describe additional " + title.toLowerCase() + " adnexal findings.", val(prefix + "_other")) +
    '</div><div class="form-grid pelvic-measurements">' +
    pelvicNumber(prefix + "_length", "Length", title + " adnexal length.", val(prefix + "_length"), unit) +
    pelvicNumber(prefix + "_ap", "AP diameter", title + " adnexal AP diameter.", val(prefix + "_ap"), unit) +
    pelvicNumber(prefix + "_transverse", "Transverse diameter", title + " adnexal transverse diameter.", val(prefix + "_transverse"), unit) +
    '<div class="form-field pelvic-calculated-value"><label>Adnexal mass / lesion volume</label><output id="' + prefix + '_vol_output">-</output></div>' +
    '</div><button type="button" class="btn-secondary btn-sm add-adnexal-lesion" data-side="' + side +
    '">+ Add ' + title + ' Adnexal Lesion</button><div id="' + lesionContainer + '"></div></div>';
}

function pelvicFemaleBladderHtml() {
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
    pelvicNumber("pelvic_b_mass_length","Length","Bladder mass length.",val("pelvic_b_mass_length"),LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation) +
    pelvicNumber("pelvic_b_mass_ap","AP diameter","Bladder mass AP diameter.",val("pelvic_b_mass_ap"),LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation) +
    pelvicNumber("pelvic_b_mass_transverse","Transverse diameter","Bladder mass transverse diameter.",val("pelvic_b_mass_transverse"),LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation) +
    '<div class="form-field pelvic-calculated-value"><label>Calculated volume</label><output id="pelvic_b_mass_vol_output">-</output></div>' +
    pelvicTextArea("pelvic_b_mass_description","Mass description","Describe wall attachment and appearance.",val("pelvic_b_mass_description")) +
    '</div>';
  html += pelvicNumber("pelvic_b_prevoid","Pre-void volume","Urine volume before voiding.",val("pelvic_b_prevoid"),"cm³");
  html += pelvicNumber("pelvic_b_pvr","Post-void residual","Urine remaining after voiding.",val("pelvic_b_pvr"),"cm³");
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
  var right = side === "right";
  var container = document.getElementById(right ? "rightAdnexalLesions" : "leftAdnexalLesions");
  if (!container) return;
  var unit = LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation;
  var lesions = right ? pelvicRepeaters.rightAdnexalLesions : pelvicRepeaters.leftAdnexalLesions;
  var html = "";
  lesions.forEach(function (lesion, index) {
    var prefix = "pelvic_adn_" + side + "_lesion_" + index;
    var title = right ? "Right" : "Left";
    html += '<fieldset class="pelvic-lesion-card"><legend>' + title + ' adnexal lesion ' + (index + 1) + '</legend><div class="form-grid">';
    html += pelvicSelect(prefix + "_type", "Lesion type",
      ["Simple cyst", "Complex cyst", "Solid lesion", "Other"], "Adnexal lesion type.");
    html += pelvicNumber(prefix + "_length", "Length", "Lesion length.", lesion.length, unit);
    html += pelvicNumber(prefix + "_ap", "AP diameter", "Lesion AP diameter.", lesion.ap, unit);
    html += pelvicNumber(prefix + "_transverse", "Transverse diameter", "Lesion transverse diameter.", lesion.transverse, unit);
    html += pelvicText(prefix + "_location", "Location", "Location of the adnexal lesion.", lesion.location);
    html += pelvicTextArea(prefix + "_description", "Description", "Additional lesion appearance.", lesion.description);
    html += '<div class="form-field pelvic-calculated-value"><label>Calculated volume</label><output id="' + prefix + '_volume">-</output></div>';
    html += '</div><button type="button" class="btn-danger btn-sm remove-adnexal-lesion" data-side="' + side +
      '" data-index="' + index + '">Remove Lesion</button></fieldset>';
  });
  container.innerHTML = html;
  bindPelvicRepeaterEvents();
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
    pelvicNumber("mpelvic_b_mass_length","Length","Bladder mass length.",val("mpelvic_b_mass_length"),unit) +
    pelvicNumber("mpelvic_b_mass_ap","AP diameter","Bladder mass AP diameter.",val("mpelvic_b_mass_ap"),unit) +
    pelvicNumber("mpelvic_b_mass_transverse","Transverse diameter","Bladder mass transverse diameter.",val("mpelvic_b_mass_transverse"),unit) +
    '<div class="form-field pelvic-calculated-value"><label>Calculated volume</label><output id="mpelvic_b_mass_vol_output">-</output></div>' +
    pelvicTextArea("mpelvic_b_mass_description","Mass description","Describe wall attachment and appearance.",val("mpelvic_b_mass_description")) +
    '</div>' +
    pelvicNumber("mpelvic_b_prevoid","Pre-void volume","Urine volume before voiding.",val("mpelvic_b_prevoid"),"cm³") +
    pelvicNumber("mpelvic_b_pvr","Post-void residual","Urine remaining after voiding.",val("mpelvic_b_pvr"),"cm³") +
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
    pelvicNumber("mpelvic_pc_length","Length","Pelvic collection or mass length.",val("mpelvic_pc_length"),unit) +
    pelvicNumber("mpelvic_pc_ap","AP diameter","Pelvic collection or mass AP diameter.",val("mpelvic_pc_ap"),unit) +
    pelvicNumber("mpelvic_pc_transverse","Transverse diameter","Pelvic collection or mass transverse diameter.",val("mpelvic_pc_transverse"),unit) +
    '<div class="form-field pelvic-calculated-value"><label>Calculated volume</label><output id="mpelvic_pc_vol_output">-</output></div>' +
    pelvicTextArea("mpelvic_pc_other","Additional description","Describe collection or mass appearance.",val("mpelvic_pc_other")) +
    '</div></div>';
  html += pelvicKidneysHtml();
  html += '<div class="module-section"><h3 class="module-subtitle">Additional Findings</h3>' +
    pelvicTextArea("mpelvic_add","Additional observations","Add observations not covered above.",val("mpelvic_add")) + '</div>';
  container.innerHTML = html;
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
    { prefix:"pelvic_b_mass", output:"pelvic_b_mass_vol_output", factor:0.523 },
    { prefix:"mpelvic_b_mass", output:"mpelvic_b_mass_vol_output", factor:0.523 },
    { prefix:"mpelvic_pc", output:"mpelvic_pc_vol_output", factor:0.523 },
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
    if (output) output.textContent = volume == null ? "-" : formatCalculatedVolume(volume, unit);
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
    if (output) output.textContent = volume == null ? "-" : formatCalculatedVolume(volume, getMeasurementUnit());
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
      if (output) output.textContent = volume == null ? "-" : formatCalculatedVolume(volume, getMeasurementUnit());
    });
  });
  ["right", "left"].forEach(function (side) {
    var lesions = side === "right" ? pelvicRepeaters.rightAdnexalLesions : pelvicRepeaters.leftAdnexalLesions;
    lesions.forEach(function (lesion, index) {
      var prefix = "pelvic_adn_" + side + "_lesion_" + index;
      var volume = calculateEllipsoidVolume(
        document.getElementById(prefix + "_length") && document.getElementById(prefix + "_length").value,
        document.getElementById(prefix + "_transverse") && document.getElementById(prefix + "_transverse").value,
        document.getElementById(prefix + "_ap") && document.getElementById(prefix + "_ap").value,
        getMeasurementUnit(), 0.523);
      var output = document.getElementById(prefix + "_volume");
      if (output) output.textContent = volume == null ? "-" : formatCalculatedVolume(volume, getMeasurementUnit());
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
      var side = this.getAttribute("data-side");
      var list = side === "right" ? pelvicRepeaters.rightAdnexalLesions : pelvicRepeaters.leftAdnexalLesions;
      list.splice(parseInt(this.getAttribute("data-index"), 10), 1);
      renderAdnexalLesionRepeaters(side);
      if (typeof updatePreview === "function") updatePreview();
    });
  });
  document.querySelectorAll("#pelvicFibroids input, #pelvicFibroids select, #pelvicFibroids textarea, " +
    "#rightOvarianLesions input, #rightOvarianLesions select, #rightOvarianLesions textarea, " +
    "#leftOvarianLesions input, #leftOvarianLesions select, #leftOvarianLesions textarea, " +
    "#rightAdnexalLesions input, #rightAdnexalLesions select, #rightAdnexalLesions textarea, " +
    "#leftAdnexalLesions input, #leftAdnexalLesions select, #leftAdnexalLesions textarea").forEach(function (input) {
      input.addEventListener("input", function () {
        capturePelvicLinearMeasurements();
        updatePelvicRepeaterVolumes();
        if (typeof updatePreview === "function") updatePreview();
      });
      input.addEventListener("change", function () {
        capturePelvicLinearMeasurements();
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
  var container = document.getElementById("examModuleContainer");
  bindNumericMeasurementInputs(container);
  var inputs = document.querySelectorAll("#examModuleContainer input, #examModuleContainer select");
  inputs.forEach(function (inp) {
    inp.addEventListener("input", function () {
      capturePelvicLinearMeasurements(container);
      updatePelvicCalculatedVolumes();
      updatePelvicConditionalFields();
      if (typeof updatePreview === "function") updatePreview();
    });
    inp.addEventListener("change", function () {
      capturePelvicLinearMeasurements(container);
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
      var side = this.getAttribute("data-side");
      var list = side === "right" ? pelvicRepeaters.rightAdnexalLesions : pelvicRepeaters.leftAdnexalLesions;
      list.push({ length:"", ap:"", transverse:"", location:"", description:"", type:"" });
      renderAdnexalLesionRepeaters(side);
    });
  });
  bindPelvicRepeaterEvents();
  updatePelvicCalculatedVolumes();
  updatePelvicConditionalFields();
  renderPelvicRepeaters();
}

function capturePelvicRepeaters() {
  capturePelvicLinearMeasurements();
  pelvicRepeaters.fibroids.forEach(function (fibroid, index) {
    var prefix = "pelvic_fibroid_" + index;
    ["location","type","description","length","ap","transverse"].forEach(function (key) {
      var el = document.getElementById(prefix + "_" + key);
      if (el) fibroid[key] = el.value;
    });
  });
  ["right","left"].forEach(function (side) {
    [
      { list: side === "right" ? pelvicRepeaters.rightOvarianLesions : pelvicRepeaters.leftOvarianLesions, prefix: "pelvic_" + side + "_lesion_" },
      { list: side === "right" ? pelvicRepeaters.rightAdnexalLesions : pelvicRepeaters.leftAdnexalLesions, prefix: "pelvic_adn_" + side + "_lesion_" }
    ].forEach(function (group) {
      group.list.forEach(function (lesion, index) {
        ["type","location","description","length","ap","transverse"].forEach(function (key) {
          var el = document.getElementById(group.prefix + index + "_" + key);
          if (el) lesion[key] = el.value;
        });
      });
    });
  });
}

function collectPelvicInputs() {
  capturePelvicRepeaters();
}

function pelvicVolumeText(prefix, factor) {
  var values = getPelvicLinearValues(prefix);
  var volumeWidth = prefix === "pelvic_ro" || prefix === "pelvic_lo" ? values.ap : values.transverse;
  var volumeAp = prefix === "pelvic_ro" || prefix === "pelvic_lo" ? values.transverse : values.ap;
  var volume = calculateEllipsoidVolume(values.length, volumeWidth, volumeAp, getMeasurementUnit(), factor);
  return volume == null ? "" : formatCalculatedVolume(volume, getMeasurementUnit());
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
  capturePelvicRepeaters();
  var sex = (val("patientSex") || "").toLowerCase();

  if (sex === "male") {
    var maleRightKidney = getPelvicKidneyData("pelvic_rk");
    var maleLeftKidney = getPelvicKidneyData("pelvic_lk");
    return {
      isMale: true,
      linearMeasurements: JSON.parse(JSON.stringify(pelvicCanonicalMeasurements)),
      bladder: {
        "Visualisation": val("mpelvic_b_visualisation"),
        "Distension": val("mpelvic_b_dist"),
        "Wall Thickness": val("mpelvic_b_wall_thickness"),
        "Wall Contour": val("mpelvic_b_wall_contour"),
        "Lumen / Content": val("mpelvic_b_lumen"),
        "Calculi": val("mpelvic_b_calculus"),
        "Masses": val("mpelvic_b_mass"),
        "Calculus details": [val("mpelvic_b_calculus_location"), val("mpelvic_b_calculus_size"), val("mpelvic_b_calculus_description")].filter(Boolean).join("; "),
        "Mass Location": val("mpelvic_b_mass_location"),
        "Mass Length": val("mpelvic_b_mass_length"),
        "Mass AP Diameter": val("mpelvic_b_mass_ap"),
        "Mass Transverse Diameter": val("mpelvic_b_mass_transverse"),
        "Mass Volume": pelvicVolumeText("mpelvic_b_mass", 0.523),
        "Mass Description": val("mpelvic_b_mass_description"),
        "Pre-Void Volume": val("mpelvic_b_prevoid"),
        "Post-Void Residual": val("mpelvic_b_pvr")
      },
      prostate: {
        "Visualisation": val("mpelvic_p_visualisation"),
        "Position": val("mpelvic_p_position"),
        "Length": val("mpelvic_p_length"),
        "Width": val("mpelvic_p_width"),
        "AP Diameter": val("mpelvic_p_ap"),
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
        "Rectovesical Pouch": val("mpelvic_pc_fluid")
      },
      pelvicCavity: {
        "Free Fluid": val("mpelvic_pc_fluid"),
        "Collections": val("mpelvic_pc_collections"),
        "Pelvic Masses": val("mpelvic_pc_masses"),
        "Location": val("mpelvic_pc_location"),
        "Length": val("mpelvic_pc_length"),
        "AP Diameter": val("mpelvic_pc_ap"),
        "Transverse Diameter": val("mpelvic_pc_transverse"),
        "Volume": pelvicVolumeText("mpelvic_pc", 0.523),
        "Additional Description": val("mpelvic_pc_other")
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
      linearMeasurements: JSON.parse(JSON.stringify(pelvicCanonicalMeasurements)),
      uterus: {
        "Visualisation": val("pelvic_u_visualisation"),
        "Position": val("pelvic_u_pos"),
        "Length": val("pelvic_u_length"),
        "AP Diameter": val("pelvic_u_ap"),
        "Transverse Diameter": val("pelvic_u_transverse"),
        "Volume": pelvicVolumeText("pelvic_u", 0.523),
        "Shape": val("pelvic_u_shape"),
        "Myometrium": val("pelvic_u_myo"),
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
        "Volume": pelvicVolumeText("pelvic_lo", 0.523),
        "Appearance": val("pelvic_lo_app"),
        "Other": val("pelvic_lo_other")
      },
      rightAdnexa: {
        "Visualisation": val("pelvic_adn_r_visualisation"),
        "Appearance": val("pelvic_adn_r_appearance"),
        "Adnexal Mass": val("pelvic_adn_r_mass"),
        "Hydrosalpinx": val("pelvic_adn_r_hydrosalpinx"),
        "Free Fluid / Ectopic Signs": val("pelvic_adn_r_freefluid"),
        "Additional Observations": val("pelvic_adn_r_other"),
        "Length": val("pelvic_adn_r_length"),
        "AP Diameter": val("pelvic_adn_r_ap"),
        "Transverse Diameter": val("pelvic_adn_r_transverse"),
        "Volume": pelvicVolumeText("pelvic_adn_r", 0.523)
      },
      leftAdnexa: {
        "Visualisation": val("pelvic_adn_l_visualisation"),
        "Appearance": val("pelvic_adn_l_appearance"),
        "Adnexal Mass": val("pelvic_adn_l_mass"),
        "Hydrosalpinx": val("pelvic_adn_l_hydrosalpinx"),
        "Free Fluid / Ectopic Signs": val("pelvic_adn_l_freefluid"),
        "Additional Observations": val("pelvic_adn_l_other"),
        "Length": val("pelvic_adn_l_length"),
        "AP Diameter": val("pelvic_adn_l_ap"),
        "Transverse Diameter": val("pelvic_adn_l_transverse"),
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
        "Mass Location": val("pelvic_b_mass_location"),
        "Mass Length": val("pelvic_b_mass_length"),
        "Mass AP Diameter": val("pelvic_b_mass_ap"),
        "Mass Transverse Diameter": val("pelvic_b_mass_transverse"),
        "Mass Volume": pelvicVolumeText("pelvic_b_mass", 0.523),
        "Mass Description": val("pelvic_b_mass_description"),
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
      for (var label in fields) {
        var value = fields[label];
        var unmeasuredZero = /length|width|height|diameter|thickness|volume|dimension|size/i.test(label) &&
          /^\s*0(?:\.0+)?\s*(?:(?:mm|cm|in|mL|ml|mm³|cm³|in³))?\s*$/i.test(String(value == null ? "" : value));
        if (value != null && String(value).trim() && !unmeasuredZero) rows.push([label, String(value)]);
      }
    }
    if (rows.length) sections.push({ title: title, rows: rows });
  }

  if (data.isMale) {
    addSection("Urinary Bladder", data.bladder);
    addSection("Prostate Gland", data.prostate);
    addSection("Seminal Vesicles & Space", data.seminalVesicles);
    addSection("Pelvic Cavity", data.pelvicCavity);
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
      var isAdnexal = key.indexOf("Adnexal") >= 0;
      var sideLabel = key.indexOf("right") === 0 ? "Right" : "Left";
      var organLabel = isAdnexal ? "adnexal" : "ovarian";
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
        if (rows.length) sections.push({ title:sideLabel + " " + organLabel + " lesion " + (index + 1), rows:rows });
      });
    });
  }
  if (data.additional) addSection("Additional Pelvic Observations", { Findings: data.additional });
  return sections;
}

function setPelvicData(data) {
  if (!data) return;
  var container = document.getElementById("examModuleContainer");
  if (!container) return;
  pelvicCanonicalMeasurements = data.linearMeasurements && typeof data.linearMeasurements === "object" ?
    Object.assign({}, data.linearMeasurements) : {};
  pelvicRepeaters.fibroids = Array.isArray(data.fibroids) ? JSON.parse(JSON.stringify(data.fibroids)) : [];
  pelvicRepeaters.rightOvarianLesions = Array.isArray(data.rightOvarianLesions) ? JSON.parse(JSON.stringify(data.rightOvarianLesions)) : [];
  pelvicRepeaters.leftOvarianLesions = Array.isArray(data.leftOvarianLesions) ? JSON.parse(JSON.stringify(data.leftOvarianLesions)) : [];
  pelvicRepeaters.rightAdnexalLesions = Array.isArray(data.rightAdnexalLesions) ? JSON.parse(JSON.stringify(data.rightAdnexalLesions)) : [];
  pelvicRepeaters.leftAdnexalLesions = Array.isArray(data.leftAdnexalLesions) ? JSON.parse(JSON.stringify(data.leftAdnexalLesions)) : [];
  renderPelvicModule(container);

  var maleMassDimensions = pelvicLegacyDimensions(data.bladder && data.bladder["Mass details"]);
  var femaleMassDimensions = pelvicLegacyDimensions(data.bladder && data.bladder["Mass details"]);
  var pelvicCavityDimensions = pelvicLegacyDimensions(data.pelvicCavity && data.pelvicCavity.Dimensions);
  var fields = data.isMale ? {
    mpelvic_b_visualisation: data.bladder && data.bladder.Visualisation,
    mpelvic_b_wall_thickness: data.bladder && data.bladder["Wall Thickness"],
    mpelvic_b_wall_contour: data.bladder && data.bladder["Wall Contour"],
    mpelvic_b_calculus: data.bladder && data.bladder.Calculi,
    mpelvic_b_mass: data.bladder && data.bladder.Masses,
    mpelvic_b_mass_location: data.bladder && data.bladder["Mass Location"],
    mpelvic_b_mass_length: data.bladder && data.bladder["Mass Length"] != null ? data.bladder["Mass Length"] : maleMassDimensions.length,
    mpelvic_b_mass_ap: data.bladder && data.bladder["Mass AP Diameter"] != null ? data.bladder["Mass AP Diameter"] : maleMassDimensions.ap,
    mpelvic_b_mass_transverse: data.bladder && data.bladder["Mass Transverse Diameter"] != null ? data.bladder["Mass Transverse Diameter"] : maleMassDimensions.transverse,
    mpelvic_b_mass_description: data.bladder && data.bladder["Mass Description"],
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
    mpelvic_pc_fluid: data.pelvicCavity && data.pelvicCavity["Free Fluid"] != null ?
      data.pelvicCavity["Free Fluid"] : data.seminalVesicles && data.seminalVesicles["Rectovesical Pouch"],
    mpelvic_pc_collections: data.pelvicCavity && data.pelvicCavity.Collections,
    mpelvic_pc_masses: data.pelvicCavity && data.pelvicCavity["Pelvic Masses"],
    mpelvic_pc_location: data.pelvicCavity && data.pelvicCavity.Location,
    mpelvic_pc_length: data.pelvicCavity && data.pelvicCavity.Length != null ? data.pelvicCavity.Length : pelvicCavityDimensions.length,
    mpelvic_pc_ap: data.pelvicCavity && data.pelvicCavity["AP Diameter"] != null ? data.pelvicCavity["AP Diameter"] : pelvicCavityDimensions.ap,
    mpelvic_pc_transverse: data.pelvicCavity && data.pelvicCavity["Transverse Diameter"] != null ? data.pelvicCavity["Transverse Diameter"] : pelvicCavityDimensions.transverse,
    mpelvic_pc_other: data.pelvicCavity && data.pelvicCavity["Additional Description"],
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
    pelvic_u_other: data.uterus && data.uterus["Other Findings"],
    pelvic_em_status: data.endometrium && data.endometrium["Menstrual Status"],
    pelvic_em_visualisation: data.endometrium && data.endometrium.Visualisation,
    pelvic_em_thickness: data.endometrium && data.endometrium.Thickness != null ?
      data.endometrium.Thickness : data.uterus && data.uterus["Endometrial Thickness"],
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
    pelvic_adn_r_mass: data.rightAdnexa && data.rightAdnexa["Adnexal Mass"],
    pelvic_adn_r_hydrosalpinx: data.rightAdnexa && data.rightAdnexa.Hydrosalpinx,
    pelvic_adn_r_freefluid: data.rightAdnexa && data.rightAdnexa["Free Fluid / Ectopic Signs"],
    pelvic_adn_r_other: data.rightAdnexa && data.rightAdnexa["Additional Observations"] ||
      data.adnexa && data.adnexa["Right Adnexa"],
    pelvic_adn_r_length: data.rightAdnexa && data.rightAdnexa.Length,
    pelvic_adn_r_ap: data.rightAdnexa && data.rightAdnexa["AP Diameter"],
    pelvic_adn_r_transverse: data.rightAdnexa && data.rightAdnexa["Transverse Diameter"],
    pelvic_adn_l_visualisation: data.leftAdnexa && data.leftAdnexa.Visualisation,
    pelvic_adn_l_appearance: data.leftAdnexa && data.leftAdnexa.Appearance,
    pelvic_adn_l_mass: data.leftAdnexa && data.leftAdnexa["Adnexal Mass"],
    pelvic_adn_l_hydrosalpinx: data.leftAdnexa && data.leftAdnexa.Hydrosalpinx,
    pelvic_adn_l_freefluid: data.leftAdnexa && data.leftAdnexa["Free Fluid / Ectopic Signs"],
    pelvic_adn_l_other: data.leftAdnexa && data.leftAdnexa["Additional Observations"] ||
      data.adnexa && data.adnexa["Left Adnexa"],
    pelvic_adn_l_length: data.leftAdnexa && data.leftAdnexa.Length,
    pelvic_adn_l_ap: data.leftAdnexa && data.leftAdnexa["AP Diameter"],
    pelvic_adn_l_transverse: data.leftAdnexa && data.leftAdnexa["Transverse Diameter"],
    pelvic_b_dist: data.bladder && data.bladder.Distension,
    pelvic_b_visualisation: data.bladder && data.bladder.Visualisation,
    pelvic_b_wall_thickness: data.bladder && data.bladder["Wall Thickness"],
    pelvic_b_lumen: data.bladder && data.bladder.Lumen,
    pelvic_b_calculus: data.bladder && data.bladder.Calculi,
    pelvic_b_mass: data.bladder && data.bladder.Masses,
    pelvic_b_prevoid: data.bladder && data.bladder["Pre-Void Volume"],
    pelvic_b_pvr: data.bladder && data.bladder["Post-Void Residual"],
    pelvic_b_mass_location: data.bladder && data.bladder["Mass Location"],
    pelvic_b_mass_length: data.bladder && data.bladder["Mass Length"] != null ? data.bladder["Mass Length"] : femaleMassDimensions.length,
    pelvic_b_mass_ap: data.bladder && data.bladder["Mass AP Diameter"] != null ? data.bladder["Mass AP Diameter"] : femaleMassDimensions.ap,
    pelvic_b_mass_transverse: data.bladder && data.bladder["Mass Transverse Diameter"] != null ? data.bladder["Mass Transverse Diameter"] : femaleMassDimensions.transverse,
    pelvic_b_mass_description: data.bladder && data.bladder["Mass Description"],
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
  for (var id in fields) {
    var field = document.getElementById(id);
    if (!field || fields[id] == null) continue;
    if (field.hasAttribute("data-linear-measurement")) {
      var sourceUnit = field.getAttribute("data-linear-source-unit") || getMeasurementUnit();
      if (id === "pelvic_em_thickness" && !data.linearMeasurements) sourceUnit = "mm";
      var canonical = Object.prototype.hasOwnProperty.call(pelvicCanonicalMeasurements, id) ?
        Number(pelvicCanonicalMeasurements[id]) : canonicalLinearValue(fields[id], sourceUnit);
      if (!isFinite(canonical)) {
        var migrated = canonicalizeLinearText(fields[id], sourceUnit, false);
        var match = String(migrated).match(/\d+(?:\.\d+)?/);
        canonical = match ? Number(match[0]) : null;
      }
      if (canonical != null && isFinite(canonical)) {
        pelvicCanonicalMeasurements[id] = canonical;
        field.value = formatLinearNumber(canonical, getMeasurementUnit());
      }
    } else {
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