// Shared linear-measurement conversion. All canonical linear values are stored in millimetres.
var LINEAR_MEASUREMENT_UNITS = {
  mm: { label: "Millimetres (mm)", abbreviation: "mm", millimetres: 1 },
  cm: { label: "Centimetres (cm)", abbreviation: "cm", millimetres: 10 },
  in: { label: "Inches (in)", abbreviation: "in", millimetres: 25.4 }
};

function getMeasurementUnit() {
  var unit = typeof appSettings !== "undefined" && appSettings.measurementUnit;
  return LINEAR_MEASUREMENT_UNITS[unit] ? unit : "mm";
}

function linearToMillimetres(value, unit) {
  var amount = Number(value);
  var selected = LINEAR_MEASUREMENT_UNITS[unit] ? unit : "mm";
  return isFinite(amount) ? amount * LINEAR_MEASUREMENT_UNITS[selected].millimetres : NaN;
}

function canonicalLinearValue(value, unit) {
  var millimetres = linearToMillimetres(value, unit);
  return isFinite(millimetres) ? String(Number(millimetres.toPrecision(12))) : "";
}

function linearFromMillimetres(value, unit) {
  var amount = Number(value);
  var selected = LINEAR_MEASUREMENT_UNITS[unit] ? unit : "mm";
  return isFinite(amount) ? amount / LINEAR_MEASUREMENT_UNITS[selected].millimetres : NaN;
}

function formatLinearValue(valueMm, unit, precision) {
  var selected = LINEAR_MEASUREMENT_UNITS[unit] ? unit : getMeasurementUnit();
  var amount = linearFromMillimetres(valueMm, selected);
  if (!isFinite(amount)) return "";
  var digits = precision == null ? (selected === "mm" ? 1 : 2) : precision;
  var rounded = amount.toFixed(digits);
  rounded = rounded.replace(/(\.\d*?[1-9])0+$|\.0+$/, "$1");
  return rounded + " " + LINEAR_MEASUREMENT_UNITS[selected].abbreviation;
}

function formatLinearNumber(valueMm, unit, precision) {
  var formatted = formatLinearValue(valueMm, unit, precision);
  return formatted.replace(/\s(?:mm|cm|in)$/, "");
}

function convertLinearText(value, sourceUnit, targetUnit, canonical, precision) {
  if (value == null || String(value).trim() === "") return "";
  var text = String(value);
  var toUnit = LINEAR_MEASUREMENT_UNITS[targetUnit] ? targetUnit : "mm";
  var defaultSourceUnit = canonical ? "mm" :
    (LINEAR_MEASUREMENT_UNITS[sourceUnit] ? sourceUnit : "mm");
  var unitPattern = /(?:mm|millimet(?:er|re)s?|cm|centimet(?:er|re)s?|in(?:ch(?:es)?)?)(?![a-z0-9])/i;
  var numberPattern = /-?\d+(?:\.\d+)?/g;
  var unitMatches = text.match(new RegExp(unitPattern.source, "ig")) || [];
  var sharedSourceUnit = defaultSourceUnit;
  if (unitMatches.length) {
    var sharedUnit = unitMatches[unitMatches.length - 1].toLowerCase();
    sharedSourceUnit = sharedUnit.indexOf("mm") === 0 || sharedUnit.indexOf("mill") === 0 ? "mm" :
      sharedUnit.indexOf("cm") === 0 || sharedUnit.indexOf("cent") === 0 ? "cm" : "in";
  }
  var matches = [];
  var match;
  while ((match = numberPattern.exec(text)) !== null) {
    if (match.index > 0 && /[a-z]/i.test(text.charAt(match.index - 1))) continue;
    var suffixText = text.slice(match.index + match[0].length);
    var fixedUnit = suffixText.match(/^\s*(?:mL|ml|cc|cm3|cm³|mmHg|bpm|weeks?|days?)(?![a-z0-9])/i);
    if (fixedUnit) continue;
    var suffix = suffixText.match(/^\s*(mm|millimet(?:er|re)s?|cm|centimet(?:er|re)s?|in(?:ch(?:es)?)?)(?![a-z0-9³])/i);
    var fromUnit = sharedSourceUnit;
    var end = match.index + match[0].length;
    if (suffix) {
      var lower = suffix[1].toLowerCase();
      fromUnit = lower.indexOf("mm") === 0 || lower.indexOf("mill") === 0 ? "mm" :
        lower.indexOf("cm") === 0 || lower.indexOf("cent") === 0 ? "cm" : "in";
      end += suffix[0].length;
    }
    var converted = Number(match[0]) * LINEAR_MEASUREMENT_UNITS[fromUnit].millimetres /
      LINEAR_MEASUREMENT_UNITS[toUnit].millimetres;
    if (isFinite(converted)) {
      var digits = precision == null ? (toUnit === "mm" ? 1 : 2) : precision;
      var rounded = String(Number(converted.toFixed(digits)));
      matches.push({ start: match.index, end: end, value: rounded + " " + LINEAR_MEASUREMENT_UNITS[toUnit].abbreviation });
    }
  }
  for (var i = matches.length - 1; i >= 0; i--) {
    var item = matches[i];
    text = text.slice(0, item.start) + item.value + text.slice(item.end);
  }
  if (!matches.length) return String(value);
  return text.trim();
}

