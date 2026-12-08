function abdominalField(key, label, type, options, settings) {
  settings = settings || {};
  return {
    key: key,
    label: label,
    type: type || "text",
    options: options || [],
    unit: settings.unit || "",
    linearUnit: LINEAR_MEASUREMENT_UNITS[settings.unit] ? settings.unit : "",
    when: settings.when || null,
    tooltip: settings.tooltip || "",
    placeholder: settings.placeholder || "",
    dimensionGroup: settings.dimensionGroup || null
  };
}

function abdominalChoice(value, tooltip) {
  return { value: value, label: value, tooltip: tooltip || "" };
}

function abdominalChoices(values, tooltips) {
  return values.map(function (value) {
    return abdominalChoice(value, tooltips && tooltips[value]);
  });
}

function abdominalWhen(key, values, matchAny) {
  return { key: key, values: Array.isArray(values) ? values : [values], matchAny: !!matchAny };
}

function abdominalTextWhen(key, label, when, settings) {
  settings = settings || {};
  settings.when = when;
  return abdominalField(key, label, settings.type || "text", [], settings);
}

function abdominalDimensionFields(key, label, when, volumeLabel) {
  var group = { key: key, volumeLabel: volumeLabel || "Calculated volume" };
  return [
    abdominalField(key + "Length", label + " — Length", "number", [], {
      unit: "cm", when: when, dimensionGroup: Object.assign({ axis: "length" }, group)
    }),
    abdominalField(key + "Ap", label + " — AP diameter", "number", [], {
      unit: "cm", when: when, dimensionGroup: Object.assign({ axis: "ap" }, group)
    }),
    abdominalField(key + "Transverse", label + " — Transverse diameter", "number", [], {
      unit: "cm", when: when, dimensionGroup: Object.assign({ axis: "transverse" }, group)
    })
  ];
}

function abdominalMultiWhen(key, label, choices, when, settings) {
  settings = settings || {};
  settings.when = when;
  return abdominalField(key, label, "multi", choices, settings);
}

function kidneyAbdominalFields(side) {
  var tooltips = {
    "Mild hydronephrosis": "Mild dilatation of the renal collecting system.",
    "Moderate hydronephrosis": "Moderate dilatation of the renal collecting system.",
    "Severe hydronephrosis": "Marked dilatation of the renal collecting system.",
    "Renal calculus": "A calculus identified within the kidney.",
    "Renal cyst": "A fluid-filled lesion within the kidney.",
    "Complex renal cyst": "A cystic renal lesion with internal complexity.",
    "Renal mass": "A focal renal lesion; describe its sonographic appearance.",
    "Renal cortical scarring": "Localised cortical tissue irregularity associated with scarring.",
    "Renal cortical thinning": "Reduced thickness of the renal cortex.",
    "Hydroureter": "Dilatation of the ureter.",
    "Urolithiasis": "A calculus within the urinary tract.",
    "Nephrolithiasis": "A calculus within the kidney."
  };
  return [
    abdominalField("visualisation", side + " renal visualisation", "select", abdominalChoices(["Visualised", "Not visualised", "Poorly visualised"])),
    abdominalField("length", "Length", "number", [], { unit: "cm", tooltip: "Adult renal length is commonly approximately 9–12 cm, with variation according to body size and examination technique." }),
    abdominalField("width", "Width", "number", [], { unit: "cm" }),
    abdominalField("apDiameter", "Anteroposterior diameter (optional)", "number", [], { unit: "cm" }),
    abdominalField("lengthAssessment", "Length interpretation (optional override)", "select", abdominalChoices(["", "Within expected limits", "Below common reference", "Above common reference", "Not assessed"])),
    abdominalField("corticalThickness", "Cortical thickness", "number", [], { unit: "mm" }),
    abdominalField("corticalEchogenicity", "Cortical echogenicity", "select", abdominalChoices(["Normal", "Increased", "Reduced"])),
    abdominalField("cmd", "Corticomedullary differentiation", "select", abdominalChoices(["Preserved", "Reduced", "Lost"])),
    abdominalField("parenchymalAppearance", "Renal parenchymal appearance", "select", abdominalChoices(["Normal", "Thinned", "Heterogeneous", "Coarse"])),
    abdominalField("collectingSystem", "Collecting system", "select", abdominalChoices([
      "Not dilated", "Hydronephrosis", "Pelvicalyceal dilatation", "Not adequately visualised"
    ], Object.assign({}, tooltips, {
      "Hydronephrosis": "Dilatation of the renal collecting system.",
      "Pelvicalyceal dilatation": "Dilatation of the renal pelvis and calyces."
    }))),
    abdominalField("hydronephrosisSeverity", "Hydronephrosis severity", "select", abdominalChoices(["Mild", "Moderate", "Severe"]), {
      when: abdominalWhen("collectingSystem", "Hydronephrosis")
    }),
    abdominalField("calycealDilatation", "Associated calyceal dilatation", "select", abdominalChoices(["Present", "Absent", "Not assessed"]), {
      when: abdominalWhen("collectingSystem", ["Hydronephrosis", "Pelvicalyceal dilatation"])
    }),
    abdominalTextWhen("collectingOther", "Additional collecting-system observations", abdominalWhen("collectingSystem", ["Hydronephrosis", "Pelvicalyceal dilatation"])),
    abdominalMultiWhen("observations", "Additional renal observations", abdominalChoices([
      "Renal calculus", "Renal cyst", "Complex renal cyst", "Renal mass", "Renal cortical scarring",
      "Renal cortical thinning", "Renal calcification", "Perinephric collection", "Hydroureter", "Urolithiasis", "Nephrolithiasis", "Others"
    ], tooltips)),
    abdominalField("calculusNumber", "Number of calculi", "select", abdominalChoices(["Single", "Multiple"]), {
      when: abdominalWhen("observations", ["Renal calculus", "Urolithiasis", "Nephrolithiasis"], true)
    }),
    abdominalField("calculusSize", "Maximum calculus size", "number", [], { unit: "mm", when: abdominalWhen("observations", ["Renal calculus", "Urolithiasis", "Nephrolithiasis"], true) }),
    abdominalField("calculusLocation", "Calculus location", "select", abdominalChoices(["Upper pole", "Mid pole", "Lower pole", "Renal pelvis", "Ureteropelvic junction"]), {
      when: abdominalWhen("observations", ["Renal calculus", "Urolithiasis", "Nephrolithiasis"], true)
    }),
    abdominalField("calculusShadowing", "Posterior acoustic shadowing", "select", abdominalChoices(["Present", "Absent", "Not assessed"]), {
      when: abdominalWhen("observations", ["Renal calculus", "Urolithiasis", "Nephrolithiasis"], true)
    }),
    abdominalField("cystNumber", "Number of cysts", "number", [], { unit: "", when: abdominalWhen("observations", ["Renal cyst", "Complex renal cyst"], true) }),
    abdominalTextWhen("cystLocation", "Cyst location", abdominalWhen("observations", ["Renal cyst", "Complex renal cyst"], true)),
    ...abdominalDimensionFields("cystDimensions", "Cyst dimensions", abdominalWhen("observations", ["Renal cyst", "Complex renal cyst"], true), "Calculated cyst volume"),
    abdominalField("cystAppearance", "Cyst appearance", "select", abdominalChoices(["Simple", "Complex"]), {
      when: abdominalWhen("observations", ["Renal cyst", "Complex renal cyst"], true)
    }),
    abdominalTextWhen("massLocation", "Mass location", abdominalWhen("observations", "Renal mass")),
    ...abdominalDimensionFields("massDimensions", "Mass dimensions", abdominalWhen("observations", "Renal mass"), "Calculated renal mass volume"),
    abdominalTextWhen("massEchogenicity", "Mass echogenicity", abdominalWhen("observations", "Renal mass")),
    abdominalField("massAppearance", "Solid or cystic appearance", "select", abdominalChoices(["Solid", "Cystic", "Mixed", "Indeterminate"]), {
      when: abdominalWhen("observations", "Renal mass")
    }),
    abdominalTextWhen("observationOther", "Additional description", abdominalWhen("observations", "Others")),
    abdominalTextWhen("other", "Other renal observations", null, { type: "textarea" })
  ];
}

