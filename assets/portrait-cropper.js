/*!
 * NextGen Studio — Interactive 240x240 HTML5 Canvas Circular Portrait Studio (portrait-cropper.js)
 * Crops, centers, adds clean headroom, compresses to ~12 KB JPG, and auto-hosts on GitHub Pages CDN.
 */
(function (window) {
  "use strict";

  var LOCAL_PORTRAIT_CACHE_KEY = "ngl_uploaded_portraits_cache_v1";
  var sessionPortraitMap = {};

  function loadPortraitCache() {
    try {
      var raw = localStorage.getItem(LOCAL_PORTRAIT_CACHE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") sessionPortraitMap = parsed;
      }
    } catch (e) {}
  }

  function rememberUploadedPortrait(cdnUrl, dataUri) {
    if (!cdnUrl || !dataUri) return;
    sessionPortraitMap[cdnUrl] = dataUri;
    try {
      var keys = Object.keys(sessionPortraitMap);
      if (keys.length > 40) {
        keys.slice(0, keys.length - 40).forEach(function (k) { delete sessionPortraitMap[k]; });
      }
      localStorage.setItem(LOCAL_PORTRAIT_CACHE_KEY, JSON.stringify(sessionPortraitMap));
    } catch (e) {}
  }

  function getCachedDataUri(cdnUrl) {
    if (!cdnUrl) return "";
    return sessionPortraitMap[cdnUrl] || "";
  }

  function clearCachedPortraits() {
    sessionPortraitMap = {};
    try {
      localStorage.removeItem(LOCAL_PORTRAIT_CACHE_KEY);
    } catch (e) {}
  }

  function forgetCachedPortrait(cdnUrl) {
    if (!cdnUrl) return;
    delete sessionPortraitMap[cdnUrl];
    try {
      localStorage.setItem(LOCAL_PORTRAIT_CACHE_KEY, JSON.stringify(sessionPortraitMap));
    } catch (e) {}
  }

  loadPortraitCache();

  var activeImg = null;
  var cropState = {
    scale: 1,
    minScale: 0.5,
    offsetX: 0,
    offsetY: 0,
    dragging: false,
    startX: 0,
    startY: 0,
    personName: "member",
    outW: 240,
    outH: 240,
    onComplete: null
  };

  function slugifyName(str) {
    var s = String(str || "member")
      .toLowerCase()
      .replace(/^(md\.?|most\.?|mst\.?|dr\.?|prof\.?)\s+/i, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return (s || "member").slice(0, 32);
  }

  function resetFit(withHeadroom) {
    if (!activeImg) return;
    var iw = activeImg.naturalWidth || activeImg.width;
    var ih = activeImg.naturalHeight || activeImg.height;
    var cw = cropState.outW;
    var ch = cropState.outH;

    /* Cover fit by default; if withHeadroom is true, zoom slightly out with clean white headroom */
    var coverScale = Math.max(cw / iw, ch / ih);
    cropState.minScale = Math.min(cw / iw, ch / ih) * 0.72;
    if (withHeadroom) {
      cropState.scale = coverScale * 0.92;
      cropState.offsetX = (cw - iw * cropState.scale) / 2;
      /* Bias toward upper portrait (head & shoulders) with ~10px top headroom */
      cropState.offsetY = 10;
    } else {
      cropState.scale = coverScale;
      cropState.offsetX = (cw - iw * cropState.scale) / 2;
      cropState.offsetY = Math.min(0, (ch - ih * cropState.scale) * 0.14);
    }

    var slider = document.getElementById("crop-zoom-range");
    if (slider) {
      slider.min = String(cropState.minScale.toFixed(3));
      slider.max = String((coverScale * 2.6).toFixed(3));
      slider.step = "0.005";
      slider.value = String(cropState.scale);
    }
    drawCropCanvas();
  }

  function drawCropCanvas() {
    var cv = document.getElementById("crop-canvas");
    var prev = document.getElementById("crop-live-circle");
    if (!cv || !activeImg) return;

    var ctx = cv.getContext("2d");
    var cw = cropState.outW;
    var ch = cropState.outH;
    cv.width = cw;
    cv.height = ch;

    /* Pure crisp white background (#FFFFFF) for clean headroom padding */
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, cw, ch);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    var dw = (activeImg.naturalWidth || activeImg.width) * cropState.scale;
    var dh = (activeImg.naturalHeight || activeImg.height) * cropState.scale;
    ctx.drawImage(activeImg, cropState.offsetX, cropState.offsetY, dw, dh);

    if (prev) {
      prev.src = cv.toDataURL("image/jpeg", 0.9);
    }
  }

  function openFromImageSource(srcUrlOrDataUri, opts) {
    opts = opts || {};
    cropState.personName = opts.personName || "member";
    cropState.outW = opts.width || 240;
    cropState.outH = opts.height || 240;
    cropState.onComplete = opts.onComplete || null;

    var img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = function () {
      activeImg = img;
      var modal = document.getElementById("cropper-modal");
      var guide = document.getElementById("crop-circle-guide");
      if (guide) guide.style.display = cropState.outW === cropState.outH ? "block" : "none";
      if (modal) modal.classList.add("open");
      resetFit(false);
    };
    img.onerror = function () {
      alert("Could not load selected image file.");
    };
    img.src = srcUrlOrDataUri;
  }

  function openFilePicker(opts) {
    var inp = document.getElementById("hidden-photo-file-input");
    if (!inp) return;
    inp.value = "";
    inp.onchange = function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        openFromImageSource(ev.target.result, opts);
      };
      reader.readAsDataURL(f);
    };
    inp.click();
  }

  function closeModal() {
    var modal = document.getElementById("cropper-modal");
    if (modal) modal.classList.remove("open");
    activeImg = null;
  }

  function bindCropperEvents() {
    var wrap = document.getElementById("crop-canvas-wrap");
    var slider = document.getElementById("crop-zoom-range");
    var btnAuto = document.getElementById("btn-crop-headroom");
    var btnReset = document.getElementById("btn-crop-reset");
    var btnCancel = document.getElementById("btn-crop-cancel");
    var btnClose = document.getElementById("btn-crop-close");
    var btnDownload = document.getElementById("btn-crop-download");
    var btnApply = document.getElementById("btn-crop-apply");

    if (!wrap) return;

    function pointerPos(e) {
      if (e.touches && e.touches.length) {
        return { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
      return { x: e.clientX, y: e.clientY };
    }

    function onDown(e) {
      if (!activeImg) return;
      cropState.dragging = true;
      var p = pointerPos(e);
      cropState.startX = p.x - cropState.offsetX;
      cropState.startY = p.y - cropState.offsetY;
    }

    function onMove(e) {
      if (!cropState.dragging || !activeImg) return;
      if (e.cancelable) e.preventDefault();
      var p = pointerPos(e);
      cropState.offsetX = p.x - cropState.startX;
      cropState.offsetY = p.y - cropState.startY;
      drawCropCanvas();
    }

    function onUp() {
      cropState.dragging = false;
    }

    wrap.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    wrap.addEventListener("touchstart", onDown, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onUp);

    if (slider) {
      slider.addEventListener("input", function () {
        if (!activeImg) return;
        var oldScale = cropState.scale;
        var newScale = parseFloat(slider.value) || oldScale;
        var cx = cropState.outW / 2;
        var cy = cropState.outH / 2;
        /* Zoom smoothly around center of circle */
        cropState.offsetX = cx - ((cx - cropState.offsetX) / oldScale) * newScale;
        cropState.offsetY = cy - ((cy - cropState.offsetY) / oldScale) * newScale;
        cropState.scale = newScale;
        drawCropCanvas();
      });
    }

    if (btnAuto) btnAuto.addEventListener("click", function () { resetFit(true); });
    if (btnReset) btnReset.addEventListener("click", function () { resetFit(false); });
    if (btnCancel) btnCancel.addEventListener("click", closeModal);
    if (btnClose) btnClose.addEventListener("click", closeModal);

    if (btnDownload) {
      btnDownload.addEventListener("click", function () {
        var cv = document.getElementById("crop-canvas");
        if (!cv) return;
        var dataUri = cv.toDataURL("image/jpeg", 0.9);
        var a = document.createElement("a");
        a.href = dataUri;
        a.download = slugifyName(cropState.personName) + "-240x240.jpg";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      });
    }

    if (btnApply) {
      btnApply.addEventListener("click", function () {
        var cv = document.getElementById("crop-canvas");
        if (!cv) return;
        var dataUri = cv.toDataURL("image/jpeg", 0.89);
        var rawB64 = dataUri.split(",")[1] || "";
        var stamp = Date.now().toString(36).slice(-4);
        var fname = slugifyName(cropState.personName) + "-" + stamp + ".jpg";

        btnApply.disabled = true;
        var origText = btnApply.textContent;
        btnApply.textContent = "Uploading to CDN...";

        if (window.NGLCloud && window.NGLCloud.isConnected()) {
          window.NGLCloud.uploadPublicPhoto(fname, rawB64)
            .then(function (cdnUrl) {
              rememberUploadedPortrait(cdnUrl, dataUri);
              btnApply.disabled = false;
              btnApply.textContent = origText;
              var cb = cropState.onComplete;
              closeModal();
              if (cb) cb(cdnUrl, { hosted: true, filename: fname, dataUri: dataUri });
            })
            .catch(function () {
              /* Graceful fallback: embed compact ~11 KB 240x240 data URI so user is never blocked */
              btnApply.disabled = false;
              btnApply.textContent = origText;
              var cb = cropState.onComplete;
              closeModal();
              if (cb) cb(dataUri, { hosted: false, fallbackDataUri: true });
            });
        } else {
          btnApply.disabled = false;
          btnApply.textContent = origText;
          var cb = cropState.onComplete;
          closeModal();
          if (cb) cb(dataUri, { hosted: false, fallbackDataUri: true });
        }
      });
    }
  }

  function autoConvertAndHostPortrait(srcUrlOrDataUri, personName) {
    return new Promise(function (resolve, reject) {
      if (!srcUrlOrDataUri) {
        reject(new Error("Empty portrait source."));
        return;
      }
      var img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = function () {
        var iw = img.naturalWidth || img.width;
        var ih = img.naturalHeight || img.height;
        var cw = 240;
        var ch = 240;
        var cv = document.createElement("canvas");
        cv.width = cw;
        cv.height = ch;
        var ctx = cv.getContext("2d");
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, cw, ch);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        var coverScale = Math.max(cw / iw, ch / ih);
        var ox = (cw - iw * coverScale) / 2;
        var oy = Math.min(0, (ch - ih * coverScale) * 0.14);
        ctx.drawImage(img, ox, oy, iw * coverScale, ih * coverScale);

        var dataUri = cv.toDataURL("image/jpeg", 0.89);
        var rawB64 = dataUri.split(",")[1] || "";
        var stamp = Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 4);
        var fname = slugifyName(personName) + "-" + stamp + ".jpg";

        if (window.NGLCloud && window.NGLCloud.isConnected()) {
          window.NGLCloud.uploadPublicPhoto(fname, rawB64)
            .then(function (cdnUrl) {
              rememberUploadedPortrait(cdnUrl, dataUri);
              resolve({ url: cdnUrl, hosted: true, filename: fname, dataUri: dataUri });
            })
            .catch(function () {
              resolve({ url: dataUri, hosted: false, dataUri: dataUri });
            });
        } else {
          resolve({ url: dataUri, hosted: false, dataUri: dataUri });
        }
      };
      img.onerror = function () {
        reject(new Error("Could not decode image."));
      };
      img.src = srcUrlOrDataUri;
    });
  }

  window.NGLCropper = {
    slugifyName: slugifyName,
    bindCropperEvents: bindCropperEvents,
    openFilePicker: openFilePicker,
    openFromImageSource: openFromImageSource,
    autoConvertAndHostPortrait: autoConvertAndHostPortrait,
    getCachedDataUri: getCachedDataUri,
    forgetCachedPortrait: forgetCachedPortrait,
    clearCachedPortraits: clearCachedPortraits,
    closeModal: closeModal
  };
})(window);
