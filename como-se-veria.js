(function (global) {
  'use strict';

  const STORAGE_KEY = 'csv_ai_config_v1';

  const CEILING_COLORS = [
    { id: 'blanco_puro', label: 'Blanco puro', hex: '#ffffff', prompt: 'pure bright white' },
    { id: 'ostion', label: 'Ostión', hex: '#f3efe6', prompt: 'warm oyster off-white' },
    { id: 'hueso', label: 'Hueso', hex: '#ebe3d2', prompt: 'soft bone cream white' },
    { id: 'gris_perla', label: 'Gris perla', hex: '#d5d9df', prompt: 'light pearl gray' },
    { id: 'arena', label: 'Arena', hex: '#d9c7aa', prompt: 'warm sand beige' },
    { id: 'grafito', label: 'Grafito', hex: '#4b525c', prompt: 'matte charcoal graphite' }
  ];

  const WALL_COLORS = [
    { id: 'blanco', label: 'Blanco', hex: '#ffffff', prompt: 'clean crisp white' },
    { id: 'ostion', label: 'Ostión', hex: '#f3efe6', prompt: 'warm oyster off-white' },
    { id: 'beige', label: 'Beige', hex: '#e5d6be', prompt: 'warm soft beige' },
    { id: 'arena', label: 'Arena', hex: '#d6be9c', prompt: 'natural sand beige' },
    { id: 'gris_perla', label: 'Gris perla', hex: '#cfd4da', prompt: 'light pearl gray' },
    { id: 'grafito', label: 'Grafito', hex: '#4a5059', prompt: 'deep charcoal graphite' },
    { id: 'terracota', label: 'Terracota', hex: '#b86349', prompt: 'earthy warm terracotta' },
    { id: 'verde_salvia', label: 'Verde salvia', hex: '#7d9682', prompt: 'muted sage green' },
    { id: 'azul_pizarra', label: 'Azul pizarra', hex: '#526a82', prompt: 'sophisticated slate blue' }
  ];

  const LABELS = {
    ceilingType: {
      sencillo: 'Sencillo',
      decorativo_led: 'Decorativo con LED',
      isla_flotante: 'Isla flotante'
    },
    ceilingLed: {
      calida_3000k: 'Luz cálida 3000K',
      neutra_4000k: 'Luz neutra 4000K',
      fria_6500k: 'Luz fría 6500K',
      rgb: 'Luz LED RGB'
    },
    wallFinish: {
      mate: 'Mate',
      satinado: 'Satinado',
      brillante: 'Brillante'
    },
    wallStyle: {
      solo_pintura: 'Solo pintura',
      muro_acento: 'Muro de acento',
      lambrin_madera: 'Lambrín madera',
      nichos_led: 'Nichos con LED'
    },
    floorMaterial: {
      porcelanato: 'Porcelanato',
      marmol: 'Mármol',
      madera: 'Madera',
      cemento: 'Cemento'
    },
    floorSize: {
      '33x33': '33×33 cm',
      '45x45': '45×45 cm',
      '60x60': '60×60 cm',
      '60x120': '60×120 cm',
      '20x120_duela': '20×120 duela'
    },
    floorPattern: {
      recto: 'Recto',
      trabado: 'Trabado',
      espiga: 'Espiga'
    },
    floorGrout: {
      al_tono: 'Al tono',
      blanca: 'Blanca',
      gris_claro: 'Gris claro',
      gris_oscuro: 'Gris oscuro',
      negra: 'Negra'
    }
  };

  function createInitialState() {
    return {
      photo: {
        displayDataUrl: '',
        aiBase64: '',
        width: 1024,
        height: 768
      },
      resultDataUrl: '',
      ceiling: {
        enabled: false,
        type: 'sencillo',
        colorId: 'blanco_puro',
        colorLabel: 'Blanco puro',
        colorHex: '#ffffff',
        bgColorId: 'gris_perla',
        bgColorLabel: 'Gris perla',
        bgColorHex: '#d5d9df',
        led: 'calida_3000k',
        spots: 'si'
      },
      walls: {
        enabled: false,
        colorId: 'ostion',
        colorLabel: 'Ostión',
        colorHex: '#f3efe6',
        finish: 'mate',
        style: 'solo_pintura'
      },
      floor: {
        enabled: false,
        material: 'porcelanato',
        size: '60x60',
        pattern: 'recto',
        grout: 'al_tono',
        tileDataUrl: '',
        tileBase64: ''
      }
    };
  }

  function loadConfig() {
    const fallback = {
      provider: 'cloudflare',
      cloudflareUrl: '',
      altMode: 'openai_edits',
      altUrl: '',
      altKey: '',
      altModel: 'gpt-image-1'
    };
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      return Object.assign(fallback, JSON.parse(raw));
    } catch (_) {
      return fallback;
    }
  }

  function saveConfigToStorage(cfg) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch (_) {
      // Ignora error de cuota en localStorage
    }
  }

  function roundToMultiple(value, step) {
    return Math.round(value / step) * step;
  }

  function clamp(num, min, max) {
    return Math.max(min, Math.min(max, num));
  }

  function computeOutputDimensions(natW, natH) {
    const ratio = natW / (natH || 1);
    let outW = 1024;
    let outH = 768;
    if (ratio >= 1) {
      outW = 1024;
      outH = roundToMultiple(1024 / ratio, 16);
    } else {
      outH = 1024;
      outW = roundToMultiple(1024 * ratio, 16);
    }
    return {
      width: clamp(outW, 512, 1024),
      height: clamp(outH, 512, 1024)
    };
  }

  // Canvas 2D se usa únicamente para comprimir/redimensionar la imagen antes de enviarla a la IA
  function processImageFile(file, maxAiSide, maxDisplaySide) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Formato de imagen no compatible.'));
        img.onload = () => {
          const natW = img.naturalWidth || img.width;
          const natH = img.naturalHeight || img.height;

          // Versión nítida para vista previa y comparador Antes / Después
          const dispScale = Math.min(1, maxDisplaySide / Math.max(natW, natH));
          const dispW = Math.max(1, Math.round(natW * dispScale));
          const dispH = Math.max(1, Math.round(natH * dispScale));
          const dispCanvas = document.createElement('canvas');
          dispCanvas.width = dispW;
          dispCanvas.height = dispH;
          const dispCtx = dispCanvas.getContext('2d');
          dispCtx.drawImage(img, 0, 0, dispW, dispH);
          const displayDataUrl = dispCanvas.toDataURL('image/jpeg', 0.9);

          // Versión optimizada <= 496px para cumplir el límite de FLUX.2 Klein 9B (<512x512 por entrada)
          const aiScale = Math.min(1, maxAiSide / Math.max(natW, natH));
          const aiW = Math.max(64, roundToMultiple(natW * aiScale, 8));
          const aiH = Math.max(64, roundToMultiple(natH * aiScale, 8));
          const aiCanvas = document.createElement('canvas');
          aiCanvas.width = aiW;
          aiCanvas.height = aiH;
          const aiCtx = aiCanvas.getContext('2d');
          aiCtx.drawImage(img, 0, 0, aiW, aiH);
          const aiDataUrl = aiCanvas.toDataURL('image/jpeg', 0.86);

          const outDims = computeOutputDimensions(natW, natH);

          resolve({
            displayDataUrl,
            aiBase64: aiDataUrl,
            width: outDims.width,
            height: outDims.height
          });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function dataUrlToBlob(dataUrl) {
    const parts = dataUrl.split(',');
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const binary = atob(parts[1]);
    const len = binary.length;
    const arr = new Uint8Array(len);
    for (let i = 0; i < len; i += 1) {
      arr[i] = binary.charCodeAt(i);
    }
    return new Blob([arr], { type: mime });
  }

  function describeColor(label, hex) {
    return `${label} (${hex})`;
  }

  const ComoSeVeriaApp = {
    state: createInitialState(),
    config: loadConfig(),
    el: {},
    toastTimer: null,
    isMounted: false,

    init(selectorOrEl) {
      const root =
        typeof selectorOrEl === 'string'
          ? document.querySelector(selectorOrEl)
          : selectorOrEl || document.getElementById('csv-app');

      if (!root) return false;
      this.mount(root);
      this.registerServiceWorker();
      return true;
    },

    mount(root) {
      if (!root) return;
      this.cacheElements(root);
      this.renderColorSwatches();
      this.bindEvents();
      this.syncUiFromState();
      this.syncConfigForm();
      this.updateNetworkStatus();
      this.isMounted = true;
    },

    destroy() {
      this.isMounted = false;
    },

    getState() {
      return JSON.parse(JSON.stringify(this.state));
    },

    getConfig() {
      return Object.assign({}, this.config);
    },

    saveConfig(nextConfig) {
      this.config = Object.assign({}, this.config, nextConfig);
      saveConfigToStorage(this.config);
      this.syncConfigForm();
    },

    cacheElements(root) {
      const q = (id) => root.querySelector(`#${id}`) || document.getElementById(id);
      this.el = {
        root,
        netPill: q('csv-net-pill'),
        netLabel: q('csv-net-label'),
        openSettingsBtn: q('csv-open-settings'),
        editorView: q('csv-editor-view'),
        bottomBar: q('csv-bottom-bar'),
        resultView: q('csv-result-view'),
        photoFrame: q('csv-photo-frame'),
        photoEmpty: q('csv-photo-empty'),
        photoPreview: q('csv-photo-preview'),
        photoReadyBadge: q('csv-photo-ready-badge'),
        photoStatus: q('csv-photo-status'),
        inputCamera: q('csv-input-camera'),
        inputGallery: q('csv-input-gallery'),
        badgeCeiling: q('csv-badge-ceiling'),
        badgeWalls: q('csv-badge-walls'),
        badgeFloor: q('csv-badge-floor'),
        ceilingColors: q('csv-ceiling-colors'),
        ceilingBgGroup: q('csv-ceiling-bg-group'),
        ceilingBgColors: q('csv-ceiling-bg-colors'),
        wallColors: q('csv-wall-colors'),
        inputTile: q('csv-input-tile'),
        tilePreviewWrap: q('csv-tile-preview-wrap'),
        tilePreview: q('csv-tile-preview'),
        tileRemoveBtn: q('csv-tile-remove'),
        summaryText: q('csv-summary-text'),
        generateBtn: q('csv-generate-btn'),
        compare: q('csv-compare'),
        beforeImg: q('csv-before-img'),
        afterImg: q('csv-after-img'),
        compareRange: q('csv-compare-range'),
        saveBtn: q('csv-save-btn'),
        editAgainBtn: q('csv-edit-again-btn'),
        newPhotoBtn: q('csv-new-photo-btn'),
        fallbackBtn: q('csv-fallback-btn'),
        loadingOverlay: q('csv-loading-overlay'),
        settingsModal: q('csv-settings-modal'),
        closeSettingsBtn: q('csv-close-settings'),
        settingsForm: q('csv-settings-form'),
        cfgCloudflare: q('csv-cfg-cloudflare'),
        cfgAlternative: q('csv-cfg-alternative'),
        cfUrlInput: q('csv-cf-url'),
        altModeSelect: q('csv-alt-mode'),
        altUrlInput: q('csv-alt-url'),
        altKeyInput: q('csv-alt-key'),
        altModelInput: q('csv-alt-model'),
        noticeModal: q('csv-notice-modal'),
        closeNoticeBtn: q('csv-close-notice'),
        noticeTitle: q('csv-notice-title'),
        noticeMessage: q('csv-notice-message'),
        noticeFallbackBtn: q('csv-notice-fallback-btn'),
        noticeSettingsBtn: q('csv-notice-settings-btn'),
        toast: q('csv-toast')
      };
    },

    renderSwatchGroup(container, palette, groupKey) {
      if (!container) return;
      container.innerHTML = '';

      palette.forEach((c) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'csv-swatch-item';
        btn.dataset.swatchGroup = groupKey;
        btn.dataset.colorId = c.id;
        btn.dataset.colorLabel = c.label;
        btn.dataset.colorHex = c.hex;
        btn.innerHTML = `
          <span class="csv-swatch-circle" style="background-color:${c.hex};"></span>
          <span class="csv-swatch-label">${c.label}</span>
        `;
        container.appendChild(btn);
      });

      const customLabel = document.createElement('label');
      customLabel.className = 'csv-swatch-item';
      customLabel.dataset.swatchGroup = groupKey;
      customLabel.dataset.colorId = 'otro';
      customLabel.innerHTML = `
        <span class="csv-swatch-circle csv-swatch-custom-circle">
          <input type="color" class="csv-color-native" value="#e6c25c" aria-label="Elegir otro color" data-custom-group="${groupKey}" />
        </span>
        <span class="csv-swatch-label">Otro color</span>
      `;
      container.appendChild(customLabel);
    },

    renderColorSwatches() {
      this.renderSwatchGroup(this.el.ceilingColors, CEILING_COLORS, 'ceiling');
      this.renderSwatchGroup(this.el.ceilingBgColors, CEILING_COLORS, 'ceilingBg');
      this.renderSwatchGroup(this.el.wallColors, WALL_COLORS, 'walls');
    },

    bindEvents() {
      const { root } = this.el;

      global.addEventListener('online', () => this.updateNetworkStatus());
      global.addEventListener('offline', () => this.updateNetworkStatus());

      // Foto principal (cámara y galería)
      [this.el.inputCamera, this.el.inputGallery].forEach((inp) => {
        if (!inp) return;
        inp.addEventListener('change', (e) => {
          const file = e.target.files && e.target.files[0];
          if (file) this.handleRoomPhotoSelected(file);
          e.target.value = '';
        });
      });

      // Subir mi loseta
      if (this.el.inputTile) {
        this.el.inputTile.addEventListener('change', (e) => {
          const file = e.target.files && e.target.files[0];
          if (file) this.handleTilePhotoSelected(file);
          e.target.value = '';
        });
      }

      if (this.el.tileRemoveBtn) {
        this.el.tileRemoveBtn.addEventListener('click', () => {
          this.state.floor.tileDataUrl = '';
          this.state.floor.tileBase64 = '';
          this.syncUiFromState();
        });
      }

      // Acordeones de Paso 2
      root.querySelectorAll('.csv-acc-trigger').forEach((btn) => {
        btn.addEventListener('click', () => {
          const panelId = btn.getAttribute('aria-controls');
          const panel = document.getElementById(panelId);
          const isOpen = btn.getAttribute('aria-expanded') === 'true';

          root.querySelectorAll('.csv-acc-trigger').forEach((otherBtn) => {
            otherBtn.setAttribute('aria-expanded', 'false');
            const otherPanel = document.getElementById(otherBtn.getAttribute('aria-controls'));
            if (otherPanel) otherPanel.classList.add('csv-hidden');
          });

          if (!isOpen && panel) {
            btn.setAttribute('aria-expanded', 'true');
            panel.classList.remove('csv-hidden');
          }
        });
      });

      // Quitar cambios por zona
      root.querySelectorAll('[data-clear-zone]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const zone = btn.dataset.clearZone;
          if (this.state[zone]) {
            this.state[zone].enabled = false;
            this.syncUiFromState();
            this.showToast('Cambio desactivado');
          }
        });
      });

      // Enlaces "Más opciones"
      root.querySelectorAll('[data-more-target]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const box = document.getElementById(btn.dataset.moreTarget);
          if (!box) return;
          const hidden = box.classList.toggle('csv-hidden');
          btn.setAttribute('aria-expanded', String(!hidden));
          btn.textContent = hidden ? 'Más opciones ▾' : 'Menos opciones ▴';
        });
      });

      // Techo: tipo
      root.querySelectorAll('[data-ceiling-type]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.ceiling.enabled = true;
          this.state.ceiling.type = btn.dataset.ceilingType;
          this.syncUiFromState();
        });
      });

      // Techo: LED & spots
      root.querySelectorAll('[data-ceiling-led]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.ceiling.enabled = true;
          this.state.ceiling.led = btn.dataset.ceilingLed;
          this.syncUiFromState();
        });
      });

      root.querySelectorAll('[data-ceiling-spots]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.ceiling.enabled = true;
          this.state.ceiling.spots = btn.dataset.ceilingSpots;
          this.syncUiFromState();
        });
      });

      // Paredes: acabado & estilo
      root.querySelectorAll('[data-wall-finish]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.walls.enabled = true;
          this.state.walls.finish = btn.dataset.wallFinish;
          this.syncUiFromState();
        });
      });

      root.querySelectorAll('[data-wall-style]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.walls.enabled = true;
          this.state.walls.style = btn.dataset.wallStyle;
          this.syncUiFromState();
        });
      });

      // Piso: material, tamaño, patrón, boquilla
      root.querySelectorAll('[data-floor-material]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.floor.enabled = true;
          this.state.floor.material = btn.dataset.floorMaterial;
          this.syncUiFromState();
        });
      });

      root.querySelectorAll('[data-floor-size]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.floor.enabled = true;
          this.state.floor.size = btn.dataset.floorSize;
          this.syncUiFromState();
        });
      });

      root.querySelectorAll('[data-floor-pattern]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.floor.enabled = true;
          this.state.floor.pattern = btn.dataset.floorPattern;
          this.syncUiFromState();
        });
      });

      root.querySelectorAll('[data-floor-grout]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.floor.enabled = true;
          this.state.floor.grout = btn.dataset.floorGrout;
          this.syncUiFromState();
        });
      });

      // Círculos de colores (delegación)
      root.addEventListener('click', (e) => {
        const swatch = e.target.closest('.csv-swatch-item[data-color-id]');
        if (!swatch || swatch.dataset.colorId === 'otro') return;

        const group = swatch.dataset.swatchGroup;
        const colorId = swatch.dataset.colorId;
        const colorLabel = swatch.dataset.colorLabel;
        const colorHex = swatch.dataset.colorHex;

        if (group === 'ceiling') {
          this.state.ceiling.enabled = true;
          this.state.ceiling.colorId = colorId;
          this.state.ceiling.colorLabel = colorLabel;
          this.state.ceiling.colorHex = colorHex;
        } else if (group === 'ceilingBg') {
          this.state.ceiling.enabled = true;
          this.state.ceiling.bgColorId = colorId;
          this.state.ceiling.bgColorLabel = colorLabel;
          this.state.ceiling.bgColorHex = colorHex;
        } else if (group === 'walls') {
          this.state.walls.enabled = true;
          this.state.walls.colorId = colorId;
          this.state.walls.colorLabel = colorLabel;
          this.state.walls.colorHex = colorHex;
        }
        this.syncUiFromState();
      });

      // Color personalizado ("Otro color")
      root.addEventListener('input', (e) => {
        const picker = e.target.closest('input[data-custom-group]');
        if (!picker) return;
        const group = picker.dataset.customGroup;
        const hex = picker.value;

        if (group === 'ceiling') {
          this.state.ceiling.enabled = true;
          this.state.ceiling.colorId = 'otro';
          this.state.ceiling.colorLabel = `Color ${hex.toUpperCase()}`;
          this.state.ceiling.colorHex = hex;
        } else if (group === 'ceilingBg') {
          this.state.ceiling.enabled = true;
          this.state.ceiling.bgColorId = 'otro';
          this.state.ceiling.bgColorLabel = `Color ${hex.toUpperCase()}`;
          this.state.ceiling.bgColorHex = hex;
        } else if (group === 'walls') {
          this.state.walls.enabled = true;
          this.state.walls.colorId = 'otro';
          this.state.walls.colorLabel = `Color ${hex.toUpperCase()}`;
          this.state.walls.colorHex = hex;
        }
        this.syncUiFromState();
      });

      // Acción principal
      if (this.el.generateBtn) {
        this.el.generateBtn.addEventListener('click', () => this.generateRemodel());
      }

      // Comparador Antes / Después
      if (this.el.compareRange) {
        this.el.compareRange.addEventListener('input', (e) => {
          this.el.compare.style.setProperty('--csv-pos', `${e.target.value}%`);
        });
      }

      // Botones de resultado
      if (this.el.saveBtn) {
        this.el.saveBtn.addEventListener('click', () => this.downloadResultImage());
      }

      if (this.el.editAgainBtn) {
        this.el.editAgainBtn.addEventListener('click', () => {
          this.showEditorView();
        });
      }

      if (this.el.newPhotoBtn) {
        this.el.newPhotoBtn.addEventListener('click', () => {
          this.state.photo = { displayDataUrl: '', aiBase64: '', width: 1024, height: 768 };
          this.state.resultDataUrl = '';
          this.showEditorView();
          this.syncUiFromState();
          global.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      if (this.el.fallbackBtn) {
        this.el.fallbackBtn.addEventListener('click', () => this.runManualFallback());
      }

      // Modal Configuración (⚙️)
      if (this.el.openSettingsBtn) {
        this.el.openSettingsBtn.addEventListener('click', () => {
          this.syncConfigForm();
          this.el.settingsModal.classList.remove('csv-hidden');
        });
      }

      if (this.el.closeSettingsBtn) {
        this.el.closeSettingsBtn.addEventListener('click', () => {
          this.el.settingsModal.classList.add('csv-hidden');
        });
      }

      root.querySelectorAll('[data-provider-tab]').forEach((tab) => {
        tab.addEventListener('click', () => {
          this.config.provider = tab.dataset.providerTab;
          this.syncConfigForm();
        });
      });

      if (this.el.settingsForm) {
        this.el.settingsForm.addEventListener('submit', (e) => {
          e.preventDefault();
          this.saveConfig({
            provider: this.config.provider,
            cloudflareUrl: this.el.cfUrlInput.value.trim(),
            altMode: this.el.altModeSelect.value,
            altUrl: this.el.altUrlInput.value.trim(),
            altKey: this.el.altKeyInput.value.trim(),
            altModel: this.el.altModelInput.value.trim() || 'gpt-image-1'
          });
          this.el.settingsModal.classList.add('csv-hidden');
          this.showToast('Configuración de IA guardada');
        });
      }

      // Modal de Aviso
      if (this.el.closeNoticeBtn) {
        this.el.closeNoticeBtn.addEventListener('click', () => {
          this.el.noticeModal.classList.add('csv-hidden');
        });
      }

      if (this.el.noticeFallbackBtn) {
        this.el.noticeFallbackBtn.addEventListener('click', () => {
          this.el.noticeModal.classList.add('csv-hidden');
          this.runManualFallback();
        });
      }

      if (this.el.noticeSettingsBtn) {
        this.el.noticeSettingsBtn.addEventListener('click', () => {
          this.el.noticeModal.classList.add('csv-hidden');
          this.syncConfigForm();
          this.el.settingsModal.classList.remove('csv-hidden');
        });
      }
    },

    async handleRoomPhotoSelected(file) {
      try {
        const processed = await processImageFile(file, 496, 1280);
        this.state.photo = processed;
        this.syncUiFromState();
        this.showToast('Foto lista para transformar');
      } catch (err) {
        this.showToast(err.message || 'No se pudo cargar la foto');
      }
    },

    async handleTilePhotoSelected(file) {
      try {
        const processed = await processImageFile(file, 496, 512);
        this.state.floor.enabled = true;
        this.state.floor.tileDataUrl = processed.displayDataUrl;
        this.state.floor.tileBase64 = processed.aiBase64;
        this.syncUiFromState();
        this.showToast('Loseta cargada');
      } catch (err) {
        this.showToast(err.message || 'No se pudo cargar la loseta');
      }
    },

    syncUiFromState() {
      const { root } = this.el;
      const s = this.state;

      // Foto principal
      const hasPhoto = Boolean(s.photo.displayDataUrl);
      this.el.photoFrame.classList.toggle('csv-has-photo', hasPhoto);
      this.el.photoEmpty.classList.toggle('csv-hidden', hasPhoto);
      this.el.photoPreview.classList.toggle('csv-hidden', !hasPhoto);
      this.el.photoReadyBadge.classList.toggle('csv-hidden', !hasPhoto);
      if (hasPhoto) {
        this.el.photoPreview.src = s.photo.displayDataUrl;
        this.el.photoStatus.textContent = 'Foto cargada ✓';
      } else {
        this.el.photoPreview.removeAttribute('src');
        this.el.photoStatus.textContent = 'Elige o toma una foto';
      }

      // Estado activo de cada acordeón
      const ceilingAcc = root.querySelector('[data-zone="ceiling"]');
      const wallsAcc = root.querySelector('[data-zone="walls"]');
      const floorAcc = root.querySelector('[data-zone="floor"]');
      if (ceilingAcc) ceilingAcc.classList.toggle('csv-zone-active', s.ceiling.enabled);
      if (wallsAcc) wallsAcc.classList.toggle('csv-zone-active', s.walls.enabled);
      if (floorAcc) floorAcc.classList.toggle('csv-zone-active', s.floor.enabled);

      // Etiquetas de estado en acordeones
      this.el.badgeCeiling.textContent = s.ceiling.enabled
        ? `${LABELS.ceilingType[s.ceiling.type]} · ${s.ceiling.colorLabel}`
        : 'Sin cambios';

      this.el.badgeWalls.textContent = s.walls.enabled
        ? `${s.walls.colorLabel} · ${LABELS.wallFinish[s.walls.finish]}`
        : 'Sin cambios';

      this.el.badgeFloor.textContent = s.floor.enabled
        ? s.floor.tileDataUrl
          ? 'Tu loseta subida'
          : `${LABELS.floorMaterial[s.floor.material]} · ${LABELS.floorSize[s.floor.size]}`
        : 'Sin cambios';

      // Mostrar segundo grupo de color solo si se elige Isla flotante o Decorativo con LED
      const showBgCeiling = s.ceiling.type === 'isla_flotante' || s.ceiling.type === 'decorativo_led';
      this.el.ceilingBgGroup.classList.toggle('csv-hidden', !showBgCeiling);

      // Marcar botones seleccionados
      root.querySelectorAll('[data-ceiling-type]').forEach((b) => {
        b.classList.toggle('csv-selected', s.ceiling.enabled && b.dataset.ceilingType === s.ceiling.type);
      });
      root.querySelectorAll('[data-ceiling-led]').forEach((b) => {
        b.classList.toggle('csv-selected', b.dataset.ceilingLed === s.ceiling.led);
      });
      root.querySelectorAll('[data-ceiling-spots]').forEach((b) => {
        b.classList.toggle('csv-selected', b.dataset.ceilingSpots === s.ceiling.spots);
      });
      root.querySelectorAll('[data-wall-finish]').forEach((b) => {
        b.classList.toggle('csv-selected', b.dataset.wallFinish === s.walls.finish);
      });
      root.querySelectorAll('[data-wall-style]').forEach((b) => {
        b.classList.toggle('csv-selected', b.dataset.wallStyle === s.walls.style);
      });
      root.querySelectorAll('[data-floor-material]').forEach((b) => {
        b.classList.toggle('csv-selected', s.floor.enabled && b.dataset.floorMaterial === s.floor.material);
      });
      root.querySelectorAll('[data-floor-size]').forEach((b) => {
        b.classList.toggle('csv-selected', b.dataset.floorSize === s.floor.size);
      });
      root.querySelectorAll('[data-floor-pattern]').forEach((b) => {
        b.classList.toggle('csv-selected', b.dataset.floorPattern === s.floor.pattern);
      });
      root.querySelectorAll('[data-floor-grout]').forEach((b) => {
        b.classList.toggle('csv-selected', b.dataset.floorGrout === s.floor.grout);
      });

      // Swatches seleccionados
      this.syncSwatchSelection('ceiling', s.ceiling.colorId, s.ceiling.enabled);
      this.syncSwatchSelection('ceilingBg', s.ceiling.bgColorId, s.ceiling.enabled && showBgCeiling);
      this.syncSwatchSelection('walls', s.walls.colorId, s.walls.enabled);

      // Preview loseta personalizada
      const hasTile = Boolean(s.floor.tileDataUrl);
      this.el.tilePreviewWrap.classList.toggle('csv-hidden', !hasTile);
      if (hasTile) {
        this.el.tilePreview.src = s.floor.tileDataUrl;
      } else {
        this.el.tilePreview.removeAttribute('src');
      }

      // Resumen fijo inferior
      const summaryParts = [];
      if (s.ceiling.enabled) {
        summaryParts.push(`Techo: ${LABELS.ceilingType[s.ceiling.type]} (${s.ceiling.colorLabel})`);
      }
      if (s.walls.enabled) {
        summaryParts.push(`Paredes: ${s.walls.colorLabel}`);
      }
      if (s.floor.enabled) {
        summaryParts.push(`Piso: ${hasTile ? 'Mi loseta' : LABELS.floorMaterial[s.floor.material]}`);
      }

      if (!hasPhoto) {
        this.el.summaryText.textContent = 'Paso 1: Elige una foto de tu cuarto para empezar.';
      } else if (summaryParts.length === 0) {
        this.el.summaryText.textContent = 'Paso 2: Elige qué quieres cambiar (techo, paredes o piso).';
      } else {
        this.el.summaryText.textContent = summaryParts.join(' · ');
      }
    },

    syncSwatchSelection(groupKey, selectedId, active) {
      this.el.root
        .querySelectorAll(`.csv-swatch-item[data-swatch-group="${groupKey}"]`)
        .forEach((item) => {
          item.classList.toggle('csv-selected', Boolean(active) && item.dataset.colorId === selectedId);
        });
    },

    syncConfigForm() {
      const cfg = this.config;
      this.el.root.querySelectorAll('[data-provider-tab]').forEach((tab) => {
        tab.classList.toggle('csv-selected', tab.dataset.providerTab === cfg.provider);
      });
      this.el.cfgCloudflare.classList.toggle('csv-hidden', cfg.provider !== 'cloudflare');
      this.el.cfgAlternative.classList.toggle('csv-hidden', cfg.provider !== 'alternative');

      if (this.el.cfUrlInput) this.el.cfUrlInput.value = cfg.cloudflareUrl || '';
      if (this.el.altModeSelect) this.el.altModeSelect.value = cfg.altMode || 'openai_edits';
      if (this.el.altUrlInput) this.el.altUrlInput.value = cfg.altUrl || '';
      if (this.el.altKeyInput) this.el.altKeyInput.value = cfg.altKey || '';
      if (this.el.altModelInput) this.el.altModelInput.value = cfg.altModel || 'gpt-image-1';
    },

    updateNetworkStatus() {
      const online = navigator.onLine !== false;
      this.el.netPill.classList.toggle('csv-net-online', online);
      this.el.netPill.classList.toggle('csv-net-offline', !online);
      this.el.netLabel.textContent = online ? 'En línea' : 'Sin conexión';
    },

    buildPrompt() {
      const s = this.state;
      const instructions = [
        'Photorealistic architectural interior renovation of the room shown in image 1.',
        'Automatically detect ceiling, walls, floor, doors, windows, and furniture.',
        'Preserve the exact camera angle, room structure, doors, windows, curtains, and all existing furniture completely unchanged.'
      ];

      // Techo / Plafón
      if (s.ceiling.enabled) {
        const mainColor = describeColor(s.ceiling.colorLabel, s.ceiling.colorHex);
        const ledMap = {
          calida_3000k: 'warm 3000K amber-white indirect LED cove lighting',
          neutra_4000k: 'neutral 4000K natural-white indirect LED cove lighting',
          fria_6500k: 'crisp cool 6500K daylight indirect LED cove lighting',
          rgb: 'modern subtle RGB ambient indirect LED cove lighting'
        };
        const spotsDesc =
          s.ceiling.spots === 'si'
            ? 'with evenly spaced modern recessed LED downlight spotlights'
            : 'without recessed spotlights';

        if (s.ceiling.type === 'sencillo') {
          instructions.push(
            `Remodel the ceiling as a clean, smooth flat gypsum drywall ceiling painted in ${mainColor}, ${spotsDesc}.`
          );
        } else if (s.ceiling.type === 'decorativo_led') {
          const bgColor = describeColor(s.ceiling.bgColorLabel, s.ceiling.bgColorHex);
          instructions.push(
            `Remodel the ceiling with a decorative multi-level recessed drywall plafón painted in ${mainColor}, while the upper recessed background ceiling slab is painted in ${bgColor}, illuminated by ${ledMap[s.ceiling.led]} and ${spotsDesc}.`
          );
        } else if (s.ceiling.type === 'isla_flotante') {
          const bgColor = describeColor(s.ceiling.bgColorLabel, s.ceiling.bgColorHex);
          instructions.push(
            `Remodel the ceiling with a modern suspended floating island drywall drop ceiling (plafón isla flotante) painted in ${mainColor}, with the upper background ceiling slab above the floating island painted in ${bgColor}, featuring hidden perimeter ${ledMap[s.ceiling.led]} glowing onto the upper slab and ${spotsDesc}.`
          );
        }
      } else {
        instructions.push('Keep the original ceiling completely untouched.');
      }

      // Paredes
      if (s.walls.enabled) {
        const wallColor = describeColor(s.walls.colorLabel, s.walls.colorHex);
        const finishMap = {
          mate: 'smooth matte finish',
          satinado: 'soft satin eggshell finish',
          brillante: 'subtle glossy finish'
        };
        const styleMap = {
          solo_pintura: 'applied cleanly across the interior walls',
          muro_acento: 'highlighting one main focal accent wall while harmonizing adjacent walls',
          lambrin_madera: 'combined with modern vertical natural wood slat lambrín accent paneling on the main focal wall',
          nichos_led: 'incorporating architectural recessed drywall wall niches illuminated with warm indirect LED strips'
        };
        instructions.push(
          `Renovate the walls in ${wallColor} with a ${finishMap[s.walls.finish]}, ${styleMap[s.walls.style]}.`
        );
      } else {
        instructions.push('Keep the original walls and wall colors completely untouched.');
      }

      // Piso
      if (s.floor.enabled) {
        const sizeMap = {
          '33x33': '33x33 cm square tiles',
          '45x45': '45x45 cm square tiles',
          '60x60': '60x60 cm large square tiles',
          '60x120': '60x120 cm rectangular slabs',
          '20x120_duela': '20x120 cm long plank tiles'
        };
        const patternMap = {
          recto: 'straight aligned grid pattern',
          trabado: 'running bond staggered offset pattern',
          espiga: 'classic herringbone (espiga) pattern'
        };
        const groutMap = {
          al_tono: 'color-matched thin grout lines',
          blanca: 'clean white grout lines',
          gris_claro: 'light gray grout lines',
          gris_oscuro: 'dark gray grout lines',
          negra: 'black grout lines'
        };

        if (s.floor.tileBase64) {
          instructions.push(
            `Replace the entire floor covering using the exact tile texture, color, and surface pattern shown in image 2, laid in ${sizeMap[s.floor.size]} using a ${patternMap[s.floor.pattern]} with ${groutMap[s.floor.grout]}.`
          );
        } else {
          const matMap = {
            porcelanato: 'sleek high-end porcelain floor tile',
            marmol: 'natural polished veined marble flooring',
            madera: 'warm natural wood grain flooring',
            cemento: 'modern smooth polished microcement concrete flooring'
          };
          instructions.push(
            `Replace the entire floor with ${matMap[s.floor.material]}, formatted as ${sizeMap[s.floor.size]} laid in a ${patternMap[s.floor.pattern]} with ${groutMap[s.floor.grout]}.`
          );
        }
      } else {
        instructions.push('Keep the original floor completely untouched.');
      }

      instructions.push(
        'Maintain natural shadows, realistic indoor reflections, authentic materials, and crisp architectural photography realism.'
      );

      return {
        prompt: instructions.join(' '),
        negative_prompt:
          'altered furniture, moved doors, moved windows, distorted room perspective, blurry, cartoon, CGI plastic look, watermarks, text, extra objects'
      };
    },

    async generateRemodel() {
      const s = this.state;

      if (!s.photo.aiBase64) {
        this.showToast('Primero toma o elige una foto de tu cuarto');
        return;
      }

      if (!s.ceiling.enabled && !s.walls.enabled && !s.floor.enabled) {
        this.showToast('Elige al menos un cambio en Techo, Paredes o Piso');
        return;
      }

      if (navigator.onLine === false) {
        this.showNotice(
          'Sin conexión a internet',
          'En este momento no tienes internet para conectar con la IA gratuita. Puedes copiar el diseño listo y descargar tu foto para usarla más tarde o en otra herramienta.'
        );
        return;
      }

      const cfg = this.config;
      if (cfg.provider === 'cloudflare' && !cfg.cloudflareUrl) {
        this.showNotice(
          'Falta conectar tu IA gratuita',
          'Toca "Abrir configuración de IA" y pega la URL de tu Worker gratuito de Cloudflare. Mientras tanto también puedes copiar el prompt + descargar tu foto.'
        );
        return;
      }

      if (cfg.provider === 'alternative' && !cfg.altUrl) {
        this.showNotice(
          'Falta configurar el endpoint',
          'Ingresa la URL del endpoint alternativo en Configuración ⚙️ o copia tu prompt + foto.'
        );
        return;
      }

      const { prompt, negative_prompt } = this.buildPrompt();
      this.el.loadingOverlay.classList.remove('csv-hidden');

      try {
        let resultDataUrl = '';
        if (cfg.provider === 'cloudflare') {
          resultDataUrl = await this.callCloudflareWorker(cfg.cloudflareUrl, prompt, negative_prompt);
        } else {
          resultDataUrl = await this.callAlternativeEndpoint(cfg, prompt, negative_prompt);
        }

        if (!resultDataUrl) {
          throw new Error('La IA no devolvió una imagen válida.');
        }

        this.state.resultDataUrl = resultDataUrl;
        this.showResultView();
      } catch (err) {
        if (err && (err.status === 429 || err.code === 'QUOTA_EXCEEDED')) {
          this.showNotice(
            'Cuota gratuita agotada por hoy',
            'Se alcanzó el límite diario gratuito de tu proveedor de IA (error 429). No te preocupes: puedes usar el respaldo gratuito para copiar el prompt y descargar tu foto optimizada.'
          );
        } else if (!navigator.onLine || (err && err.name === 'TypeError')) {
          this.showNotice(
            'No se pudo conectar con la IA',
            'Verifica tu conexión o la URL configurada en ⚙️. También puedes copiar el prompt y descargar tu foto como respaldo.'
          );
        } else {
          this.showNotice(
            'No se pudo generar la imagen',
            err.message || 'Ocurrió un error al procesar la foto. Intenta nuevamente o usa el respaldo manual.'
          );
        }
      } finally {
        this.el.loadingOverlay.classList.add('csv-hidden');
      }
    },

    async callCloudflareWorker(workerUrl, prompt, negativePrompt) {
      const payload = {
        imageBase64: this.state.photo.aiBase64,
        prompt,
        negative_prompt: negativePrompt,
        width: this.state.photo.width,
        height: this.state.photo.height
      };

      if (this.state.floor.enabled && this.state.floor.tileBase64) {
        payload.tileBase64 = this.state.floor.tileBase64;
      }

      const res = await fetch(workerUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 429 || data.code === 'QUOTA_EXCEEDED') {
        const quotaErr = new Error(data.error || 'Cuota diaria agotada');
        quotaErr.status = 429;
        quotaErr.code = 'QUOTA_EXCEEDED';
        throw quotaErr;
      }

      if (!res.ok || data.ok === false) {
        throw new Error(data.error || `Error del servidor (${res.status})`);
      }

      const rawImg = data.imageBase64 || data.image || '';
      if (!rawImg) return '';
      if (rawImg.startsWith('data:image/')) return rawImg;
      const mime = data.mimeType || 'image/png';
      return `data:${mime};base64,${rawImg}`;
    },

    async callAlternativeEndpoint(cfg, prompt, negativePrompt) {
      const headers = {};
      if (cfg.altKey) {
        headers.Authorization = `Bearer ${cfg.altKey}`;
      }

      if (cfg.altMode === 'pollinations') {
        const cleanUrl = cfg.altUrl.replace(/\/+$/, '');
        const encodedPrompt = encodeURIComponent(prompt);
        const modelParam = cfg.altModel ? `&model=${encodeURIComponent(cfg.altModel)}` : '';
        const targetUrl = `${cleanUrl}/${encodedPrompt}?width=${this.state.photo.width}&height=${this.state.photo.height}&nologo=true${modelParam}`;
        const res = await fetch(targetUrl, { headers });
        if (res.status === 429) {
          const err = new Error('Límite temporal alcanzado');
          err.status = 429;
          throw err;
        }
        if (!res.ok) throw new Error(`Error del endpoint (${res.status})`);
        const blob = await res.blob();
        return await this.blobToDataUrl(blob);
      }

      if (cfg.altMode === 'openai_edits') {
        const form = new FormData();
        form.append('model', cfg.altModel || 'gpt-image-1');
        form.append('prompt', prompt);
        form.append('image', dataUrlToBlob(this.state.photo.aiBase64), 'room.jpg');
        if (this.state.floor.enabled && this.state.floor.tileBase64) {
          form.append('image[]', dataUrlToBlob(this.state.floor.tileBase64), 'tile.jpg');
        }

        const res = await fetch(cfg.altUrl, {
          method: 'POST',
          headers,
          body: form
        });

        if (res.status === 429) {
          const err = new Error('Cuota agotada');
          err.status = 429;
          throw err;
        }

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error((data.error && data.error.message) || `Error (${res.status})`);
        }
        const item = data.data && data.data[0];
        if (item && item.b64_json) return `data:image/png;base64,${item.b64_json}`;
        if (item && item.url) return item.url;
        throw new Error('Respuesta sin imagen.');
      }

      // Modo JSON personalizado
      headers['Content-Type'] = 'application/json';
      const res = await fetch(cfg.altUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: cfg.altModel,
          imageBase64: this.state.photo.aiBase64,
          tileBase64: this.state.floor.tileBase64 || undefined,
          prompt,
          negative_prompt: negativePrompt,
          width: this.state.photo.width,
          height: this.state.photo.height
        })
      });

      if (res.status === 429) {
        const err = new Error('Cuota agotada');
        err.status = 429;
        throw err;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Error (${res.status})`);
      }

      const rawImg = data.imageBase64 || data.image || (data.data && data.data[0] && data.data[0].b64_json) || '';
      if (!rawImg) throw new Error('El endpoint personalizado no devolvió imageBase64.');
      return rawImg.startsWith('data:image/') ? rawImg : `data:image/png;base64,${rawImg}`;
    },

    blobToDataUrl(blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('No se pudo leer la imagen generada.'));
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      });
    },

    showResultView() {
      this.el.beforeImg.src = this.state.photo.displayDataUrl;
      this.el.afterImg.src = this.state.resultDataUrl;
      this.el.compareRange.value = '50';
      this.el.compare.style.setProperty('--csv-pos', '50%');

      this.el.editorView.classList.add('csv-hidden');
      this.el.bottomBar.classList.add('csv-hidden');
      this.el.resultView.classList.remove('csv-hidden');
      global.scrollTo({ top: 0, behavior: 'smooth' });
    },

    showEditorView() {
      this.el.resultView.classList.add('csv-hidden');
      this.el.editorView.classList.remove('csv-hidden');
      this.el.bottomBar.classList.remove('csv-hidden');
    },

    downloadResultImage() {
      if (!this.state.resultDataUrl) return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const pngUrl = canvas.toDataURL('image/png');
        this.triggerDownload(pngUrl, `como-se-veria-${Date.now()}.png`);
        this.showToast('Foto guardada en PNG');
      };
      img.onerror = () => {
        this.triggerDownload(this.state.resultDataUrl, `como-se-veria-${Date.now()}.png`);
      };
      img.src = this.state.resultDataUrl;
    },

    async runManualFallback() {
      const { prompt } = this.buildPrompt();
      let copied = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(prompt);
          copied = true;
        }
      } catch (_) {
        copied = false;
      }

      if (!copied) {
        const ta = document.createElement('textarea');
        ta.value = prompt;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          copied = document.execCommand('copy');
        } catch (_) {
          copied = false;
        }
        document.body.removeChild(ta);
      }

      if (this.state.photo.displayDataUrl) {
        this.triggerDownload(this.state.photo.displayDataUrl, `cuarto-original-${Date.now()}.jpg`);
      }

      this.showToast(
        copied
          ? 'Prompt copiado y foto descargada'
          : 'Foto descargada (copia el prompt desde Configuración si lo necesitas)'
      );
    },

    triggerDownload(url, filename) {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    },

    showNotice(title, message) {
      this.el.noticeTitle.textContent = title;
      this.el.noticeMessage.textContent = message;
      this.el.noticeModal.classList.remove('csv-hidden');
    },

    showToast(msg) {
      if (!this.el.toast) return;
      this.el.toast.textContent = msg;
      this.el.toast.classList.remove('csv-hidden');
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        this.el.toast.classList.add('csv-hidden');
      }, 3200);
    },

    registerServiceWorker() {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js').catch(() => {
          // Silencioso si no hay soporte o se ejecuta sin HTTPS
        });
      }
    }
  };

  global.ComoSeVeriaApp = ComoSeVeriaApp;

  document.addEventListener('DOMContentLoaded', () => {
    const root = document.getElementById('csv-app');
    if (root && !ComoSeVeriaApp.isMounted) {
      ComoSeVeriaApp.init(root);
    }
  });
})(window);