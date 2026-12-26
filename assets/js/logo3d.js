/* Animated 3D logo in the background. Loads assets/models/logo_3d.glb with three.js r128 (self-hosted).
   Transparent canvas behind the content, slow turn and float, paused when the tab is hidden,
   one still frame for reduced motion. */
(function () {
  if (!window.THREE || !THREE.GLTFLoader) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canvas = document.createElement("canvas");
  canvas.className = "logo3d";
  canvas.setAttribute("aria-hidden", "true");
  document.body.insertBefore(canvas, document.body.firstChild);

  var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(35, 1, 0.1, 1000);
  camera.position.set(0, 0, 220);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7d6a, 0.9));
  var key = new THREE.DirectionalLight(0xffffff, 0.8);
  key.position.set(60, 90, 120);
  scene.add(key);

  var holder = new THREE.Group();
  scene.add(holder);
  var model = null;
  var pivot = new THREE.Group();   /* turns around the centre of the logo */
  holder.add(pivot);
  var dark = false;

  /* one flat, see-through colour on every face: no shading, so turning never darkens a part */
  function material() {
    var accent = dark ? 0xe4704f : 0xb8442a;
    return new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: dark ? 0.18 : 0.12, side: THREE.DoubleSide, depthWrite: false });
  }

  function bytesFromBase64(b64) {
    var bin = atob(b64), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out.buffer;
  }
  /* parse the embedded GLB (works from file:// too); falls back to the .glb file over http */
  var onLoaded = function (gltf) {
    model = gltf.scene;
    model.traverse(function (o) { if (o.isMesh) o.material = material(); });
    var box = new THREE.Box3().setFromObject(model);
    var center = box.getCenter(new THREE.Vector3());
    model.position.sub(center);            /* centre on the origin */
    pivot.add(model);
    fit();
    draw();
  };
  var loader = new THREE.GLTFLoader();
  if (window.LOGO_GLB_BASE64) {
    loader.parse(bytesFromBase64(window.LOGO_GLB_BASE64), "", onLoaded, function () {});
  } else {
    loader.load("assets/models/logo_3d.glb", onLoaded);
  }

  function fit() {
    var w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    var phone = w < 720;
    holder.scale.setScalar(phone ? 0.75 : 1.15);
    holder.position.set(0, 0, 0);
  }

  var t = 0, raf = 0;
  function draw() {
    if (model) {
      pivot.rotation.y = t * 0.35;
      pivot.rotation.x = Math.sin(t * 0.4) * 0.12;
      holder.position.y = Math.sin(t * 0.9) * 2.5;
    }
    renderer.render(scene, camera);
  }
  function loop() { t += 0.012; draw(); raf = requestAnimationFrame(loop); }

  var rt = 0;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { fit(); draw(); }, 150); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) cancelAnimationFrame(raf); else if (!reduce) loop(); });
  new MutationObserver(function () {
    dark = document.documentElement.getAttribute("data-theme") === "dark";
    if (model) model.traverse(function (o) { if (o.isMesh) o.material = material(); });
    draw();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  dark = document.documentElement.getAttribute("data-theme") === "dark";
  fit();
  if (reduce) { draw(); } else { loop(); }
})();
