// pelvic.js
/* ==========================================================================
   js/pelvic.js - Pelvic Ultrasound Module (Female & Male Protocols)
   ========================================================================== */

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
  var html = `
    <div class="module-section">
      <h3 class="module-subtitle">Uterus</h3>
      <div class="form-grid">
        <div class="form-field"><label>Visualisation</label><select id="pelvic_u_visualisation"><option value="">-- Select --</option><option>Well visualised</option><option>Partially visualised</option><option>Not adequately visualised</option><option>Not visualised</option></select></div>
        <div class="form-field"><label>Position</label><input type="text" id="pelvic_u_pos" placeholder="e.g. Anteverted, Retroverted" /></div>
        <div class="form-field"><label>Size (L x W x AP mm)</label><input type="text" id="pelvic_u_size" placeholder="e.g. 75 x 42 x 35 mm" /></div>
        <div class="form-field"><label>Calculated volume (cm³)</label><input type="text" id="pelvic_u_vol" placeholder="e.g. 48.5 cm³" /></div>
        <div class="form-field"><label>Shape / Contour</label><input type="text" id="pelvic_u_shape" placeholder="e.g. Normal, Regular" /></div>
        <div class="form-field"><label>Myometrium</label><input type="text" id="pelvic_u_myo" placeholder="e.g. Homogeneous, Fibroid noted" /></div>
        <div class="form-field"><label>Endometrial Thickness (mm)</label><input type="text" id="pelvic_u_endo" placeholder="e.g. 6.2 mm" /></div>
        <div class="form-field"><label>Other Uterine Findings</label><input type="text" id="pelvic_u_other" /></div>
      </div>
    </div>

    <div class="module-section">
      <h3 class="module-subtitle">Endometrium</h3>
      <div class="form-grid">
        <div class="form-field"><label>Menstrual status</label><select id="pelvic_em_status"><option value="">-- Select --</option><option>Premenopausal</option><option>Perimenopausal</option><option>Postmenopausal</option><option>Not specified</option></select></div>
        <div class="form-field"><label>Visualisation</label><select id="pelvic_em_visualisation"><option value="">-- Select --</option><option>Well visualised</option><option>Partially visualised</option><option>Not adequately visualised</option><option>Not visualised</option></select></div>
        <div class="form-field"><label>Thickness (mm)</label><input type="text" id="pelvic_em_thickness" placeholder="e.g. 6.2 mm" /></div>
        <div class="form-field"><label>Appearance</label><input type="text" id="pelvic_em_appearance" placeholder="Homogeneous, regular, polyp, fluid" /></div>
        <div class="form-field"><label>Abnormalities / other findings</label><textarea id="pelvic_em_other" rows="2"></textarea></div>
      </div>
    </div>

    <div class="module-section">
      <h3 class="module-subtitle">Cervix</h3>
      <div class="form-grid">
        <div class="form-field"><label>Visualisation</label><select id="pelvic_cx_visualisation"><option value="">-- Select --</option><option>Well visualised</option><option>Partially visualised</option><option>Not adequately visualised</option><option>Not visualised</option></select></div>
        <div class="form-field"><label>Length (mm)</label><input type="text" id="pelvic_cx_length" /></div>
        <div class="form-field"><label>AP diameter (mm)</label><input type="text" id="pelvic_cx_ap" /></div>
        <div class="form-field"><label>Echotexture / canal</label><input type="text" id="pelvic_cx_echo" /></div>
        <div class="form-field"><label>Abnormalities / other findings</label><textarea id="pelvic_cx_other" rows="2"></textarea></div>
      </div>
    </div>

    <div class="module-section">
      <h3 class="module-subtitle">Right Ovary</h3>
      <div class="form-grid">
        <div class="form-field"><label>Visualisation</label><select id="pelvic_ro_visualisation"><option value="">-- Select --</option><option>Well visualised</option><option>Partially visualised</option><option>Not adequately visualised</option><option>Not visualised</option></select></div>
        <div class="form-field"><label>Position</label><input type="text" id="pelvic_ro_position" /></div>
        <div class="form-field"><label>Dimensions (mm)</label><input type="text" id="pelvic_ro_dim" placeholder="e.g. 28 x 18 mm" /></div>
        <div class="form-field"><label>Volume (cm³)</label><input type="text" id="pelvic_ro_vol" /></div>
        <div class="form-field"><label>Appearance / Follicles</label><input type="text" id="pelvic_ro_app" placeholder="e.g. Normal follicular pattern" /></div>
        <div class="form-field"><label>Other Findings</label><input type="text" id="pelvic_ro_other" /></div>
      </div>
    </div>

    <div class="module-section">
      <h3 class="module-subtitle">Left Ovary</h3>
      <div class="form-grid">
        <div class="form-field"><label>Visualisation</label><select id="pelvic_lo_visualisation"><option value="">-- Select --</option><option>Well visualised</option><option>Partially visualised</option><option>Not adequately visualised</option><option>Not visualised</option></select></div>
        <div class="form-field"><label>Position</label><input type="text" id="pelvic_lo_position" /></div>
        <div class="form-field"><label>Dimensions (mm)</label><input type="text" id="pelvic_lo_dim" placeholder="e.g. 26 x 16 mm" /></div>
        <div class="form-field"><label>Volume (cm³)</label><input type="text" id="pelvic_lo_vol" /></div>
        <div class="form-field"><label>Appearance / Follicles</label><input type="text" id="pelvic_lo_app" placeholder="e.g. Normal follicular pattern" /></div>
        <div class="form-field"><label>Other Findings</label><input type="text" id="pelvic_lo_other" /></div>
      </div>
    </div>

    <div class="module-section">
      <h3 class="module-subtitle">Adnexa</h3>
      <div class="form-grid">
        <div class="form-field"><label>Right Adnexa</label><textarea id="pelvic_adn_r" rows="2" placeholder="Normal appearance, mass, hydrosalpinx, not assessed"></textarea></div>
        <div class="form-field"><label>Left Adnexa</label><textarea id="pelvic_adn_l" rows="2" placeholder="Normal appearance, mass, hydrosalpinx, not assessed"></textarea></div>
      </div>
    </div>

    <div class="module-section">
      <h3 class="module-subtitle">Urinary Bladder Assessment</h3>
      <div class="form-grid">
        <div class="form-field"><label>Distension / Distensibility</label><input type="text" id="pelvic_b_dist" placeholder="Well distended" /></div>
        <div class="form-field"><label>Wall Thickness & Contour</label><input type="text" id="pelvic_b_wall" placeholder="Smooth, normal thickness (<3mm)" /></div>
        <div class="form-field"><label>Lumen / Content</label><input type="text" id="pelvic_b_lumen" placeholder="Anechoic, clear, no calculi/mass" /></div>
        <div class="form-field"><label>Post-Void Residual (PVR)</label><input type="text" id="pelvic_b_pvr" placeholder="Insignificant / Negligible" /></div>
      </div>
    </div>

    <div class="module-section">
      <h3 class="module-subtitle">Pouch of Douglas & Pelvic Cavity</h3>
      <div class="form-grid">
        <div class="form-field"><label>Free Fluid</label><select id="pelvic_pod_fluid"><option value="">-- Select --</option><option>None</option><option>Minimal free fluid</option><option>Moderate free fluid</option><option>Large amount of free fluid</option><option>Loculated fluid</option><option>Complex fluid</option></select></div>
        <div class="form-field"><label>Fluid depth (mm)</label><input type="text" id="pelvic_pod_depth" /></div>
        <div class="form-field"><label>Additional Findings</label><input type="text" id="pelvic_add" /></div>
      </div>
    </div>
  `;
  container.innerHTML = html;
  bindModuleInputs();
}

