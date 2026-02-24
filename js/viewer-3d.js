/**
 * BMW 3D Showcase – All cars from models.json
 * Fetches models, lets user pick any BMW, loads corresponding GLB (from glb_assets), shows specs.
 */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

(function () {
  var canvas = document.getElementById("viewer-3d-canvas");
  var loadingEl = document.getElementById("viewer-3d-loading");
  var controlsEl = document.getElementById("viewer-3d-controls");
  var resetBtn = document.getElementById("viewer-reset");
  var wireframeBtn = document.getElementById("viewer-wireframe");
  var selectEl = document.getElementById("viewer-model-select");
  var badgeEl = document.getElementById("viewer-model-badge");
  var nameEl = document.getElementById("viewer-model-name");
  var categoryEl = document.getElementById("viewer-model-category");
  var specsPanel = document.getElementById("viewer-specs-panel");
  var specsInner = document.getElementById("viewer-specs-inner");

  if (!canvas) return;

  var scene, camera, renderer, controls, model, mixer, clock;
  var wireframeMode = false;
  var modelsData = { models: [], glb_assets: {} };
  var currentModelId = null;

  function init() {
    var wrap = canvas.parentElement;
    var width = wrap.clientWidth || 800;
    var height = Math.max(wrap.clientHeight || 500, 500);
    canvas.width = width;
    canvas.height = height;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050508);
    scene.fog = new THREE.Fog(0x050508, 15, 45);

    camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
    camera.position.set(4, 2, 6);

    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: false,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.9;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    var key = new THREE.DirectionalLight(0xffffff, 1.2);
    key.position.set(5, 8, 5);
    key.castShadow = true;
    key.shadow.mapSize.width = 2048;
    key.shadow.mapSize.height = 2048;
    scene.add(key);
    var fill = new THREE.DirectionalLight(0x6699cc, 0.4);
    fill.position.set(-4, 3, -2);
    scene.add(fill);
    scene.add(new THREE.AmbientLight(0x444466, 0.5));

    var ground = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 30),
      new THREE.MeshStandardMaterial({
        color: 0x0a0a0f,
        metalness: 0.2,
        roughness: 0.9,
      }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 2;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI / 2 - 0.1;
    controls.target.set(0, 0.5, 0);

    clock = new THREE.Clock();

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        camera.position.set(4, 2, 6);
        controls.target.set(0, 0.5, 0);
      });
    }

    if (wireframeBtn) {
      wireframeBtn.addEventListener("click", function () {
        wireframeMode = !wireframeMode;
        if (model) setWireframe(model, wireframeMode);
      });
    }

    if (selectEl) {
      selectEl.addEventListener("change", function () {
        var id = this.value;
        if (id) selectModel(id);
      });
    }

    fetchModelsThenStart();
    animate();

    setTimeout(onResize, 0);
    window.addEventListener("resize", onResize);
  }

  function fetchModelsThenStart() {
    // Add timeout to prevent infinite loading
    var fetchTimeout = setTimeout(function () {
      console.warn("Models fetch timeout - using fallback");
      modelsData.models = getDefaultModels();
      modelsData.glb_assets = { m4: "" };
      populateSelect();
      loadFallbackModel();
    }, 5000); // 5 second timeout

    fetch("data/models.json")
      .then(function (r) {
        clearTimeout(fetchTimeout);
        return r.json();
      })
      .then(function (data) {
        modelsData.models = data.models || [];
        modelsData.glb_assets = data.glb_assets || {};

        // Ensure m4 has a value - prefer local, fallback to CDN
        if (!modelsData.glb_assets.m4) {
          modelsData.glb_assets.m4 = "";
        }

        populateSelect();
        var params = new URLSearchParams(window.location.search);
        var preferId = params.get("model");
        if (
          preferId &&
          modelsData.models.some(function (m) {
            return m.id === preferId;
          })
        ) {
          selectEl.value = preferId;
          selectModel(preferId);
        } else if (modelsData.models.length) {
          selectEl.value = modelsData.models[0].id;
          selectModel(modelsData.models[0].id);
        }
      })
      .catch(function (err) {
        clearTimeout(fetchTimeout);
        console.error("Fetch error:", err);
        modelsData.models = getDefaultModels();
        modelsData.glb_assets = { m4: "" };

        if (selectEl)
          selectEl.innerHTML =
            '<option value="">Models (offline mode)</option>';
        populateSelect();
        if (modelsData.models.length) {
          selectEl.value = modelsData.models[0].id;
          selectModel(modelsData.models[0].id);
        }
      });
  }

  function getDefaultModels() {
    // Fallback models if fetch fails
    return [
      {
        id: "3-series",
        model_name: "BMW 3 Series Sedan",
        category: "Sedan",
        specs: { acceleration: "5.8 s", top_speed: "250 km/h" }
      },
      {
        id: "5-series",
        model_name: "BMW 5 Series Sedan",
        category: "Sedan",
        specs: { acceleration: "5.4 s", top_speed: "250 km/h" }
      },
      {
        id: "x5",
        model_name: "BMW X5",
        category: "SUV",
        specs: { acceleration: "4.3 s", top_speed: "250 km/h" }
      }
    ];
  }

  function populateSelect() {
    if (!selectEl) return;
    selectEl.innerHTML = "";
    modelsData.models.forEach(function (m) {
      var opt = document.createElement("option");
      opt.value = m.id;
      opt.textContent = m.model_name || m.id;
      selectEl.appendChild(opt);
    });
  }

  function selectModel(id) {
    currentModelId = id;
    var m = modelsData.models.find(function (x) {
      return x.id === id;
    });
    if (!m) return;

    if (nameEl) nameEl.textContent = m.model_name || m.id;
    if (categoryEl) categoryEl.textContent = m.category || "";
    if (badgeEl) badgeEl.classList.remove("d-none");

    fillSpecsPanel(m);

    var glbKey =
      m.model_3d && modelsData.glb_assets[m.model_3d] ? m.model_3d : "m4";
    var url = modelsData.glb_assets[glbKey];
    if (url) {
      // Add a timeout to prevent infinite loading - show fallback if model takes too long
      var loadTimeout = setTimeout(function() {
        console.warn("Model loading timeout - showing fallback");
        loadFallbackModel();
      }, 8000); // 8 second timeout
      
      // Store timeout so we can clear it if model loads successfully
      window.modelLoadTimeout = loadTimeout;
      loadModel(url);
    }
  }

  function fillSpecsPanel(m) {
    if (!specsPanel || !specsInner) return;
    specsInner.innerHTML = "";
    var specs = Object.assign({}, m.specs || {});
    if (m.power) specs.power = m.power;
    if (m.torque) specs.torque = m.torque;
    if (m.engine) specs.engine = m.engine;
    if (Object.keys(specs).length === 0) {
      specsPanel.classList.add("d-none");
      return;
    }
    var order = [
      "acceleration",
      "top_speed",
      "power",
      "torque",
      "engine",
      "fuel_type",
      "transmission",
      "range_km",
      "battery_capacity",
      "charging_dc",
      "length",
      "width",
      "height",
      "wheelbase",
      "kerb_weight",
      "seating",
      "boot_capacity",
      "drive_type",
      "fuel_tank",
      "fuel_consumption",
    ];
    var shown = {};
    order.forEach(function (key) {
      if (!m.specs[key] || shown[key]) return;
      shown[key] = true;
      var label = key.replace(/_/g, " ");
      var div = document.createElement("div");
      div.className = "col-6 col-md-4 col-lg-3";
      div.innerHTML =
        '<div class="spec-card p-3"><span class="spec-label d-block small text-secondary text-uppercase">' +
        label +
        '</span><span class="spec-value">' +
        specs[key] +
        "</span></div>";
      specsInner.appendChild(div);
    });
    Object.keys(specs).forEach(function (key) {
      if (!shown[key]) {
        var label = key.replace(/_/g, " ");
        var div = document.createElement("div");
        div.className = "col-6 col-md-4 col-lg-3";
        div.innerHTML =
          '<div class="spec-card p-3"><span class="spec-label d-block small text-secondary text-uppercase">' +
          label +
          '</span><span class="spec-value">' +
          specs[key] +
          "</span></div>";
        specsInner.appendChild(div);
      }
    });
    specsPanel.classList.remove("d-none");
  }

  function setWireframe(obj, enable) {
    obj.traverse(function (child) {
      if (child.isMesh && child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach(function (m) {
            m.wireframe = enable;
          });
        } else {
          child.material.wireframe = enable;
        }
      }
    });
  }

  function loadModel(url) {
    if (loadingEl) {
      loadingEl.classList.remove("hidden");
      loadingEl.style.display = "flex";
      loadingEl.innerHTML =
        '<div class="text-center"><div class="spinner-border text-light mb-3" role="status"></div><p class="mb-0">Loading 3D model…</p></div>';
    }
    if (controlsEl) controlsEl.classList.add("d-none");

    if (model && model.parent) {
      scene.remove(model);
      if (mixer) mixer.stopAllAction();
      model = null;
      mixer = null;
    }

    var loader = new GLTFLoader();
    loader.load(
      url,
      function (gltf) {
        // Clear the timeout since model loaded successfully
        if (window.modelLoadTimeout) {
          clearTimeout(window.modelLoadTimeout);
          window.modelLoadTimeout = null;
        }
        
        model = gltf.scene;
        model.traverse(function (child) {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        model.scale.setScalar(1.2);
        model.position.y = 0;
        scene.add(model);
        if (gltf.animations && gltf.animations.length) {
          mixer = new THREE.AnimationMixer(model);
          mixer.clipAction(gltf.animations[0]).play();
        }
        if (loadingEl) {
          loadingEl.classList.add("hidden");
          loadingEl.style.display = "none";
          loadingEl.setAttribute("aria-hidden", "true");
        }
        if (controlsEl) {
          controlsEl.classList.remove("d-none");
          controlsEl.setAttribute("aria-hidden", "false");
        }
      },
      undefined,
      function (err) {
        console.error("3D model load failed:", err, "URL:", url);
        console.log("Loading fallback test cube...");
        
        // Fallback: Create a simple test cube if model fails to load
        loadFallbackModel();
      },
    );
  }

  function loadFallbackModel() {
    // Create a simple test cube as fallback
    var geometry = new THREE.BoxGeometry(2, 2, 2);
    var material = new THREE.MeshStandardMaterial({
      color: 0x0066b1,
      metalness: 0.3,
      roughness: 0.5,
    });
    model = new THREE.Mesh(geometry, material);
    model.castShadow = true;
    model.receiveShadow = true;
    scene.add(model);

    if (loadingEl) {
      loadingEl.classList.remove("hidden");
      loadingEl.style.display = "flex";
      loadingEl.innerHTML =
        '<div class="text-center py-5"><p class="text-secondary mb-3">Test mode: Showing fallback cube</p><p class="small text-secondary">To use a real BMW model, place a GLB file at:<br><code style="word-break: break-all;">assets/models/bmw_m4_competition_m_package.glb</code></p><a href="models.html" class="btn btn-primary btn-sm mt-3">View Models</a></div>';
      loadingEl.style.display = "flex";
    }
    if (controlsEl) {
      controlsEl.classList.remove("d-none");
      controlsEl.setAttribute("aria-hidden", "false");
    }

  function onResize() {
    var wrap = canvas.parentElement;
    var width = wrap.clientWidth || 800;
    var height = Math.max(wrap.clientHeight, 500);
    canvas.width = width;
    canvas.height = height;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  function animate() {
    requestAnimationFrame(animate);
    var delta = clock.getDelta();
    if (mixer) mixer.update(delta);
    controls.update();
    renderer.render(scene, camera);
  }

  init();
})();
