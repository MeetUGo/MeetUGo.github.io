((root, factory) => {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.MeetUGoMapPicker = api;
})(typeof window !== 'undefined' ? window : globalThis, () => {
  const TILE_SIZE = 256;
  const DEFAULT_CENTER = Object.freeze({ latitude: 10.7769, longitude: 106.7009 });
  const MIN_ZOOM = 2;
  const MAX_ZOOM = 19;

  function project(latitude, longitude, zoom) {
    const scale = TILE_SIZE * (2 ** zoom);
    const safeLatitude = Math.max(-85.05112878, Math.min(85.05112878, Number(latitude)));
    const safeLongitude = Math.max(-180, Math.min(180, Number(longitude)));
    const sin = Math.sin(safeLatitude * Math.PI / 180);
    return {
      x: (safeLongitude + 180) / 360 * scale,
      y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale,
    };
  }

  function unproject(x, y, zoom) {
    const scale = TILE_SIZE * (2 ** zoom);
    const longitude = x / scale * 360 - 180;
    const mercator = Math.PI - 2 * Math.PI * y / scale;
    const latitude = 180 / Math.PI * Math.atan(Math.sinh(mercator));
    return {
      latitude: Math.max(-85.05112878, Math.min(85.05112878, latitude)),
      longitude: Math.max(-180, Math.min(180, longitude)),
    };
  }

  function normalizeCoordinates(latitude, longitude) {
    const rawLatitude = String(latitude ?? '').trim();
    const rawLongitude = String(longitude ?? '').trim();
    if (!rawLatitude || !rawLongitude) return null;
    const lat = Number(rawLatitude);
    const lon = Number(rawLongitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
    // Treat Null Island as the legacy empty-coordinate sentinel, not a selectable map pin.
    if (lat === 0 && lon === 0) return null;
    return { latitude: lat, longitude: lon };
  }

  function create({ map, locationInput, latitudeInput, longitudeInput, searchInput, searchButton, results, status, translate }) {
    if (!map || !locationInput || !latitudeInput || !longitudeInput) return null;
    const t = typeof translate === 'function' ? translate : (key) => key;
    const tileLayer = map.querySelector('.map-tiles');
    const marker = map.querySelector('.map-pin');
    let center = { ...DEFAULT_CENTER };
    let selected = null;
    let zoom = 13;
    let lastRequestAt = 0;
    let searchController = null;
    let reverseTimer = null;
    let resizeObserver = null;

    function setStatus(message, stateName = 'info') {
      if (!status) return;
      status.textContent = message;
      status.dataset.state = stateName;
    }

    function updateInputs() {
      latitudeInput.value = selected ? selected.latitude.toFixed(7) : '';
      longitudeInput.value = selected ? selected.longitude.toFixed(7) : '';
    }

    function drawMarker() {
      if (!marker || !selected) {
        if (marker) marker.hidden = true;
        return;
      }
      const rect = map.getBoundingClientRect();
      const centerPixels = project(center.latitude, center.longitude, zoom);
      const selectedPixels = project(selected.latitude, selected.longitude, zoom);
      marker.style.left = `${rect.width / 2 + selectedPixels.x - centerPixels.x}px`;
      marker.style.top = `${rect.height / 2 + selectedPixels.y - centerPixels.y}px`;
      marker.hidden = false;
    }

    function render() {
      if (!tileLayer) return;
      const rect = map.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      const centerPixels = project(center.latitude, center.longitude, zoom);
      const left = centerPixels.x - rect.width / 2;
      const top = centerPixels.y - rect.height / 2;
      const firstX = Math.floor(left / TILE_SIZE);
      const firstY = Math.floor(top / TILE_SIZE);
      const lastX = Math.floor((left + rect.width) / TILE_SIZE);
      const lastY = Math.floor((top + rect.height) / TILE_SIZE);
      const count = 2 ** zoom;
      const fragment = document.createDocumentFragment();
      for (let tileY = firstY; tileY <= lastY; tileY += 1) {
        if (tileY < 0 || tileY >= count) continue;
        for (let tileX = firstX; tileX <= lastX; tileX += 1) {
          const wrappedX = ((tileX % count) + count) % count;
          const image = document.createElement('img');
          image.alt = '';
          image.draggable = false;
          image.width = TILE_SIZE;
          image.height = TILE_SIZE;
          image.loading = 'lazy';
          image.decoding = 'async';
          image.referrerPolicy = 'strict-origin-when-cross-origin';
          image.src = `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${tileY}.png`;
          image.style.left = `${tileX * TILE_SIZE - left}px`;
          image.style.top = `${tileY * TILE_SIZE - top}px`;
          image.addEventListener('error', () => image.classList.add('map-tile-failed'), { once: true });
          fragment.append(image);
        }
      }
      tileLayer.replaceChildren(fragment);
      drawMarker();
    }

    function place(latitude, longitude, { address = '', reverse = false } = {}) {
      const coordinates = normalizeCoordinates(latitude, longitude);
      if (!coordinates) return false;
      selected = coordinates;
      center = { ...coordinates };
      updateInputs();
      render();
      if (address) locationInput.value = String(address).slice(0, 120);
      else if (reverse) reverseGeocode(coordinates);
      setStatus(t('mapPinSelected', {
        latitude: coordinates.latitude.toFixed(5),
        longitude: coordinates.longitude.toFixed(5),
      }), 'success');
      return true;
    }

    async function geocode(query) {
      const text = String(query || '').trim();
      if (text.length < 3) {
        setStatus(t('mapSearchMinLength'), 'error');
        return;
      }
      if (searchController) searchController.abort();
      const controller = new AbortController();
      searchController = controller;
      if (results) {
        results.replaceChildren();
        results.hidden = true;
      }
      setStatus(t('mapSearching'));
      searchButton && (searchButton.disabled = true);
      const wait = Math.max(0, 1100 - (Date.now() - lastRequestAt));
      if (wait) await new Promise((resolve) => window.setTimeout(resolve, wait));
      if (controller.signal.aborted) return;
      lastRequestAt = Date.now();
      try {
        const url = new URL('https://nominatim.openstreetmap.org/search');
        url.searchParams.set('format', 'jsonv2');
        url.searchParams.set('q', text);
        url.searchParams.set('limit', '6');
        url.searchParams.set('addressdetails', '1');
        url.searchParams.set('accept-language', document.documentElement.lang || 'en');
        const response = await fetch(url, {
          headers: { Accept: 'application/json' },
          signal: controller.signal,
          credentials: 'omit',
        });
        if (!response.ok) throw new Error(`Location search failed (${response.status})`);
        const places = await response.json();
        if (!Array.isArray(places) || !places.length) {
          setStatus(t('mapNoResults'), 'info');
          return;
        }
        if (!results) return;
        places.forEach((placeResult) => {
          const coordinates = normalizeCoordinates(placeResult.lat, placeResult.lon);
          if (!coordinates) return;
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'location-result';
          button.setAttribute('role', 'option');
          button.textContent = String(placeResult.display_name || 'OpenStreetMap result');
          button.addEventListener('click', () => {
            place(coordinates.latitude, coordinates.longitude, { address: placeResult.display_name || '' });
            results.hidden = true;
            results.replaceChildren();
            map.focus?.();
          });
          results.append(button);
        });
        results.hidden = results.childElementCount === 0;
        setStatus(t(results.hidden ? 'mapNoUsableResults' : 'mapChooseResult'), results.hidden ? 'info' : 'success');
      } catch (error) {
        if (error.name !== 'AbortError') setStatus(t('mapSearchUnavailable'), 'error');
      } finally {
        if (searchButton && searchController === controller) searchButton.disabled = false;
      }
    }

    async function reverseGeocode(coordinates) {
      if (String(locationInput.value || '').trim()) return;
      if (reverseTimer) window.clearTimeout(reverseTimer);
      reverseTimer = window.setTimeout(async () => {
        const wait = Math.max(0, 1100 - (Date.now() - lastRequestAt));
        if (wait) await new Promise((resolve) => window.setTimeout(resolve, wait));
        lastRequestAt = Date.now();
        try {
          const url = new URL('https://nominatim.openstreetmap.org/reverse');
          url.searchParams.set('format', 'jsonv2');
          url.searchParams.set('lat', String(coordinates.latitude));
          url.searchParams.set('lon', String(coordinates.longitude));
          url.searchParams.set('zoom', '18');
          url.searchParams.set('accept-language', document.documentElement.lang || 'en');
          const response = await fetch(url, { headers: { Accept: 'application/json' }, credentials: 'omit' });
          if (!response.ok) return;
          const placeResult = await response.json();
          if (selected === coordinates && placeResult.display_name && !String(locationInput.value || '').trim()) {
            locationInput.value = String(placeResult.display_name).slice(0, 120);
          }
        } catch (_) {
          // The coordinates remain available even when reverse address lookup fails.
        }
      }, 250);
    }

    function zoomBy(delta) {
      zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom + delta));
      render();
    }

    function panBy(dragX, dragY) {
      const centerPixels = project(center.latitude, center.longitude, zoom);
      center = unproject(centerPixels.x - dragX, centerPixels.y - dragY, zoom);
      render();
    }

    map.addEventListener('keydown', (event) => {
      if (event.target.closest('button, a, input')) return;
      const step = 64;
      const moves = {
        ArrowLeft: [step, 0],
        ArrowRight: [-step, 0],
        ArrowUp: [0, step],
        ArrowDown: [0, -step],
      };
      if (moves[event.key]) {
        event.preventDefault();
        panBy(...moves[event.key]);
      } else if (event.key === '+' || event.key === '=') {
        event.preventDefault();
        zoomBy(1);
      } else if (event.key === '-') {
        event.preventDefault();
        zoomBy(-1);
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        place(center.latitude, center.longitude, { reverse: true });
      }
    });

    let pointerStart = null;
    map.addEventListener('pointerdown', (event) => {
      if (event.target.closest('.map-controls, .map-attribution')) return;
      pointerStart = { x: event.clientX, y: event.clientY, moved: false };
      map.classList.add('is-dragging');
      map.setPointerCapture?.(event.pointerId);
    });
    map.addEventListener('pointermove', (event) => {
      if (!pointerStart) return;
      const dx = event.clientX - pointerStart.x;
      const dy = event.clientY - pointerStart.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) pointerStart.moved = true;
      if (!pointerStart.moved) return;
      pointerStart.x = event.clientX;
      pointerStart.y = event.clientY;
      panBy(dx, dy);
    });
    map.addEventListener('pointerup', (event) => {
      if (!pointerStart) return;
      const moved = pointerStart.moved;
      const rect = map.getBoundingClientRect();
      const wasControl = event.target.closest('.map-controls, .map-attribution');
      if (!moved && !wasControl) {
        const centerPixels = project(center.latitude, center.longitude, zoom);
        const coordinates = unproject(
          centerPixels.x + event.clientX - rect.left - rect.width / 2,
          centerPixels.y + event.clientY - rect.top - rect.height / 2,
          zoom,
        );
        place(coordinates.latitude, coordinates.longitude, { reverse: true });
      }
      pointerStart = null;
      map.classList.remove('is-dragging');
    });
    map.addEventListener('pointercancel', () => {
      pointerStart = null;
      map.classList.remove('is-dragging');
    });
    map.querySelectorAll('[data-map-zoom]').forEach((button) => button.addEventListener('click', (event) => {
      event.stopPropagation();
      zoomBy(button.dataset.mapZoom === 'in' ? 1 : -1);
    }));
    if (searchButton && searchInput) {
      searchButton.addEventListener('click', () => geocode(searchInput.value));
      searchInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          geocode(searchInput.value);
        }
      });
    }
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(render);
      resizeObserver.observe(map);
    } else {
      window.addEventListener('resize', render);
    }

    locationInput.addEventListener('input', () => {
      if (!selected) return;
      selected = null;
      updateInputs();
      drawMarker();
      setStatus('');
    });

    function setValue(latitude, longitude, location = '') {
      if (String(location || '').trim()) locationInput.value = String(location).slice(0, 120);
      const coordinates = normalizeCoordinates(latitude, longitude);
      if (!coordinates) {
        selected = null;
        center = { ...DEFAULT_CENTER };
        updateInputs();
        render();
        return;
      }
      selected = coordinates;
      center = { ...coordinates };
      updateInputs();
      render();
    }

    function clear() {
      selected = null;
      center = { ...DEFAULT_CENTER };
      updateInputs();
      locationInput.value = '';
      searchInput && (searchInput.value = '');
      if (results) {
        results.replaceChildren();
        results.hidden = true;
      }
      setStatus('');
      render();
    }

    render();
    return Object.freeze({
      setValue,
      clear,
      setCenter(latitude, longitude) {
        const coordinates = normalizeCoordinates(latitude, longitude);
        if (!coordinates) return;
        center = coordinates;
        render();
      },
      get value() { return selected ? { ...selected } : null; },
      destroy() {
        resizeObserver?.disconnect();
        if (!resizeObserver) window.removeEventListener('resize', render);
        searchController?.abort();
      },
    });
  }

  return Object.freeze({ TILE_SIZE, DEFAULT_CENTER, project, unproject, normalizeCoordinates, create });
});
