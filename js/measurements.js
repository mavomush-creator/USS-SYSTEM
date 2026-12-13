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

function formatThreeDimensions(length, ap, transverse, sourceUnit) {
  var unit = getMeasurementUnit();
  var source = LINEAR_MEASUREMENT_UNITS[sourceUnit] ? sourceUnit : unit;
  var parts = [length, ap, transverse];
  var formatted = [];

  parts.forEach(function (value) {
    if (value == null || String(value).trim() === "") return;
    var text = String(value).trim();
    var match = text.match(/^([+]?(?:\d+(?:\.\d*)?|\.\d+))(?:\s*(mm|cm|in))?$/i);
    if (!match) return;
    var amount = Number(match[1]);
    if (!isFinite(amount) || amount <= 0) return;
    var partSourceUnit = match[2] ? match[2].toLowerCase() : source;
    var canonicalMm = linearToMillimetres(amount, partSourceUnit);
    var displayValue = linearFromMillimetres(canonicalMm, unit);
    if (!isFinite(displayValue) || displayValue <= 0) return;
    formatted.push(displayValue.toFixed(2));
  });

  if (!formatted.length) return "";
  return formatted.join(" × ") + " " + LINEAR_MEASUREMENT_UNITS[unit].abbreviation;
}

function formatThreeDimensionsFromText(value) {
  if (value == null || String(value).trim() === "") return "";
  var text = String(value).trim();
  var unitMatch = text.match(/(?:^|\s)(mm|cm|in)\s*$/i);
  var sourceUnit = unitMatch ? unitMatch[1].toLowerCase() : getMeasurementUnit();
  var parts = text.replace(/\s*(?:mm|cm|in)\s*$/i, "").split(/\s*[x×]\s*/i);
  if (!parts.length || parts.length > 3) return "";
  while (parts.length < 3) parts.push("");
  return formatThreeDimensions(parts[0], parts[1], parts[2], sourceUnit);
}

function calculatedVolumeCentimetres(value, unit) {
  var selected = LINEAR_MEASUREMENT_UNITS[unit] ? unit : getMeasurementUnit();
  if (selected === "cm") return value;
  if (selected === "in") return value * 2.54;
  return value / 10;
}

function calculateEllipsoidVolume(length, width, ap, sourceUnit, factor) {
  var dims = [length, width, ap];
  var parsed = [];
  for (var i = 0; i < dims.length; i++) {
    var text = String(dims[i] == null ? "" : dims[i]).trim();
    if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return null;
    var amount = Number(text);
    if (!isFinite(amount) || amount <= 0) return null;
    parsed.push(calculatedVolumeCentimetres(amount, sourceUnit));
  }
  var volume = parsed[0] * parsed[1] * parsed[2] * (factor == null ? 0.523 : factor);
  return isFinite(volume) && volume > 0 ? volume : null;
}

function formatCalculatedVolume(volume, unit) {
  if (!isFinite(volume) || volume <= 0) return "";
  return volume.toFixed(2).replace(/(\.\d*?[1-9])0+$|\.0+$/, "$1") + " cm³";
}

function hasCompleteThreeDimensions(length, ap, transverse) {
  var values = [length, ap, transverse];
  for (var i = 0; i < values.length; i++) {
    var text = String(values[i] == null ? "" : values[i]).trim();
    if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return false;
    var amount = Number(text);
    if (!isFinite(amount) || amount <= 0) return false;
  }
  return true;
}

function normalizeDecimalMeasurementInput(value) {
  var source = String(value == null ? "" : value);
  if (/[eE+-]/.test(source)) return "";
  var text = source.replace(/[^0-9.]/g, "");
  var decimal = text.indexOf(".");
  if (decimal >= 0) {
    text = text.slice(0, decimal + 1) + text.slice(decimal + 1).replace(/\./g, "");
  }
  return text;
}

