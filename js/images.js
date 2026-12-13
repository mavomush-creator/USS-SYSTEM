// images.js
var IMAGE_SIZE_OPTIONS = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" }
];

function initImages() {
  renderImageSlots();
  var input = document.getElementById("imageFileInput");
  if (!input) return;
  input.addEventListener("change", function (e) {
    var file = e.target.files[0];
    if (!file) return;
    var slotIndex = parseInt(input.getAttribute("data-slot"), 10);
    handleImageFile(file, slotIndex);
    input.value = "";
  });
}

function renderImageSlots() {
  var container = document.getElementById("imageSlots");
  if (!container) return;
  var html = "";
  for (var i = 0; i < 3; i++) {
    var img = appState.images[i];
    html += '<div class="image-slot">';
    html += '<div class="image-slot-header"><span class="image-slot-title">IMAGE ' + (i + 1) + '</span>';
    if (img) html += '<button type="button" class="btn-secondary btn-sm" data-remove="' + i + '">Remove</button>';
    html += '</div>';
    if (img) {
      html += '<div class="image-preview-box"><img src="' + escapeHtml(img.dataUrl) + '" alt="Ultrasound image ' + (i + 1) + '" /></div>';
      html += '<div class="image-slot-controls">';
      html += '<label>Size:</label><select class="image-size-select" data-size="' + i + '">';
      for (var s = 0; s < IMAGE_SIZE_OPTIONS.length; s++) {
        var opt = IMAGE_SIZE_OPTIONS[s];
        html += '<option value="' + opt.value + '"' + (img.size === opt.value ? " selected" : "") + '>' + opt.label + '</option>';
      }
      html += '</select>';
      html += '<input type="text" class="image-desc-input" data-desc="' + i + '" placeholder="Image description" value="' + escapeHtml(img.description || "") + '" />';
      html += '<button type="button" class="btn-secondary btn-sm" data-replace="' + i + '">Replace</button>';
      html += '</div>';
    } else {
      html += '<div class="image-preview-box" style="color:#6b7280;">No image</div>';
      html += '<button type="button" class="btn-secondary" data-upload="' + i + '">Upload image</button>';
    }
    html += '</div>';
  }
  container.innerHTML = html;

  var uploads = container.querySelectorAll("[data-upload]");
  for (var u = 0; u < uploads.length; u++) uploads[u].addEventListener("click", function () {
    var idx = this.getAttribute("data-upload");
    var input = document.getElementById("imageFileInput");
    input.setAttribute("data-slot", idx);
    input.click();
  });
  var replaces = container.querySelectorAll("[data-replace]");
  for (var r = 0; r < replaces.length; r++) replaces[r].addEventListener("click", function () {
    var idx = this.getAttribute("data-replace");
    var input = document.getElementById("imageFileInput");
    input.setAttribute("data-slot", idx);
    input.click();
  });
  var removes = container.querySelectorAll("[data-remove]");
  for (var rm = 0; rm < removes.length; rm++) removes[rm].addEventListener("click", function () {
    var idx = parseInt(this.getAttribute("data-remove"), 10);
    if (!confirm("Remove this image?")) return;
    appState.images[idx] = null;
    renderImageSlots();
    if (typeof updatePreview === "function") updatePreview();
  });
  var sizes = container.querySelectorAll("[data-size]");
  for (var sz = 0; sz < sizes.length; sz++) sizes[sz].addEventListener("change", function () {
    var idx = parseInt(this.getAttribute("data-size"), 10);
    appState.images[idx].size = this.value;
    if (typeof updatePreview === "function") updatePreview();
  });
  var descs = container.querySelectorAll("[data-desc]");
  for (var dc = 0; dc < descs.length; dc++) descs[dc].addEventListener("input", function () {
    var idx = parseInt(this.getAttribute("data-desc"), 10);
    appState.images[idx].description = this.value;
    if (typeof updatePreview === "function") updatePreview();
  });
}
function handleImageFile(file, slotIndex) {
  if (!file.type.match(/^image\/(png|jpeg|jpg)$/i)) {
    alert("Unsupported format. Please use JPG or PNG.");
    return;
  }
  var reader = new FileReader();
  reader.onload = function (ev) {
    var dataUrl = ev.target.result;
    compressImageIfNeeded(dataUrl, function (finalUrl) {
      var prev = appState.images[slotIndex];
      appState.images[slotIndex] = {
        dataUrl: finalUrl,
        description: (prev && prev.description) || "",
        size: (prev && prev.size) || "medium"
      };
      renderImageSlots();
      if (typeof updatePreview === "function") updatePreview();
    });
  };
  reader.readAsDataURL(file);
}

function compressImageIfNeeded(dataUrl, cb) {
  var img = new Image();
  img.onload = function () {
    var maxWidth = 1200;
    var maxHeight = 1200;
    var scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
    if (scale >= 1 && dataUrl.length <= 450000) { cb(dataUrl); return; }
    var canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    var ctx = canvas.getContext("2d");
    if (!ctx) { cb(dataUrl); return; }
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    var compressed = canvas.toDataURL("image/jpeg", 0.82);
    cb(compressed.length < dataUrl.length ? compressed : dataUrl);
  };
  img.onerror = function () { cb(dataUrl); };
  img.src = dataUrl;
}

function getImageDisplayDimensions(size, imageCount, contentWidth) {
  var columns = Math.max(1, Math.min(3, imageCount || 1));
  var gap = 4;
  var columnWidth = (contentWidth - gap * (columns - 1)) / columns;
  var maxHeightBySize = { small: 31.75, medium: 47.625, large: 66.15 };
  var maxHeight = maxHeightBySize[size] || maxHeightBySize.medium;
  return {
    width: columns === 1 ? Math.min(contentWidth, 106) : columnWidth,
    height: maxHeight
  };
}

function setImagesData(arr) {
  appState.images = [null, null, null];
  if (Array.isArray(arr)) {
    for (var i = 0; i < 3; i++) if (arr[i]) appState.images[i] = arr[i];
  }
  renderImageSlots();
}

function clearImages() {
  appState.images = [null, null, null];
  renderImageSlots();
}
