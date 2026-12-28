import * as THREE from 'three';

export function createWorld(scene) {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1800, 1800),
    new THREE.MeshStandardMaterial({ color: 0x536a48, roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.12;
  ground.receiveShadow = true;
  scene.add(ground);

  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(15, 1800),
    new THREE.MeshStandardMaterial({ color: 0x30343a, roughness: 0.94 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.y = -0.07;
  road.receiveShadow = true;
  scene.add(road);

  const dashMat = new THREE.MeshStandardMaterial({ color: 0xe8e0c4 });
  const dashes = [];
  for (let i = 0; i !== 100; i++) {
    const z = -890 + i * 18;
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 7), dashMat);
    dash.position.set(0, 0.01, z);
    scene.add(dash);
    dashes.push(dash);
  }

  const edgeMat = new THREE.MeshStandardMaterial({ color: 0xf2f0e8 });
  for (const x of [-7.25, 7.25]) {
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.025, 1800), edgeMat);
    edge.position.set(x, 0.01, 0);
    scene.add(edge);
  }

  const treeMat = new THREE.MeshStandardMaterial({ color: 0x31543a, roughness: 1 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x59432f, roughness: 1 });
  const trees = [];
  for (let i = 0; i !== 220; i++) {
    const side = Math.floor(Math.random() * 2) === 0 ? -1 : 1;
    const z = -850 + Math.random() * 1700;
    const x = side * (16 + Math.random() * 105);
    const h = 4 + Math.random() * 7;

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, h * 0.45, 7), trunkMat);
    trunk.position.set(x, h * 0.225, z);
    trunk.castShadow = true;
    scene.add(trunk);

    const crown = new THREE.Mesh(new THREE.ConeGeometry(1.5 + Math.random() * 1.8, h * 0.72, 7), treeMat);
    crown.position.set(x, h * 0.78, z);
    crown.castShadow = true;
    scene.add(crown);
    trees.push({ trunk, crown });
  }

  return {
    update(position) {
      if (Math.abs(position.z) > 500) {
        const shift = Math.trunc(position.z / 500) * 500;
        position.z -= shift;
        road.position.z -= shift;
        ground.position.z -= shift;
        for (const dash of dashes) dash.position.z -= shift;
        for (const tree of trees) {
          tree.trunk.position.z -= shift;
          tree.crown.position.z -= shift;
        }
      }
    }
  };
}