// --------------------------------------------------------------------------
// MALE PELVIC MODULE
// --------------------------------------------------------------------------
function renderMalePelvicModule(container) {
  var html = `
    <div class="module-section">
      <h3 class="module-subtitle">Urinary Bladder Assessment</h3>
      <div class="form-grid">
        <div class="form-field"><label>Visualisation</label><select id="mpelvic_b_visualisation"><option value="">-- Select --</option><option>Visualised</option><option>Not visualised</option><option>Poorly visualised</option></select></div>
        <div class="form-field"><label>Distension</label><input type="text" id="mpelvic_b_dist" placeholder="Well distended" /></div>
        <div class="form-field"><label>Wall Thickness & Contour</label><input type="text" id="mpelvic_b_wall" placeholder="Smooth, < 3 mm" /></div>
        <div class="form-field"><label>Lumen / Calculi / Masses</label><input type="text" id="mpelvic_b_lumen" placeholder="Anechoic, clear of calculi/debris" /></div>
        <div class="form-field"><label>Pre-Void Volume (mL)</label><input type="text" id="mpelvic_b_prevol" placeholder="e.g. 350 mL" /></div>
        <div class="form-field"><label>Post-Void Residual (PVR mL)</label><input type="text" id="mpelvic_b_pvr" placeholder="e.g. 15 mL (Insignificant)" /></div>
      </div>
    </div>

    <div class="module-section">
      <h3 class="module-subtitle">Prostate Gland</h3>
      <div class="form-grid">
        <div class="form-field"><label>Visualisation</label><select id="mpelvic_p_visualisation"><option value="">-- Select --</option><option>Well visualised</option><option>Partially visualised</option><option>Not adequately visualised</option><option>Not visualised</option></select></div>
        <div class="form-field"><label>Position</label><input type="text" id="mpelvic_p_position" /></div>
        <div class="form-field"><label>Dimensions (L x W x AP mm)</label><input type="text" id="mpelvic_p_dim" placeholder="e.g. 38 x 42 x 30 mm" /></div>
        <div class="form-field"><label>Estimated Volume (cm³ / g)</label><input type="text" id="mpelvic_p_vol" placeholder="e.g. 24.5 g (Normal < 30g)" /></div>
        <div class="form-field"><label>Echotexture</label><input type="text" id="mpelvic_p_echo" placeholder="Homogeneous, finely granular" /></div>
        <div class="form-field"><label>Capsule / Margins</label><input type="text" id="mpelvic_p_capsule" placeholder="Intact, well-defined" /></div>
        <div class="form-field"><label>Median Lobe Impression</label><input type="text" id="mpelvic_p_median" placeholder="No intravesical prostatic protrusion" /></div>
        <div class="form-field"><label>Focal Lesions / Nodules</label><input type="text" id="mpelvic_p_lesion" placeholder="None seen" /></div>
      </div>
    </div>

    <div class="module-section">
      <h3 class="module-subtitle">Seminal Vesicles</h3>
      <div class="form-grid">
        <div class="form-field"><label>Right Seminal Vesicle</label><input type="text" id="mpelvic_sv_r" placeholder="Visualisation, appearance, symmetry" /></div>
        <div class="form-field"><label>Left Seminal Vesicle</label><input type="text" id="mpelvic_sv_l" placeholder="Visualisation, appearance, symmetry" /></div>
      </div>
    </div>

    <div class="module-section">
      <h3 class="module-subtitle">Distal Ureters & Pelvic Cavity</h3>
      <div class="form-grid">
        <div class="form-field"><label>Right Distal Ureter</label><input type="text" id="mpelvic_ur_r" placeholder="Not visualised / dilatation / calculus" /></div>
        <div class="form-field"><label>Left Distal Ureter</label><input type="text" id="mpelvic_ur_l" placeholder="Not visualised / dilatation / calculus" /></div>
        <div class="form-field"><label>Free Fluid / Collections / Pelvic Masses</label><input type="text" id="mpelvic_rvp" placeholder="No free fluid or collection" /></div>
        <div class="form-field"><label>Additional Findings</label><input type="text" id="mpelvic_add" /></div>
      </div>
    </div>
  `;
  container.innerHTML = html;
  bindModuleInputs();
}