function createAbdominalSections() {
  var liverAbnormal = abdominalWhen("echotexture", ["Heterogeneous", "Coarse", "Increased echogenicity", "Reduced echogenicity", "Nodular echotexture"]);
  var hepaticLesion = abdominalWhen("focalObservation", [
    "Simple hepatic cyst", "Hepatic hemangioma", "Focal solid lesion", "Multiple focal lesions",
    "Calcified lesion", "Complex cystic lesion", "Abscess-like collection", "Other focal observation", "Others"
  ]);
  var gallstones = abdominalWhen("lumen", ["Gallstones", "Multiple calculi"]);
  var polyps = abdominalWhen("lumen", "Polypoid lesion");
  var biliaryCalculus = abdominalWhen("observations", "Choledocholithiasis");
  var pancreasLesion = abdominalWhen("observations", ["Pancreatic cyst", "Focal pancreatic lesion"], true);
  var spleenLesion = abdominalWhen("focalObservation", ["Splenic cyst", "Splenic calcification", "Splenic infarction", "Splenic abscess-like lesion", "Focal solid lesion", "Multiple focal lesions", "Others"]);
  var ascites = abdominalWhen("freeFluid", ["Free fluid present", "Minimal free fluid", "Moderate free fluid", "Large-volume free fluid"]);
  var extraPeritoneal = abdominalWhen("observations", [
    "Peritoneal thickening", "Omental thickening", "Peritoneal nodules",
    "Loculated collection", "Intra-abdominal abscess-like collection", "Others"
  ], true);
  var wallHernia = abdominalWhen("abdominalWall", "Hernia");
  var aortaTooltips = {
    "Aneurysmal appearance": "Abnormal dilatation of the abdominal aorta. A diameter of 3.0 cm or greater is a commonly used adult screening threshold.",
    "Atherosclerotic changes": "Echogenic plaque-like changes along the arterial wall.",
    "Mural thrombus": "Thrombus attached to the vessel wall."
  };

  return [
    { title: "Liver", key: "liver", groups: [
      { title: "Liver size", fields: [
        abdominalField("liverSpan", "Liver span", "number", [], { unit: "cm", tooltip: "Craniocaudal measurement of the right hepatic lobe, usually obtained along the midclavicular line. Adult span is commonly around 13–15 cm; interpretation varies with body size and technique." }),
        abdominalField("sizeInterpretation", "Size interpretation (optional override)", "select", abdominalChoices(["", "Within expected limits", "Enlarged", "Reduced in size", "Not assessed"]))
      ]},
      { title: "Liver echotexture and surface", fields: [
        abdominalField("echotexture", "Echotexture", "select", abdominalChoices([
          "Homogeneous", "Heterogeneous", "Coarse", "Increased echogenicity", "Reduced echogenicity", "Nodular echotexture"
        ], {
          "Homogeneous": "Uniform echogenicity throughout the hepatic parenchyma.",
          "Heterogeneous": "Non-uniform hepatic echogenicity.",
          "Coarse": "Coarse or granular hepatic parenchymal appearance.",
          "Increased echogenicity": "Liver appears brighter than expected relative to the renal cortex.",
          "Reduced echogenicity": "Liver appears less echogenic than expected.",
          "Nodular echotexture": "Irregular or nodular hepatic parenchymal appearance."
        })),
        abdominalTextWhen("echotextureOther", "Specify additional observations", liverAbnormal),
        abdominalField("surface", "Surface and contour", "select", abdominalChoices(["Smooth", "Irregular", "Nodular", "Lobulated"], {
          "Smooth": "Regular external hepatic contour.",
          "Irregular": "Uneven hepatic surface.",
          "Nodular": "Multiple nodular surface contours.",
          "Lobulated": "Prominent lobulated hepatic outline."
        }))
      ]},
      { title: "Focal hepatic observations", fields: [
        abdominalField("focalObservation", "Focal observation", "select", abdominalChoices([
          "No focal lesion identified", "Simple hepatic cyst", "Hepatic hemangioma", "Focal solid lesion",
          "Multiple focal lesions", "Calcified lesion", "Complex cystic lesion", "Abscess-like collection",
          "Other focal observation", "Others"
        ], {
          "Hepatic hemangioma": "Benign vascular lesion within the liver.",
          "Calcified lesion": "Focal echogenic observation with calcification.",
          "Complex cystic lesion": "Cystic observation with internal complexity.",
          "Abscess-like collection": "Focal collection with sonographic features that may be seen with an abscess; correlate clinically."
        })),
        abdominalField("lesionNumber", "Number of lesions", "number", [], { when: hepaticLesion }),
        abdominalTextWhen("lesionLocation", "Location / lobe", hepaticLesion),
        ...abdominalDimensionFields("lesionDimensions", "Hepatic lesion dimensions", hepaticLesion, "Calculated lesion volume"),
        abdominalField("lesionEchogenicity", "Echogenicity / appearance", "select", abdominalChoices(["Anechoic", "Hypoechoic", "Hyperechoic", "Isoechoic", "Mixed echogenicity", "Complex"]), {
          when: hepaticLesion
        }),
        abdominalTextWhen("lesionDescription", "Additional description", hepaticLesion)
      ]},
      { title: "Additional hepatic observations", fields: [
        abdominalTextWhen("vascularObservations", "Intrahepatic vascular observations", null),
        abdominalField("portalVeinDiameter", "Portal vein diameter", "number", [], { unit: "mm" }),
        abdominalTextWhen("portalVeinFlow", "Portal vein flow assessment (if Doppler performed)", null),
        abdominalTextWhen("other", "Other hepatic observations", null, { type: "textarea" })
      ]}
    ]},
    { title: "Gallbladder", key: "gallbladder", groups: [
      { title: "Visualisation", fields: [
        abdominalField("visualisation", "Gallbladder visualisation", "select", abdominalChoices(["Visualised", "Not visualised", "Contracted", "Poorly visualised"])),
        abdominalTextWhen("visualisationReason", "Reason / relevant clinical history", abdominalWhen("visualisation", ["Not visualised", "Poorly visualised"]))
      ]},
      { title: "Size and wall", fields: [
        abdominalField("length", "Length", "number", [], { unit: "cm" }),
        abdominalField("width", "Width", "number", [], { unit: "cm" }),
        abdominalField("wallThickness", "Wall thickness", "number", [], { unit: "mm", tooltip: "Normal gallbladder wall thickness is generally ≤3 mm in a properly distended gallbladder. Consider degree of distension and clinical context." }),
        abdominalField("wallInterpretation", "Wall thickness interpretation (optional override)", "select", abdominalChoices(["", "Within common reference for a distended gallbladder", "Above common reference; correlate with distension and clinical context", "Not assessed"])),
        abdominalField("wallAppearance", "Wall appearance", "select", abdominalChoices(["Thin and regular", "Thickened", "Irregular", "Stratified"]))
      ]},
      { title: "Lumen and contents", fields: [
        abdominalField("lumen", "Lumen and contents", "select", abdominalChoices([
          "Anechoic", "Gallstones", "Sludge", "Multiple calculi", "Biliary microlithiasis", "Polypoid lesion", "Mass-like lesion", "Mixed contents", "Others"
        ], { "Gallstones": "Calculi within the gallbladder.", "Biliary microlithiasis": "Very small biliary calculi or echogenic foci.", "Sludge": "Dependent low-level echoes within the gallbladder lumen.", "Polypoid lesion": "A focal projection from the gallbladder wall." })),
        abdominalField("calculusNumber", "Number of calculi", "select", abdominalChoices(["Single", "Multiple"]), { when: gallstones }),
        abdominalField("calculusSize", "Maximum calculus size", "number", [], { unit: "mm", when: gallstones }),
        abdominalField("calculusLocation", "Calculus location", "select", abdominalChoices(["Neck", "Body", "Fundus", "Multiple locations"]), { when: gallstones }),
        abdominalField("calculusShadowing", "Acoustic shadowing", "select", abdominalChoices(["Present", "Absent", "Not assessed"]), { when: gallstones }),
        abdominalField("calculusMobility", "Mobility", "select", abdominalChoices(["Mobile", "Non-mobile", "Not assessed"]), { when: gallstones }),
        abdominalTextWhen("sludgeDescription", "Sludge description", abdominalWhen("lumen", "Sludge")),
        abdominalField("polypNumber", "Number of lesions", "number", [], { when: polyps }),
        abdominalField("polypSize", "Maximum lesion size", "number", [], { unit: "mm", when: polyps }),
        abdominalTextWhen("polypLocation", "Lesion location", polyps),
        abdominalTextWhen("lumenOther", "Specify other contents", abdominalWhen("lumen", "Others"))
      ]},
      { title: "Additional gallbladder observations", fields: [
        abdominalMultiWhen("observations", "Observations", abdominalChoices([
          "Pericholecystic fluid", "Sonographic Murphy's sign", "Wall hyperaemia (if Doppler performed)", "Other observations"
        ], {
          "Pericholecystic fluid": "Fluid adjacent to the gallbladder.",
          "Sonographic Murphy's sign": "Focal tenderness elicited by transducer pressure over the gallbladder.",
          "Wall hyperaemia (if Doppler performed)": "Increased vascular signal in the gallbladder wall on Doppler."
        }), null),
        abdominalTextWhen("otherObservations", "Additional description", abdominalWhen("observations", "Other observations", true), { type: "textarea" })
      ]}
    ]},
    { title: "Biliary Tree", key: "biliaryTree", groups: [
      { title: "Intrahepatic bile ducts", fields: [
        abdominalField("intrahepaticDucts", "Intrahepatic bile ducts", "select", abdominalChoices(["Not dilated", "Dilated", "Poorly visualised"], {
          "Dilated": "Increased calibre of the intrahepatic bile ducts."
        })),
        abdominalField("dilatationDegree", "Degree of dilatation", "select", abdominalChoices(["Mild", "Moderate", "Severe"]), { when: abdominalWhen("intrahepaticDucts", "Dilated") }),
        abdominalField("dilatationDistribution", "Distribution", "select", abdominalChoices(["Right-sided", "Left-sided", "Bilateral", "Diffuse"]), { when: abdominalWhen("intrahepaticDucts", "Dilated") }),
        abdominalTextWhen("ductObservations", "Additional observations", abdominalWhen("intrahepaticDucts", "Dilated"))
      ]},
      { title: "Common bile duct", fields: [
        abdominalField("cbdDiameter", "CBD diameter", "number", [], { unit: "mm", tooltip: "Approximately 6 mm is a general adult reference. Consider age, previous cholecystectomy and clinical context; this value is not a stand-alone diagnostic threshold." }),
        abdominalField("cbdInterpretation", "Interpretation (optional override)", "select", abdominalChoices(["", "Within expected limits", "Borderline calibre", "Dilated", "Not adequately visualised", "Not assessed"])),
        abdominalTextWhen("other", "Additional CBD observations", null)
      ]},
      { title: "Additional biliary observations", fields: [
        abdominalMultiWhen("observations", "Observations", abdominalChoices([
          "Biliary sludge", "Choledocholithiasis", "Biliary obstruction features", "Biliary stricture", "Others"
        ], {
          "Choledocholithiasis": "Calculus within the common bile duct.",
          "Biliary obstruction features": "Sonographic features that may accompany biliary obstruction.",
          "Biliary stricture": "Focal narrowing of a bile duct."
        })),
        abdominalField("calculusNumber", "Number of calculi", "number", [], { when: biliaryCalculus }),
        abdominalField("calculusSize", "Maximum calculus size", "number", [], { unit: "mm", when: biliaryCalculus }),
        abdominalTextWhen("calculusLocation", "Calculus location", biliaryCalculus),
        abdominalField("calculusShadowing", "Acoustic shadowing", "select", abdominalChoices(["Present", "Absent", "Not assessed"]), { when: biliaryCalculus }),
        abdominalTextWhen("observationDescription", "Additional descriptive details", abdominalWhen("observations", ["Biliary sludge", "Biliary obstruction features", "Biliary stricture"], true), { type: "textarea" }),
        abdominalTextWhen("observationOther", "Specify other biliary observation", abdominalWhen("observations", "Others", true))
      ]}
    ]},
    { title: "Pancreas", key: "pancreas", groups: [
      { title: "Visualisation", fields: [
        abdominalField("visualisation", "Pancreatic visualisation", "select", abdominalChoices(["Completely visualised", "Partially visualised", "Not adequately visualised"])),
        abdominalField("visualisedParts", "Parts visualised", "multi", abdominalChoices(["Head", "Body", "Tail", "Head and body", "Body and tail"]), { when: abdominalWhen("visualisation", "Partially visualised") })
      ]},
      { title: "Size and appearance", fields: [
        abdominalField("headAppearance", "Head appearance", "select", abdominalChoices(["Normal appearance", "Enlarged", "Reduced in size", "Heterogeneous", "Other"])),
        abdominalTextWhen("headDescription", "Head additional description", abdominalWhen("headAppearance", ["Enlarged", "Reduced in size", "Heterogeneous", "Other"])),
        abdominalField("bodyAppearance", "Body appearance", "select", abdominalChoices(["Normal appearance", "Enlarged", "Reduced in size", "Heterogeneous", "Other"])),
        abdominalTextWhen("bodyDescription", "Body additional description", abdominalWhen("bodyAppearance", ["Enlarged", "Reduced in size", "Heterogeneous", "Other"])),
        abdominalField("tailAppearance", "Tail appearance", "select", abdominalChoices(["Normal appearance", "Enlarged", "Reduced in size", "Heterogeneous", "Other"])),
        abdominalTextWhen("tailDescription", "Tail additional description", abdominalWhen("tailAppearance", ["Enlarged", "Reduced in size", "Heterogeneous", "Other"]))
      ]},
      { title: "Echotexture and additional observations", fields: [
        abdominalField("echotexture", "Echotexture", "select", abdominalChoices(["Homogeneous", "Heterogeneous", "Increased echogenicity", "Reduced echogenicity", "Coarse"])),
        abdominalMultiWhen("observations", "Additional observations", abdominalChoices([
          "Pancreatic calcifications", "Pancreatic cyst", "Focal pancreatic lesion", "Pancreatic duct dilatation",
          "Peripancreatic fluid collection", "Features suggestive of acute inflammation", "Others"
        ], { "Pancreatic calcifications": "Echogenic calcific focus within pancreatic tissue." })),
        abdominalField("ductDiameter", "Pancreatic duct diameter", "number", [], { unit: "mm", when: abdominalWhen("observations", "Pancreatic duct dilatation", true) }),
        abdominalTextWhen("lesionLocation", "Lesion / cyst location", pancreasLesion),
        ...abdominalDimensionFields("lesionDimensions", "Pancreatic lesion dimensions", pancreasLesion, "Calculated lesion volume"),
        abdominalTextWhen("lesionEchogenicity", "Lesion / cyst echogenicity", pancreasLesion),
        abdominalTextWhen("lesionDescription", "Additional lesion / cyst description", pancreasLesion),
        abdominalTextWhen("observationOther", "Specify other pancreatic observation", abdominalWhen("observations", "Others", true)),
        abdominalTextWhen("other", "Other pancreatic observations", null, { type: "textarea" })
      ]}
    ]},
    { title: "Spleen", key: "spleen", groups: [
      { title: "Splenic size and echotexture", fields: [
        abdominalField("length", "Spleen length", "number", [], { unit: "cm", tooltip: "Adult spleen length is commonly approximately 12 cm or less, although body size and examination technique influence the measurement." }),
        abdominalField("sizeInterpretation", "Size interpretation (optional override)", "select", abdominalChoices(["", "Within expected limits", "Enlarged", "Reduced in size", "Not assessed"])),
        abdominalField("echotexture", "Echotexture", "select", abdominalChoices(["Homogeneous", "Heterogeneous", "Coarse", "Increased echogenicity", "Reduced echogenicity"]))
      ]},
      { title: "Focal splenic observations", fields: [
        abdominalField("focalObservation", "Focal observation", "select", abdominalChoices([
          "No focal lesion identified", "Splenic cyst", "Splenic calcification", "Splenic infarction",
          "Splenic abscess-like lesion", "Focal solid lesion", "Multiple focal lesions", "Others"
        ], {
          "Splenic infarction": "Localised area of reduced blood supply within the spleen.",
          "Splenic abscess-like lesion": "Focal splenic observation with features that may be seen with an abscess; correlate clinically."
        })),
        abdominalField("lesionNumber", "Number of lesions", "number", [], { when: spleenLesion }),
        abdominalTextWhen("lesionLocation", "Location", spleenLesion),
        ...abdominalDimensionFields("lesionDimensions", "Splenic lesion dimensions", spleenLesion, "Calculated lesion volume"),
        abdominalTextWhen("lesionEchogenicity", "Echogenicity", spleenLesion),
        abdominalTextWhen("lesionDescription", "Additional description", spleenLesion),
        abdominalTextWhen("other", "Additional splenic observations", null, { type: "textarea" })
      ]}
    ]},
    { title: "Right Kidney", key: "rightKidney", groups: [{ title: "Right renal assessment", fields: kidneyAbdominalFields("Right") }] },
    { title: "Left Kidney", key: "leftKidney", groups: [{ title: "Left renal assessment", fields: kidneyAbdominalFields("Left") }] },
    { title: "Urinary Bladder", key: "bladder", groups: [
      { title: "Visualisation and distension", fields: [
        abdominalField("visualisation", "Bladder visualisation", "select", abdominalChoices(["Visualised", "Not visualised", "Poorly visualised"])),
        abdominalField("distension", "Bladder distension", "select", abdominalChoices(["Adequately distended", "Underfilled", "Overdistended", "Empty"]))
      ]},
      { title: "Wall", fields: [
        abdominalField("wallThickness", "Wall thickness", "number", [], { unit: "mm", tooltip: "Bladder wall thickness depends on distension. Interpret measurements with the degree of bladder filling." }),
        abdominalField("wallAppearance", "Wall appearance", "select", abdominalChoices(["Smooth and regular", "Thickened", "Irregular", "Trabeculated"])),
        abdominalTextWhen("wallOther", "Additional wall observations", abdominalWhen("wallAppearance", ["Thickened", "Irregular", "Trabeculated"]))
      ]},
      { title: "Contents", fields: [
        abdominalField("contents", "Bladder contents", "select", abdominalChoices(["Anechoic", "Internal echoes", "Mobile echogenic debris", "Calculus", "Blood clot-like appearance", "Mass-like lesion", "Others"])),
        abdominalField("calculusNumber", "Number of calculi", "number", [], { when: abdominalWhen("contents", "Calculus") }),
        abdominalField("calculusSize", "Maximum calculus size", "number", [], { unit: "mm", when: abdominalWhen("contents", "Calculus") }),
        abdominalField("calculusMobility", "Calculus mobility", "select", abdominalChoices(["Mobile", "Non-mobile", "Not assessed"]), { when: abdominalWhen("contents", "Calculus") }),
        abdominalField("calculusShadowing", "Acoustic shadowing", "select", abdominalChoices(["Present", "Absent", "Not assessed"]), { when: abdominalWhen("contents", "Calculus") }),
        abdominalTextWhen("massLocation", "Mass location", abdominalWhen("contents", "Mass-like lesion")),
        ...abdominalDimensionFields("massDimensions", "Bladder mass dimensions", abdominalWhen("contents", "Mass-like lesion"), "Calculated mass volume"),
        abdominalField("massAttachment", "Attachment", "select", abdominalChoices(["Broad-based", "Pedunculated", "Uncertain"]), { when: abdominalWhen("contents", "Mass-like lesion") }),
        abdominalTextWhen("contentsOther", "Specify other contents", abdominalWhen("contents", "Others"))
      ]},
      { title: "Additional bladder observations", fields: [
        abdominalField("preVoidVolume", "Pre-void bladder volume", "number", [], { unit: "mL" }),
        abdominalField("postVoidResidual", "Post-void residual volume", "number", [], { unit: "mL" }),
        abdominalTextWhen("diverticulum", "Bladder diverticulum", null),
        abdominalField("uretericJets", "Ureteric jets (if assessed)", "select", abdominalChoices(["Both visualised", "Right visualised", "Left visualised", "Not visualised", "Not assessed"])),
        abdominalTextWhen("other", "Other bladder observations", null, { type: "textarea" })
      ]}
    ]},
    { title: "Prostate", key: "prostate", groups: [
      { title: "Prostate assessment", fields: [
        abdominalField("visualisation", "Prostate visualisation", "select", abdominalChoices(["Visualised", "Not visualised", "Poorly visualised"])),
        abdominalField("appearance", "Prostate appearance", "select", abdominalChoices(["Normal", "Enlarged", "Heterogeneous", "Focal lesion", "Other"])),
        abdominalTextWhen("other", "Additional prostate observations", abdominalWhen("appearance", ["Focal lesion", "Other"]))
      ]},
      { title: "Prostate measurements", fields: [
        abdominalField("length", "Length", "number", [], { unit: "cm" }),
        abdominalField("apDiameter", "AP diameter", "number", [], { unit: "cm" }),
        abdominalField("transverse", "Transverse diameter", "number", [], { unit: "cm" }),
        abdominalField("postVoidResidual", "Post-void residual urine volume", "number", [], { unit: "mL" })
      ]}
    ]},
    { title: "Abdominal Aorta and IVC", key: "aortaIvc", groups: [
      { title: "Abdominal aorta", fields: [
        abdominalField("aortaVisualisation", "Aorta visualisation", "select", abdominalChoices(["Completely visualised", "Partially visualised", "Not adequately visualised"])),
        abdominalField("aortaProximal", "Proximal aorta diameter", "number", [], { unit: "cm" }),
        abdominalField("aortaMid", "Mid aorta diameter", "number", [], { unit: "cm" }),
        abdominalField("aortaDistal", "Distal aorta diameter", "number", [], { unit: "cm" }),
        abdominalField("aortaInterpretation", "Aortic diameter interpretation (optional override)", "select", abdominalChoices(["", "Below common adult screening threshold", "Meets commonly used 3.0 cm screening threshold", "Not assessed"])),
        abdominalMultiWhen("aortaAppearance", "Aortic appearance", abdominalChoices(["Normal calibre", "Dilated", "Aneurysmal appearance", "Atherosclerotic changes", "Mural thrombus", "Others"], aortaTooltips)),
        abdominalTextWhen("aortaOther", "Specify other aortic appearance", abdominalWhen("aortaAppearance", "Others", true)),
        abdominalTextWhen("aortaObservations", "Additional aortic observations", null, { type: "textarea" })
      ]},
      { title: "Inferior vena cava (IVC)", fields: [
        abdominalField("ivcVisualisation", "IVC visualisation", "select", abdominalChoices(["Visualised", "Partially visualised", "Not adequately visualised"])),
        abdominalField("ivcAppearance", "IVC appearance", "select", abdominalChoices(["Normal calibre", "Dilated", "Reduced calibre", "Other"])),
        abdominalTextWhen("ivcOther", "Specify other IVC appearance", abdominalWhen("ivcAppearance", "Other")),
        abdominalTextWhen("ivcObservations", "Additional IVC observations", null, { type: "textarea" })
      ]}
    ]},
    { title: "Peritoneal Cavity and Ascites", key: "peritoneum", groups: [
      { title: "Free fluid", fields: [
        abdominalField("freeFluid", "Free fluid", "select", abdominalChoices(["No free fluid identified", "Free fluid present", "Minimal free fluid", "Moderate free fluid", "Large-volume free fluid"], {
          "Minimal free fluid": "Small-volume free fluid within the peritoneal cavity.",
          "Moderate free fluid": "Moderate-volume free fluid within the peritoneal cavity.",
          "Large-volume free fluid": "Large-volume free fluid within the peritoneal cavity."
        })),
        abdominalMultiWhen("distribution", "Distribution", abdominalChoices(["Perihepatic space", "Perisplenic space", "Right paracolic gutter", "Left paracolic gutter", "Pelvic cavity", "Interloop spaces", "Generalised distribution"]), ascites),
        abdominalField("fluidCharacteristics", "Fluid characteristics", "select", abdominalChoices(["Anechoic", "Low-level internal echoes", "Complex fluid", "Septated fluid"]), { when: ascites })
      ]},
      { title: "Additional peritoneal observations", fields: [
        abdominalMultiWhen("observations", "Observations", abdominalChoices([
          "Peritoneal thickening", "Omental thickening", "Peritoneal nodules", "Loculated collection", "Intra-abdominal abscess-like collection", "Others"
        ], {
          "Peritoneal thickening": "Increased thickness of the peritoneal lining.",
          "Omental thickening": "Increased thickness or echogenicity of the omental tissue.",
          "Peritoneal nodules": "Discrete nodular observations along the peritoneal surface.",
          "Loculated collection": "A fluid collection contained within defined boundaries.",
          "Intra-abdominal abscess-like collection": "A focal collection with features that may be seen with an abscess; correlate clinically."
        })),
        abdominalTextWhen("observationLocation", "Location", extraPeritoneal),
        ...abdominalDimensionFields("observationDimensions", "Collection dimensions", extraPeritoneal, "Calculated collection volume"),
        abdominalTextWhen("observationAppearance", "Appearance", extraPeritoneal),
        abdominalTextWhen("observationDescription", "Additional description", extraPeritoneal),
        abdominalTextWhen("observationOther", "Specify other peritoneal observation", abdominalWhen("observations", "Others", true))
      ]}
    ]},
    { title: "Additional Abdominal Observations", key: "additional", groups: [
      { title: "Bowel observations", fields: [
        abdominalField("bowelObservations", "Bowel observations", "multi", abdominalChoices(["No significant sonographic observation", "Dilated bowel loops", "Increased bowel wall thickness", "Altered bowel peristalsis", "Focal bowel wall lesion", "Others"])),
        abdominalTextWhen("bowelDescription", "Additional description", abdominalWhen("bowelObservations", ["Dilated bowel loops", "Increased bowel wall thickness", "Altered bowel peristalsis", "Focal bowel wall lesion", "Others"], true))
      ]},
      { title: "Appendix", fields: [
        abdominalField("appendixAssessment", "Appendix assessment", "multi", abdominalChoices(["Visualised", "Not visualised", "Normal appearance", "Non-compressible", "Enlarged", "Periappendiceal fluid", "Appendicolith", "Others"])),
        abdominalField("appendixDiameter", "Appendiceal diameter", "number", [], { unit: "mm", when: abdominalWhen("appendixAssessment", ["Visualised", "Enlarged", "Non-compressible", "Normal appearance"], true) }),
        abdominalTextWhen("appendixDescription", "Additional description", abdominalWhen("appendixAssessment", ["Non-compressible", "Enlarged", "Periappendiceal fluid", "Appendicolith", "Others"], true))
      ]},
      { title: "Abdominal wall", fields: [
        abdominalField("abdominalWall", "Abdominal wall observation", "multi", abdominalChoices(["No focal observation", "Hernia", "Abdominal wall mass", "Fluid collection", "Others"], {
          "Hernia": "Protrusion of tissue through a defect in the abdominal wall."
        })),
        abdominalTextWhen("herniaLocation", "Hernia location", wallHernia),
        abdominalTextWhen("herniaContents", "Hernia contents", wallHernia),
        abdominalField("herniaReducibility", "Hernia reducibility", "select", abdominalChoices(["Reducible", "Non-reducible", "Not assessed"]), { when: wallHernia }),
        ...abdominalDimensionFields("herniaDimensions", "Hernia defect dimensions", wallHernia, "Calculated defect volume"),
        abdominalTextWhen("wallDescription", "Additional abdominal wall observations", abdominalWhen("abdominalWall", ["Hernia", "Abdominal wall mass", "Fluid collection", "Others"], true)),
        abdominalTextWhen("other", "Other abdominal observations", null, { type: "textarea" })
      ]}
    ]}
  ];
}

