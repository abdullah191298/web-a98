/* Live animated 3D logo for the main site brand marks (header and footer).
   Uses assets/models/logo_3d.js (embedded base64 GLB, works on file:// and http)
   with self-hosted three.js r128. No background canvas is created. */
(function () {
  if (!window.THREE || !THREE.GLTFLoader) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var targets = [
    { img: document.querySelector(".brand-mark img"), w: 46, h: 28, alwaysDark: false },
    { img: document.querySelector(".footer-name img"), w: 42, h: 26, alwaysDark: true }
  ].filter(function (t) { return !!t.img; });

  if (!targets.length) return;

  var instances = [];
  var sharedGeom = null;
  var t = 0;
  var raf = 0;
  var hovered = false;

  function isDarkPage() {
    return document.documentElement.getAttribute("data-theme") === "dark";
  }

  function bytesFromBase64(b64) {
    var bin = atob(b64);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out.buffer;
  }

  function makeMaterial(darkBg) {
    return new THREE.MeshStandardMaterial({
      color: darkBg ? 0xeef6fc : 0x0c1e2e,
      metalness: 0.42,
      roughness: 0.34,
      emissive: darkBg ? 0x07344f : 0x052033,
      emissiveIntensity: darkBg ? 0.38 : 0.25
    });
  }

  function applyLights(inst, darkBg) {
    if (inst.key) {
      inst.key.color.setHex(darkBg ? 0xf0f9ff : 0xffffff);
      inst.key.intensity = darkBg ? 1.15 : 1.08;
    }
    if (inst.rim) {
      inst.rim.color.setHex(darkBg ? 0x38bdf8 : 0x0ea5e9);
      inst.rim.intensity = darkBg ? 1.95 : 1.75;
    }
    if (inst.hemi) {
      inst.hemi.intensity = darkBg ? 0.80 : 0.88;
    }
  }

  function createInstance(target, baseGeom) {
    var canvas = document.createElement("canvas");
    canvas.className = "logo3d-inline";
    canvas.width = target.w;
    canvas.height = target.h;
    canvas.style.width = target.w + "px";
    canvas.style.height = target.h + "px";
    canvas.setAttribute("aria-hidden", "true");

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    } catch (e) {
      return null;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(target.w, target.h, false);
    renderer.setClearColor(0x000000, 0);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(32, target.w / target.h, 0.1, 600);
    camera.position.set(0, 0, 148);

    var hemi = new THREE.HemisphereLight(0xffffff, 0x5c5346, 0.85);
    scene.add(hemi);

    var key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(55, 70, 110);
    scene.add(key);

    var rim = new THREE.DirectionalLight(0xb8442a, 1.6);
    rim.position.set(-70, -30, 50);
    scene.add(rim);

    var darkBg = target.alwaysDark || isDarkPage();
    var mesh = new THREE.Mesh(baseGeom.clone(), makeMaterial(darkBg));
    /* Slightly boost Z depth so extrusion is unmistakable at header/footer size */
    mesh.scale.set(1, 1, 2.0);

    var pivot = new THREE.Group();
    pivot.add(mesh);
    scene.add(pivot);

    var inst = {
      target: target,
      canvas: canvas,
      renderer: renderer,
      scene: scene,
      camera: camera,
      pivot: pivot,
      mesh: mesh,
      hemi: hemi,
      key: key,
      rim: rim,
      darkBg: darkBg
    };
    applyLights(inst, darkBg);

    /* Mount canvas right next to the fallback SVG and hide the flat image */
    target.img.parentNode.insertBefore(canvas, target.img);
    target.img.style.display = "none";

    var parent = target.img.parentNode;
    if (parent && parent.addEventListener) {
      parent.addEventListener("mouseenter", function () { hovered = true; });
      parent.addEventListener("mouseleave", function () { hovered = false; });
    }

    return inst;
  }

  function updateTheme() {
    var dark = isDarkPage();
    instances.forEach(function (inst) {
      var darkBg = inst.target.alwaysDark || dark;
      if (darkBg === inst.darkBg) return;
      inst.darkBg = darkBg;
      if (inst.mesh.material) inst.mesh.material.dispose();
      inst.mesh.material = makeMaterial(darkBg);
      applyLights(inst, darkBg);
    });
    drawAll();
  }

  function drawAll() {
    instances.forEach(function (inst) {
      if (reduce) {
        inst.pivot.rotation.y = 0.42;
        inst.pivot.rotation.x = -0.22;
      } else {
        inst.pivot.rotation.y = t * 0.7;
        inst.pivot.rotation.x = -0.18 + Math.sin(t * 0.6) * 0.08;
      }
      inst.renderer.render(inst.scene, inst.camera);
    });
  }

  function loop() {
    t += hovered ? 0.032 : 0.016;
    drawAll();
    raf = requestAnimationFrame(loop);
  }

  function onLoaded(gltf) {
    var foundMesh = null;
    gltf.scene.traverse(function (o) {
      if (o.isMesh && !foundMesh) foundMesh = o;
    });
    if (!foundMesh || !foundMesh.geometry) return;

    /* Convert to non-indexed so sharp extruded edges shade crisply */
    sharedGeom = foundMesh.geometry.index ? foundMesh.geometry.toNonIndexed() : foundMesh.geometry.clone();
    sharedGeom.computeBoundingBox();
    var center = sharedGeom.boundingBox.getCenter(new THREE.Vector3());
    sharedGeom.translate(-center.x, -center.y, -center.z);
    sharedGeom.computeVertexNormals();

    targets.forEach(function (target) {
      var inst = createInstance(target, sharedGeom);
      if (inst) instances.push(inst);
    });

    if (!instances.length) return;
    drawAll();
    if (!reduce) loop();
  }

  var loader = new THREE.GLTFLoader();
  if (window.LOGO_GLB_BASE64) {
    loader.parse(bytesFromBase64(window.LOGO_GLB_BASE64), "", onLoaded, function () {});
  } else {
    loader.load("assets/models/logo_3d.glb", onLoaded);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) cancelAnimationFrame(raf);
    else if (!reduce && instances.length) loop();
  });

  new MutationObserver(updateTheme).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"]
  });
})();
