import * as THREE from 'three';

// Prototype vehicle controller. This is intentionally isolated so a wheel/suspension
// physics backend can replace it without rewriting the renderer or world.
export function createVehicle(scene) {
  const visual = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({color:0x315f91,metalness:.72,roughness:.28});
  const glass = new THREE.MeshPhysicalMaterial({color:0x172b38,metalness:.25,roughness:.12,clearcoat:1});
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.0,.58,4.25),paint);
  body.position.y=.72; body.castShadow=true; visual.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.62,.72,1.9),glass);
  cabin.position.set(0,1.32,-.25); cabin.castShadow=true; visual.add(cabin);
  for(const x of [-.95,.95]) for(const z of [-1.35,1.35]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.27,20),new THREE.MeshStandardMaterial({color:0x111317,roughness:.92}));
    wheel.rotation.z=Math.PI/2; wheel.position.set(x,.43,z); wheel.castShadow=true; visual.add(wheel);
  }
  scene.add(visual);
  return {visual, position:new THREE.Vector3(0,0,0), speed:0, heading:0, cameraMode:0};
}
export function stepVehicle(v, c, dt) {
  const acceleration = c.gas ? 17 : 0;
  const braking = c.brake ? 25 : 0;
  v.speed += (acceleration-braking)*dt;
  v.speed *= Math.pow((c.gas||c.brake)? .997 : .982,dt*60);
  v.speed = THREE.MathUtils.clamp(v.speed,-7,54);
  const steer = (c.left?1:0)-(c.right?1:0);
  v.heading += steer * Math.min(Math.abs(v.speed)/18,1) * Math.sign(v.speed||1) * 1.35 * dt;
  v.position.x -= Math.sin(v.heading)*v.speed*dt;
  v.position.z += Math.cos(v.heading)*v.speed*dt;
  v.visual.position.copy(v.position);
  v.visual.rotation.y=v.heading;
}