var ABD_SECTIONS = createAbdominalSections();
var abdominalState = createEmptyAbdominalState();

function createEmptyAbdominalState() {
  var state = {};
  ABD_SECTIONS.forEach(function (section) { state[section.key] = {}; });
  state.scope = "";
  return state;
}

function abdominalInputId(sectionKey, fieldKey) {
  return "abd-" + sectionKey + "-" + fieldKey;
}

function abdominalValueMatches(value, when) {
  if (!when) return true;
  var current = value[when.key];
  if (Array.isArray(current)) {
    return current.some(function (item) { return when.values.indexOf(item) >= 0; });
  }
  return when.values.indexOf(current) >= 0;
}

function abdominalFieldIsVisible(data, field) {
  return abdominalValueMatches(data, field.when);
}

function abdominalRenderTooltip(text) {
  if (!text) return "";
  return '<button type="button" class="abd-tooltip" aria-label="More information" aria-expanded="false">' +
    '<span aria-hidden="true">i</span><span class="abd-tooltip-bubble" role="tooltip">' + escapeHtml(text) + '</span></button>';
}

function renderAbdominalField(section, field) {
  var data = abdominalState[section.key] || {};
  var value = data[field.key];
  var visible = abdominalFieldIsVisible(data, field);
  var id = abdominalInputId(section.key, field.key);
  var html = '<div class="form-field abd-field"' + (visible ? "" : ' hidden') + ' data-abd-field="' + section.key + '.' + field.key + '">';
  var displayUnit = field.linearUnit ? getMeasurementUnit() : field.unit;
  var displayLabel = abdominalDisplayText(field.label) + (displayUnit ? ' (' + displayUnit + ')' : '');
  var displayTooltip = field.tooltip && field.linearUnit ?
    convertLinearText(field.tooltip, field.linearUnit, getMeasurementUnit(), false) : field.tooltip;
  html += '<label for="' + id + '">' + escapeHtml(displayLabel) + abdominalRenderTooltip(displayTooltip) + '</label>';
  if (field.type === "select") {
    html += '<select id="' + id + '" data-abd="' + section.key + '.' + field.key + '"><option value="">-- Select --</option>';
    field.options.forEach(function (option) {
      var optionValue = typeof option === "string" ? option : option.value;
      var optionLabel = abdominalDisplayText(typeof option === "string" ? option : option.label);
      var optionTooltip = typeof option === "string" ? "" : abdominalDisplayText(option.tooltip);
      html += '<option value="' + escapeHtml(optionValue) + '"' + (String(value || "") === optionValue ? " selected" : "") +
        (optionTooltip ? ' title="' + escapeHtml(optionTooltip) + '"' : "") + '>' + escapeHtml(optionLabel) + '</option>';
    });
    html += '</select>';
  } else if (field.type === "multi") {
    var selected = Array.isArray(value) ? value : [];
    html += '<div class="abd-check-options">';
    field.options.forEach(function (option) {
      var optionValue = typeof option === "string" ? option : option.value;
      var optionLabel = typeof option === "string" ? option : option.label;
      var optionTooltip = typeof option === "string" ? "" : abdominalDisplayText(option.tooltip);
      var inputId = id + "-" + selected.length + "-" + field.options.indexOf(option);
      html += '<label class="abd-check-option" for="' + inputId + '"' + (optionTooltip ? ' title="' + escapeHtml(optionTooltip) + '"' : "") + '>';
      html += '<input id="' + inputId + '" type="checkbox" data-abd="' + section.key + '.' + field.key + '" value="' + escapeHtml(optionValue) + '"' +
        (selected.indexOf(optionValue) >= 0 ? " checked" : "") + '><span>' + escapeHtml(optionLabel) + '</span></label>';
    });
    html += '</div>';
  } else if (field.type === "textarea") {
    var textareaValue = field.linearUnit ? displayCanonicalLinearText(value || "", getMeasurementUnit()) :
      abdominalDisplayText(value || "");
    html += '<textarea id="' + id + '" data-abd="' + section.key + '.' + field.key + '" data-rendered-value="' + escapeHtml(textareaValue) + '" rows="3"' +
      (field.placeholder ? ' placeholder="' + escapeHtml(field.placeholder) + '"' : "") + '>' + escapeHtml(textareaValue) + '</textarea>';
  } else {
    var numeric = field.type === "number";
    var numericMeasurement = numeric && (field.linearUnit || field.unit === "mL");
    if (field.linearUnit && value != null && String(value).trim() !== "") {
      value = numeric ? formatLinearNumber(value, getMeasurementUnit()) :
        displayCanonicalLinearText(value, getMeasurementUnit());
    } else if (!numeric) {
      value = abdominalDisplayText(value || "");
    }
    html += '<input id="' + id + '" type="' + (numeric ? "number" : "text") + '" data-abd="' + section.key + '.' + field.key + '"' +
      (numeric ? ' min="0" step="any"' : "") +
      (numericMeasurement ? ' inputmode="decimal" data-numeric-only="true"' : "") +
      (field.linearUnit ? ' data-linear-unit="' + getMeasurementUnit() + '"' : "") +
      ' data-rendered-value="' + escapeHtml(value == null ? "" : value) + '"' +
      (field.placeholder ? ' placeholder="' + escapeHtml(field.placeholder) + '"' : "") +
      ' value="' + escapeHtml(value == null ? "" : value) + '" />';
  }
  html += '</div>';
  return html;
}

