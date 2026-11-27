import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

function createPreviewMannequin() {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({
    color: 0xb7c4c8,
    roughness: 0.58,
    metalness: 0.08
  });
  const jointMaterial = new THREE.MeshStandardMaterial({ color: 0x82969d, roughness: 0.7 });

  const capsule = (radius: number, length: number, position: [number, number, number], materialOverride = material) => {
    const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 6, 12), materialOverride);
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const sphere = (radius: number, position: [number, number, number]) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 18), material);
    mesh.position.set(...position);
    mesh.castShadow = true;
    group.add(mesh);
  };
  const limb = (a: THREE.Vector3, b: THREE.Vector3, radius: number) => {
    const direction = new THREE.Vector3().subVectors(b, a);
    const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, Math.max(0.01, direction.length() - radius * 2), 5, 10), material);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    mesh.castShadow = true;
    group.add(mesh);
    sphereAtJoint(a, radius * 0.88);
    sphereAtJoint(b, radius * 0.88);
    return mesh;
  };
  const sphereAtJoint = (p: THREE.Vector3, r: number) => {
    const joint = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), jointMaterial);
    joint.position.copy(p);
    group.add(joint);
  };

  capsule(0.34, 0.72, [0, 0.18, 0]);
  capsule(0.25, 0.38, [0, 0.78, 0]);
  sphere(0.19, [0, 1.28, 0]);
  const shoulderL = new THREE.Vector3(-0.34, 0.82, 0);
  const elbowL = new THREE.Vector3(-0.63, 0.25, 0.015);
  const wristL = new THREE.Vector3(-0.72, -0.3, 0.02);
  const shoulderR = new THREE.Vector3(0.34, 0.82, 0);
  const elbowR = new THREE.Vector3(0.63, 0.25, 0.015);
  const wristR = new THREE.Vector3(0.72, -0.3, 0.02);
  limb(shoulderL, elbowL, 0.105); limb(elbowL, wristL, 0.082);
  limb(shoulderR, elbowR, 0.105); limb(elbowR, wristR, 0.082);
  const hipL = new THREE.Vector3(-0.18, -0.35, 0);
  const kneeL = new THREE.Vector3(-0.22, -1.02, 0.02);
  const ankleL = new THREE.Vector3(-0.22, -1.68, 0.02);
  const hipR = new THREE.Vector3(0.18, -0.35, 0);
  const kneeR = new THREE.Vector3(0.22, -1.02, 0.02);
  const ankleR = new THREE.Vector3(0.22, -1.68, 0.02);
  limb(hipL, kneeL, 0.145); limb(kneeL, ankleL, 0.105);
  limb(hipR, kneeR, 0.145); limb(kneeR, ankleR, 0.105);
  capsule(0.11, 0.22, [-0.22, -1.78, 0.12]);
  capsule(0.11, 0.22, [0.22, -1.78, 0.12]);
  return group;
}

export default function AnatomyViewer() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("INITIALIZING VIEWPORT");

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setStatus("WEBGL UNAVAILABLE");
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, host.clientWidth / host.clientHeight, 0.1, 100);
    camera.position.set(0, 0.05, 6.8);

    scene.add(new THREE.HemisphereLight(0xdcecff, 0x28343a, 2.1));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
    keyLight.position.set(3, 5, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x65c6bf, 1.6);
    rimLight.position.set(-4, 1, -3);
    scene.add(rimLight);

    const grid = new THREE.GridHelper(8, 32, 0x294044, 0x1a292e);
    grid.position.y = -2.02;
    const gridMaterials = Array.isArray(grid.material) ? grid.material : [grid.material];
    gridMaterials.forEach((m) => { m.transparent = true; m.opacity = 0.32; });
    scene.add(grid);

    const modelRoot = new THREE.Group();
    scene.add(modelRoot);
    const fallback = createPreviewMannequin();
    modelRoot.add(fallback);
    setStatus("PREVIEW MANNEQUIN READY");

    const loader = new GLTFLoader();
    loader.load("/models/human.glb", (gltf) => {
      modelRoot.remove(fallback);
      modelRoot.add(gltf.scene);
      const box = new THREE.Box3().setFromObject(gltf.scene);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      gltf.scene.position.sub(center);
      const maxDimension = Math.max(size.x, size.y, size.z);
      if (maxDimension > 0) gltf.scene.scale.setScalar(3.6 / maxDimension);
      setStatus("ANATOMY ASSET LOADED");
    }, undefined, () => {
      setStatus("PREVIEW MANNEQUIN · MODEL ASSET PENDING");
    });

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.2;
    controls.maxDistance = 11;
    controls.target.set(0, -0.12, 0);
    controls.update();

    let frame = 0;
    const render = () => {
      frame = requestAnimationFrame(render);
      controls.update();
      renderer.render(scene, camera);
    };
    render();

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div className="viewer">
      <div className="viewer-topline"><span>3D VIEWPORT</span><span className="viewport-status">{status}</span></div>
      <div className="viewer-canvas" ref={hostRef} />
      <div className="viewer-controls"><span>↻ DRAG TO ROTATE</span><span>＋ / − SCROLL TO ZOOM</span></div>
      <div className="axis-label axis-x">X</div><div className="axis-label axis-y">Y</div>
    </div>
  );
}