function bindModuleInputs() {
  var inputs = document.querySelectorAll("#examModuleContainer input, #examModuleContainer select");
  inputs.forEach(function (inp) {
    inp.addEventListener("input", function () {
      if (typeof updatePreview === "function") updatePreview();
    });
    inp.addEventListener("change", function () {
      if (typeof updatePreview === "function") updatePreview();
    });
  });
}

function getPelvicData() {
  var sex = (val("patientSex") || "").toLowerCase();

  if (sex === "male") {
    return {
      isMale: true,
      bladder: {
        "Visualisation": val("mpelvic_b_visualisation"),
        "Distension": val("mpelvic_b_dist"),
        "Wall Thickness": val("mpelvic_b_wall"),
        "Lumen / Content": val("mpelvic_b_lumen"),
        "Pre-Void Volume": val("mpelvic_b_prevol"),
        "Post-Void Residual": val("mpelvic_b_pvr")
      },
      prostate: {
        "Visualisation": val("mpelvic_p_visualisation"),
        "Position": val("mpelvic_p_position"),
        "Dimensions": val("mpelvic_p_dim"),
        "Volume": val("mpelvic_p_vol"),
        "Echotexture": val("mpelvic_p_echo"),
        "Capsule": val("mpelvic_p_capsule"),
        "Median Lobe Protrusion": val("mpelvic_p_median"),
        "Focal Lesions": val("mpelvic_p_lesion")
      },
      seminalVesicles: {
        "Right Seminal Vesicle": val("mpelvic_sv_r"),
        "Left Seminal Vesicle": val("mpelvic_sv_l"),
        "Right Distal Ureter": val("mpelvic_ur_r"),
        "Left Distal Ureter": val("mpelvic_ur_l"),
        "Rectovesical Pouch": val("mpelvic_rvp")
      },
      additional: val("mpelvic_add")
    };
  } else {
    return {
      isMale: false,
      uterus: {
        "Visualisation": val("pelvic_u_visualisation"),
        "Position": val("pelvic_u_pos"),
        "Size": val("pelvic_u_size"),
        "Volume": val("pelvic_u_vol"),
        "Shape": val("pelvic_u_shape"),
        "Myometrium": val("pelvic_u_myo"),
        "Endometrial Thickness": val("pelvic_u_endo"),
        "Other Findings": val("pelvic_u_other")
      },
      endometrium: {
        "Menstrual Status": val("pelvic_em_status"),
        "Visualisation": val("pelvic_em_visualisation"),
        "Thickness": val("pelvic_em_thickness"),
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
        "Dimensions": val("pelvic_ro_dim"),
        "Volume": val("pelvic_ro_vol"),
        "Appearance": val("pelvic_ro_app"),
        "Other": val("pelvic_ro_other")
      },
      leftOvary: {
        "Visualisation": val("pelvic_lo_visualisation"),
        "Position": val("pelvic_lo_position"),
        "Dimensions": val("pelvic_lo_dim"),
        "Volume": val("pelvic_lo_vol"),
        "Appearance": val("pelvic_lo_app"),
        "Other": val("pelvic_lo_other")
      },
      adnexa: {
        "Right Adnexa": val("pelvic_adn_r"),
        "Left Adnexa": val("pelvic_adn_l")
      },
      bladder: {
        "Distension": val("pelvic_b_dist"),
        "Wall Thickness": val("pelvic_b_wall"),
        "Lumen": val("pelvic_b_lumen"),
        "Post-Void Residual": val("pelvic_b_pvr")
      },
      pod: {
        "Free Fluid": val("pelvic_pod_fluid"),
        "Fluid Depth": val("pelvic_pod_depth")
      },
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
        if (value != null && String(value).trim()) rows.push([label, String(value)]);
      }
    }
    if (rows.length) sections.push({ title: title, rows: rows });
  }

  if (data.isMale) {
    addSection("Urinary Bladder", data.bladder);
    addSection("Prostate Gland", data.prostate);
    addSection("Seminal Vesicles & Space", data.seminalVesicles);
  } else {
    addSection("Uterus", data.uterus);
    addSection("Endometrium", data.endometrium);
    addSection("Cervix", data.cervix);
    addSection("Right Ovary", data.rightOvary);
    addSection("Left Ovary", data.leftOvary);
    addSection("Adnexa", data.adnexa);
    addSection("Urinary Bladder Assessment", data.bladder);
    addSection("Pouch of Douglas", data.pod);
  }
  if (data.additional) addSection("Additional Pelvic Observations", { Findings: data.additional });
  return sections;
}