function refreshAbdominalConditionalFields(container) {
  if (!container) return;
  var fields = container.querySelectorAll("[data-abd-field]");
  for (var i = 0; i < fields.length; i++) {
    var path = fields[i].getAttribute("data-abd-field").split(".");
    var section = ABD_SECTIONS.filter(function (item) { return item.key === path[0]; })[0];
    if (!section) continue;
    var field = null;
    section.groups.forEach(function (group) {
      group.fields.forEach(function (candidate) { if (candidate.key === path[1]) field = candidate; });
    });
    fields[i].hidden = !field || !abdominalFieldIsVisible(abdominalState[section.key] || {}, field);
  }
}

function renderAbdominalModule() {
  var container = document.getElementById("examModuleContainer");
  var title = document.getElementById("examModuleTitle");
  if (!container || !title) return;
  title.textContent = "Abdominal Examination";
  var html = '<div class="module-section"><h3 class="module-subtitle">Examination Scope</h3><div class="form-field pelvic-field">';
  html += '<label for="abdominalScope">Examination scope</label><select id="abdominalScope">';
  var scopeOptions = ["Complete abdominal ultrasound", "Hepatobiliary ultrasound", "Renal ultrasound", "Urinary tract ultrasound", "Targeted abdominal ultrasound", "Other"];
  scopeOptions.forEach(function (scope) {
    html += '<option value="' + escapeHtml(scope) + '"' + (abdominalState.scope === scope ? " selected" : "") + '>' + escapeHtml(scope) + '</option>';
  });
  html += '</select></div></div>';
  ABD_SECTIONS.forEach(function (section) {
    if (section.key === "prostate" && !abdominalIsMale()) return;
    html += '<section class="abd-organ-section"><h3 class="ob-structured-title">' + escapeHtml(section.title) + '</h3>';
    section.groups.forEach(function (group) {
      html += '<fieldset class="ob-structured-card abd-group"><legend>' + escapeHtml(group.title) + '</legend><div class="ob-structured-grid">';
      group.fields.forEach(function (field) { html += renderAbdominalField(section, field); });
      if (section.key === "prostate" && group.title === "Prostate measurements") {
        html += '<div class="form-field pelvic-calculated-value"><label>Calculated prostate volume</label><output id="abd-prostate-volume">-</output></div>';
      }
      if (section.key === "rightKidney" || section.key === "leftKidney") {
        html += '<div class="form-field pelvic-calculated-value"><label>Calculated renal volume</label><output id="abd-' +
          section.key + '-volume">-</output></div>';
      }
      html += '</div></fieldset>';
    });
    html += '</section>';
  });
  container.innerHTML = html;
  bindNumericMeasurementInputs(container);
  var scopeSelect = document.getElementById("abdominalScope");
  if (scopeSelect) {
    scopeSelect.addEventListener("change", function () {
      abdominalState.scope = this.value;
      if (typeof updatePreview === "function") updatePreview();
      if (typeof scheduleWorkingCopySave === "function") scheduleWorkingCopySave();
    });
  }
  container.oninput = handleAbdominalInput;
  container.onchange = handleAbdominalInput;
  container.onclick = function (event) {
    var tooltip = event.target.closest ? event.target.closest(".abd-tooltip") : null;
    if (!tooltip) return;
    var expanded = tooltip.getAttribute("aria-expanded") === "true";
    tooltip.setAttribute("aria-expanded", expanded ? "false" : "true");
    tooltip.classList.toggle("abd-tooltip-open", !expanded);
  };
  refreshAbdominalConditionalFields(container);
  updateAbdominalCalculatedVolumes();
}