function bindNumericMeasurementInputs(container) {
  if (!container || container.hasAttribute("data-numeric-sanitizer-bound")) return;
  container.setAttribute("data-numeric-sanitizer-bound", "true");
  function getMeasurementInput(target) {
    return target && target.closest ? target.closest("input[data-numeric-only]") : null;
  }
  container.addEventListener("keydown", function (event) {
    var input = getMeasurementInput(event.target);
    if (!input || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "e" || event.key === "E" || event.key === "+" || event.key === "-") {
      event.preventDefault();
    } else if (event.key === "." && input.value.indexOf(".") >= 0) {
      event.preventDefault();
    }
  }, true);
  container.addEventListener("paste", function (event) {
    var input = getMeasurementInput(event.target);
    if (!input || !event.clipboardData) return;
    event.preventDefault();
    input.value = normalizeDecimalMeasurementInput(event.clipboardData.getData("text"));
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }, true);
  container.addEventListener("input", function (event) {
    var input = getMeasurementInput(event.target);
    if (!input) return;
    var sanitized = normalizeDecimalMeasurementInput(input.value);
    if (sanitized !== input.value) {
      input.value = sanitized;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }, true);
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
    if (!isFinite(amount) || amount <= 0) return null;
    var sourceUnit = (match[2] || labelUnit || unit).toLowerCase();
    return linearFromMillimetres(linearToMillimetres(amount, sourceUnit), unit);
  }

  function formatDimensionValue(value) {
    var amount = linearFromMillimetres(linearToMillimetres(value, unit), unit);
    return isFinite(amount) ? amount.toFixed(2) : "";
  }

  function formatDimensionText(value, textOrder) {
    var formatted = formatThreeDimensionsFromText(value);
    if (!formatted || textOrder !== "lengthWidthAp") return formatted;
    var unitMatch = formatted.match(/\s(?:mm|cm|in)$/i);
    var unitText = unitMatch ? unitMatch[0] : "";
    var parts = formatted.slice(0, unitText ? -unitText.length : formatted.length).split(/\s*×\s*/);
    if (parts.length === 3) {
      return parts[0] + " × " + parts[2] + " × " + parts[1] + unitText;
    }
    return formatted;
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
    var distinctCount = Object.keys(dimensions).filter(function (key) {
      return dimensions[key] && dimensions[key].value != null;
    }).length;
    var isNamedLesion = /\b(?:lesion|cyst|mass|fibroid|collection|calculus|stone|polyp|nodule)\b/i.test(group.prefix);
    if (distinctCount < 2 && !options.allowSingleDimension && !isNamedLesion) return;
    var length = dimensions.length;
    var ap = dimensions.ap;
    var transverse = dimensions.transverse;
    var width = dimensions.width;
    var height = dimensions.height;

    if (options.widthAsAp && width) ap = width;
    if (!transverse && height) transverse = height;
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
  var completeTextDimensionFound = false;
  result.forEach(function (row, index) {
    if (!Array.isArray(row) || row.length < 2 || consumed[index]) return;
    var textLabel = String(row[0] || "");
    if (!/\bdimensions?\b/i.test(textLabel) && !/\bsize\b/i.test(textLabel)) return;
    var formatted = formatDimensionText(row[1], options.textOrder);
    if (formatted) {
      dimensionTextRows[index] = ["Dimensions", formatted];
      consumed[index] = true;
      var textParts = String(row[1]).replace(/\s*(?:mm|cm|in)\s*$/i, "").trim().split(/\s*[x×]\s*/i);
      if (textParts.length >= 3) {
        completeTextDimensionFound = textParts.slice(0, 3).every(function (part) {
          var amount = Number(String(part).replace(/[^\d.+-]/g, ""));
          return isFinite(amount) && amount > 0;
        });
      }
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
    var sectionHasCompleteDimensions = completeTextDimensionFound ||
      groups.some(function (group) { return !!group.complete; });
    rendered = rendered.filter(function (row) {
      var label = String(row[0] || "");
      if (!/\bcalculated\b.*\bvolume\b/i.test(label) &&
          !/^calculated\s+(?:pre|post)-void\b/i.test(label)) return true;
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
      return !!(matchingGroup && matchingGroup.complete) ||
        (sectionHasCompleteDimensions && !prefix);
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
