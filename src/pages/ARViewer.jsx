import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import * as THREE from "three";
import { ARButton } from "three/examples/jsm/webxr/ARButton.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const ARViewer = () => {
  const location = useLocation();
  const modelPath = new URLSearchParams(location.search).get("model");

  useEffect(() => {
    let container = document.createElement("div");
    document.body.appendChild(container);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      70,
      window.innerWidth / window.innerHeight,
      0.01,
      20
    );
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.xr.enabled = true;
    container.appendChild(renderer.domElement);

    document.body.appendChild(ARButton.createButton(renderer));

    const light = new THREE.HemisphereLight(0xffffff, 0xbbbbff, 1);
    scene.add(light);

    const loader = new GLTFLoader();
    loader.load(
      modelPath,
      (gltf) => {
        const model = gltf.scene;
        model.scale.set(0.5, 0.5, 0.5);
        model.position.set(0, 0, -1);
        scene.add(model);
      },
      undefined,
      (error) => console.error("Error loading model:", error)
    );

    renderer.setAnimationLoop(() => {
      renderer.render(scene, camera);
    });

    return () => {
      document.body.removeChild(container);
    };
  }, [modelPath]);

  return (
    <div className="flex items-center justify-center h-screen bg-black text-white">
      <p>Loading AR Viewer...</p>
    </div>
  );
};

export default ARViewer;