function abdominalIsMale() {
  return String(val("patientSex") || "").toLowerCase() === "male";
}

function abdominalCalculatedVolume(sectionKey, dimensionKeys) {
  var data = abdominalState[sectionKey] || {};
  var unit = getMeasurementUnit();
  var dimensions = dimensionKeys.map(function (key) {
    var value = data[key];
    if (value == null || String(value).trim() === "") return "";
    return String(linearFromMillimetres(value, unit));
  });
  return calculateEllipsoidVolume(dimensions[0], dimensions[1], dimensions[2], unit, 0.523);
}

function updateAbdominalCalculatedVolumes() {
  var prostate = document.getElementById("abd-prostate-volume");
  if (prostate) {
    var prostateVolume = abdominalCalculatedVolume("prostate", ["length", "apDiameter", "transverse"]);
    prostate.textContent = prostateVolume == null ? "-" : formatCalculatedVolume(prostateVolume);
  }
  ["rightKidney", "leftKidney"].forEach(function (key) {
    var output = document.getElementById("abd-" + key + "-volume");
    if (!output) return;
    var volume = abdominalCalculatedVolume(key, ["length", "width", "apDiameter"]);
    output.textContent = volume == null ? "-" : formatCalculatedVolume(volume);
  });
}

function handleAbdominalInput(event) {
  var target = event.target;
  var attr = target.getAttribute("data-abd");
  if (!attr) return;
  var parts = attr.split(".");
  var section = parts[0];
  var key = parts.slice(1).join(".");
  if (!abdominalState[section]) abdominalState[section] = {};
  if (target.type === "checkbox") {
    var selected = Array.isArray(abdominalState[section][key]) ? abdominalState[section][key].slice() : [];
    if (target.checked && selected.indexOf(target.value) < 0) selected.push(target.value);
    if (!target.checked) selected = selected.filter(function (item) { return item !== target.value; });
    var exclusiveValues = {
      "aortaIvc.aortaAppearance": "Normal calibre",
      "additional.bowelObservations": "No significant sonographic observation",
      "additional.appendixAssessment": "Not visualised",
      "additional.abdominalWall": "No focal observation"
    };
    var exclusiveValue = exclusiveValues[section + "." + key];
    if (exclusiveValue && target.checked) {
      if (target.value === exclusiveValue) selected = [exclusiveValue];
      else selected = selected.filter(function (item) { return item !== exclusiveValue; });
    }
    if (section === "additional" && key === "appendixAssessment" && target.checked) {
      if (target.value === "Not visualised") selected = ["Not visualised"];
      else if (target.value === "Normal appearance") selected = selected.filter(function (item) { return item !== "Not visualised"; });
    }
    abdominalState[section][key] = selected;
  } else {
    var field = getAbdominalField(section, key);
    abdominalState[section][key] = field && field.linearUnit && target.value !== "" ?
      (field.type === "number" ? canonicalLinearValue(target.value, getMeasurementUnit()) :
        canonicalizeLinearText(target.value, getMeasurementUnit(), false)) :
      ((target.type === "text" || target.tagName === "TEXTAREA") && hasExplicitLinearUnitText(target.value) ?
        canonicalizeLinearText(target.value, getMeasurementUnit(), false) : target.value);
  }
  if (target.hasAttribute("data-rendered-value")) target.setAttribute("data-rendered-value", target.value);
  refreshAbdominalConditionalFields(document.getElementById("examModuleContainer"));
  updateAbdominalCalculatedVolumes();
  if (typeof updatePreview === "function") updatePreview();
}

