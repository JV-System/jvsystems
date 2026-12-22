/* Escena 3D del lote, para verla con realidad aumentada.
   campo3d(contenedor, datos) devuelve { mirar, camara, tamano, fin }.
   Sin cámara se ve el campo completo; con la cámara quedan solo el camión y la tolva sobre la imagen real.
   Modelos y fotos (carpeta m): camión "Grain Hopper Semi" de vinish.dev, CC BY 4.0, con cambios de color y sin la lona;
   cosechadora de mint.gg, CC0, con cambio de color; cielo y suelo de Poly Haven, CC0. */
window.campo3d = async function (caja, datos) {
  const T = THREE, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, chico = innerWidth < 760;
  const R = new T.WebGLRenderer({ antialias: true, alpha: true }), pide = (L, u) => new Promise((ok, no) => new L().load('m/' + u, ok, undefined, no));
  const [gCam, gCos, luz, fCielo, fSuelo, fNor, icono] = await Promise.all([pide(T.GLTFLoader, 'camion.glb?v=1'), pide(T.GLTFLoader, 'cosechadora.glb?v=1'), pide(T.RGBELoader, 'luz.hdr'), pide(T.TextureLoader, 'cielo.jpg'), pide(T.TextureLoader, 'suelo.jpg'), pide(T.TextureLoader, 'suelo_n.jpg'), pide(T.TextureLoader, '../../jvs-icon.png')]);
  R.setPixelRatio(Math.min(devicePixelRatio, chico ? 1.6 : 2));
  R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .9; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  caja.prepend(R.domElement); R.domElement.setAttribute('role', 'img'); R.domElement.setAttribute('aria-label', 'Lote en cosecha: la tolva descarga en el camión y la cosechadora sigue trabajando');
  const E = new T.Scene(), C = new T.PerspectiveCamera(48, 1, .1, 900), campo = new T.Group(), carga = new T.Group(); E.add(campo, carga);
  E.fog = new T.Fog(new T.Color('#ccd2d6').convertSRGBToLinear(), 120, 620);
  let s = 11; const az = (a = 0, b = 1) => { s = s * 16807 % 2147483647; return a + (b - a) * s / 2147483647; };
  const tex = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const lin = c => new T.Color(c).convertSRGBToLinear(), mat = (c, o = {}) => new T.MeshStandardMaterial({ roughness: .62, metalness: .12, ...o, color: lin(c), ...(o.emissive ? { emissive: lin(o.emissive) } : {}) });

  // luz de un campo real: ilumina y se refleja en chapas y vidrios
  const PM = new T.PMREMGenerator(R); E.environment = PM.fromEquirectangular(luz).texture; luz.dispose(); PM.dispose();
  const SOL = new T.Vector3(38, 56, 30), sol = new T.DirectionalLight('#ffefd2', 3.3); sol.castShadow = true; sol.shadow.mapSize.set(chico ? 1024 : 2048, chico ? 1024 : 2048); sol.shadow.bias = -.0005; sol.shadow.radius = 2.5; E.add(sol, sol.target);
  fCielo.encoding = T.sRGBEncoding; fCielo.wrapS = T.RepeatWrapping; fCielo.repeat.x = -1;
  const cielo = new T.Mesh(new T.SphereGeometry(700, 48, 32), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, toneMapped: false, map: fCielo })); campo.add(cielo);

  // suelo con rastrojo
  const suelo = new T.Mesh(new T.PlaneGeometry(1400, 1400), new T.MeshStandardMaterial({ roughness: 1, envMapIntensity: .34, color: '#e2d9cc', normalMap: fNor, map: tex(2048, 2048, (x, w, h) => { x.drawImage(fSuelo.image, 0, 0, w, h); x.globalAlpha = .34; x.fillStyle = '#c9ad7c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { x.fillStyle = ['#d8c190', '#b3966a', '#eadbb2', '#8f7448', '#c8ae7a'][i % 5]; x.globalAlpha = az(.35, .9); x.save(); x.translate(az(0, w), Math.round(az(0, 14)) * h / 14 + az(-46, 46) * az(0, 1.4)); x.rotate(az(-.7, .7) + (i % 4 ? 0 : 1.5)); x.fillRect(0, 0, az(6, 34), az(1, 3)); x.restore(); } }, [150, 150]) }));
  fNor.wrapS = fNor.wrapT = T.RepeatWrapping;
  suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; campo.add(suelo);
  const calle = new T.Mesh(new T.PlaneGeometry(1200, 7.5), new T.MeshStandardMaterial({ roughness: 1, envMapIntensity: .34, color: '#b5a68f', map: tex(512, 128, (x, w, h) => { x.fillStyle = '#b79f74'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4200; i++) { x.globalAlpha = .28; x.fillStyle = i % 2 ? '#94794c' : '#d8c59b'; x.fillRect(az(0, w), az(0, h), az(1, 8), az(1, 3)); } x.globalAlpha = .3; x.fillStyle = '#7c643c'; x.fillRect(0, 26, w, 16); x.fillRect(0, 84, w, 16); }, [90, 1]) }));
  calle.rotation.x = -Math.PI / 2; calle.position.set(0, .02, 7.5); calle.receiveShadow = true; campo.add(calle);

  const planta = o => { const m = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 1, envMapIntensity: .45, ...o }); m.onBeforeCompile = h => { h.fragmentShader = h.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); }; return m; };
  // soja seca: matas en cruz. La franja que ya pasó la máquina desaparece
  const mata = tex(256, 256, (x, w, h) => { for (let i = 0; i < 34; i++) { const b = az(60, 196), a = b + az(-70, 70), y = az(12, 120); x.strokeStyle = ['#8a6430', '#a57c40', '#6f4e24', '#c09a58'][i % 4]; x.lineWidth = az(2, 5); x.beginPath(); x.moveTo(b, h); x.quadraticCurveTo(b, h * .6, a, y); x.stroke(); for (let k = 0; k < 9; k++) { const f = az(.2, 1), px = b + (a - b) * f * f, py = h - (h - y) * f; x.fillStyle = ['#c9a15a', '#b58a45', '#96703a', '#d9b672'][k % 4]; x.beginPath(); x.ellipse(px + az(-9, 9), py, az(3, 6), az(7, 14), az(-.9, .9), 0, 7); x.fill(); } } });
  const cruz = new T.BufferGeometry(); { const p = [], u = [], q = [], n = []; [0, 1.05, 2.1].forEach((a, i) => { const c = Math.cos(a) * .62, d = Math.sin(a) * .62; p.push(-c, 0, -d, c, 0, d, c, 1, d, -c, 1, -d); u.push(0, 0, 1, 0, 1, 1, 0, 1); for (let k = 0; k < 4; k++) n.push(0, 1, 0); q.push(...[0, 1, 2, 0, 2, 3].map(k => k + i * 4)); }); cruz.setAttribute('position', new T.Float32BufferAttribute(p, 3)); cruz.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); cruz.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); cruz.setIndex(q); }
  const FILAS = chico ? 58 : 84, LARGO = chico ? 130 : 180, Z0 = -13, ANCHO = 7.4, M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), Y = new T.Vector3(0, 1, 0), plantas = [];
  const soja = new T.InstancedMesh(cruz, planta({ map: mata, alphaTest: .42 }), FILAS * LARGO); const tono = new T.Color();
  for (let f = 0; f < FILAS; f++) for (let i = 0; i < LARGO; i++) { const x = (i - LARGO / 2) * .98 + az(-.3, .3), z = Z0 - f * .74 + az(-.12, .12), k = f * LARGO + i, h = az(.78, 1.08); plantas.push([x, z, h, az(0, 6.2)]); M.compose(V.set(x, 0, z), Q.setFromAxisAngle(Y, plantas[k][3]), new T.Vector3(h, h, h)); soja.setMatrixAt(k, M); soja.setColorAt(k, tono.setHSL(.095 + az(-.012, .015), az(.22, .4), az(.42, .6))); }
  soja.receiveShadow = true; soja.frustumCulled = false; campo.add(soja);
  const cero = new T.Matrix4().makeScale(0, 0, 0);

  // árboles del fondo y una cortina de monte
  const copa = tex(256, 256, (x, w) => { for (let i = 0; i < 260; i++) { const a = az(0, 6.3), r = Math.sqrt(az()) * 88, px = w / 2 + Math.cos(a) * r, py = 104 + Math.sin(a) * r * .9; x.fillStyle = ['#2f4a24', '#3f5e2c', '#527238', '#263d1e', '#6b8444'][(i + (py > 110 ? 0 : 2)) % 5]; x.globalAlpha = .85; x.beginPath(); x.ellipse(px, py, az(7, 17), az(5, 12), az(0, 3), 0, 7); x.fill(); } x.globalAlpha = 1; x.fillStyle = '#4c3a26'; x.fillRect(121, 180, 13, 76); });
  const arb = new T.InstancedMesh(cruz, planta({ map: copa, alphaTest: .5, color: '#7d8570' }), 150);
  for (let i = 0; i < 150; i++) { const g = i < 110, x = g ? az(-330, 330) : az(26, 70), z = g ? az(-190, -160) : az(26, 52), h = g ? az(6, 12) : az(6, 9); M.compose(V.set(x, -.3, z), Q.setFromAxisAngle(Y, az(0, 6)), new T.Vector3(h * .8, h, h * .8)); arb.setMatrixAt(i, M); } arb.frustumCulled = false; arb.castShadow = true; campo.add(arb);

  // piezas
  const caj = (g, w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const cil = (g, r, r2, l, m, x, y, z, eje = 'z', n = 24) => { const o = new T.Mesh(new T.CylinderGeometry(r, r2, l, n), m); if (eje === 'z') o.rotation.x = Math.PI / 2; if (eje === 'x') o.rotation.z = Math.PI / 2; o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const perfil = (g, pts, ancho, m, z, bisel = .05) => { const f = new T.Shape(); pts.forEach((p, i) => i ? f.lineTo(...p) : f.moveTo(...p)); const o = new T.Mesh(new T.ExtrudeGeometry(f, { depth: ancho, bevelEnabled: true, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 3 }), m); o.position.z = z - ancho / 2; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const goma = mat('#1d1d1c', { roughness: .95, metalness: 0 }), cromo = mat('#c9ced2', { metalness: .75, roughness: .3 }), vidrio = mat('#18242c', { metalness: .55, roughness: .12 }), chasis = mat('#2b2e31', { roughness: .8 }), blanco = mat('#eceff0', { roughness: .36, metalness: .05 }), rojo = mat('#b9211c', { roughness: .34, metalness: .18 }), naranja = mat('#d98e12', { roughness: .4 }), verde = mat('#256b35', { roughness: .36, metalness: .15 }), amar = mat('#e6b52a', { roughness: .4 }), gris = mat('#8b9296', { metalness: .5, roughness: .42 });
  const grano = new T.MeshStandardMaterial({ roughness: 1, map: tex(256, 256, (x, w, h) => { x.fillStyle = '#b98f42'; x.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { x.fillStyle = ['#d8b468', '#c89f51', '#9a7432', '#e6c887'][i % 4]; x.beginPath(); x.arc(az(0, w), az(0, h), az(1.4, 2.8), 0, 7); x.fill(); } }, [5, 2]) });
  const ruedas = [];
  function rueda(g, r, a, x, z, llanta = cromo, tacos) { const o = new T.Group(); o.position.set(x, r, z); g.add(o); const p = [[r * .56, -a / 2], [r * .9, -a / 2], [r, -a * .36], [r, a * .36], [r * .9, a / 2], [r * .56, a / 2]].map(q => new T.Vector2(...q)), n = new T.Mesh(new T.LatheGeometry(p, 40), goma); n.rotation.x = Math.PI / 2; n.castShadow = true; o.add(n); const l = z > 0 ? 1 : -1; cil(o, r * .57, r * .57, a * .6, llanta, 0, 0, 0); cil(o, r * .3, r * .22, a * .2, llanta, 0, 0, l * a * .36); for (let i = 0; i < 8; i++) cil(o, .025, .025, .04, chasis, Math.cos(i * .785) * r * .42, Math.sin(i * .785) * r * .42, l * a * .32, 'z', 8);
    if (tacos) for (let i = 0; i < 22; i++) { const b = i / 22 * 6.283; for (const k of [-1, 1]) { const t = caj(o, .09, .07, a * .55, goma, Math.cos(b + k * .06) * r, Math.sin(b + k * .06) * r, k * a * .24); t.rotation.set(0, 0, b + 1.57); t.rotateY(k * .5); } } ruedas.push([o, r]); return o; }
  const rotulo = (t, w, h, fondo, tinta) => new T.MeshStandardMaterial({ roughness: .5, map: tex(512, Math.round(512 * h / w), (x, a, b) => { x.fillStyle = fondo; x.fillRect(0, 0, a, b); x.fillStyle = tinta; x.font = `700 ${b * .62}px 'Barlow Semi Condensed',Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, a / 2, b * .54); }) });

  // ── camión cerealero con acoplado. Mira hacia +x
  const camion = new T.Group(), modelo = new T.Group(); carga.add(camion); camion.add(modelo); camion.position.set(0, 0, 7.4); modelo.rotation.y = Math.PI / 2; modelo.position.x = 4.5; let montones = [];
  { const G = {}; gCam.scene.updateMatrixWorld(true); gCam.scene.children.forEach(o => (G[o.name.replace(/_\d+$/, '')] = G[o.name.replace(/_\d+$/, '')] || []).push(o)); // las ruedas repetidas se dibujan juntas
    for (const k in G) { const l = G[k], ms = []; l[0].traverse(o => o.isMesh && ms.push(o)); ms.forEach(o => { const m = o.material; m.envMapIntensity = 1.15; if (m.name === 'Hopper_Alu') { m.color.setRGB(.62, .64, .66); m.roughness = .42; m.metalness = .82; } const n = new T.InstancedMesh(o.geometry, m, l.length); l.forEach((q, i) => n.setMatrixAt(i, q.matrixWorld)); n.frustumCulled = false; n.castShadow = m.name !== 'Glass'; n.receiveShadow = true; modelo.add(n); }); }
    const cartel = new T.MeshStandardMaterial({ transparent: true, roughness: .5, map: tex(1024, 192, (x, w, h) => { x.drawImage(icono.image, 0, 0, h, h); x.fillStyle = '#0f2f5c'; x.font = "700 128px 'Barlow Semi Condensed',Arial"; x.textBaseline = 'middle'; x.fillText('JV SYSTEMS', h + 24, h * .54); }) }); for (const l of [-1, 1]) { const o = new T.Mesh(new T.PlaneGeometry(5.2, .975), cartel); o.position.set(-3.6, 2.5, l * 1.315); if (l < 0) o.rotation.y = Math.PI; camion.add(o); }
    { const o = new T.Mesh(new T.PlaneGeometry(.52, .14), rotulo(datos.pat, 5, 1.35, '#f4f4f0', '#111')); o.rotation.y = Math.PI / 2; o.position.set(8.3, .605, 0); camion.add(o); }
    const w = 12.5, o = new T.Mesh(new T.PlaneGeometry(w, 2.42, 60, 14), grano), v = o.geometry.attributes.position; for (let i = 0; i < v.count; i++) { const a = v.getX(i), b = v.getY(i), d = Math.hypot((a - 4.8) * .62, b); v.setZ(i, .62 * Math.exp(-d * d * .55) - .2 * Math.abs(b) - .035 * Math.max(0, 4.8 - a) + az(-.014, .014)); } o.geometry.computeVertexNormals(); o.rotation.x = -Math.PI / 2; o.position.set(-3.7, 2, 0); o.receiveShadow = true; camion.add(o); montones.push([o, 1.95, 1.12]); }

  // ── tractor y tolva autodescargable
  const tolva = new T.Group(); carga.add(tolva);
  { const g = tolva; perfil(g, [[-2.7, 1.55], [-1.5, .8], [1.5, .8], [2.7, 1.55], [2.7, 2.9], [-2.7, 2.9]], 2.5, naranja, 0, .05); for (const l of [-1, 1]) for (let i = 0; i < 6; i++) caj(g, .07, 1.35, .08, mat('#a96c0a'), -2.3 + i * .92, 2.2, l * 1.33); caj(g, 5.5, .1, 2.72, mat('#a96c0a'), 0, 2.92, 0); { const o = new T.Mesh(new T.SphereGeometry(1, 28, 10, 0, 6.283, 0, 1.57), grano); o.scale.set(2.45, .42, 1.15); o.position.y = 2.95; o.castShadow = true; g.add(o); montones.tolva = o; }
    for (const l of [-1, 1]) rueda(g, .92, .74, -.1, l * 1.25, amar, 1); caj(g, 3, .16, .2, chasis, 3.6, .78, 0); // tubo de descarga hacia el camión
    cil(g, .24, .24, 2.1, naranja, 2.35, 2.75, 1.35, 'y'); { const a = new T.Vector3(2.35, 3.7, 1.35), b = new T.Vector3(1.3, 4.5, 5.15), o = new T.Mesh(new T.CylinderGeometry(.22, .22, a.distanceTo(b), 20), naranja); o.position.copy(a).lerp(b, .5); o.quaternion.setFromUnitVectors(Y, b.clone().sub(a).normalize()); o.castShadow = true; g.add(o); cil(g, .27, .3, .5, chasis, 1.3, 4.28, 5.2, 'y'); }
    const t = new T.Group(); t.position.x = 6.6; g.add(t); perfil(t, [[-.4, 1.25], [2.55, 1.2], [2.62, 1.75], [2.35, 2.02], [-.4, 2.12]], .95, verde, 0, .06); caj(t, .08, .62, .82, chasis, 2.66, 1.58, 0); caj(t, 2.7, .4, .7, chasis, 1, 1, 0); for (const l of [-1, 1]) { caj(t, .05, .14, .24, mat('#fff6da', { emissive: '#fff1c4', emissiveIntensity: .5 }), 2.72, 1.88, l * .28); rueda(t, .98, .58, -1.05, l * .98, amar, 1); rueda(t, .68, .44, 2, l * .92, amar, 1); perfil(t, [[-2.05, 1.62], [-1.7, 2.08], [-.6, 2.12], [-.1, 1.75], [-.2, 1.68], [-.65, 2.02], [-1.65, 1.98], [-1.95, 1.58]], .6, verde, l * 1, .02); }
    caj(t, 1.55, 1.15, 1.5, vidrio, -1, 2.72, 0); for (const l of [-1, 1]) for (const x of [-1.76, -.24]) caj(t, .08, 1.2, .08, chasis, x, 2.72, l * .76); caj(t, 1.85, .14, 1.75, verde, -1, 3.36, 0); caj(t, 1.55, .6, 1.4, verde, -1, 1.85, 0); cil(t, .06, .06, 1.1, chasis, .55, 2.6, .52, 'y', 12); tolva.position.set(2.4, 0, 2.2); tolva.scale.x = -1; }

  // ── cosechadora. Mira hacia +x
  const cose = new T.Group(); campo.add(cose);
  { const o = gCos.scene; o.rotation.y = Math.PI / 2; o.scale.setScalar(5.6); o.position.y = 2.9; o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.material.envMapIntensity = 1.1; m.material.normalMap && (m.material.normalMap.anisotropy = 4); } }); cose.add(o); }

  // une las piezas quietas por material: menos trabajo para el celular
  function unir(g, sacar = []) {
    g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), por = new Map(), fuera = o => { while (o && o !== g) { if (sacar.includes(o)) return true; o = o.parent; } return false; }, quitar = [];
    g.traverse(o => { if (o.isMesh && !fuera(o)) { if (!por.has(o.material)) por.set(o.material, []); por.get(o.material).push(o); quitar.push(o); } });
    por.forEach((l, m) => { const P = [], N = [], U = []; l.forEach(o => { const a = o.geometry.toNonIndexed().applyMatrix4(inv.clone().multiply(o.matrixWorld)); for (const [k, d] of [['position', P], ['normal', N], ['uv', U]]) { const v = a.attributes[k].array; for (let i = 0; i < v.length; i++) d.push(v[i]); } }); const n = new T.BufferGeometry(); n.setAttribute('position', new T.Float32BufferAttribute(P, 3)); n.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); n.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); const o = new T.Mesh(n, m); o.castShadow = o.receiveShadow = true; g.add(o); });
    quitar.forEach(o => { o.geometry.dispose(); o.parent.remove(o); });
  }
  ruedas.length = 0; unir(tolva, [montones.tolva]);

  // silobolsas y galpón
  for (let i = 0; i < 2; i++) { const g = new T.Group(), o = new T.Mesh(new T.CylinderGeometry(1.35, 1.35, 44, 26, 1), mat('#f3f4f0', { roughness: .45 })); o.rotation.z = Math.PI / 2; o.castShadow = o.receiveShadow = true; g.add(o); for (const l of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(1.35, 20, 12), o.material); e.scale.x = 1.7; e.position.x = l * 22; e.castShadow = true; g.add(e); } g.scale.y = .8; g.position.set(-46, .72, 19 + i * 5); campo.add(g); }
  { const g = new T.Group(); campo.add(g); const ch = new T.MeshStandardMaterial({ metalness: .5, roughness: .5, map: tex(256, 64, (x, w, h) => { for (let i = 0; i < 64; i++) { x.fillStyle = i % 2 ? '#a9b4b8' : '#cbd3d6'; x.fillRect(i * 4, 0, 4, h); } }, [5, 1]) }); caj(g, 24, 5, 12, ch, 0, 2.5, 0); for (const l of [-1, 1]) caj(g, 24.6, .12, 6.8, ch, 0, 6, l * 3.1, l * .32); caj(g, 6, 4, .1, chasis, -4, 2, 6.05); for (let i = 0; i < 3; i++) { cil(g, 3, 3, 8, ch, 18 + i * 7, 4, 0, 'y', 32); cil(g, .3, 3.1, 1.6, gris, 18 + i * 7, 8.8, 0, 'y', 32); } g.position.set(44, 0, -92); }

  // granos que caen y polvo
  const punto = tex(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const nube = (n, color, size, op) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); const o = new T.Points(g, new T.PointsMaterial({ map: punto, color, size, transparent: true, opacity: op, depthWrite: false })); o.frustumCulled = false; o.sem = [...Array(n)].map(() => [az(), az(-1, 1), az(-1, 1), az()]); return o; };
  const chorro = nube(420, '#e0b65c', .11, 1), polvoC = nube(46, '#e9d9b4', 1.7, .16), polvo = nube(110, '#e6d3a8', 3.4, .17); carga.add(chorro, polvoC); campo.add(polvo);
  const piso = new T.Mesh(new T.PlaneGeometry(70, 70), new T.ShadowMaterial({ opacity: .42 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; piso.visible = false; carga.add(piso);

  // ── mirar: arrastrando o moviendo el teléfono
  let yaw = .8, pit = -.045, yO = yaw, pO = pit, modo = 'campo', maqueta = true, giro = null, base = null, vivo = true, camX = -4, media = null; const dedo = {};
  const OJO = [14.6, 2.1, 17], VER = { camion: () => [.8, -.045], cosechadora: () => [Math.max(-.9, Math.min(1.1, Math.atan2(OJO[0] - camX - 2, OJO[2] + 16))), -.03], silobolsas: () => [1.52, -.04] };
  const c = R.domElement; c.style.touchAction = 'pan-y';
  c.addEventListener('pointerdown', e => { dedo.x = e.clientX; dedo.y = e.clientY; dedo.on = 1; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => { if (!dedo.on) return; yO += (e.clientX - dedo.x) * .0032; pO = Math.max(-.6, Math.min(.5, pO + (e.clientY - dedo.y) * .0026)); dedo.x = e.clientX; dedo.y = e.clientY; }); for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, () => dedo.on = 0);
  c.tabIndex = 0; c.addEventListener('keydown', e => { const d = { ArrowLeft: [.12, 0], ArrowRight: [-.12, 0], ArrowUp: [0, .06], ArrowDown: [0, -.06] }[e.key]; if (d) { e.preventDefault(); yO += d[0]; pO = Math.max(-.6, Math.min(.5, pO + d[1])); } });
  const orienta = e => { if (e.alpha != null) giro = [e.alpha, e.beta, e.gamma].map(T.MathUtils.degToRad); };
  const qG = new T.Quaternion(), eu = new T.Euler(), qP = new T.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), qZ = new T.Quaternion(), eZ = new T.Vector3(0, 0, 1);
  const luzEn = k => { sol.target.position.copy(carga.position); sol.position.copy(carga.position).addScaledVector(SOL, k); const c = sol.shadow.camera; Object.assign(c, { left: -30 * k, right: 30 * k, top: 30 * k, bottom: -30 * k, near: 5 * k, far: 140 * k }); c.updateProjectionMatrix(); sol.shadow.normalBias = .035 * k; };
  function colocar() { // con la cámara: maqueta sobre la mesa o el piso, o tamaño real
    const r = modo !== 'campo'; campo.visible = !r; piso.visible = r; E.fog.far = r ? 1e5 : 620; E.fog.near = r ? 9e4 : 120;
    const k = r && maqueta ? .075 : 1; carga.rotation.y = r ? -.85 : 0; carga.scale.setScalar(k); carga.position.set(...(r ? maqueta ? [.12, -.95, -2.5] : [3, -1.6, -24] : [0, 0, 0])); chorro.material.size = .11 * k; polvoC.material.size = 1.7 * k; luzEn(k); if (r) { yO = yaw = 0; pO = pit = maqueta ? -.3 : -.04; base = null; } }
  const medir = () => { const w = caja.clientWidth, h = caja.clientHeight; R.setSize(w, h, false); C.aspect = w / h; C.fov = w < h ? 62 : 45; C.updateProjectionMatrix(); }; new ResizeObserver(medir).observe(caja); medir();
  // carteles anclados a cada objeto
  const et = datos.carteles.map(d => { const b = document.createElement('div'); b.className = 'ra-c'; b.innerHTML = d.html(0); caja.append(b); return { ...d, b, p: new T.Vector3() }; });
  const DE = { camion: [camion, -4.6, 3.5, 0], cosechadora: [cose, .4, 6, 0], silobolsas: [campo, -34, 2.2, 19] };
  let u = 0, hechas = 0, cuadro = 0, ant = performance.now(), llen = .25;
  function franja(x) { for (let i = 0; i < LARGO; i++) for (let f = 0; f * .74 < ANCHO; f++) { const k = f * LARGO + i; if (plantas[k][0] < x + 5.6 && !plantas[k][4]) { plantas[k][4] = 1; soja.setMatrixAt(k, cero); soja.instanceMatrix.needsUpdate = true; } } }
  function vuelta() { for (let k = 0; k < Math.ceil(ANCHO / .74) * LARGO; k++) if (plantas[k][4]) { const p = plantas[k]; p[4] = 0; soja.setMatrixAt(k, M.compose(V.set(p[0], 0, p[1]), Q.setFromAxisAngle(Y, p[3]), new T.Vector3(p[2], p[2], p[2]))); } soja.instanceMatrix.needsUpdate = true; }
  let paso = 0, q = 0;
  function animar(t) {
    const dt = Math.min(.05, (t - ant) / 1000); ant = t; paso = dt; const mv = quieto ? 0 : dt; u += mv;
    camX += mv * 1.7; if (camX > 62) { camX = -70; vuelta(); } cose.position.set(camX, 0, Z0 - ANCHO / 2 + .3); franja(camX); 
    llen += mv * .028; if (llen > 1.12) llen = .12; q = Math.min(1, llen); const lleno = llen > 1; montones.forEach(([o, y, h], i) => { o.position.y = y + h * Math.max(.02, q); }); montones.tolva.scale.y = .1 + .5 * (1 - q);
    // chorro de grano: cae desde la punta del tubo hasta el montón
    const top = 4.2, bot = montones[0][0].position.y + .25, px = 1.1, pz = 7.4; chorro.visible = polvoC.visible = !lleno; { const a = chorro.geometry.attributes.position; chorro.sem.forEach((e, i) => { const f = (e[0] + u * 1.7) % 1, r = .1 + f * .16; a.setXYZ(i, px + e[1] * r, top - (top - bot) * f * (.45 + .55 * f), pz + e[2] * r); }); a.needsUpdate = true; } { const a = polvoC.geometry.attributes.position; polvoC.sem.forEach((e, i) => { const f = (e[0] + u * .22) % 1; a.setXYZ(i, px + e[1] * (.4 + f * 1.5) - f * 1.4, bot + .2 + f * 1.8 * e[3], pz + e[2] * (.4 + f)); }); a.needsUpdate = true; }
    { const a = polvo.geometry.attributes.position; polvo.sem.forEach((e, i) => { const f = (e[0] + u * .13) % 1; a.setXYZ(i, camX - 4 - f * 15, .7 + f * 3.4 * e[3] + e[3], cose.position.z + e[1] * (1.6 + f * 3)); }); a.needsUpdate = true; }
  }
  function cuadroA(t) {
    if (!vivo) return; animar(t); const dt = paso;
    if (giro && modo === 'camara') { eu.set(giro[1], giro[0], -giro[2], 'YXZ'); qG.setFromEuler(eu).multiply(qP).multiply(qZ.setFromAxisAngle(eZ, -T.MathUtils.degToRad((screen.orientation || {}).angle || window.orientation || 0))); if (base == null) { base = new T.Euler().setFromQuaternion(qG, 'YXZ').y; } C.quaternion.setFromAxisAngle(Y, yO - base).multiply(qG); C.position.set(0, 0, 0); }
    else { yaw += (yO - yaw) * Math.min(1, dt * 7); pit += (pO - pit) * Math.min(1, dt * 7); C.rotation.set(pit, yaw + (modo === 'campo' && !quieto && !dedo.on ? Math.sin(u * .33) * .008 : 0), 0, 'YXZ'); modo === 'camara' ? C.position.set(0, 0, 0) : C.position.set(OJO[0], OJO[1] + Math.sin(u * .5) * .02, OJO[2]); }
    R.render(E, C);
    const W = caja.clientWidth, H = caja.clientHeight; et.forEach(d => { const [o, x, y, z] = DE[d.id]; d.p.set(x, y, z); o.localToWorld(d.p).project(C); const v = d.p.z < 1 && Math.abs(d.p.x) < 1.02 && Math.abs(d.p.y) < 1.4 && (modo === 'campo' || d.id === 'camion'); d.lejos = v ? Math.abs(d.p.x) : 9; d.b.hidden = !v; if (v) { const w = d.b.offsetWidth / 2, X = Math.max(w + 8, Math.min(W - w - 8, (d.p.x + 1) / 2 * W)); d.b.style.transform = `translate(${X}px,${Math.max(d.b.offsetHeight + 34, (1 - d.p.y) / 2 * H)}px) translate(-50%,calc(-100% - 26px))`; } });
    if (W >= 760) { const v = et.filter(d => !d.b.hidden).map(d => [d, d.b.getBoundingClientRect()]); for (let i = 1; i < v.length; i++) for (let k = 0; k < i; k++) { const a = v[k][1], b = v[i][1]; if (a.left < b.right + 8 && b.left < a.right + 8 && a.top < b.bottom && b.top < a.bottom) v[i][0].b.style.transform += ` translateX(${b.left + b.right >= a.left + a.right ? a.right + 10 - b.left : a.left - 10 - b.right}px)`; } }
    if (W < 760) { const m = Math.min(...et.map(d => d.lejos)); et.forEach(d => { if (d.lejos > m) d.b.hidden = true; }); } // en el celular, un cartel por vez
    if (t - hechas > 200) { hechas = t; et.forEach(d => { const h = d.html(q); if (d.ult !== h) d.b.innerHTML = d.ult = h; }); }
    cuadro = requestAnimationFrame(cuadroA);
  }
  // ── cámara con piso: el teléfono reconoce la superficie y el camión queda fijo ahí (Android con ARCore)
  let xr = null; const aro = new T.Mesh(new T.RingGeometry(.09, .12, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#f3b61f', toneMapped: false })); aro.matrixAutoUpdate = false; aro.visible = false; E.add(aro);
  const cart = new T.Sprite(new T.SpriteMaterial({ map: tex(640, 256, () => {}), toneMapped: false, fog: false })); cart.visible = false; carga.add(cart);
  function pintarCartel(q) { const c = cart.material.map.image, x = c.getContext('2d'), [a, b] = datos.resumen(q); x.clearRect(0, 0, 640, 256); x.fillStyle = '#fff'; x.fillRect(0, 0, 640, 236); x.fillStyle = '#1b2530'; x.font = "600 42px Barlow,Arial"; x.fillText(a, 32, 66); x.font = "700 86px 'Barlow Semi Condensed',Arial"; x.fillText(b, 32, 158); x.fillStyle = '#e3e8ec'; x.fillRect(32, 186, 576, 18); x.fillStyle = '#f3b61f'; x.fillRect(32, 186, 576 * (.46 + .54 * q), 18); cart.material.map.needsUpdate = true; }
  const escalaXR = () => { const k = maqueta ? .06 : 1; carga.scale.setScalar(k); chorro.material.size = .11 * k; polvoC.material.size = 1.7 * k; luzEn(k); cart.scale.set(maqueta ? 5.6 : 4.4, maqueta ? 2.24 : 1.76, 1); cart.position.set(3.2, maqueta ? 6.4 : 5.4, 7.4); };
  function cuadroXR(t, f) {
    if (!f || !xr) return; const ref = R.xr.getReferenceSpace(); if (xr.src && !xr.fijo) { const h = f.getHitTestResults(xr.src)[0], p = h && h.getPose(ref); aro.visible = !!p; if (p) { aro.matrix.fromArray(p.transform.matrix); if (!xr.vio) { xr.vio = 1; xr.dice('Tocá la pantalla para apoyar el camión.'); } } }
    animar(t); if (t - hechas > 400) { hechas = t; pintarCartel(Math.min(1, llen)); } R.render(E, C);
  }
  async function entrarXR(raiz, dice, alSalir) {
    const s = await navigator.xr.requestSession('immersive-ar', { requiredFeatures: ['hit-test'], optionalFeatures: ['dom-overlay'], domOverlay: { root: raiz } });
    cancelAnimationFrame(cuadro); xr = { s, dice, fijo: false }; modo = 'xr'; maqueta = true; colocar(); escalaXR(); carga.visible = false; carga.rotation.y = 0; et.forEach(d => d.b.hidden = true); cart.visible = true; pintarCartel(Math.min(1, llen));
    R.xr.enabled = true; R.xr.setReferenceSpaceType('local'); s.addEventListener('end', () => { R.setAnimationLoop(null); R.xr.enabled = false; xr = null; aro.visible = cart.visible = false; carga.visible = true; modo = 'campo'; maqueta = true; medir(); colocar(); api.mirar('camion'); ant = performance.now(); if (vivo) cuadro = requestAnimationFrame(cuadroA); alSalir(); });
    s.addEventListener('select', () => { if (!aro.visible || xr.fijo) return; const v = new T.Vector3().setFromMatrixPosition(aro.matrix), o = new T.Vector3().setFromMatrixPosition(R.xr.getCamera(C).matrixWorld); xr.giro = Math.atan2(o.x - v.x, o.z - v.z) - .85; carga.rotation.y = xr.giro; const k = carga.scale.x; carga.position.set(0, 0, -7.4 * k).applyAxisAngle(Y, xr.giro).add(v); luzEn(k); xr.base = v; carga.visible = true; xr.fijo = true; aro.visible = false; dice('Listo: caminá alrededor para verlo de todos lados.'); });
    await R.xr.setSession(s); R.setAnimationLoop(cuadroXR); xr.src = await s.requestHitTestSource({ space: await s.requestReferenceSpace('viewer') }); dice('Apuntá al piso y mové el teléfono despacio.');
  }
  const acomodar = () => { if (!xr || !xr.fijo) return; const k = carga.scale.x; carga.rotation.y = xr.giro; carga.position.set(0, 0, -7.4 * k).applyAxisAngle(Y, xr.giro).add(xr.base); luzEn(k); };
  R.render(E, C); colocar(); cuadro = requestAnimationFrame(cuadroA);
  const api = {
    puedeXR: !!navigator.xr && await navigator.xr.isSessionSupported('immersive-ar').catch(() => false), entrarXR, salirXR: () => xr && xr.s.end(), girar() { if (xr && xr.fijo) { xr.giro += Math.PI / 6; acomodar(); } }, mover() { if (xr) { xr.fijo = false; carga.visible = false; xr.dice('Apuntá al lugar nuevo y tocá la pantalla.'); } },
    mirar(k) { [yO, pO] = VER[k](); }, tamano(m) { maqueta = m; if (xr) { escalaXR(); acomodar(); } else colocar(); }, avance(x) { camX = x; }, info: () => R.info.render,
    async camara(video) { // pide permiso; si no hay cámara, avisa quien llama
      if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) { try { await DeviceOrientationEvent.requestPermission(); } catch (e) {} }
      media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }); if (!vivo) { media.getTracks().forEach(p => p.stop()); return; } video.srcObject = media; await video.play(); addEventListener('deviceorientation', orienta); modo = 'camara'; colocar(); },
    campo() { media && media.getTracks().forEach(p => p.stop()); media = null; removeEventListener('deviceorientation', orienta); giro = null; modo = 'campo'; colocar(); this.mirar('camion'); },
    fin() { vivo = false; if (xr) xr.s.end(); cancelAnimationFrame(cuadro); media && media.getTracks().forEach(p => p.stop()); removeEventListener('deviceorientation', orienta); E.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { o.material.map && o.material.map.dispose(); o.material.dispose(); } }); R.dispose(); R.forceContextLoss(); R.domElement.remove(); }
  };  return api;
};
