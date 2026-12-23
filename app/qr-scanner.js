(() => {
  function supported() {
    return typeof window.BarcodeDetector === 'function';
  }

  function create({ video, accept = (value) => Boolean(value), onScan, onState } = {}) {
    let cameraStream = null;
    let detector = null;
    let frameId = 0;
    let active = false;
    let starting = false;
    let startSequence = 0;

    function setState(value) {
      onState?.(value);
    }

    function getDetector() {
      if (!supported()) throw new Error('QR image scanning is unavailable in this browser.');
      if (!detector) detector = new window.BarcodeDetector({ formats: ['qr_code'] });
      return detector;
    }

    function stop() {
      startSequence += 1;
      active = false;
      starting = false;
      if (frameId) window.cancelAnimationFrame(frameId);
      frameId = 0;
      if (cameraStream) cameraStream.getTracks().forEach((track) => track.stop());
      cameraStream = null;
      if (video) {
        video.srcObject = null;
        video.hidden = true;
      }
      setState('stopped');
    }

    async function scanFrame() {
      if (!active || !cameraStream || !video) return;
      if (video.readyState >= window.HTMLMediaElement.HAVE_CURRENT_DATA) {
        try {
          const codes = await getDetector().detect(video);
          if (!active) return;
          const match = codes.find((entry) => typeof entry.rawValue === 'string' && accept(entry.rawValue));
          if (match) {
            const value = match.rawValue;
            stop();
            await onScan?.(value);
            return;
          }
        } catch (_) {
          // Keep scanning after an unsupported frame or a transient camera error.
        }
      }
      if (active) frameId = window.requestAnimationFrame(scanFrame);
    }

    async function start() {
      if (active || starting) return;
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera access is unavailable.');
      getDetector();
      starting = true;
      const sequence = ++startSequence;
      setState('starting');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        if (sequence !== startSequence) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        cameraStream = stream;
        video.srcObject = stream;
        video.hidden = false;
        await video.play();
        if (sequence !== startSequence) return;
        starting = false;
        active = true;
        setState('scanning');
        frameId = window.requestAnimationFrame(scanFrame);
      } catch (error) {
        if (sequence === startSequence) stop();
        throw error;
      } finally {
        if (sequence === startSequence) starting = false;
      }
    }

    async function scanImage(file) {
      if (!file || typeof window.createImageBitmap !== 'function') return '';
      const bitmap = await window.createImageBitmap(file);
      try {
        const codes = await getDetector().detect(bitmap);
        const match = codes.find((entry) => typeof entry.rawValue === 'string' && accept(entry.rawValue));
        return match?.rawValue || '';
      } finally {
        bitmap.close?.();
      }
    }

    return Object.freeze({
      start,
      stop,
      scanImage,
      get isScanning() { return active; },
      get isStarting() { return starting; },
    });
  }

  const api = Object.freeze({ create, supported });
  window.MeetUGoQrScanner = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