function collectAbdominalInputs() {
  var container = document.getElementById("examModuleContainer");
  if (!container || appState.examType !== "abdominal") return;
  var elements = container.querySelectorAll("[data-abd]");
  for (var i = 0; i < elements.length; i++) {
    var element = elements[i];
    var parts = element.getAttribute("data-abd").split(".");
    var section = parts[0];
    var key = parts.slice(1).join(".");
    if (!abdominalState[section]) abdominalState[section] = {};
    if (element.type === "checkbox") {
      if (!Array.isArray(abdominalState[section][key])) abdominalState[section][key] = [];
      continue;
    }
    var field = getAbdominalField(section, key);
    if (element.hasAttribute("data-rendered-value") && element.value === element.getAttribute("data-rendered-value")) continue;
    abdominalState[section][key] = field && field.linearUnit && element.value !== "" ?
      (field.type === "number" ? canonicalLinearValue(element.value, getMeasurementUnit()) :
        canonicalizeLinearText(element.value, getMeasurementUnit(), false)) :
      ((element.type === "text" || element.tagName === "TEXTAREA") && hasExplicitLinearUnitText(element.value) ?
        canonicalizeLinearText(element.value, getMeasurementUnit(), false) : element.value);
    if (element.hasAttribute("data-rendered-value")) element.setAttribute("data-rendered-value", element.value);
  }
}

function getAbdominalField(sectionKey, fieldKey) {
  var section = ABD_SECTIONS.filter(function (item) { return item.key === sectionKey; })[0];
  if (!section) return null;
  for (var groupIndex = 0; groupIndex < section.groups.length; groupIndex++) {
    for (var fieldIndex = 0; fieldIndex < section.groups[groupIndex].fields.length; fieldIndex++) {
      var field = section.groups[groupIndex].fields[fieldIndex];
      if (field.key === fieldKey) return field;
    }
  }
  return null;
}

function abdominalNumber(value) {
  if (value == null || String(value).trim() === "") return null;
  var number = Number(value);
  return isFinite(number) && number >= 0 ? number : null;
}

function abdominalDisplayText(value) {
  return value == null ? "" : convertLinearText(String(value), "cm", getMeasurementUnit(), false);
}

