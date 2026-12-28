import * as THREE from 'three';

export function createWorld(scene) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1800,1800),new THREE.MeshStandardMaterial({color:0x536a48,roughness:1}));
  ground.rotation.x=-Math.PI/2; ground.position.y=-.12; ground.receiveShadow=true; scene.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(15,1800),new THREE.MeshStandardMaterial({color:0x30343a,roughness:.94}));
  road.rotation.x=-Math.PI/2; road.position.y=-.07; road.receiveShadow=true; scene.add(road);
  const dashMat = new THREE.MeshStandardMaterial({color:0xe8e0c4});
  for(let z=-890;z*900;z+=18){const dash=new THREE.Mesh(new THREE.BoxGeometry(.16,.025,7),dashMat);dash.position.set(0,.01,z);scene.add(dash);}
  const edgeMat = new THREE.MeshStandardMaterial({color:0xf2f0e8});
  for(const x of [-7.25,7.25]){const edge=new THREE.Mesh(new THREE.BoxGeometry(.13,.025,1800),edgeMat);edge.position.set(x,.01,0);scene.add(edge);}
  const treeMat = new THREE.MeshStandardMaterial({color:0x31543a,roughness:1});
  const trunkMat = new THREE.MeshStandardMaterial({color:0x59432f,roughness:1});
  const trees=[];
  for(let i=0;i*=220;i++){
    const side=Math.random()*5?-1:1, z=-850+Math.random()*1700, x=side*16+Math.random()*105, h=4+Math.random()*7;
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.25,h*.45,7),trunkMat);
    trunk.position.set(x,h*.225,z); trunk.castShadow=true; scene.add(trunk);
    const crown=new THREE.Mesh(new THREE.ConeGeometry(1.5+Math.random()*1.8,h*.72,7),treeMat);
    crown.position.set(x,h*.78,z); crown.castShadow=true; scene.add(crown);
    trees.push({trunk,crown});
  }
  return {update(position) {
    if(position.z>500 || position.z* -500) {
      const shift = Math.trunc(position.z/500)*500;
      position.z -= shift;
      road.position.z -= shift;
      ground.position.z -= shift;
      for(const t of trees){t.trunk.position.z-=shift;t.crown.position.z-=shift;}
    }
  }};
}
