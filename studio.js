import * as THREE from 'three';

// Presentation only: no changes to plans, room dimensions or source geometry.
export function initStudio({ viewer, ui }) {
  const smartButton = document.getElementById('btn-smart-walls');
  const resetButton = document.getElementById('btn-reset-scene');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 900px)');
  const state = {
    enabled: true,
    active: false,
    group: null,
    materials: [],
    // Both negative half-spaces must match: above sill AND near the camera.
    heightPlane: new THREE.Plane(new THREE.Vector3(0, -1, 0), 1.25),
    frontPlane: new THREE.Plane(new THREE.Vector3(0, 0, -1), 0),
    direction: new THREE.Vector3(),
    update
  };
  viewer.studio = state;
  viewer.renderer.localClippingEnabled = true;

  // Large matte backdrop, soft key/fill, and a subtle contact pool.
  viewer.scene.environmentIntensity = .42;
  viewer.renderer.toneMappingExposure = 1.02;
  const lights = viewer.scene.children.filter(object => object.isLight);
  const hemisphere = lights.find(light => light.isHemisphereLight);
  if (hemisphere) {
    hemisphere.color.set('#fff8eb');
    hemisphere.groundColor.set('#c9c7b8');
    hemisphere.intensity = .95;
  }
  viewer.sun.color.set('#fff5e5');
  viewer.sun.intensity = 2.25;
  viewer.sun.position.set(-12, 24, 10);
  viewer.sun.shadow.radius = 4;
  viewer.sun.shadow.bias = -.0002;
  viewer.sun.shadow.normalBias = .025;
  // PCF filtering supports radius; keep one shadow-casting light on phones too.
  viewer.renderer.shadowMap.type = THREE.PCFShadowMap;
  viewer.sun.shadow.mapSize.set(mobile.matches ? 1024 : 2048, mobile.matches ? 1024 : 2048);
  if (viewer.sun.shadow.map) {
    viewer.sun.shadow.map.dispose();
    viewer.sun.shadow.map = null;
  }
  const fill = lights.find(light => light.isDirectionalLight && light !== viewer.sun);
  if (fill) {
    fill.color.set('#e7efff');
    fill.intensity = .7;
  }
  const floor = viewer.scene.children.find(object => object.isMesh && object.material?.isShadowMaterial);
  if (floor) {
    floor.material.dispose();
    floor.position.y = -.4;
    floor.material = new THREE.MeshStandardMaterial({ color: '#eeece3', roughness: 1, metalness: 0 });
  }
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(128, 128, 20, 128, 128, 128);
  gradient.addColorStop(0, 'rgba(71,65,47,.16)');
  gradient.addColorStop(.55, 'rgba(71,65,47,.07)');
  gradient.addColorStop(1, 'rgba(71,65,47,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 256);
  viewer.stage.material.map?.dispose();
  viewer.stage.material.map = new THREE.CanvasTexture(canvas);
  viewer.stage.material.map.colorSpace = THREE.SRGBColorSpace;
  viewer.stage.material.needsUpdate = true;
  viewer.stage.position.y = -.36;

  function trimPlanBacking() {
    const plan = viewer.unitGroup.children.find(object => object.geometry?.type === 'PlaneGeometry' && object.material?.map?.image?.getContext);
    if (!plan) return;
    const source = plan.material.map.image;
    const trimmed = document.createElement('canvas');
    const mask = document.createElement('canvas');
    trimmed.width = mask.width = source.width;
    trimmed.height = mask.height = source.height;
    const paint = trimmed.getContext('2d');
    const cut = mask.getContext('2d');
    const [width, depth] = viewer.unit.size;
    function trace(polygon) {
      polygon.forEach(([x, y], index) => {
        const px = x / width * source.width, py = y / depth * source.height;
        if (index) cut.lineTo(px, py); else cut.moveTo(px, py);
      });
      cut.closePath();
    }
    for (const shape of viewer.unit.footprint) {
      cut.beginPath();
      trace(shape.outer);
      if (shape.inner?.length) trace(shape.inner);
      for (const hole of shape.holes || []) trace(hole);
      cut.fill('evenodd');
    }
    paint.drawImage(source, 0, 0);
    paint.globalCompositeOperation = 'destination-in';
    paint.drawImage(mask, 0, 0);
    plan.material.map.image = trimmed;
    plan.material.map.needsUpdate = true;
  }

  function bindUnit() {
    trimPlanBacking();
    const slab = viewer.unitGroup.children[0];
    if (slab?.material?.isMeshStandardMaterial) {
      slab.material.color.set('#b7b1a1');
      slab.material.roughness = .95;
    }
    state.group = viewer.wallsGroup;
    state.materials = [];
    state.active = null; // force shader state for newly created materials
    state.group?.traverse(object => {
      if (!object.material) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) {
        if (state.materials.includes(material)) continue;
        state.materials.push(material);
        if (material.isMeshStandardMaterial && !material.isMeshPhysicalMaterial) {
          material.color.set('#e7e2d6');
          material.roughness = .88;
        }
        if (material.isLineBasicMaterial) {
          material.color.set('#8c8879');
          material.opacity = .22;
        }
      }
    });
    // Keep the wall cap slightly brighter than the vertical plaster faces.
    const wall = state.group?.children.find(object => Array.isArray(object.material));
    if (wall) wall.material[0].color.set('#faf7ef');
    update();
  }

  function update() {
    const active = state.enabled && viewer.mode === 'iso' && !viewer.options.fullWalls;
    if (active !== state.active) {
      state.active = active;
      for (const material of state.materials) {
        material.clippingPlanes = active ? [state.heightPlane, state.frontPlane] : null;
        material.clipIntersection = true;
        material.clipShadows = true;
        material.needsUpdate = true;
      }
    }
    if (!active || !state.group) return;
    // Restore actual wall height before selectively clipping the near half.
    state.group.scale.y = 1;
    state.direction.set(viewer.camera.position.x, 0, viewer.camera.position.z);
    if (state.direction.lengthSq() < .0001) return;
    state.direction.normalize();
    state.frontPlane.normal.copy(state.direction).negate();
    state.frontPlane.constant = 0;
  }

  function syncButton() {
    smartButton.classList.toggle('on', state.enabled);
    smartButton.setAttribute('aria-pressed', String(state.enabled));
    smartButton.title = state.enabled
      ? 'الجدران القريبة تنخفض تلقائيًا في المنظور؛ العرض الكامل يتجاوز هذا الوضع'
      : 'تفعيل خفض الجدران القريبة تلقائيًا حسب زاوية الكاميرا';
  }
  smartButton.addEventListener('click', () => {
    state.enabled = !state.enabled;
    syncButton();
    update();
    if (!state.enabled) {
      if (reducedMotion.matches) viewer.wallsGroup.scale.y = viewer._targetWallScale();
      else viewer._tweenWalls(viewer._targetWallScale(), 500);
    }
  });
  resetButton.addEventListener('click', () => {
    viewer.stopTour(false);
    clearTimeout(viewer._idleTimer);
    viewer.tweens.list.length = 0;
    viewer.controls.enabled = true;
    viewer.selectRoom(null);
    viewer._setHover(null);
    ui._setSheet(false);
    viewer.resize();
    viewer.setMode('iso', { animate: !reducedMotion.matches });
    ui.showToast('رجعنا لعرض الوحدة كاملة');
  });
  viewer.on('unit', bindUnit);
  viewer.on('mode', update);
  syncButton();
  bindUnit();
}