function abdominalInterpretation(sectionKey, data) {
  var value;
  if (sectionKey === "liver") {
    value = abdominalNumber(data.liverSpan);
    if (value == null) return "";
    if (value > 150) return "Above common adult reference; consider body size and technique";
    if (value < 130) return "Below common adult reference; consider body size and technique";
    return "Within common adult reference range";
  }
  if (sectionKey === "gallbladder") {
    value = abdominalNumber(data.wallThickness);
    if (value == null) return "";
    return value > 3 ? "Above common reference for a properly distended gallbladder; consider distension and clinical context" :
      "Within common reference for a properly distended gallbladder";
  }
  if (sectionKey === "biliaryTree") {
    value = abdominalNumber(data.cbdDiameter);
    if (value == null) return "";
    if (value > 6) return "Above general adult reference; consider age, prior cholecystectomy and clinical context";
    return "Within general adult reference; consider clinical context";
  }
  if (sectionKey === "spleen") {
    value = abdominalNumber(data.length);
    if (value == null) return "";
    return value > 120 ? "Above common adult reference; consider body size and technique" : "Within common adult reference";
  }
  if (sectionKey === "rightKidney" || sectionKey === "leftKidney") {
    value = abdominalNumber(data.length);
    if (value == null) return "";
    if (value < 90) return "Below common adult reference; consider body size and clinical context";
    if (value > 120) return "Above common adult reference; consider body size and clinical context";
    return "Within common adult reference";
  }
  return "";
}

function abdominalAortaInterpretation(data) {
  var diameters = [data.aortaProximal, data.aortaMid, data.aortaDistal].map(abdominalNumber).filter(function (value) { return value != null; });
  if (!diameters.length) return "";
  var threshold = formatLinearValue(30, getMeasurementUnit());
  return Math.max.apply(Math, diameters) >= 30 ? "Largest measured diameter meets the commonly used " + threshold + " adult screening threshold" :
    "Measured diameters are below the commonly used " + threshold + " adult screening threshold";
}

function abdominalReportValue(field, value, precision) {
  if (field.linearUnit) {
    if (value == null || String(value).trim() === "") return "";
    return field.type === "number" ? formatLinearValue(value, getMeasurementUnit(), precision) :
      displayCanonicalLinearText(value, getMeasurementUnit(), precision);
  }
  if (field.type === "select") {
    var selectedValue = value == null ? "" : String(value);
    if (!selectedValue || !field.options.some(function (option) {
      return (typeof option === "string" ? option : option.value) === selectedValue;
    })) return "";
    var selectedOption = field.options.filter(function (option) {
      return (typeof option === "string" ? option : option.value) === selectedValue;
    })[0];
    value = abdominalDisplayText(typeof selectedOption === "string" ? selectedOption : selectedOption.label);
  } else if (field.type === "multi") {
    value = Array.isArray(value) ? value.map(function (item) {
      var option = field.options.filter(function (candidate) {
        return (typeof candidate === "string" ? candidate : candidate.value) === item;
      })[0];
      return option == null ? "" : abdominalDisplayText(typeof option === "string" ? option : option.label);
    }).filter(Boolean).join(", ") : "";
  }
  if (field.type === "number") {
    var number = abdominalNumber(value);
    if (number == null) return "";
    return String(value) + (field.unit ? " " + field.unit : "");
  }
  if (value == null || String(value).trim() === "") return "";
  return abdominalDisplayText(String(value).trim());
}

function getAbdominalReportSections() {
  collectAbdominalInputs();
  var result = [];
  if (abdominalState.scope) {
    result.push({
      title: "Examination Scope",
      groups: [{ title: "", rows: [["Scope", abdominalState.scope]] }]
    });
  }
  ABD_SECTIONS.forEach(function (section) {
    if (section.key === "prostate" && !abdominalIsMale()) return;
    var data = abdominalState[section.key] || {};
    var rows = [];
    section.groups.forEach(function (group) {
      var groupRows = [];
      var dimensionGroups = {};
      group.fields.forEach(function (field) {
        if (section.key === "bladder" && field.key === "postVoidResidual" && abdominalIsMale()) return;
        if (!abdominalFieldIsVisible(data, field)) return;
        var dimensionField = /(?:length|width|height|ap diameter|anteroposterior diameter|transverse diameter|dimensions?)/i.test(field.label);
        var value = abdominalReportValue(field, data[field.key], dimensionField ? 2 : undefined);
        if (value) groupRows.push([
          abdominalDisplayText(field.label) + (field.linearUnit ? " (" + LINEAR_MEASUREMENT_UNITS[getMeasurementUnit()].abbreviation + ")" : ""),
          value
        ]);
        if (field.dimensionGroup) {
          if (!dimensionGroups[field.dimensionGroup.key]) {
            dimensionGroups[field.dimensionGroup.key] = {
              definition: field.dimensionGroup,
              values: {}
            };
          }
          dimensionGroups[field.dimensionGroup.key].values[field.dimensionGroup.axis] = data[field.key];
        }
      });
      Object.keys(dimensionGroups).forEach(function (key) {
        var dimensionGroup = dimensionGroups[key];
        var values = dimensionGroup.values;
        var volumeDimensions = ["length", "ap", "transverse"].map(function (axis) {
          return values[axis] == null || String(values[axis]).trim() === "" ? "" :
            String(linearFromMillimetres(values[axis], getMeasurementUnit()));
        });
        var volume = calculateEllipsoidVolume(
          volumeDimensions[0], volumeDimensions[1], volumeDimensions[2], getMeasurementUnit(), 0.523
        );
        if (volume != null) groupRows.push([
          dimensionGroup.definition.volumeLabel,
          formatCalculatedVolume(volume)
        ]);
      });
      if (group.key === "bladderVolume") return;
      if (groupRows.length) rows.push({ title: group.title, rows: groupRows });
    });

    if (section.key === "prostate" && abdominalIsMale()) {
      var prostateGroup = rows.filter(function (group) { return group.title === "Prostate measurements"; })[0];
      if (!prostateGroup) { prostateGroup = { title: "Prostate measurements", rows: [] }; rows.push(prostateGroup); }
      var prostateVolume = abdominalCalculatedVolume("prostate", ["length", "apDiameter", "transverse"]);
      if (prostateVolume != null) prostateGroup.rows.push(["Calculated volume", formatCalculatedVolume(prostateVolume)]);
      var residual = abdominalNumber(data.postVoidResidual);
      if (residual == null) residual = abdominalNumber((abdominalState.bladder || {}).postVoidResidual);
      if (residual != null && !prostateGroup.rows.some(function (row) {
        return /^Post-void residual urine volume/i.test(row[0]);
      })) {
        prostateGroup.rows.push(["Post-void residual urine volume", residual + " mL"]);
      }
    }
    if (section.key === "rightKidney" || section.key === "leftKidney") {
      var kidneyGroup = rows.length ? rows[0] : { title: "Renal assessment", rows: [] };
      if (!rows.length) rows.push(kidneyGroup);
      var renalVolume = abdominalCalculatedVolume(section.key, ["length", "width", "apDiameter"]);
      if (renalVolume != null) kidneyGroup.rows.push(["Calculated renal volume", formatCalculatedVolume(renalVolume)]);
    }

    var interpretation = "";
    if (section.key === "liver") interpretation = data.sizeInterpretation || abdominalInterpretation(section.key, data);
    else if (section.key === "gallbladder") interpretation = data.wallInterpretation || abdominalInterpretation(section.key, data);
    else if (section.key === "biliaryTree") interpretation = data.cbdInterpretation || abdominalInterpretation(section.key, data);
    else if (section.key === "spleen") interpretation = data.sizeInterpretation || abdominalInterpretation(section.key, data);
    else if (section.key === "rightKidney" || section.key === "leftKidney") interpretation = data.lengthAssessment || abdominalInterpretation(section.key, data);
    interpretation = abdominalDisplayText(interpretation);
    if (interpretation) {
      var measurementKey = section.key === "liver" ? "liverSpan" :
        section.key === "gallbladder" ? "wallThickness" :
          section.key === "biliaryTree" ? "cbdDiameter" :
            section.key === "spleen" ? "length" : "length";
      if (abdominalNumber(data[measurementKey]) != null) {
        var target = rows.length ? rows[0] : { title: "", rows: [] };
        if (!rows.length) rows.push(target);
        target.rows.push(["Measurement interpretation", interpretation]);
      }
    }
    if (section.key === "aortaIvc") {
      var measuredAorta = abdominalAortaInterpretation(data);
      var aortaInterpretation = measuredAorta ? abdominalDisplayText(data.aortaInterpretation || measuredAorta) : "";
      if (aortaInterpretation) {
        var aortaGroup = rows.filter(function (group) { return group.title === "Abdominal aorta"; })[0];
        if (!aortaGroup) { aortaGroup = { title: "Abdominal aorta", rows: [] }; rows.push(aortaGroup); }
        aortaGroup.rows.push(["Diameter interpretation", aortaInterpretation]);
      }
    }
    if (section.key === "bladder") {
      var pre = abdominalNumber(data.preVoidVolume);
      var post = abdominalNumber(data.postVoidResidual);
      if (post == null && abdominalIsMale()) {
        post = abdominalNumber((abdominalState.prostate || {}).postVoidResidual);
      }
      if (pre != null && pre > 0 && post != null) {
        var bladderGroup = rows.filter(function (group) { return group.title === "Additional bladder observations"; })[0];
        if (!bladderGroup) { bladderGroup = { title: "Additional bladder observations", rows: [] }; rows.push(bladderGroup); }
        bladderGroup.rows.push(["Post-void residual percentage", (post / pre * 100).toFixed(1) + "%"]);
      }
    }
    if (rows.length) result.push({ title: section.title, groups: rows });
  });
  return result;
}