function canonicalizeLinearText(value, sourceUnit, alreadyCanonical) {
  return convertLinearText(value, sourceUnit, "mm", !!alreadyCanonical, 12);
}

function displayCanonicalLinearText(value, unit, precision) {
  return convertLinearText(value, "mm", unit || getMeasurementUnit(), true, precision);
}

function hasExplicitLinearUnitText(value) {
  return value != null && /(?:^|[^a-z0-9])(?:mm|millimet(?:er|re)s?|cm|centimet(?:er|re)s?|in(?:ch(?:es)?)?)(?![a-z0-9])/i.test(String(value));
}

function formatReportDimensionRows(rows, options) {
  options = options || {};
  var unit = getMeasurementUnit();
  var result = rows.map(function (row) { return row.slice(); });
  var groups = [];
  var activeGroups = {};
  var consumed = {};

  function parseDimensionLabel(label) {
    var text = String(label || "").trim();
    var unitMatch = text.match(/\s*\((mm|cm|in)\)\s*$/i);
    var labelUnit = unitMatch ? unitMatch[1].toLowerCase() : "";
    if (unitMatch) text = text.slice(0, unitMatch.index).trim();
    text = text.replace(/\s*\((?:if measured|optional)\)\s*/ig, " ").trim();
    var match = text.match(/^(.*?)\s*(length|anteroposterior(?:\s+diameter)?|ap(?:\s+diameter)?|transverse(?:\s+diameter)?|width|height)$/i);
    if (!match) return null;
    var rawType = match[2].toLowerCase().replace(/\s+/g, " ");
    var type = rawType === "length" ? "length" :
      rawType === "width" ? "width" :
        rawType === "height" ? "height" :
          rawType.indexOf("transverse") === 0 ? "transverse" : "ap";
    return {
      prefix: match[1].replace(/[\s—–:-]+$/, "").trim(),
      key: match[1].replace(/[\s—–:-]+$/, "").trim().toLowerCase().replace(/\s+/g, " "),
      type: type,
      unit: labelUnit
    };
  }

  function parseDimensionValue(value, labelUnit) {
    var match = String(value == null ? "" : value).trim().match(/^([+]?(?:\d+(?:\.\d*)?|\.\d+))\s*(mm|cm|in)?$/i);
    if (!match) return null;
    var amount = Number(match[1]);
    if (!isFinite(amount) || amount < 0) return null;
    var sourceUnit = (match[2] || labelUnit || unit).toLowerCase();
    return linearFromMillimetres(linearToMillimetres(amount, sourceUnit), unit);
  }

  function formatDimensionValue(value) {
    var amount = linearFromMillimetres(linearToMillimetres(value, unit), unit);
    return isFinite(amount) ? amount.toFixed(2) : "";
  }

  function formatDimensionText(value) {
    var parts = String(value == null ? "" : value).trim().split(/\s*[x×]\s*/i);
    if (!parts.length || parts.length > 3) return "";
    var sharedUnit = "";
    parts.forEach(function (part) {
      var unitMatch = part.match(/\s*(mm|cm|in)$/i);
      if (unitMatch) sharedUnit = unitMatch[1].toLowerCase();
    });
    var converted = [];
    for (var i = 0; i < parts.length; i++) {
      var amount = parseDimensionValue(parts[i], sharedUnit);
      if (amount == null) return "";
      converted.push(formatDimensionValue(amount));
    }
    return converted.join(" × ") + " " + LINEAR_MEASUREMENT_UNITS[unit].abbreviation;
  }

  result.forEach(function (row, index) {
    if (!Array.isArray(row) || row.length < 2) return;
    var details = parseDimensionLabel(row[0]);
    if (!details) return;
    var group = activeGroups[details.key];
    if (!group || group.dimensions[details.type]) {
      group = { prefix: details.prefix, key: details.key, dimensions: {}, firstIndex: index };
      groups.push(group);
      activeGroups[details.key] = group;
    }
    var parsedValue = parseDimensionValue(row[1], details.unit);
    group.dimensions[details.type] = {
      index: index,
      unit: details.unit,
      value: parsedValue
    };
    if (parsedValue == null) consumed[index] = true;
  });

  groups.forEach(function (group) {
    var dimensions = group.dimensions;
    var distinctCount = Object.keys(dimensions).length;
    var isNamedLesion = /\b(?:lesion|cyst|mass|fibroid|collection|calculus|stone|polyp|nodule)\b/i.test(group.prefix);
    if (distinctCount < 2 && !options.allowSingleDimension && !isNamedLesion) return;
    var length = dimensions.length;
    var ap = dimensions.ap;
    var transverse = dimensions.transverse;
    var width = dimensions.width;
    var height = dimensions.height;

    if (!ap && width && (transverse || height || options.widthAsAp)) ap = width;
    if (!transverse && height) transverse = height;
    if (!transverse && width && (ap || dimensions.ap)) transverse = width;
    if (!transverse && width && !options.widthAsAp) transverse = width;
    var ordered = [length, ap, transverse];
    var displayed = [];
    ordered.forEach(function (dimension) {
      if (!dimension || dimension.value == null) {
        displayed.push(null);
      } else {
        displayed.push(formatDimensionValue(dimension.value));
      }
    });

    var values = displayed.filter(function (value) { return value != null; });
    if (!values.length) {
      group.indices = Object.keys(dimensions).map(function (key) { return dimensions[key].index; });
      return;
    }
    group.indices = Object.keys(dimensions).map(function (key) { return dimensions[key].index; });
    group.complete = length && ap && transverse &&
      length.value != null && ap.value != null && transverse.value != null;
    var prefix = group.prefix;
    group.outputLabel = prefix ? prefix + " dimensions" : "Dimensions";
    group.outputValue = values.join(" × ") + " " + LINEAR_MEASUREMENT_UNITS[unit].abbreviation;
  });

  var groupAtIndex = {};
  groups.forEach(function (group) {
    if (!group.indices || !group.outputValue) return;
    group.indices.forEach(function (index) { consumed[index] = true; });
    groupAtIndex[group.firstIndex] = group;
  });

  var dimensionTextRows = {};
  result.forEach(function (row, index) {
    if (!Array.isArray(row) || row.length < 2 || consumed[index] ||
        !/\bdimensions?\b/i.test(String(row[0] || ""))) return;
    var formatted = formatDimensionText(row[1]);
    if (formatted) {
      dimensionTextRows[index] = ["Dimensions", formatted];
      consumed[index] = true;
    }
  });

  var rendered = [];
  result.forEach(function (row, index) {
    if (groupAtIndex[index]) {
      rendered.push([groupAtIndex[index].outputLabel, groupAtIndex[index].outputValue]);
    } else if (dimensionTextRows[index]) {
      rendered.push(dimensionTextRows[index]);
    } else if (!consumed[index]) {
      rendered.push(row);
    }
  });

  if (options.requireCompleteDimensionsForVolumes) {
    rendered = rendered.filter(function (row) {
      var label = String(row[0] || "");
      if (!/\bcalculated\b.*\bvolume\b/i.test(label)) return true;
      var prefix = "";
      var bladderMatch = label.match(/^calculated\s+(pre|post)-void\b/i);
      if (bladderMatch) {
        prefix = bladderMatch[1] + "-void";
      } else {
        var lesionMatch = label.match(/^(.*?)\s+calculated\b/i);
        if (lesionMatch) prefix = lesionMatch[1].trim().toLowerCase().replace(/\s+/g, " ");
      }
      var matchingGroup = groups.filter(function (group) {
        return group.key === prefix;
      })[0];
      return !!(matchingGroup && matchingGroup.complete);
    });
  }

  return rendered;
}

function captureCurrentExaminationMeasurements() {
  var examType = typeof appState !== "undefined" ? appState.examType : "";
  if (examType === "obstetric" && typeof collectObstetricInputs === "function") {
    collectObstetricInputs();
  } else if (examType === "pelvic" && typeof collectPelvicInputs === "function") {
    collectPelvicInputs();
  } else if (examType === "abdominal" && typeof collectAbdominalInputs === "function") {
    collectAbdominalInputs();
  }
}

function renderCurrentExaminationForMeasurementUnit(inputsCaptured) {
  var examType = typeof appState !== "undefined" ? appState.examType : "";
  if (!inputsCaptured) captureCurrentExaminationMeasurements();
  if (examType === "obstetric" && typeof renderObstetricModule === "function") {
    renderObstetricModule();
  } else if (examType === "pelvic" && typeof renderPelvicModule === "function") {
    renderPelvicModule();
  } else if (examType === "abdominal" && typeof renderAbdominalModule === "function") {
    renderAbdominalModule();
  }
  if (typeof updatePreview === "function") updatePreview();
  if (typeof scheduleWorkingCopySave === "function") scheduleWorkingCopySave();
}
