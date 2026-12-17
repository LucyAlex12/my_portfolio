import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

function initializeOmalucyAvatar() {
  const widget = document.getElementById('omalucy-root');
  if (!widget) { window.setTimeout(initializeOmalucyAvatar, 30); return; }
  const stage = widget.querySelector('.oma-avatar-stage');
  const canvas = widget.querySelector('.oma-avatar-canvas');
  const launcher = widget.querySelector('.oma-launch');
  const launcherCanvas = widget.querySelector('.oma-launch-canvas');
  const panel = widget.querySelector('.oma-panel');
  if (!stage || !canvas || !panel) return;

  const asset = (name) => new URL(`assets/omalucy-3d/${name}`, document.baseURI).href;
  const loader = new GLTFLoader();

  // A compact copy of the same character lives in the launcher so people can
  // recognize Omalucy and turn her around before opening the conversation.
  if (launcher && launcherCanvas) {
    const miniScene = new THREE.Scene();
    const miniCamera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    const miniRenderer = new THREE.WebGLRenderer({ canvas:launcherCanvas, alpha:true, antialias:true });
    miniRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    miniRenderer.outputColorSpace = THREE.SRGBColorSpace;
    miniRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    miniRenderer.toneMappingExposure = 1.15;
    miniScene.add(new THREE.HemisphereLight(0xfff5e8, 0x30394e, 2.15));
    const miniKey = new THREE.DirectionalLight(0xffedcf, 3.2);
    miniKey.position.set(-3, 5, 5);
    miniScene.add(miniKey);
    const miniFill = new THREE.DirectionalLight(0x9bb8ff, 1.4);
    miniFill.position.set(3, 2, -3);
    miniScene.add(miniFill);
    let miniAvatar = null;
    let ignoreLauncherClick = false;
    let miniDrag = null;
    let miniFrame = 0;
    function resizeMini() {
      const width = Math.max(1, launcher.clientWidth);
      const height = Math.max(1, launcher.clientHeight);
      miniRenderer.setSize(width, height, false);
      miniCamera.aspect = width / height;
      miniCamera.updateProjectionMatrix();
    }
    resizeMini();
    new ResizeObserver(resizeMini).observe(launcher);
    launcher.addEventListener('click', (event) => {
      if (ignoreLauncherClick) {
        event.preventDefault();
        event.stopImmediatePropagation();
        ignoreLauncherClick = false;
      }
    }, true);
    launcherCanvas.addEventListener('pointerdown', (event) => {
      if (!miniAvatar) return;
      miniDrag = { x:event.clientX, rotation:miniAvatar.rotation.y, moved:false };
      launcherCanvas.setPointerCapture(event.pointerId);
    });
    launcherCanvas.addEventListener('pointermove', (event) => {
      if (!miniDrag || !miniAvatar) return;
      const dx = event.clientX - miniDrag.x;
      if (Math.abs(dx) > 3) miniDrag.moved = true;
      miniAvatar.rotation.y = miniDrag.rotation + dx * 0.012;
    });
    launcherCanvas.addEventListener('pointerup', () => {
      if (miniDrag?.moved) {
        ignoreLauncherClick = true;
        window.setTimeout(() => { ignoreLauncherClick = false; }, 0);
      }
      miniDrag = null;
    });
    launcherCanvas.addEventListener('pointercancel', () => { miniDrag = null; });
    loader.loadAsync(asset('omalucy.glb')).then((model) => {
      miniAvatar = model.scene;
      const bounds = new THREE.Box3().setFromObject(miniAvatar);
      const size = bounds.getSize(new THREE.Vector3());
      const center = bounds.getCenter(new THREE.Vector3());
      const scale = 2.05 / Math.max(size.y, 0.001);
      miniAvatar.scale.setScalar(scale);
      miniAvatar.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
      miniAvatar.rotation.y = 0.18;
      miniScene.add(miniAvatar);
      miniCamera.position.set(0, size.y * scale * 0.51, Math.max(3.1, size.y * scale * 2.25));
      miniCamera.lookAt(0, size.y * scale * 0.5, 0);
      resizeMini();
      function renderMini() {
        miniFrame = 0;
        if (document.hidden) return;
        miniFrame = requestAnimationFrame(renderMini);
        miniRenderer.render(miniScene, miniCamera);
      }
      function visibilityChanged() {
        if (document.hidden && miniFrame) {
          cancelAnimationFrame(miniFrame);
          miniFrame = 0;
        } else if (!document.hidden && !miniFrame) renderMini();
      }
      document.addEventListener('visibilitychange', visibilityChanged);
      renderMini();
    }).catch((error) => console.warn('Omalucy launcher avatar could not load.', error));
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha:true, antialias:true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  scene.add(new THREE.HemisphereLight(0xfff5e8, 0x30394e, 2.15));
  const key = new THREE.DirectionalLight(0xffedcf, 3.2);
  key.position.set(-3, 5, 5);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x9bb8ff, 1.4);
  fill.position.set(3, 2, -3);
  scene.add(fill);

  let avatar = null;
  let mixer = null;
  let activeAction = null;
  let visible = false;
  let frame = 0;
  let resizeObserver;
  const actions = new Map();
  const pendingMotion = { name:'idle' };

  function resize() {
    const width = Math.max(1, stage.clientWidth);
    const height = Math.max(1, stage.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function setActiveButton(name) {
    widget.querySelectorAll('[data-oma-motion]').forEach((button) => {
      const active = button.dataset.omaMotion === name;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function play(name) {
    if (!actions.has(name)) {
      pendingMotion.name = name;
      return;
    }
    const next = actions.get(name);
    if (activeAction && activeAction !== next) activeAction.fadeOut(0.22);
    next.reset();
    next.enabled = true;
    next.setEffectiveWeight(1);
    if (name === 'idle') {
      next.setLoop(THREE.LoopRepeat, Infinity);
      next.clampWhenFinished = false;
    } else {
      next.setLoop(THREE.LoopOnce, 1);
      next.clampWhenFinished = true;
    }
    next.fadeIn(0.22).play();
    activeAction = next;
    pendingMotion.name = name;
    setActiveButton(name);
  }

  function render() {
    frame = 0;
    if (!visible) return;
    frame = requestAnimationFrame(render);
    const delta = Math.min(clock.getDelta(), 0.05);
    mixer?.update(delta);
    renderer.render(scene, camera);
  }
  const clock = new THREE.Clock();

  function setVisible(next) {
    visible = Boolean(next);
    if (visible) {
      resize();
      clock.start();
      if (!frame) frame = requestAnimationFrame(render);
    } else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  window.omalucyAvatar = { play, setVisible };
  widget.querySelectorAll('[data-oma-motion]').forEach((button) => {
    button.addEventListener('click', () => play(button.dataset.omaMotion));
  });
  widget.addEventListener('omalucy:reply', (event) => {
    const message = String(event.detail?.user || '').trim();
    if (/^(hi|hii+|hey|hello|hiya|how far)\b/i.test(message)) play('wave');
  });

  let drag = null;
  canvas.addEventListener('pointerdown', (event) => {
    if (!avatar) return;
    drag = { x:event.clientX, rotation:avatar.rotation.y, moved:false };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!drag || !avatar) return;
    const dx = event.clientX - drag.x;
    if (Math.abs(dx) > 3) drag.moved = true;
    avatar.rotation.y = drag.rotation + dx * 0.012;
  });
  canvas.addEventListener('pointerup', () => {
    if (drag && !drag.moved) play('wave');
    drag = null;
  });
  canvas.addEventListener('pointercancel', () => { drag = null; });

  resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stage);

  Promise.all([
    loader.loadAsync(asset('omalucy.glb')),
    loader.loadAsync(asset('omalucy-wave.glb')),
    loader.loadAsync(asset('omalucy-idle.glb')),
    loader.loadAsync(asset('omalucy-dance.glb'))
  ]).then(([model, wave, idle, dance]) => {
    avatar = model.scene;
    const bounds = new THREE.Box3().setFromObject(avatar);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const scale = 1.8 / Math.max(size.y, 0.001);
    avatar.scale.setScalar(scale);
    avatar.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
    avatar.rotation.y = 0.18;
    scene.add(avatar);

    const height = size.y * scale;
    camera.position.set(0, height * 0.49, Math.max(3.4, height * 2.9));
    camera.lookAt(0, height * 0.48, 0);
    mixer = new THREE.AnimationMixer(avatar);
    [wave, idle, dance].forEach((gltf) => {
      gltf.animations.forEach((clip) => actions.set(clip.name.toLowerCase(), mixer.clipAction(clip)));
    });
    mixer.addEventListener('finished', (event) => {
      if (event.action !== actions.get('idle')) play('idle');
    });
    stage.classList.add('is-loaded');
    play(pendingMotion.name || 'idle');
    if (!panel.hidden) setVisible(true);
  }).catch((error) => {
    console.warn('Omalucy avatar could not load.', error);
    stage.classList.add('is-loaded');
    stage.querySelector('.oma-avatar-fallback')?.removeAttribute('hidden');
    stage.querySelector('.oma-avatar-loading')?.setAttribute('hidden', '');
  });
}

initializeOmalucyAvatar();