function getAbdominalData() {
  collectAbdominalInputs();
  var data = JSON.parse(JSON.stringify(abdominalState));
  data.linearMeasurementsCanonical = true;
  return data;
}

function resetAbdominalState() {
  abdominalState = createEmptyAbdominalState();
}

function getAbdominalStructuredFindings() {
  var sections = getAbdominalReportSections();
  if (!sections.length) return "";
  var lines = ["Abdominal ultrasound:"];
  sections.forEach(function (section) {
    lines.push(section.title + ":");
    section.groups.forEach(function (group) {
      if (group.title) lines.push("  " + group.title + ":");
      group.rows.forEach(function (row) { lines.push("    " + row[0] + ": " + row[1]); });
    });
  });
  return sections.length ? lines.join("\n") : "";
}

function setAbdominalData(data) {
  if (!data) return;
  abdominalState = Object.assign(createEmptyAbdominalState(), JSON.parse(JSON.stringify(data)));
  if (typeof data.scope === "string") abdominalState.scope = data.scope;
  ["liver", "gallbladder", "biliaryTree", "pancreas", "spleen", "rightKidney", "leftKidney", "bladder", "prostate", "aortaIvc", "peritoneum", "additional"].forEach(function (key) {
    abdominalState[key] = abdominalState[key] || {};
  });

  if (data.cbd && !Object.keys(abdominalState.biliaryTree).length) {
    abdominalState.biliaryTree = {
      cbdDiameter: data.cbd.diameter || "",
      other: data.cbd.other || ""
    };
  }
  if (data.liver) {
    var liver = abdominalState.liver;
    if (!liver.liverSpan && data.liver.size) liver.liverSpan = (String(data.liver.size).match(/[\d.]+/) || [""])[0];
    if (!liver.focalObservation && data.liver.lesions) {
      liver.focalObservation = "Other focal observation";
      liver.lesionDescription = data.liver.lesions;
    }
    if (!liver.other && data.liver.other) liver.other = data.liver.other;
  }
  if (data.gallbladder) {
    var gallbladder = abdominalState.gallbladder;
    if (!gallbladder.wallThickness && data.gallbladder.wall) gallbladder.wallThickness = (String(data.gallbladder.wall).match(/[\d.]+/) || [""])[0];
    if (!gallbladder.lumen && data.gallbladder.calculi) {
      var oldCalculi = String(data.gallbladder.calculi);
      gallbladder.lumen = ["Gallstones", "Sludge", "Multiple calculi", "Biliary microlithiasis"].indexOf(oldCalculi) >= 0 ? oldCalculi : "Others";
      if (gallbladder.lumen === "Others") gallbladder.lumenOther = oldCalculi;
    }
    if (!gallbladder.otherObservations && data.gallbladder.other) gallbladder.otherObservations = data.gallbladder.other;
  }
  if (data.pancreas && data.pancreas.other && !abdominalState.pancreas.other) abdominalState.pancreas.other = data.pancreas.other;
  if (data.spleen && data.spleen.size && !abdominalState.spleen.length) abdominalState.spleen.length = (String(data.spleen.size).match(/[\d.]+/) || [""])[0];
  if (data.bowel && !abdominalState.additional.bowelObservations) {
    if (data.bowel.motility) {
      var oldMotility = String(data.bowel.motility);
      var normalMotility = /^(normal|normal peristalsis|normal bowel motility)$/i.test(oldMotility.trim());
      var bowelOptions = ["No significant sonographic observation", "Dilated bowel loops", "Increased bowel wall thickness", "Altered bowel peristalsis", "Focal bowel wall lesion", "Others"];
      if (normalMotility) abdominalState.additional.bowelObservations = [bowelOptions[0]];
      else if (bowelOptions.indexOf(oldMotility) >= 0) abdominalState.additional.bowelObservations = [oldMotility];
      else {
        abdominalState.additional.bowelObservations = ["Others"];
        abdominalState.additional.bowelDescription = oldMotility;
      }
    }
    if (data.bowel.other) {
      abdominalState.additional.bowelObservations = abdominalState.additional.bowelObservations || ["Others"];
      abdominalState.additional.bowelDescription = data.bowel.other;
    }
  }
  if (data.additional) {
    if (data.additional.ascites) {
      var oldFluidValues = ["No free fluid identified", "Free fluid present", "Minimal free fluid", "Moderate free fluid", "Large-volume free fluid"];
      if (oldFluidValues.indexOf(data.additional.ascites) >= 0) abdominalState.peritoneum.freeFluid = data.additional.ascites;
      else if (!abdominalState.additional.other) abdominalState.additional.other = "Previously recorded ascites observation: " + data.additional.ascites;
    }
    if (data.additional.observations) abdominalState.additional.other = data.additional.observations;
  }
  ["rightKidney", "leftKidney"].forEach(function (key) {
    var kidney = abdominalState[key];
    if (!kidney.length && kidney.size) {
      var measurements = String(kidney.size).match(/[\d.]+/g) || [];
      if (measurements[0]) kidney.length = measurements[0];
      if (measurements[1]) kidney.width = measurements[1];
    }
    if (!kidney.corticalThickness && kidney.cortical) kidney.corticalThickness = String(kidney.cortical).replace(/[^\d.]/g, "");
    var severityMatch = String(kidney.collectingSystem || "").match(/^(Mild|Moderate|Severe) hydronephrosis$/i);
    if (severityMatch) {
      kidney.collectingSystem = "Hydronephrosis";
      kidney.hydronephrosisSeverity = severityMatch[1];
    }
  });
  if (data.bladder && data.bladder.other && !abdominalState.bladder.other) abdominalState.bladder.other = data.bladder.other;
  migrateLegacyAbdominalDimensions(data);
  if (!data.linearMeasurementsCanonical) {
    ABD_SECTIONS.forEach(function (section) {
      section.groups.forEach(function (group) {
        group.fields.forEach(function (field) {
          var value = abdominalState[section.key][field.key];
          if (value == null || String(value).trim() === "") return;
          if (field.linearUnit) {
            abdominalState[section.key][field.key] = field.type === "number" ?
              canonicalLinearValue(value, field.linearUnit) :
              canonicalizeLinearText(value, field.linearUnit, false);
          } else if (typeof value === "string" && hasExplicitLinearUnitText(value)) {
            abdominalState[section.key][field.key] = canonicalizeLinearText(value, "cm", false);
          }
        });
      });
    });
  }
  abdominalState.linearMeasurementsCanonical = true;
}

function migrateLegacyAbdominalDimensions(data) {
  var legacyFields = [
    ["rightKidney", "cystDimensions"], ["leftKidney", "cystDimensions"],
    ["rightKidney", "massDimensions"], ["leftKidney", "massDimensions"],
    ["liver", "lesionDimensions"], ["pancreas", "lesionDimensions"],
    ["spleen", "lesionDimensions"], ["bladder", "massDimensions"],
    ["peritoneum", "observationDimensions"], ["additional", "herniaDimensions"]
  ];
  legacyFields.forEach(function (item) {
    var section = abdominalState[item[0]];
    var legacyValue = section[item[1]];
    if (legacyValue == null || String(legacyValue).trim() === "") return;
    var canonicalText = canonicalizeLinearText(
      legacyValue,
      data.linearMeasurementsCanonical ? "mm" : getMeasurementUnit(),
      !!data.linearMeasurementsCanonical
    );
    var values = canonicalText.match(/(?:\d+(?:\.\d*)?|\.\d+)/g) || [];
    if (!values.length) return;
    ["Length", "Ap", "Transverse"].forEach(function (axis, index) {
      var key = item[1] + axis;
      if (section[key] != null && String(section[key]).trim() !== "") return;
      if (!values[index]) return;
      var millimetres = canonicalLinearValue(values[index], "mm");
      section[key] = data.linearMeasurementsCanonical ? millimetres :
        String(linearFromMillimetres(millimetres, "cm"));
    });
    delete section[item[1]];
  });
}