function setPelvicData(data) {
  if (!data) return;
  var container = document.getElementById("examModuleContainer");
  if (!container) return;
  renderPelvicModule(container);

  var fields = data.isMale ? {
    mpelvic_b_visualisation: data.bladder && data.bladder.Visualisation,
    mpelvic_b_dist: data.bladder && data.bladder.Distension,
    mpelvic_b_wall: data.bladder && data.bladder["Wall Thickness"],
    mpelvic_b_lumen: data.bladder && data.bladder["Lumen / Content"],
    mpelvic_b_prevol: data.bladder && data.bladder["Pre-Void Volume"],
    mpelvic_b_pvr: data.bladder && data.bladder["Post-Void Residual"],
    mpelvic_p_visualisation: data.prostate && data.prostate.Visualisation,
    mpelvic_p_position: data.prostate && data.prostate.Position,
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
    mpelvic_add: data.additional
  } : {
    pelvic_u_visualisation: data.uterus && data.uterus.Visualisation,
    pelvic_u_pos: data.uterus && data.uterus.Position,
    pelvic_u_size: data.uterus && data.uterus.Size,
    pelvic_u_vol: data.uterus && data.uterus.Volume,
    pelvic_u_shape: data.uterus && data.uterus.Shape,
    pelvic_u_myo: data.uterus && data.uterus.Myometrium,
    pelvic_u_endo: data.uterus && data.uterus["Endometrial Thickness"],
    pelvic_u_other: data.uterus && data.uterus["Other Findings"],
    pelvic_em_status: data.endometrium && data.endometrium["Menstrual Status"],
    pelvic_em_visualisation: data.endometrium && data.endometrium.Visualisation,
    pelvic_em_thickness: data.endometrium && data.endometrium.Thickness,
    pelvic_em_appearance: data.endometrium && data.endometrium.Appearance,
    pelvic_em_other: data.endometrium && data.endometrium["Other Findings"],
    pelvic_cx_visualisation: data.cervix && data.cervix.Visualisation,
    pelvic_cx_length: data.cervix && data.cervix.Length,
    pelvic_cx_ap: data.cervix && data.cervix["AP Diameter"],
    pelvic_cx_echo: data.cervix && data.cervix["Echotexture / Canal"],
    pelvic_cx_other: data.cervix && data.cervix["Other Findings"],
    pelvic_ro_visualisation: data.rightOvary && data.rightOvary.Visualisation,
    pelvic_ro_position: data.rightOvary && data.rightOvary.Position,
    pelvic_ro_dim: data.rightOvary && data.rightOvary.Dimensions,
    pelvic_ro_vol: data.rightOvary && data.rightOvary.Volume,
    pelvic_ro_app: data.rightOvary && data.rightOvary.Appearance,
    pelvic_ro_other: data.rightOvary && data.rightOvary.Other,
    pelvic_lo_visualisation: data.leftOvary && data.leftOvary.Visualisation,
    pelvic_lo_position: data.leftOvary && data.leftOvary.Position,
    pelvic_lo_dim: data.leftOvary && data.leftOvary.Dimensions,
    pelvic_lo_vol: data.leftOvary && data.leftOvary.Volume,
    pelvic_lo_app: data.leftOvary && data.leftOvary.Appearance,
    pelvic_lo_other: data.leftOvary && data.leftOvary.Other,
    pelvic_adn_r: data.adnexa && data.adnexa["Right Adnexa"],
    pelvic_adn_l: data.adnexa && data.adnexa["Left Adnexa"],
    pelvic_b_dist: data.bladder && data.bladder.Distension,
    pelvic_b_wall: data.bladder && data.bladder["Wall Thickness"],
    pelvic_b_lumen: data.bladder && data.bladder.Lumen,
    pelvic_b_pvr: data.bladder && data.bladder["Post-Void Residual"],
    pelvic_pod_fluid: data.pod && data.pod["Free Fluid"],
    pelvic_pod_depth: data.pod && data.pod["Fluid Depth"],
    pelvic_add: data.additional
  };
  for (var id in fields) {
    var field = document.getElementById(id);
    if (field && fields[id] != null) field.value = fields[id];
  }
}

