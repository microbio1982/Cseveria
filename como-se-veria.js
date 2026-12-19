(() => {
  'use strict';

  const STORAGE_KEY = 'csv_settings_v2';

  // --- Paletas de color genéricas (sin marcas comerciales) ---
  const COLOR_PALETTES = {
    neutros: [
      { id: 'blanco_puro', name: 'Blanco Puro', hex: '#ffffff', prompt: 'pure bright white' },
      { id: 'blanco_ostion', name: 'Blanco Ostión', hex: '#f4efe6', prompt: 'soft oyster off-white' },
      { id: 'blanco_hueso', name: 'Blanco Hueso', hex: '#ebe3d0', prompt: 'warm bone ivory white' },
      { id: 'gris_perla', name: 'Gris Perla', hex: '#d8dce2', prompt: 'light pearl gray' },
      { id: 'arena', name: 'Arena', hex: '#d6c5a9', prompt: 'soft warm sand beige' },
      { id: 'marfil', name: 'Marfil', hex: '#f0e2c3', prompt: 'classic warm ivory cream' }
    ],
    calidos: [
      { id: 'beige', name: 'Beige', hex: '#e2d2b5', prompt: 'warm cozy beige' },
      { id: 'terracota', name: 'Terracota', hex: '#b86245', prompt: 'earthy warm terracotta' },
      { id: 'canela', name: 'Canela', hex: '#9e6745', prompt: 'warm cinnamon brown' },
      { id: 'durazno', name: 'Durazno', hex: '#e4b396', prompt: 'soft pastel peach' },
      { id: 'trigo', name: 'Trigo', hex: '#d8b97c', prompt: 'golden wheat tone' },
      { id: 'mostaza_suave', name: 'Mostaza', hex: '#c89b3c', prompt: 'muted warm mustard yellow' }
    ],
    grises: [
      { id: 'gris_platino', name: 'Platino', hex: '#bfc5cd', prompt: 'modern platinum gray' },
      { id: 'gris_concreto', name: 'Concreto', hex: '#8b929a', prompt: 'architectural concrete gray' },
      { id: 'grafito', name: 'Grafito', hex: '#4f555d', prompt: 'deep graphite charcoal gray' },
      { id: 'carbon', name: 'Carbón', hex: '#2e3238', prompt: 'dark matte charcoal' },
      { id: 'plata', name: 'Plata', hex: '#ced4da', prompt: 'bright cool silver gray' },
      { id: 'topo', name: 'Topo', hex: '#7f766d', prompt: 'warm taupe gray' }
    ],
    acentos: [
      { id: 'azul_marino', name: 'Azul Marino', hex: '#22385c', prompt: 'deep navy blue' },
      { id: 'azul_pizarra', name: 'Azul Pizarra', hex: '#556e87', prompt: 'muted slate blue' },
      { id: 'turquesa', name: 'Turquesa', hex: '#2a9d9f', prompt: 'modern vibrant turquoise teal' },
      { id: 'verde_salvia', name: 'Verde Salvia', hex: '#7d937c', prompt: 'calm sage green' },
      { id: 'verde_olivo', name: 'Verde Olivo', hex: '#5b6642', prompt: 'deep olive green' },
      { id: 'palo_rosa', name: 'Palo de Rosa', hex: '#b87d82', prompt: 'dusty rose pink' }
    ]
  };

  // --- Tonos reales de lambrín de madera / WPC ---
  const LAMBRIN_TONES = [
    { id: 'roble_natural', name: 'Roble natural', hex: '#c59d6d', prompt: 'natural light oak wood slat wall paneling (lambrín)' },
    { id: 'parota', name: 'Parota', hex: '#8f5932', prompt: 'warm reddish-brown parota tropical wood slat wall paneling (lambrín)' },
    { id: 'nogal', name: 'Nogal', hex: '#5b3b24', prompt: 'rich dark walnut wood slat wall paneling (lambrín)' },
    { id: 'ceniza', name: 'Ceniza', hex: '#7e7971', prompt: 'modern ash gray wood slat wall paneling (lambrín)' },
    { id: 'ebano', name: 'Ébano', hex: '#2f2925', prompt: 'deep dark ebony charcoal wood slat wall paneling (lambrín)' }
  ];

  // --- Catálogos internos con miniaturas SVG ligeras ---
  const CATALOGS = {
    ceilings: {
      title: 'Catálogo de Plafones Decorativos',
      subtitle: 'Toca un diseño de tablaroca para aplicarlo al techo de tu cuarto.',
      items: [
        { id: 'cajillo_perimetral', name: 'Cajillo perimetral', desc: 'Borde perimetral con luz indirecta', prompt: 'perimeter dropped drywall soffit (cajillo perimetral) with recessed indirect LED strip lighting', svg: '<rect x="6" y="6" width="88" height="44" fill="#18263b" stroke="#64748b" stroke-width="2"/><rect x="16" y="14" width="68" height="28" fill="#0f172a" stroke="#e6c25c" stroke-width="2"/>' },
        { id: 'doble_escalonado', name: 'Doble escalonado', desc: 'Dos niveles concéntricos con LED', prompt: 'double-stepped concentric drywall ceiling with hidden indirect LED cove lighting', svg: '<rect x="6" y="6" width="88" height="44" fill="#1e293b" stroke="#64748b" stroke-width="1.5"/><rect x="16" y="12" width="68" height="32" fill="#334155" stroke="#e6c25c" stroke-width="1.5"/><rect x="26" y="18" width="48" height="20" fill="#0f172a" stroke="#fde68a" stroke-width="1.5"/>' },
        { id: 'isla_central', name: 'Isla central flotante', desc: 'Panel rectangular suspendido', prompt: 'modern floating rectangular central drywall island ceiling with perimeter LED glow', svg: '<rect x="6" y="6" width="88" height="44" fill="#0f172a"/><rect x="22" y="14" width="56" height="28" rx="2" fill="#334155" stroke="#e6c25c" stroke-width="2.5"/>' },
        { id: 'forma_l', name: 'Diseño en L', desc: 'Falso plafón asimétrico en L', prompt: 'asymmetrical L-shaped dropped drywall ceiling with integrated LED strip along inner edge', svg: '<rect x="6" y="6" width="88" height="44" fill="#0f172a"/><path d="M8 8H92V24H30V48H8Z" fill="#334155" stroke="#e6c25c" stroke-width="2"/>' },
        { id: 'cruz_moderna', name: 'Líneas en cruz', desc: 'Franjas LED lineales cruzadas', prompt: 'modern flat drywall ceiling with recessed intersecting cross-shaped linear LED light channels', svg: '<rect x="6" y="6" width="88" height="44" fill="#1e293b"/><line x1="16" y1="28" x2="84" y2="28" stroke="#fde68a" stroke-width="3"/><line x1="50" y1="10" x2="50" y2="46" stroke="#fde68a" stroke-width="3"/>' },
        { id: 'marco_doble', name: 'Doble isla gemela', desc: 'Dos paneles paralelos flotantes', prompt: 'twin parallel floating rectangular drywall ceiling panels with soft glowing LED borders', svg: '<rect x="6" y="6" width="88" height="44" fill="#0f172a"/><rect x="14" y="14" width="30" height="28" fill="#334155" stroke="#e6c25c" stroke-width="2"/><rect x="56" y="14" width="30" height="28" fill="#334155" stroke="#e6c25c" stroke-width="2"/>' },
        { id: 'cajillo_cortinero', name: 'Con cortinero oculto', desc: 'Canal para cortinas iluminado', prompt: 'smooth drywall ceiling with recessed illuminated curtain cove slot along the window wall', svg: '<rect x="6" y="6" width="88" height="44" fill="#1e293b"/><rect x="6" y="6" width="88" height="10" fill="#0f172a"/><line x1="6" y1="17" x2="94" y2="17" stroke="#fde68a" stroke-width="2.5"/>' },
        { id: 'ovalo_organico', name: 'Isla ovalada', desc: 'Curva suave contemporánea', prompt: 'organic oval-shaped floating drywall ceiling island with soft perimeter LED cove lighting', svg: '<rect x="6" y="6" width="88" height="44" fill="#0f172a"/><ellipse cx="50" cy="28" rx="32" ry="15" fill="#334155" stroke="#e6c25c" stroke-width="2.2"/>' },
        { id: 'listones_madera', name: 'Plafón con madera', desc: 'Combinación tablaroca y duela', prompt: 'modern ceiling combining smooth drywall soffit with warm slatted wood ceiling panel insert and LED strip', svg: '<rect x="6" y="6" width="88" height="44" fill="#1e293b"/><rect x="18" y="14" width="64" height="28" fill="#7b4c26" stroke="#e6c25c" stroke-width="1.5"/><path d="M26 14V42M34 14V42M42 14V42M50 14V42M58 14V42M66 14V42M74 14V42" stroke="#4a2c16" stroke-width="1.5"/>' },
        { id: 'marco_spots', name: 'Marco con spots', desc: 'Cajillo limpio + luminarias', prompt: 'clean recessed drywall frame ceiling fitted with evenly spaced recessed downlight spotlights', svg: '<rect x="6" y="6" width="88" height="44" fill="#1e293b"/><rect x="16" y="14" width="68" height="28" fill="#0f172a" stroke="#64748b" stroke-width="1.5"/><circle cx="24" cy="10" r="2" fill="#fde68a"/><circle cx="50" cy="10" r="2" fill="#fde68a"/><circle cx="76" cy="10" r="2" fill="#fde68a"/><circle cx="24" cy="46" r="2" fill="#fde68a"/><circle cx="50" cy="46" r="2" fill="#fde68a"/><circle cx="76" cy="46" r="2" fill="#fde68a"/>' },
        { id: 'lineas_diagonales', name: 'Líneas geométricas', desc: 'Canales LED en ángulo moderno', prompt: 'contemporary flat drywall ceiling with sleek recessed diagonal linear LED strips in geometric pattern', svg: '<rect x="6" y="6" width="88" height="44" fill="#1e293b"/><line x1="12" y1="42" x2="50" y2="10" stroke="#fde68a" stroke-width="2.5"/><line x1="40" y1="46" x2="88" y2="14" stroke="#38bdf8" stroke-width="2"/>' },
        { id: 'cajillo_flotante_foso', name: 'Con foso de luz', desc: 'Canal oscuro perimetral con LED', prompt: 'architectural shadow-gap perimeter ceiling cove with continuous glowing LED strip lighting', svg: '<rect x="6" y="6" width="88" height="44" fill="#0b1426"/><rect x="14" y="12" width="72" height="32" fill="#334155" stroke="#fde68a" stroke-width="2"/>' }
      ]
    },
    niches: {
      title: 'Catálogo de Nichos con LED',
      subtitle: 'Toca un diseño empotrado de tablaroca para añadirlo a tu pared.',
      items: [
        { id: 'nicho_tv_centro', name: 'Centro de TV flotante', desc: 'Hueco central + repisas laterales', prompt: 'modern drywall entertainment wall with central recessed TV niche, side display shelves and warm indirect LED lighting', svg: '<rect x="8" y="8" width="84" height="40" fill="#1e293b"/><rect x="28" y="14" width="44" height="24" fill="#0f172a" stroke="#e6c25c" stroke-width="1.8"/><rect x="14" y="14" width="10" height="28" fill="#0f172a" stroke="#fde68a" stroke-width="1.2"/><rect x="76" y="14" width="10" height="28" fill="#0f172a" stroke="#fde68a" stroke-width="1.2"/>' },
        { id: 'tres_verticales', name: 'Trío vertical', desc: '3 nichos altos simétricos con LED', prompt: 'three symmetrical tall vertical recessed drywall wall niches with soft glowing LED strips inside', svg: '<rect x="8" y="8" width="84" height="40" fill="#1e293b"/><rect x="18" y="12" width="14" height="32" fill="#0f172a" stroke="#fde68a" stroke-width="1.5"/><rect x="43" y="12" width="14" height="32" fill="#0f172a" stroke="#fde68a" stroke-width="1.5"/><rect x="68" y="12" width="14" height="32" fill="#0f172a" stroke="#fde68a" stroke-width="1.5"/>' },
        { id: 'repisas_horizontales', name: 'Repisas lineales', desc: '3 nichos horizontales escalonados', prompt: 'three staggered horizontal recessed drywall shelf niches with integrated warm LED backlighting', svg: '<rect x="8" y="8" width="84" height="40" fill="#1e293b"/><rect x="14" y="12" width="38" height="8" fill="#0f172a" stroke="#fde68a" stroke-width="1.3"/><rect x="48" y="24" width="38" height="8" fill="#0f172a" stroke="#fde68a" stroke-width="1.3"/><rect x="20" y="36" width="44" height="8" fill="#0f172a" stroke="#fde68a" stroke-width="1.3"/>' },
        { id: 'arco_iluminado', name: 'Nicho en arco', desc: 'Arco minimalista con luz oculta', prompt: 'architectural arched recessed drywall wall niche with concealed warm LED halo lighting', svg: '<rect x="8" y="8" width="84" height="40" fill="#1e293b"/><path d="M34 46V24A16 16 0 0 1 66 24V46Z" fill="#0f172a" stroke="#e6c25c" stroke-width="2"/>' },
        { id: 'cuadricula_museo', name: 'Cuadrícula decorativa', desc: '4 nichos cuadrados iluminados', prompt: 'grid of four square recessed drywall display niches evenly spaced with warm interior LED lights', svg: '<rect x="8" y="8" width="84" height="40" fill="#1e293b"/><rect x="22" y="12" width="22" height="14" fill="#0f172a" stroke="#fde68a" stroke-width="1.3"/><rect x="56" y="12" width="22" height="14" fill="#0f172a" stroke="#fde68a" stroke-width="1.3"/><rect x="22" y="30" width="22" height="14" fill="#0f172a" stroke="#fde68a" stroke-width="1.3"/><rect x="56" y="30" width="22" height="14" fill="#0f172a" stroke="#fde68a" stroke-width="1.3"/>' },
        { id: 'cabecera_hotel', name: 'Cabecera con nichos', desc: 'Huecos laterales para recámara', prompt: 'bedroom headboard wall featuring recessed side nightstand niches with soft warm LED lighting', svg: '<rect x="8" y="8" width="84" height="40" fill="#1e293b"/><rect x="28" y="20" width="44" height="24" fill="#334155"/><rect x="12" y="16" width="12" height="26" fill="#0f172a" stroke="#fde68a" stroke-width="1.5"/><rect x="76" y="16" width="12" height="26" fill="#0f172a" stroke="#fde68a" stroke-width="1.5"/>' },
        { id: 'l_luminosa', name: 'Escuadra en L', desc: 'Repisa en L con tira continua', prompt: 'modern L-shaped recessed drywall niche with continuous LED strip light accent', svg: '<rect x="8" y="8" width="84" height="40" fill="#1e293b"/><path d="M18 12H32V34H82V44H18Z" fill="#0f172a" stroke="#e6c25c" stroke-width="1.6"/>' },
        { id: 'nicho_panoramico', name: 'Nicho panorámico', desc: 'Una franja larga de lado a lado', prompt: 'single wide panoramic horizontal recessed drywall wall niche running across the wall with warm LED strip', svg: '<rect x="8" y="8" width="84" height="40" fill="#1e293b"/><rect x="14" y="22" width="72" height="12" fill="#0f172a" stroke="#fde68a" stroke-width="1.8"/>' },
        { id: 'nicho_regadera', name: 'Nicho para regadera', desc: 'Hueco impermeable iluminado', prompt: 'recessed tiled shower wall niche with subtle waterproof warm LED accent strip', svg: '<rect x="8" y="8" width="84" height="40" fill="#334155"/><rect x="28" y="18" width="44" height="20" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/>' },
        { id: 'paneles_flotantes', name: 'Panel con luz trasera', desc: 'Muro flotado con halo LED', prompt: 'layered floating drywall wall panel with warm perimeter LED backlighting creating a halo glow', svg: '<rect x="8" y="8" width="84" height="40" fill="#0f172a"/><rect x="20" y="13" width="60" height="30" fill="#334155" stroke="#e6c25c" stroke-width="2.5"/>' }
      ]
    },
    floors: {
      title: 'Catálogo de Pisos Prefabricados',
      subtitle: 'Modelos y acabados listos para aplicar al piso de tu espacio.',
      items: [
        { id: 'carrara_blanco', name: 'Mármol Carrara', desc: 'Blanco con veta gris sutil', prompt: 'white Carrara marble floor tiles with delicate gray veins', svg: '<rect x="0" y="0" width="100" height="58" fill="#f1f5f9"/><path d="M10 0L40 58M65 0L90 58M0 30L100 18" stroke="#94a3b8" stroke-width="1.5"/>' },
        { id: 'calacatta_oro', name: 'Calacatta Dorado', desc: 'Veta dorada elegante', prompt: 'polished white Calacatta marble floor tiles with subtle gold and gray veining', svg: '<rect x="0" y="0" width="100" height="58" fill="#f8fafc"/><path d="M15 0L55 58M75 0L35 58" stroke="#d4af37" stroke-width="1.6"/>' },
        { id: 'roble_miel', name: 'Duela Roble Miel', desc: 'Madera cálida natural', prompt: 'honey oak wood-look plank flooring with realistic natural grain', svg: '<rect x="0" y="0" width="100" height="58" fill="#b7834c"/><path d="M0 14H100M0 29H100M0 44H100" stroke="#7b4c26" stroke-width="1.5"/>' },
        { id: 'gris_cemento', name: 'Cemento Gris', desc: 'Estilo industrial minimalista', prompt: 'minimalist matte concrete gray large-format floor tiles', svg: '<rect x="0" y="0" width="100" height="58" fill="#7a828c"/>' },
        { id: 'antiderrapante_arena', name: 'Antiderrapante Arena', desc: 'Textura mate segura para baño', prompt: 'slip-resistant matte textured sand-beige stone floor tiles ideal for bathrooms', svg: '<rect x="0" y="0" width="100" height="58" fill="#c7b89c"/>' },
        { id: 'antiderrapante_grafito', name: 'Antiderrapante Grafito', desc: 'Textura antideslizante oscura', prompt: 'slip-resistant matte dark graphite textured porcelain floor tiles', svg: '<rect x="0" y="0" width="100" height="58" fill="#3a4048"/>' },
        { id: 'terrazo_claro', name: 'Terrazo Moderno', desc: 'Fondo claro con chispas', prompt: 'modern light terrazzo floor tiles with subtle neutral stone flecks', svg: '<rect x="0" y="0" width="100" height="58" fill="#e6e1d6"/><circle cx="20" cy="15" r="3" fill="#8b929a"/><circle cx="65" cy="25" r="2.5" fill="#b86245"/><circle cx="40" cy="44" r="3" fill="#556e87"/><circle cx="80" cy="42" r="2" fill="#4f555d"/>' },
        { id: 'porcelanato_beige', name: 'Porcelanato Arena', desc: 'Tono neutro atemporal', prompt: 'smooth satin warm beige porcelain floor tiles', svg: '<rect x="0" y="0" width="100" height="58" fill="#d8c8b0"/>' },
        { id: 'nogal_ahumado', name: 'Nogal Ahumado', desc: 'Duela oscura elegante', prompt: 'smoked dark walnut wood-look plank flooring', svg: '<rect x="0" y="0" width="100" height="58" fill="#5c3e28"/><path d="M0 19H100M0 39H100" stroke="#362214" stroke-width="1.5"/>' },
        { id: 'pizarra_negra', name: 'Piedra Pizarra', desc: 'Acabado natural texturizado', prompt: 'textured dark slate natural stone floor tiles', svg: '<rect x="0" y="0" width="100" height="58" fill="#2d333b"/>' },
        { id: 'travertino', name: 'Travertino', desc: 'Piedra cálida con vetas suaves', prompt: 'honed warm travertine stone floor tiles with linear veining', svg: '<rect x="0" y="0" width="100" height="58" fill="#d2bfa4"/><path d="M0 12H100M0 28H100M0 46H100" stroke="#b59d7e" stroke-width="1.2"/>' },
        { id: 'hex_bano', name: 'Hexagonal Blanco', desc: 'Clásico para baño y regadera', prompt: 'small matte white hexagonal mosaic floor tiles for bathroom', svg: '<rect x="0" y="0" width="100" height="58" fill="#e2e8f0"/><polygon points="20,10 34,10 41,22 34,34 20,34 13,22" fill="none" stroke="#94a3b8"/><polygon points="56,10 70,10 77,22 70,34 56,34 49,22" fill="none" stroke="#94a3b8"/>' }
      ]
    },
    wallTiles: {
      title: 'Azulejos para Baño y Cocina',
      subtitle: 'Diseños prefabricados para muros, regaderas y salpicaderos.',
      items: [
        { id: 'subway_blanco', name: 'Tipo Subway Blanco', desc: 'Clásico para cocina y baño', prompt: 'classic glossy white subway ceramic wall tiles laid in brick pattern', svg: '<rect x="0" y="0" width="100" height="58" fill="#f8fafc"/><path d="M0 19H100M0 39H100M25 0V19M75 0V19M50 19V39M25 39V58M75 39V58" stroke="#cbd5e1" stroke-width="1.5"/>' },
        { id: 'marmol_muro', name: 'Muro Mármol Blanco', desc: 'Ideal para regadera moderna', prompt: 'large-format white marble ceramic wall tiles on bathroom walls', svg: '<rect x="0" y="0" width="100" height="58" fill="#f1f5f9"/><path d="M12 0L60 58M80 0L40 58" stroke="#cbd5e1" stroke-width="2"/>' },
        { id: 'mosaico_geometrico', name: 'Mosaico Geométrico', desc: 'Toque decorativo artesanal', prompt: 'decorative blue and white geometric patterned ceramic mosaic wall tiles', svg: '<rect x="0" y="0" width="100" height="58" fill="#e2e8f0"/><polygon points="25,4 45,29 25,54 5,29" fill="#556e87" opacity="0.75"/><polygon points="75,4 95,29 75,54 55,29" fill="#556e87" opacity="0.75"/>' },
        { id: 'espiga_salpicadero', name: 'Salpicadero en Espiga', desc: 'Elegante para barra de cocina', prompt: 'glossy neutral herringbone ceramic backsplash wall tiles in kitchen', svg: '<rect x="0" y="0" width="100" height="58" fill="#e7e5e4"/><path d="M0 30L25 5L50 30L75 5L100 30" fill="none" stroke="#a8a29e" stroke-width="2"/>' },
        { id: 'relieve_3d', name: 'Textura Relieve 3D', desc: 'Ondas suaves para muro de baño', prompt: 'matte white 3D wavy textured ceramic wall tiles on feature bathroom wall', svg: '<rect x="0" y="0" width="100" height="58" fill="#e2e8f0"/><path d="M0 15Q25 5 50 15T100 15M0 35Q25 25 50 35T100 35" fill="none" stroke="#94a3b8" stroke-width="2"/>' },
        { id: 'verde_salvia_tile', name: 'Zellige Verde Salvia', desc: 'Brillo artesanal para cocina', prompt: 'glossy sage green handcrafted zellige ceramic wall tiles', svg: '<rect x="0" y="0" width="100" height="58" fill="#7d937c"/>' },
        { id: 'piedra_bano', name: 'Piedra Gris Spa', desc: 'Ambiente relajante tipo spa', prompt: 'modern matte gray natural stone-look wall tiles creating a spa bathroom feel', svg: '<rect x="0" y="0" width="100" height="58" fill="#6b7280"/>' },
        { id: 'madera_muro_bano', name: 'Azulejo Tipo Madera', desc: 'Cálido y resistente a humedad', prompt: 'warm wood-look ceramic wall tiles installed horizontally in bathroom', svg: '<rect x="0" y="0" width="100" height="58" fill="#a47148"/><path d="M0 14H100M0 28H100M0 42H100" stroke="#7b4c26"/>' }
      ]
    },
    grouts: {
      title: 'Catálogo de Boquillas y Juntas',
      subtitle: 'Elige el color de boquilla o selecciona Sin boquilla (Rectificado).',
      items: [
        { id: 'sin_boquilla', name: 'Sin boquilla (Rectificado)', desc: 'Junta invisible a tope', prompt: 'rectified tiles installed seamlessly with virtually invisible zero-grout joints', hex: 'transparent' },
        { id: 'al_tono', name: 'Al tono', desc: 'Mismo color que la loseta', prompt: 'color-matched subtle grout lines blending seamlessly with the tile', hex: '#94a3b8' },
        { id: 'blanca', name: 'Blanca', desc: 'Limpia y luminosa', prompt: 'crisp white grout lines', hex: '#f8fafc' },
        { id: 'marfil', name: 'Marfil', desc: 'Suave para tonos crema', prompt: 'warm ivory grout lines', hex: '#efe3c6' },
        { id: 'beige_arena', name: 'Beige / Arena', desc: 'Ideal para pisos cálidos', prompt: 'warm sand beige grout lines', hex: '#c8b496' },
        { id: 'gris_claro', name: 'Gris claro', desc: 'Equilibrio moderno', prompt: 'light gray grout lines', hex: '#cbd5e1' },
        { id: 'gris_medio', name: 'Gris medio', desc: 'Disimula suciedad', prompt: 'medium cement gray grout lines', hex: '#8b929a' },
        { id: 'gris_oscuro', name: 'Gris oscuro', desc: 'Contraste urbano', prompt: 'dark charcoal gray grout lines', hex: '#4b5563' },
        { id: 'chocolate', name: 'Chocolate', desc: 'Para pisos tipo madera', prompt: 'rich brown chocolate grout lines', hex: '#5c3b28' },
        { id: 'negra', name: 'Negra', desc: 'Contraste geométrico marcado', prompt: 'bold black grout lines', hex: '#18181b' }
      ]
    }
  };

  function createDefaultCeiling() {
    return {
      active: false,
      type: null,
      catalogItem: null,
      colorCat: 'neutros',
      color: null,
      bgColorCat: 'neutros',
      bgColor: null,
      led: 'calida_3000k',
      intensity: 70,
      spots: 'si'
    };
  }

  function createDefaultWalls() {
    return {
      active: false,
      colorCat: 'neutros',
      color: null,
      secondaryColorCat: 'neutros',
      secondaryColor: null,
      finish: 'mate',
      style: 'solo_pintura',
      target: 'fondo',
      lambrinTone: 'roble_natural',
      nicheItem: null
    };
  }

  function createDefaultFloor() {
    return {
      active: false,
      space: 'general',
      material: null,
      catalogItem: null,
      wallTile: 'solo_piso',
      wallTileItem: null,
      size: '60x60',
      pattern: 'recto',
      grout: 'sin_boquilla'
    };
  }

  // --- Estado global de la app ---
  const state = {
    photoDataUrl: null,
    photoAiDataUrl: null,
    photoBase64: null,
    photoWidth: 1024,
    photoHeight: 768,
    tileDataUrl: null,
    tileBase64: null,
    resultDataUrl: null,
    activeCatalog: null,
    ceiling: createDefaultCeiling(),
    walls: createDefaultWalls(),
    floor: createDefaultFloor(),
    settings: {
      provider: 'cloudflare',
      cfUrl: '',
      altMode: 'openai_edits',
      altUrl: '',
      altKey: '',
      altModel: ''
    }
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // --- Utilidades ---
  function toast(msg, ms = 2600) {
    const el = $('#csv-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('csv-hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add('csv-hidden'), ms);
  }

  function loadSettings() {
    try {
      const raw =
        localStorage.getItem(STORAGE_KEY) ||
        localStorage.getItem('csv_settings_v1') ||
        localStorage.getItem('csv_ai_config_v1');

      if (raw) {
        const parsed = JSON.parse(raw);
        Object.assign(state.settings, parsed);
        if (!state.settings.cfUrl && parsed.cloudflareUrl) {
          state.settings.cfUrl = parsed.cloudflareUrl;
        }
      }
    } catch (_) {}

    $('#csv-cf-url').value = state.settings.cfUrl || '';
    $('#csv-alt-mode').value = state.settings.altMode || 'openai_edits';
    $('#csv-alt-url').value = state.settings.altUrl || '';
    $('#csv-alt-key').value = state.settings.altKey || '';
    $('#csv-alt-model').value = state.settings.altModel || '';
    setProviderTab(state.settings.provider || 'cloudflare');
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.settings));
    } catch (_) {}
  }

  function setProviderTab(provider) {
    state.settings.provider = provider;
    $$('[data-provider-tab]').forEach((btn) => {
      btn.classList.toggle('csv-selected', btn.dataset.providerTab === provider);
    });
    $('#csv-cfg-cloudflare').classList.toggle('csv-hidden', provider !== 'cloudflare');
    $('#csv-cfg-alternative').classList.toggle('csv-hidden', provider !== 'alternative');
  }

  function updateNetworkStatus() {
    const online = navigator.onLine;
    const pill = $('#csv-net-pill');
    const label = $('#csv-net-label');
    if (!pill || !label) return;
    pill.classList.toggle('csv-net-online', online);
    pill.classList.toggle('csv-net-offline', !online);
    label.textContent = online ? 'En línea' : 'Sin conexión';
  }

  function normalizeUrl(url) {
    const clean = String(url || '').trim();
    if (!clean) return '';
    if (/^https?:\/\//i.test(clean)) return clean;
    return `https://${clean}`;
  }

  function dataUrlToBlob(dataUrl) {
    const parts = dataUrl.split(',');
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const binary = atob(parts[1]);
    const arr = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      arr[i] = binary.charCodeAt(i);
    }
    return new Blob([arr], { type: mime });
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('No se pudo leer la imagen generada.'));
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  }

  // --- Limpieza automática de selecciones al terminar/regresar ---
  function resetSelections() {
    state.ceiling = createDefaultCeiling();
    state.walls = createDefaultWalls();
    state.floor = createDefaultFloor();
    state.tileDataUrl = null;
    state.tileBase64 = null;

    const tileInput = $('#csv-input-tile');
    if (tileInput) tileInput.value = '';
    const tileWrap = $('#csv-tile-preview-wrap');
    if (tileWrap) tileWrap.classList.add('csv-hidden');
    const tileImg = $('#csv-tile-preview');
    if (tileImg) tileImg.removeAttribute('src');

    $('#csv-ceiling-catalog-badge').textContent = '+12 diseños';
    $('#csv-niches-catalog-badge').textContent = '+10 diseños';
    $('#csv-floors-catalog-badge').textContent = '+12';
    $('#csv-walltiles-catalog-badge').textContent = 'Prefabricados';
    $('#csv-grouts-catalog-badge').textContent = '+10 tonos';

    $('#csv-ceiling-intensity').value = '70';
    $('#csv-intensity-label').textContent = 'Media (70%)';

    // Reinicia pestañas de categoría de color a la primera pestaña
    $$('[data-tab-group]').forEach((group) => {
      group.querySelectorAll('.csv-color-tab').forEach((t) => {
        t.classList.toggle('csv-selected', t.dataset.colorCat === 'neutros');
      });
    });

    // Cierra los acordeones para iniciar limpio
    $$('.csv-acc-trigger').forEach((btn) => {
      btn.setAttribute('aria-expanded', 'false');
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (panel) panel.classList.add('csv-hidden');
    });

    refreshAllColorRows();
    renderLambrinSwatches();
    syncUI();
  }

  // --- Renderizado de paletas de color con opción Original + Toggle ---
  function renderColorSwatches(containerId, category, selectedColor, onSelect) {
    const container = $(containerId);
    if (!container) return;
    const list = COLOR_PALETTES[category] || COLOR_PALETTES.neutros;
    container.innerHTML = '';

    // Botón explícito para dejar el color original
    const origBtn = document.createElement('button');
    origBtn.type = 'button';
    origBtn.className = 'csv-swatch-item' + (!selectedColor ? ' csv-selected' : '');
    origBtn.innerHTML = `
      <span class="csv-swatch-circle csv-swatch-original-circle" aria-hidden="true">⊘</span>
      <span class="csv-swatch-label">Original</span>
    `;
    origBtn.addEventListener('click', () => onSelect(null));
    container.appendChild(origBtn);

    list.forEach((c) => {
      const isSelected = Boolean(selectedColor && selectedColor.id === c.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'csv-swatch-item' + (isSelected ? ' csv-selected' : '');
      btn.innerHTML = `
        <span class="csv-swatch-circle" style="background:${c.hex};"></span>
        <span class="csv-swatch-label">${c.name}</span>
      `;
      // Tocar el mismo color otra vez lo quita y vuelve a Original
      btn.addEventListener('click', () => onSelect(isSelected ? null : c));
      container.appendChild(btn);
    });

    // Opción libre: Otro color (usa 'change' para no cerrar el selector en móvil)
    const isCustom = Boolean(selectedColor && selectedColor.id === 'custom');
    const customWrap = document.createElement('label');
    customWrap.className = 'csv-swatch-item' + (isCustom ? ' csv-selected' : '');
    customWrap.innerHTML = `
      <span class="csv-swatch-circle csv-swatch-custom-circle" style="${isCustom ? `background:${selectedColor.hex};` : ''}">
        <input type="color" class="csv-color-native" value="${isCustom ? selectedColor.hex : '#38bdf8'}" aria-label="Elegir otro color" />
      </span>
      <span class="csv-swatch-label">Otro color</span>
    `;
    const colorInput = customWrap.querySelector('input');
    colorInput.addEventListener('change', (e) => {
      const hex = e.target.value;
      onSelect({ id: 'custom', name: hex.toUpperCase(), hex, prompt: `custom color ${hex}` });
    });
    container.appendChild(customWrap);
  }

  function renderLambrinSwatches() {
    const container = $('#csv-lambrin-swatches');
    if (!container) return;
    container.innerHTML = '';
    LAMBRIN_TONES.forEach((tone) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'csv-swatch-item' + (state.walls.lambrinTone === tone.id ? ' csv-selected' : '');
      btn.innerHTML = `
        <span class="csv-swatch-circle" style="background:repeating-linear-gradient(90deg, ${tone.hex} 0px, ${tone.hex} 5px, rgba(0,0,0,0.28) 5px, rgba(0,0,0,0.28) 7px);"></span>
        <span class="csv-swatch-label">${tone.name}</span>
      `;
      btn.addEventListener('click', () => {
        state.walls.lambrinTone = tone.id;
        state.walls.active = true;
        renderLambrinSwatches();
        syncUI();
      });
      container.appendChild(btn);
    });
  }

  function refreshAllColorRows() {
    renderColorSwatches('#csv-ceiling-colors', state.ceiling.colorCat, state.ceiling.color, (c) => {
      state.ceiling.color = c;
      if (c) state.ceiling.active = true;
      refreshAllColorRows();
      syncUI();
    });
    renderColorSwatches('#csv-ceiling-bg-colors', state.ceiling.bgColorCat, state.ceiling.bgColor, (c) => {
      state.ceiling.bgColor = c;
      if (c) state.ceiling.active = true;
      refreshAllColorRows();
      syncUI();
    });
    renderColorSwatches('#csv-wall-colors', state.walls.colorCat, state.walls.color, (c) => {
      state.walls.color = c;
      if (c) state.walls.active = true;
      refreshAllColorRows();
      syncUI();
    });
    renderColorSwatches('#csv-wall-secondary-colors', state.walls.secondaryColorCat, state.walls.secondaryColor, (c) => {
      state.walls.secondaryColor = c;
      if (c) state.walls.active = true;
      refreshAllColorRows();
      syncUI();
    });
  }

  // --- Modales de catálogos ---
  function openCatalog(key) {
    const data = CATALOGS[key];
    if (!data) return;
    state.activeCatalog = key;
    $('#csv-catalog-title').textContent = data.title;
    $('#csv-catalog-subtitle').textContent = data.subtitle;

    const grid = $('#csv-catalog-grid');
    grid.innerHTML = '';

    data.items.forEach((item) => {
      const btn = document.createElement('button');
      let isSelected = false;
      if (key === 'ceilings') isSelected = state.ceiling.catalogItem && state.ceiling.catalogItem.id === item.id;
      if (key === 'niches') isSelected = state.walls.nicheItem && state.walls.nicheItem.id === item.id;
      if (key === 'floors') isSelected = state.floor.catalogItem && state.floor.catalogItem.id === item.id;
      if (key === 'wallTiles') isSelected = state.floor.wallTileItem && state.floor.wallTileItem.id === item.id;
      if (key === 'grouts') isSelected = state.floor.grout === item.id;

      btn.type = 'button';
      btn.className = 'csv-catalog-item' + (isSelected ? ' csv-selected' : '');

      const thumbContent = key === 'grouts'
        ? (item.id === 'sin_boquilla'
            ? `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#e6c25c;font-weight:800;font-size:0.78rem;">Junta invisible</div>`
            : `<div style="width:100%;height:100%;background:${item.hex};border:1px solid rgba(255,255,255,0.2);"></div>`)
        : `<svg viewBox="0 0 100 58" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">${item.svg || ''}</svg>`;

      btn.innerHTML = `
        <div class="csv-catalog-thumb">${thumbContent}</div>
        <div class="csv-catalog-name">${item.name}</div>
        <div class="csv-catalog-desc">${item.desc}</div>
      `;

      btn.addEventListener('click', () => {
        if (key === 'ceilings') {
          state.ceiling.active = true;
          state.ceiling.catalogItem = item;
          state.ceiling.type = null; // No marca ninguna tarjeta básica como si estuviera seleccionada
          $('#csv-ceiling-catalog-badge').textContent = item.name;
        } else if (key === 'niches') {
          state.walls.active = true;
          state.walls.style = 'nichos_led';
          state.walls.nicheItem = item;
          $('#csv-niches-catalog-badge').textContent = item.name;
        } else if (key === 'floors') {
          state.floor.active = true;
          state.floor.catalogItem = item;
          state.floor.material = null; // Limpia material básico para no mostrar selección duplicada
          state.tileDataUrl = null;
          state.tileBase64 = null;
          $('#csv-input-tile').value = '';
          $('#csv-tile-preview-wrap').classList.add('csv-hidden');
          $('#csv-floors-catalog-badge').textContent = item.name;
        } else if (key === 'wallTiles') {
          state.floor.active = true;
          state.floor.wallTileItem = item;
          state.floor.wallTile = null; // Limpia botón básico para resaltar solo el catálogo
          $('#csv-walltiles-catalog-badge').textContent = item.name;
        } else if (key === 'grouts') {
          state.floor.active = true;
          state.floor.grout = item.id;
          $('#csv-grouts-catalog-badge').textContent = item.name;
        }
        closeCatalog();
        syncUI();
        toast(`Seleccionado: ${item.name}`);
      });

      grid.appendChild(btn);
    });

    $('#csv-catalog-modal').classList.remove('csv-hidden');
  }

  function closeCatalog() {
    $('#csv-catalog-modal').classList.add('csv-hidden');
  }

  // --- Sincronización visual de toda la interfaz ---
  function syncUI() {
    // Techo / Plafón
    const hasCeilingCatalog = Boolean(state.ceiling.catalogItem);
    $$('[data-ceiling-type]').forEach((b) => {
      b.classList.toggle(
        'csv-selected',
        state.ceiling.active && !hasCeilingCatalog && b.dataset.ceilingType === state.ceiling.type
      );
    });
    const ceilingCatBtn = $('[data-open-catalog="ceilings"]');
    if (ceilingCatBtn) ceilingCatBtn.classList.toggle('csv-selected', state.ceiling.active && hasCeilingCatalog);

    const showCeilingBg =
      state.ceiling.active &&
      (hasCeilingCatalog || ['decorativo_led', 'isla_flotante', 'escalonado'].includes(state.ceiling.type));
    $('#csv-ceiling-bg-group').classList.toggle('csv-hidden', !showCeilingBg);

    $$('[data-ceiling-led]').forEach((b) => b.classList.toggle('csv-selected', b.dataset.ceilingLed === state.ceiling.led));
    $$('[data-ceiling-spots]').forEach((b) => b.classList.toggle('csv-selected', b.dataset.ceilingSpots === state.ceiling.spots));

    const cItem = $('[data-zone="ceiling"]');
    cItem.classList.toggle('csv-zone-active', state.ceiling.active);
    $('#csv-badge-ceiling').textContent = state.ceiling.active
      ? [
          state.ceiling.catalogItem
            ? state.ceiling.catalogItem.name
            : (state.ceiling.type ? state.ceiling.type.replace('_', ' ') : null),
          state.ceiling.color ? state.ceiling.color.name : 'Color original'
        ].filter(Boolean).join(' · ')
      : 'Sin cambios';

    // Paredes
    $$('[data-wall-finish]').forEach((b) => b.classList.toggle('csv-selected', b.dataset.wallFinish === state.walls.finish));
    $$('[data-wall-style]').forEach((b) => b.classList.toggle('csv-selected', state.walls.active && b.dataset.wallStyle === state.walls.style));
    $$('[data-wall-target]').forEach((b) => b.classList.toggle('csv-selected', b.dataset.wallTarget === state.walls.target));

    const isAccent = state.walls.style === 'muro_acento';
    const isLambrin = state.walls.style === 'lambrin_madera';
    const isNiches = state.walls.style === 'nichos_led';
    const nichesCatBtn = $('[data-open-catalog="niches"]');
    if (nichesCatBtn) nichesCatBtn.classList.toggle('csv-selected', state.walls.active && Boolean(state.walls.nicheItem));

    $('#csv-wall-primary-label').textContent = isAccent ? 'Color de la pared principal (acento)' : 'Color de paredes';
    $('#csv-wall-target-group').classList.toggle('csv-hidden', !(isAccent || isLambrin || isNiches));
    $('#csv-wall-secondary-group').classList.toggle('csv-hidden', !isAccent);
    $('#csv-lambrin-group').classList.toggle('csv-hidden', !isLambrin);

    const wItem = $('[data-zone="walls"]');
    wItem.classList.toggle('csv-zone-active', state.walls.active);
    $('#csv-badge-walls').textContent = state.walls.active
      ? [
          state.walls.color ? state.walls.color.name : 'Color original',
          isLambrin ? 'Lambrín' : isNiches ? (state.walls.nicheItem ? state.walls.nicheItem.name : 'Nichos LED') : isAccent ? 'Muro de acento' : state.walls.finish
        ].filter(Boolean).join(' · ')
      : 'Sin cambios';

    // Piso, Baños y Cocinas
    const hasFloorCatalog = Boolean(state.floor.catalogItem);
    const hasWallTileCatalog = Boolean(state.floor.wallTileItem);
    $$('[data-floor-space]').forEach((b) => b.classList.toggle('csv-selected', b.dataset.floorSpace === state.floor.space));
    $$('[data-floor-material]').forEach((b) => {
      b.classList.toggle(
        'csv-selected',
        state.floor.active && !hasFloorCatalog && !state.tileDataUrl && b.dataset.floorMaterial === state.floor.material
      );
    });
    const floorsCatBtn = $('[data-open-catalog="floors"]');
    if (floorsCatBtn) floorsCatBtn.classList.toggle('csv-selected', state.floor.active && hasFloorCatalog);

    $$('[data-wall-tile]').forEach((b) => {
      b.classList.toggle('csv-selected', !hasWallTileCatalog && b.dataset.wallTile === state.floor.wallTile);
    });
    const wallTilesCatBtn = $('[data-open-catalog="wallTiles"]');
    if (wallTilesCatBtn) wallTilesCatBtn.classList.toggle('csv-selected', state.floor.active && hasWallTileCatalog);

    $$('[data-floor-size]').forEach((b) => b.classList.toggle('csv-selected', b.dataset.floorSize === state.floor.size));
    $$('[data-floor-pattern]').forEach((b) => b.classList.toggle('csv-selected', b.dataset.floorPattern === state.floor.pattern));
    $$('[data-floor-grout]').forEach((b) => b.classList.toggle('csv-selected', b.dataset.floorGrout === state.floor.grout));

    const groutCatBtn = $('[data-open-catalog="grouts"]');
    const isCatalogOnlyGrout = ['marfil', 'gris_medio', 'chocolate'].includes(state.floor.grout);
    if (groutCatBtn) groutCatBtn.classList.toggle('csv-selected', state.floor.active && isCatalogOnlyGrout);

    const fItem = $('[data-zone="floor"]');
    fItem.classList.toggle('csv-zone-active', state.floor.active);
    $('#csv-badge-floor').textContent = state.floor.active
      ? [
          state.tileDataUrl ? 'Tu loseta' : (state.floor.catalogItem ? state.floor.catalogItem.name : state.floor.material),
          state.floor.grout === 'sin_boquilla' ? 'Rectificado' : null
        ].filter(Boolean).join(' · ') || 'Personalizado'
      : 'Sin cambios';

    // Resumen inferior
    const parts = [];
    if (state.ceiling.active) parts.push('Techo');
    if (state.walls.active) parts.push('Paredes');
    if (state.floor.active) parts.push('Piso');
    const summary = !state.photoDataUrl
      ? 'Paso 1: Elige una foto de tu cuarto para empezar.'
      : parts.length
        ? `Listo para cambiar: ${parts.join(', ')}`
        : 'Paso 2: Toca Techo, Paredes o Piso para elegir cambios.';
    $('#csv-summary-text').textContent = summary;
  }

  // --- Dimensiones de salida (512..1024 múltiple de 16) + entrada <= 496px para FLUX.2 Klein 9B ---
  function computeOutputDimensions(natW, natH) {
    const ratio = natW / (natH || 1);
    let outW = 1024;
    let outH = 768;
    if (ratio >= 1) {
      outW = 1024;
      outH = Math.round((1024 / ratio) / 16) * 16;
    } else {
      outH = 1024;
      outW = Math.round((1024 * ratio) / 16) * 16;
    }
    return {
      width: Math.max(512, Math.min(1024, outW)),
      height: Math.max(512, Math.min(1024, outH))
    };
  }

  function compressImage(file, maxAiSide = 496, maxDisplaySide = 1280) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const natW = img.naturalWidth || img.width;
          const natH = img.naturalHeight || img.height;

          // Vista previa nítida para pantalla y comparador Antes / Después
          const dispScale = Math.min(1, maxDisplaySide / Math.max(natW, natH));
          const dispW = Math.max(1, Math.round(natW * dispScale));
          const dispH = Math.max(1, Math.round(natH * dispScale));
          const dispCanvas = document.createElement('canvas');
          dispCanvas.width = dispW;
          dispCanvas.height = dispH;
          dispCanvas.getContext('2d').drawImage(img, 0, 0, dispW, dispH);
          const dataUrl = dispCanvas.toDataURL('image/jpeg', 0.9);

          // Imagen optimizada <= 496px (requisito <512x512 de FLUX.2 Klein 9B)
          const aiScale = Math.min(1, maxAiSide / Math.max(natW, natH));
          const aiW = Math.max(64, Math.floor((natW * aiScale) / 8) * 8);
          const aiH = Math.max(64, Math.floor((natH * aiScale) / 8) * 8);
          const aiCanvas = document.createElement('canvas');
          aiCanvas.width = aiW;
          aiCanvas.height = aiH;
          aiCanvas.getContext('2d').drawImage(img, 0, 0, aiW, aiH);
          const aiDataUrl = aiCanvas.toDataURL('image/jpeg', 0.86);
          const base64 = aiDataUrl.includes(',') ? aiDataUrl.split(',')[1] : aiDataUrl;

          const out = computeOutputDimensions(natW, natH);
          resolve({ dataUrl, aiDataUrl, base64, width: out.width, height: out.height });
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function setPhoto(photo) {
    const has = Boolean(photo && photo.dataUrl);
    state.photoDataUrl = has ? photo.dataUrl : null;
    state.photoAiDataUrl = has ? photo.aiDataUrl : null;
    state.photoBase64 = has ? photo.base64 : null;
    state.photoWidth = has ? photo.width : 1024;
    state.photoHeight = has ? photo.height : 768;

    $('#csv-photo-frame').classList.toggle('csv-has-photo', has);
    $('#csv-photo-empty').classList.toggle('csv-hidden', has);
    $('#csv-photo-preview').classList.toggle('csv-hidden', !has);
    $('#csv-photo-ready-badge').classList.toggle('csv-hidden', !has);
    $('#csv-photo-remove').classList.toggle('csv-hidden', !has);
    $('#csv-photo-status').textContent = has ? 'Foto cargada' : 'Elige o toma una foto';
    if (has) $('#csv-photo-preview').src = photo.dataUrl;
    else {
      $('#csv-photo-preview').removeAttribute('src');
      $('#csv-input-camera').value = '';
      $('#csv-input-gallery').value = '';
    }
    syncUI();
  }

  // --- Generación del prompt exacto para la IA ---
  function buildPrompt() {
    const edits = [];

    if (state.ceiling.active) {
      const typeMap = {
        sencillo: 'smooth flat drywall ceiling',
        decorativo_led: 'decorative dropped drywall ceiling with recessed LED strip lighting',
        isla_flotante: 'modern floating drywall island ceiling',
        escalonado: 'stepped multi-level drywall ceiling with indirect cove lighting'
      };
      const ledMap = {
        calida_3000k: 'warm 3000K LED glow',
        neutra_4000k: 'neutral 4000K white LED glow',
        fria_6500k: 'cool 6500K daylight LED glow',
        rgb: 'subtle modern RGB accent LED glow'
      };
      let cDesc = state.ceiling.catalogItem
        ? state.ceiling.catalogItem.prompt
        : (typeMap[state.ceiling.type] || 'remodeled drywall ceiling');

      if (state.ceiling.color) {
        cDesc += ` painted ${state.ceiling.color.prompt}`;
      } else {
        cDesc += ' keeping the original ceiling color';
      }

      if (state.ceiling.bgColor) {
        cDesc += `, with the upper base ceiling slab painted ${state.ceiling.bgColor.prompt}`;
      } else if (state.ceiling.catalogItem || ['decorativo_led', 'isla_flotante', 'escalonado'].includes(state.ceiling.type)) {
        cDesc += ', keeping the upper base ceiling slab in its original color';
      }

      cDesc += `, featuring ${ledMap[state.ceiling.led] || 'warm LED lighting'} at ${state.ceiling.intensity}% brightness`;
      if (state.ceiling.spots === 'si') cDesc += ' and recessed ceiling downlight spotlights';
      edits.push(`CEILING: Replace the ceiling with a ${cDesc}.`);
    }

    if (state.walls.active) {
      const targetMap = {
        fondo: 'the back focal wall',
        izquierda: 'the left side wall',
        derecha: 'the right side wall'
      };
      const finish = state.walls.finish || 'matte';
      const primaryColor = state.walls.color
        ? `${state.walls.color.prompt} (${finish} finish)`
        : `the original wall color (${finish} finish)`;

      if (state.walls.style === 'muro_acento') {
        const secondaryColor = state.walls.secondaryColor
          ? `${state.walls.secondaryColor.prompt} (${finish} finish)`
          : `the original wall color (${finish} finish)`;
        edits.push(`WALLS: Paint ${targetMap[state.walls.target]} in ${primaryColor} as an accent wall, and keep/paint the remaining walls in ${secondaryColor}.`);
      } else if (state.walls.style === 'lambrin_madera') {
        const tone = LAMBRIN_TONES.find((t) => t.id === state.walls.lambrinTone) || LAMBRIN_TONES[0];
        const restDesc = state.walls.color ? `paint the remaining walls in ${primaryColor}` : 'keep the remaining walls in their original color';
        edits.push(`WALLS: Install ${tone.prompt} on ${targetMap[state.walls.target]}, and ${restDesc}.`);
      } else if (state.walls.style === 'nichos_led') {
        const niche = state.walls.nicheItem ? state.walls.nicheItem.prompt : 'modern recessed drywall niches with warm indirect LED lighting';
        const colorPart = state.walls.color ? `painted in ${primaryColor}` : 'matching the original wall color';
        edits.push(`WALLS: Build ${niche} on ${targetMap[state.walls.target]}, ${colorPart}.`);
      } else if (state.walls.color) {
        edits.push(`WALLS: Paint the room walls in ${primaryColor}.`);
      } else {
        edits.push(`WALLS: Keep the original wall color with a clean ${finish} finish.`);
      }
    }

    if (state.floor.active) {
      const spaceLabel = state.floor.space === 'bano' ? 'bathroom' : state.floor.space === 'cocina' ? 'kitchen' : 'interior room';
      const sizeLabel = state.floor.size.replace('_', ' ');
      const groutItem = CATALOGS.grouts.items.find((g) => g.id === state.floor.grout) || CATALOGS.grouts.items[0];
      const floorDesc = state.tileBase64
        ? 'the exact tile texture, color, and surface pattern shown in image 2'
        : state.floor.catalogItem
          ? state.floor.catalogItem.prompt
          : `${state.floor.material || 'porcelain'} floor tiles`;

      let fDesc = `FLOOR (${spaceLabel}): Replace the flooring with ${floorDesc} (${sizeLabel} cm format, ${state.floor.pattern} layout pattern, ${groutItem.prompt}).`;

      if (state.floor.wallTileItem || (state.floor.wallTile && state.floor.wallTile !== 'solo_piso')) {
        const wtDesc = state.floor.wallTileItem
          ? state.floor.wallTileItem.prompt
          : state.floor.wallTile === 'salpicadero_cocina'
            ? 'modern ceramic kitchen backsplash tiles'
            : state.floor.wallTile === 'mosaicos'
              ? 'decorative patterned ceramic mosaic wall tiles'
              : 'modern ceramic bathroom wall tiles';
        fDesc += ` Also apply ${wtDesc}.`;
      }
      edits.push(fDesc);
    }

    return [
      'Photorealistic interior remodeling edit of the provided room photo (image 1).',
      'Strictly preserve all existing furniture, doors, windows, perspective, camera angle, and room proportions.',
      ...edits,
      'Natural realistic lighting, crisp architectural details, no text, no watermarks, no logos.'
    ].join(' ');
  }

  // --- Navegación entre vistas ---
  function showEditorView(shouldClearSelections = false) {
    const comingFromResult = !$('#csv-result-view').classList.contains('csv-hidden');
    if (shouldClearSelections || comingFromResult) {
      resetSelections();
    }
    $('#csv-editor-view').classList.remove('csv-hidden');
    $('#csv-bottom-bar').classList.remove('csv-hidden');
    $('#csv-result-view').classList.add('csv-hidden');
  }

  function showResultView(afterDataUrl) {
    state.resultDataUrl = afterDataUrl;
    $('#csv-before-img').src = state.photoDataUrl;
    $('#csv-after-img').src = afterDataUrl;
    $('#csv-compare').style.setProperty('--csv-pos', '50%');
    $('#csv-compare-range').value = '50';
    $('#csv-editor-view').classList.add('csv-hidden');
    $('#csv-bottom-bar').classList.add('csv-hidden');
    $('#csv-result-view').classList.remove('csv-hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showNotice(msg) {
    $('#csv-notice-message').textContent = msg;
    $('#csv-notice-modal').classList.remove('csv-hidden');
  }

  async function copyPromptAndDownload() {
    const prompt = buildPrompt();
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

    toast(copied ? 'Prompt copiado al portapapeles.' : 'Prompt listo para usar.');

    const url = state.resultDataUrl || state.photoDataUrl;
    if (url) {
      const a = document.createElement('a');
      a.href = url;
      a.download = state.resultDataUrl ? 'como-se-veria.png' : 'cuarto-original.jpg';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  }

  async function extractErrorDetail(response) {
    let rawText = '';
    try {
      rawText = await response.text();
    } catch (_) {
      return '';
    }
    if (!rawText) return '';

    try {
      const errData = JSON.parse(rawText);
      if (typeof errData.error === 'string' && errData.error) return errData.error;
      if (errData.error && typeof errData.error.message === 'string') return errData.error.message;
      if (typeof errData.message === 'string' && errData.message) return errData.message;
      if (typeof errData.detail === 'string' && errData.detail) return errData.detail;
      if (Array.isArray(errData.errors) && errData.errors[0] && errData.errors[0].message) {
        return errData.errors[0].message;
      }
    } catch (_) {
      const stripped = rawText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (stripped) return stripped.slice(0, 180);
    }
    return '';
  }

  // --- Llamada a Cloudflare Worker AI / Proveedor alternativo ---
  async function generateRemodel() {
    if (!state.photoBase64) {
      toast('Primero toma o elige una foto de tu cuarto.');
      return;
    }
    if (!state.ceiling.active && !state.walls.active && !state.floor.active) {
      toast('Elige al menos un cambio en Techo, Paredes o Piso.');
      return;
    }
    if (!navigator.onLine) {
      showNotice('Parece que no tienes conexión a internet. Puedes copiar el prompt y descargar tu foto mientras vuelve la señal.');
      return;
    }

    const prompt = buildPrompt();
    const negativePrompt = 'blurry, low quality, distorted furniture, moved doors, moved windows, text, watermark, logo, cartoon';
    const { provider, cfUrl, altMode, altUrl, altKey, altModel } = state.settings;

    const cleanCfUrl = normalizeUrl(cfUrl).replace(/\/$/, '');
    const cleanAltUrl = normalizeUrl(altUrl);

    if (provider === 'cloudflare' && !cleanCfUrl) {
      showNotice('Configura la URL de tu Worker de Cloudflare en el icono de engranaje (⚙️) para generar la imagen.');
      return;
    }
    if (provider === 'alternative' && !cleanAltUrl) {
      showNotice('Configura la URL del endpoint alternativo en el icono de engranaje (⚙️).');
      return;
    }

    $('#csv-loading-overlay').classList.remove('csv-hidden');
    try {
      let response;

      if (provider === 'cloudflare') {
        const payload = {
          imageBase64: state.photoBase64,
          prompt,
          negative_prompt: negativePrompt,
          width: state.photoWidth,
          height: state.photoHeight
        };
        if (state.floor.active && state.tileBase64) {
          payload.tileBase64 = state.tileBase64;
        }
        response = await fetch(cleanCfUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else if (altMode === 'pollinations') {
        const headers = {};
        if (altKey) headers.Authorization = `Bearer ${altKey}`;
        const base = cleanAltUrl.replace(/\/+$/, '');
        const encodedPrompt = encodeURIComponent(prompt);
        const modelParam = altModel ? `&model=${encodeURIComponent(altModel)}` : '';
        const targetUrl = `${base}/${encodedPrompt}?width=${state.photoWidth}&height=${state.photoHeight}&nologo=true${modelParam}`;
        response = await fetch(targetUrl, { method: 'GET', headers });
      } else if (altMode === 'openai_edits') {
        const headers = {};
        if (altKey) headers.Authorization = `Bearer ${altKey}`;

        if (/\/images\/generations/i.test(cleanAltUrl)) {
          headers['Content-Type'] = 'application/json';
          response = await fetch(cleanAltUrl, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              model: altModel || 'gpt-image-1',
              prompt,
              size: `${state.photoWidth}x${state.photoHeight}`
            })
          });
        } else {
          const form = new FormData();
          form.append('model', altModel || 'gpt-image-1');
          form.append('prompt', prompt);
          form.append('image', dataUrlToBlob(state.photoAiDataUrl || state.photoDataUrl), 'room.jpg');
          if (state.floor.active && state.tileDataUrl) {
            form.append('image[]', dataUrlToBlob(state.tileDataUrl), 'tile.jpg');
          }
          response = await fetch(cleanAltUrl, {
            method: 'POST',
            headers,
            body: form
          });
        }
      } else {
        const headers = { 'Content-Type': 'application/json' };
        if (altKey) headers.Authorization = `Bearer ${altKey}`;
        response = await fetch(cleanAltUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            model: altModel || undefined,
            imageBase64: state.photoBase64,
            image: state.photoAiDataUrl || state.photoDataUrl,
            tileBase64: state.floor.active && state.tileBase64 ? state.tileBase64 : undefined,
            prompt,
            negative_prompt: negativePrompt,
            width: state.photoWidth,
            height: state.photoHeight
          })
        });
      }

      if (response.status === 429) {
        throw new Error('Se alcanzó el límite diario gratuito de imágenes (429). Intenta mañana o copia el prompt.');
      }
      if (!response.ok) {
        const detail = await extractErrorDetail(response);
        throw new Error(`No se pudo generar la imagen (error ${response.status})${detail ? `: ${detail}` : '.'}`);
      }

      const contentType = response.headers.get('content-type') || '';
      let outUrl = '';
      if (contentType.includes('image/')) {
        const blob = await response.blob();
        outUrl = await blobToDataUrl(blob);
      } else {
        const data = await response.json();
        const rawImg =
          data.imageBase64 ||
          data.image ||
          data.result ||
          (data.data && data.data[0] && (data.data[0].url || data.data[0].b64_json)) ||
          '';
        if (rawImg) {
          outUrl =
            rawImg.startsWith('http') || rawImg.startsWith('data:') || rawImg.startsWith('blob:')
              ? rawImg
              : `data:${data.mimeType || 'image/png'};base64,${rawImg}`;
        }
      }

      if (!outUrl) throw new Error('La respuesta no incluyó ninguna imagen generada.');
      showResultView(outUrl);
    } catch (err) {
      showNotice(err.message || 'Ocurrió un error al generar la imagen.');
    } finally {
      $('#csv-loading-overlay').classList.add('csv-hidden');
    }
  }

  function downloadResultAsPng() {
    if (!state.resultDataUrl) return;
    const trigger = (url) => {
      const a = document.createElement('a');
      a.href = url;
      a.download = `como-se-veria-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast('Foto guardada en PNG.');
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth || img.width;
        c.height = img.naturalHeight || img.height;
        c.getContext('2d').drawImage(img, 0, 0);
        trigger(c.toDataURL('image/png'));
      } catch (_) {
        trigger(state.resultDataUrl);
      }
    };
    img.onerror = () => trigger(state.resultDataUrl);
    img.src = state.resultDataUrl;
  }

  // --- Eventos ---
  function bindEvents() {
    window.addEventListener('online', updateNetworkStatus);
    window.addEventListener('offline', updateNetworkStatus);

    // Al regresar desde la vista de resultado, limpia automáticamente las selecciones
    $('#csv-brand-home').addEventListener('click', () => showEditorView());
    $('#csv-home-btn').addEventListener('click', () => showEditorView(true));
    $('#csv-edit-again-btn').addEventListener('click', () => showEditorView(true));
    $('#csv-new-photo-btn').addEventListener('click', () => {
      setPhoto(null);
      showEditorView(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Subir / quitar foto
    const handlePhotoInput = async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const compressed = await compressImage(file, 496, 1280);
        setPhoto(compressed);
        toast('Foto lista.');
      } catch (_) {
        toast('No se pudo leer la foto.');
      }
    };
    $('#csv-input-camera').addEventListener('change', handlePhotoInput);
    $('#csv-input-gallery').addEventListener('change', handlePhotoInput);
    $('#csv-photo-remove').addEventListener('click', () => {
      setPhoto(null);
      toast('Foto eliminada.');
    });

    // Subir / quitar loseta propia
    $('#csv-input-tile').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const compressed = await compressImage(file, 320, 512);
        state.tileDataUrl = compressed.dataUrl;
        state.tileBase64 = compressed.base64;
        state.floor.active = true;
        state.floor.material = null;
        state.floor.catalogItem = null;
        $('#csv-floors-catalog-badge').textContent = '+12';
        $('#csv-tile-preview').src = compressed.dataUrl;
        $('#csv-tile-preview-wrap').classList.remove('csv-hidden');
        syncUI();
      } catch (_) {
        toast('No se pudo leer la loseta.');
      }
    });
    $('#csv-tile-remove').addEventListener('click', () => {
      state.tileDataUrl = null;
      state.tileBase64 = null;
      $('#csv-input-tile').value = '';
      $('#csv-tile-preview-wrap').classList.add('csv-hidden');
      syncUI();
    });

    // Acordeones
    $$('.csv-acc-trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        const panel = document.getElementById(btn.getAttribute('aria-controls'));
        btn.setAttribute('aria-expanded', String(!expanded));
        panel.classList.toggle('csv-hidden', expanded);
      });
    });

    // Limpiar zona
    $$('[data-clear-zone]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const z = btn.dataset.clearZone;
        if (z === 'ceiling') {
          state.ceiling = createDefaultCeiling();
          $('#csv-ceiling-catalog-badge').textContent = '+12 diseños';
          $('#csv-ceiling-intensity').value = '70';
          $('#csv-intensity-label').textContent = 'Media (70%)';
        } else if (z === 'walls') {
          state.walls = createDefaultWalls();
          $('#csv-niches-catalog-badge').textContent = '+10 diseños';
        } else if (z === 'floor') {
          state.floor = createDefaultFloor();
          state.tileDataUrl = null;
          state.tileBase64 = null;
          $('#csv-input-tile').value = '';
          $('#csv-tile-preview-wrap').classList.add('csv-hidden');
          $('#csv-floors-catalog-badge').textContent = '+12';
          $('#csv-walltiles-catalog-badge').textContent = 'Prefabricados';
          $('#csv-grouts-catalog-badge').textContent = '+10 tonos';
        }
        refreshAllColorRows();
        renderLambrinSwatches();
        syncUI();
      });
    });

    // Pestañas de categorías de color
    $$('[data-tab-group]').forEach((group) => {
      const groupName = group.dataset.tabGroup;
      group.querySelectorAll('.csv-color-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          group.querySelectorAll('.csv-color-tab').forEach((t) => t.classList.remove('csv-selected'));
          tab.classList.add('csv-selected');
          const cat = tab.dataset.colorCat;
          if (groupName === 'ceiling') state.ceiling.colorCat = cat;
          if (groupName === 'ceilingBg') state.ceiling.bgColorCat = cat;
          if (groupName === 'walls') state.walls.colorCat = cat;
          if (groupName === 'wallsSecondary') state.walls.secondaryColorCat = cat;
          refreshAllColorRows();
        });
      });
    });

    // Techo / Plafón
    $$('[data-ceiling-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.ceiling.active = true;
        state.ceiling.type = btn.dataset.ceilingType;
        state.ceiling.catalogItem = null;
        $('#csv-ceiling-catalog-badge').textContent = '+12 diseños';
        syncUI();
      });
    });
    $$('[data-ceiling-led]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.ceiling.active = true;
        state.ceiling.led = btn.dataset.ceilingLed;
        syncUI();
      });
    });
    $$('[data-ceiling-spots]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.ceiling.active = true;
        state.ceiling.spots = btn.dataset.ceilingSpots;
        syncUI();
      });
    });
    $('#csv-ceiling-intensity').addEventListener('input', (e) => {
      const val = Number(e.target.value);
      state.ceiling.intensity = val;
      const lvl = val <= 40 ? 'Suave' : val <= 75 ? 'Media' : 'Alta';
      $('#csv-intensity-label').textContent = `${lvl} (${val}%)`;
    });

    // Paredes
    $$('[data-wall-finish]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.walls.active = true;
        state.walls.finish = btn.dataset.wallFinish;
        syncUI();
      });
    });
    $$('[data-wall-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.walls.active = true;
        state.walls.style = btn.dataset.wallStyle;
        if (state.walls.style !== 'nichos_led') {
          state.walls.nicheItem = null;
          $('#csv-niches-catalog-badge').textContent = '+10 diseños';
        }
        syncUI();
      });
    });
    $$('[data-wall-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.walls.active = true;
        state.walls.target = btn.dataset.wallTarget;
        syncUI();
      });
    });

    // Piso, Baños y Cocinas
    $$('[data-floor-space]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.floor.active = true;
        state.floor.space = btn.dataset.floorSpace;
        if (state.floor.space === 'bano' && !state.floor.material && !state.floor.catalogItem) {
          state.floor.material = 'antiderrapante';
        }
        if (state.floor.space === 'cocina' && state.floor.wallTile === 'solo_piso' && !state.floor.wallTileItem) {
          state.floor.wallTile = 'salpicadero_cocina';
        }
        syncUI();
      });
    });
    $$('[data-floor-material]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.floor.active = true;
        state.floor.material = btn.dataset.floorMaterial;
        state.floor.catalogItem = null;
        state.tileDataUrl = null;
        state.tileBase64 = null;
        $('#csv-input-tile').value = '';
        $('#csv-tile-preview-wrap').classList.add('csv-hidden');
        $('#csv-floors-catalog-badge').textContent = '+12';
        syncUI();
      });
    });
    $$('[data-wall-tile]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.floor.active = true;
        state.floor.wallTile = btn.dataset.wallTile;
        state.floor.wallTileItem = null;
        $('#csv-walltiles-catalog-badge').textContent = 'Prefabricados';
        syncUI();
      });
    });
    $$('[data-floor-size]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.floor.active = true;
        state.floor.size = btn.dataset.floorSize;
        syncUI();
      });
    });
    $$('[data-floor-pattern]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.floor.active = true;
        state.floor.pattern = btn.dataset.floorPattern;
        syncUI();
      });
    });
    $$('[data-floor-grout]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.floor.active = true;
        state.floor.grout = btn.dataset.floorGrout;
        $('#csv-grouts-catalog-badge').textContent = '+10 tonos';
        syncUI();
      });
    });

    // Abrir / cerrar catálogos
    $$('[data-open-catalog]').forEach((btn) => {
      btn.addEventListener('click', () => openCatalog(btn.dataset.openCatalog));
    });
    $('#csv-close-catalog').addEventListener('click', closeCatalog);
    $('#csv-catalog-modal').addEventListener('click', (e) => {
      if (e.target.id === 'csv-catalog-modal') closeCatalog();
    });

    // Generar y comparar
    $('#csv-generate-btn').addEventListener('click', generateRemodel);
    $('#csv-compare-range').addEventListener('input', (e) => {
      $('#csv-compare').style.setProperty('--csv-pos', `${e.target.value}%`);
    });
    $('#csv-save-btn').addEventListener('click', downloadResultAsPng);
    $('#csv-fallback-btn').addEventListener('click', copyPromptAndDownload);

    // Configuración de IA
    $('#csv-open-settings').addEventListener('click', () => $('#csv-settings-modal').classList.remove('csv-hidden'));
    $('#csv-close-settings').addEventListener('click', () => $('#csv-settings-modal').classList.add('csv-hidden'));
    $$('[data-provider-tab]').forEach((btn) => {
      btn.addEventListener('click', () => setProviderTab(btn.dataset.providerTab));
    });
    $('#csv-settings-form').addEventListener('submit', (e) => {
      e.preventDefault();
      state.settings.cfUrl = $('#csv-cf-url').value.trim();
      state.settings.altMode = $('#csv-alt-mode').value;
      state.settings.altUrl = $('#csv-alt-url').value.trim();
      state.settings.altKey = $('#csv-alt-key').value.trim();
      state.settings.altModel = $('#csv-alt-model').value.trim();
      saveSettings();
      $('#csv-settings-modal').classList.add('csv-hidden');
      toast('Configuración guardada.');
    });

    // Modal de avisos
    $('#csv-close-notice').addEventListener('click', () => $('#csv-notice-modal').classList.add('csv-hidden'));
    $('#csv-notice-fallback-btn').addEventListener('click', () => {
      $('#csv-notice-modal').classList.add('csv-hidden');
      copyPromptAndDownload();
    });
    $('#csv-notice-settings-btn').addEventListener('click', () => {
      $('#csv-notice-modal').classList.add('csv-hidden');
      $('#csv-settings-modal').classList.remove('csv-hidden');
    });
  }

  // --- Inicialización ---
  function init() {
    loadSettings();
    updateNetworkStatus();
    refreshAllColorRows();
    renderLambrinSwatches();
    bindEvents();
    syncUI();

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  window.ComoSeVeriaApp = {
    init,
    buildPrompt,
    resetSelections,
    getState: () => JSON.parse(JSON.stringify(state)),
    showEditorView,
    showResultView
  };

  document.addEventListener('DOMContentLoaded', init);
})();
