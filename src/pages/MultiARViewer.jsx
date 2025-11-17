import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { ARButton } from "three/examples/jsm/webxr/ARButton";

export default function MultiARViewer() {
  const containerRef = useRef();
  const [selectedModel, setSelectedModel] = useState("alex_ikea");

  useEffect(() => {
    let scene, camera, renderer, controller, reticle;
    const models = {};
    const loader = new GLTFLoader();

    // Create scene, camera, and renderer
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.01, 20);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.xr.enabled = true;
    containerRef.current.appendChild(renderer.domElement);

    // Lighting
    const light = new THREE.HemisphereLight(0xffffff, 0xbbbbff, 1);
    scene.add(light);

    // Reticle (AR placement indicator)
    reticle = new THREE.Mesh(
      new THREE.RingGeometry(0.1, 0.15, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x00ff00 })
    );
    reticle.matrixAutoUpdate = false;
    reticle.visible = false;
    scene.add(reticle);

    // Load your two models
    const modelFiles = {
      alex_ikea: "/models/alex_ikea.glb",
      gaming_chair: "/models/gaming_chair.glb",
    };

    for (const [key, path] of Object.entries(modelFiles)) {
      loader.load(
        path,
        (gltf) => {
          const model = gltf.scene;
          model.visible = false;
          model.scale.set(1, 1, 1);
          models[key] = model;
          scene.add(model);
        },
        undefined,
        (error) => console.error("Error loading model:", key, error)
      );
    }

    // Controller: tap to place selected model
    controller = renderer.xr.getController(0);
    controller.addEventListener("select", () => {
      if (reticle.visible && models[selectedModel]) {
        const newModel = models[selectedModel].clone();
        newModel.visible = true;
        newModel.position.setFromMatrixPosition(reticle.matrix);
        newModel.scale.set(1, 1, 1);
        scene.add(newModel);
      }
    });
    scene.add(controller);

    // Add AR Button
    const sessionInit = { requiredFeatures: ["hit-test"] };
    document.body.appendChild(ARButton.createButton(renderer, sessionInit));

    // Hit test setup
    let hitTestSource = null;
    let hitTestSourceRequested = false;

    renderer.setAnimationLoop((timestamp, frame) => {
      if (frame) {
        const referenceSpace = renderer.xr.getReferenceSpace();
        const session = renderer.xr.getSession();

        if (!hitTestSourceRequested) {
          session.requestReferenceSpace("viewer").then((refSpace) => {
            session.requestHitTestSource({ space: refSpace }).then((source) => {
              hitTestSource = source;
            });
          });
          session.addEventListener("end", () => {
            hitTestSourceRequested = false;
            hitTestSource = null;
          });
          hitTestSourceRequested = true;
        }

        if (hitTestSource) {
          const hitTestResults = frame.getHitTestResults(hitTestSource);
          if (hitTestResults.length > 0) {
            const hit = hitTestResults[0];
            const pose = hit.getPose(referenceSpace);
            reticle.visible = true;
            reticle.matrix.fromArray(pose.transform.matrix);
          } else {
            reticle.visible = false;
          }
        }
      }
      renderer.render(scene, camera);
    });

    return () => renderer.dispose();
  }, [selectedModel]);

  return (
    <div ref={containerRef} className="w-full h-screen relative">
      {/* Model selector UI */}
      <div className="absolute bottom-5 left-1/2 transform -translate-x-1/2 flex space-x-4 bg-white bg-opacity-80 px-4 py-2 rounded-xl shadow">
        <button
          className={`px-4 py-2 rounded ${selectedModel === "alex_ikea" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
          onClick={() => setSelectedModel("alex_ikea")}
        >
          Alex IKEA
        </button>
        <button
          className={`px-4 py-2 rounded ${selectedModel === "gaming_chair" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
          onClick={() => setSelectedModel("gaming_chair")}
        >
          Gaming Chair
        </button>
      </div>
    </div>
  );
}
