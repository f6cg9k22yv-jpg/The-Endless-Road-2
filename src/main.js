import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createVehicle, stepVehicle } from './vehicle.js';
import { createWorld } from './world.js';

const loading = document.querySelector('#loading');
const speedNode = document.querySelector('#speed');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9db8cb);
scene.fog = new THREE.FogExp2(0x9db8cb, 0.0017);

const camera = new THREE.PerspectiveCamera(65, innerWidth/innerHeight, .1, 1400);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdceeff, 0x4c5947, 1.65));
const sun = new THREE.DirectionalLight(0xffedcf, 2.2);
sun.position.set(-45,80,30); sun.castShadow = true;
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-90; sun.shadow.camera.right=90; sun.shadow.camera.top=90; sun.shadow.camera.bottom=-90;
scene.add(sun);

const world = createWorld(scene);
const vehicle = createVehicle(scene);
const gltf = new GLTFLoader();
gltf.load('https://mint.gg/free-3d-models/download/black-car.glb', (asset) => {
  scene.remove(vehicle.visual);
  const model = asset.scene;
  model.scale.setScalar(2.15);
  model.position.copy(vehicle.visual.position);
  model.rotation.y = Math.PI;
  model.traverse(o => { if(o.isMesh){o.castShadow=true;o.receiveShadow=true;} });
  scene.add(model);
  vehicle.visual = model;
}, undefined, (error) => {
  console.warn('External car model could not be loaded; temporary fallback remains active.', error);
});

const input = {gas:false, brake:false, left:false, right:false};
const held = new Set();
addEventListener('keydown', e => {
  held.add(e.key.toLowerCase());
  if(e.key.toLowerCase()==='c') vehicle.cameraMode = (vehicle.cameraMode+1)%2;
});
addEventListener('keyup', e => held.delete(e.key.toLowerCase()));
for (const button of document.querySelectorAll('[data-control]')) {
  const key = button.dataset.control;
  const down = e => {e.preventDefault(); input[key]=true;};
  const up = e => {e.preventDefault(); input[key]=false;};
  button.addEventListener('pointerdown',down);
  button.addEventListener('pointerup',up);
  button.addEventListener('pointercancel',up);
  button.addEventListener('pointerleave',up);
}
let previous = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now-previous)/1000, .033); previous=now;
  const controls = {
    gas: input.gas || held.has('w') || held.has('arrowup'),
    brake: input.brake || held.has('s') || held.has('arrowdown'),
    left: input.left || held.has('a') || held.has('arrowleft'),
    right: input.right || held.has('d') || held.has('arrowright')
  };
  stepVehicle(vehicle, controls, dt);
  world.update(vehicle.position);
  const target = vehicle.position.clone();
  if(vehicle.cameraMode===0) {
    const offset = new THREE.Vector3(0,4.5,-9).applyAxisAngle(new THREE.Vector3(0,1,0),vehicle.heading);
    camera.position.lerp(target.clone().add(offset), 1-Math.exp(-5*dt));
    camera.lookAt(target.x, target.y+1.0, target.z+Math.cos(vehicle.heading)*4);
  } else {
    const offset = new THREE.Vector3(0,1.35,.25).applyAxisAngle(new THREE.Vector3(0,1,0),vehicle.heading);
    camera.position.copy(target).add(offset);
    camera.lookAt(target.x-Math.sin(vehicle.heading)*10, target.y+1.2, target.z+Math.cos(vehicle.heading)*10);
  }
  speedNode.textContent = String(Math.round(Math.abs(vehicle.speed)*3.6)).padStart(3,'0');
  renderer.render(scene,camera);
}
requestAnimationFrame(frame);
setTimeout(()=>{loading.style.opacity='0';setTimeout(()=>loading.remove(),500)},1200);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));});