function getStructuredPelvicFindings() {
  var sex = (val("patientSex") || "").toLowerCase();

  if (sex === "male") {
    var b_dist = val("mpelvic_b_dist") || "well distended";
    var b_wall = val("mpelvic_b_wall") || "normal wall thickness and smooth contours";
    var b_lumen = val("mpelvic_b_lumen") || "clear of internal echoes, calculi, or focal masses";
    var p_dim = val("mpelvic_p_dim");
    var p_vol = val("mpelvic_p_vol");
    var p_echo = val("mpelvic_p_echo") || "homogeneous echotexture";
    var p_cap = val("mpelvic_p_capsule") || "intact prostatic capsule";

    var text = "URINARY BLADDER: The urinary bladder is " + b_dist + " with " + b_wall + ". The lumen is " + b_lumen + ".\n\n";
    text += "PROSTATE GLAND: The prostate gland demonstrates " + p_echo + " and an " + p_cap + ". ";
    if (p_dim) text += "Dimensions measure " + p_dim + ". ";
    if (p_vol) text += "Estimated prostate volume is " + p_vol + ". ";
    text += "No intravesical median lobe protrusion or focal suspicious lesions noted.\n\n";
    text += "SEMINAL VESICLES & PELVIC SPACE: The seminal vesicles appear symmetrical and normal in morphology. No free fluid or pelvic collection in the rectovesical pouch.";
    return text;
  } else {
    var u_pos = val("pelvic_u_pos") || "anteverted";
    var u_size = val("pelvic_u_size") || "normal dimensions";
    var u_myo = val("pelvic_u_myo") || "homogeneous myometrial echotexture";
    var u_endo = val("pelvic_u_endo");
    var b_dist = val("pelvic_b_dist") || "adequately distended";
    var b_wall = val("pelvic_b_wall") || "normal wall thickness";

    var text = "UTERUS & ADNEXA: The uterus is " + u_pos + " with " + u_size + " and " + u_myo + ". ";
    if (u_endo) text += "Endometrial thickness measures " + u_endo + ". ";
    text += "Both ovaries appear normal in size and follicular pattern. Adnexae are clear bilaterally with no adnexal mass or localized tenderness.\n\n";
    text += "URINARY BLADDER: The urinary bladder is " + b_dist + " with " + b_wall + " and anechoic contents. No intraluminal lesion or calculus detected.\n\n";
    text += "POUCH OF DOUGLAS: No free pelvic fluid in the Pouch of Douglas.";
    return text;
  }
}