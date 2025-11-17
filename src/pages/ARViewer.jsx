import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { ARButton } from "three/examples/jsm/webxr/ARButton.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const ARViewer = () => {
  const containerRef = useRef(null);

  useEffect(() => {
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
    containerRef.current.appendChild(renderer.domElement);

    // Add AR Button
    document.body.appendChild(
      ARButton.createButton(renderer, { requiredFeatures: ["hit-test"] })
    );

    const light = new THREE.HemisphereLight(0xffffff, 0xbbbbff, 1);
    scene.add(light);

    // Load Model
    const loader = new GLTFLoader();
    let model;
    loader.load("/models/alex_ikea.glb", (gltf) => {
      model = gltf.scene;
      model.visible = false;
      model.scale.set(0.5, 0.5, 0.5);
      scene.add(model);
    });

    // Reticle (surface indicator)
    const reticle = new THREE.Mesh(
      new THREE.RingGeometry(0.08, 0.1, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x00ff00 })
    );
    reticle.matrixAutoUpdate = false;
    reticle.visible = false;
    scene.add(reticle);

    // Hit-test setup
    let hitTestSource = null;
    let hitTestSourceRequested = false;

    // Controller for tap interaction
    const controller = renderer.xr.getController(0);
    controller.addEventListener("select", () => {
      if (reticle.visible && model) {
        model.position.setFromMatrixPosition(reticle.matrix);
        model.visible = true;
      }
    });
    scene.add(controller);

    // --- Touch gesture support ---
    let lastTouchDist = null;
    let lastTouchAngle = null;

    function getTouchDistance(touches) {
      const dx = touches[0].pageX - touches[1].pageX;
      const dy = touches[0].pageY - touches[1].pageY;
      return Math.sqrt(dx * dx + dy * dy);
    }

    function getTouchAngle(touches) {
      const dx = touches[1].pageX - touches[0].pageX;
      const dy = touches[1].pageY - touches[0].pageY;
      return Math.atan2(dy, dx);
    }

    renderer.domElement.addEventListener("touchmove", (e) => {
      if (!model || e.touches.length < 2) return;

      const dist = getTouchDistance(e.touches);
      const angle = getTouchAngle(e.touches);

      if (lastTouchDist) {
        const scaleChange = dist / lastTouchDist;
        model.scale.multiplyScalar(scaleChange);
      }

      if (lastTouchAngle) {
        const angleChange = angle - lastTouchAngle;
        model.rotation.y += angleChange;
      }

      lastTouchDist = dist;
      lastTouchAngle = angle;
    });

    renderer.domElement.addEventListener("touchend", () => {
      lastTouchDist = null;
      lastTouchAngle = null;
    });

    // Animation loop
    renderer.setAnimationLoop((timestamp, frame) => {
      if (frame) {
        const referenceSpace = renderer.xr.getReferenceSpace();
        const session = renderer.xr.getSession();

        if (!hitTestSourceRequested) {
          session.requestReferenceSpace("viewer").then((space) => {
            session.requestHitTestSource({ space }).then((source) => {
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

    // Clean up
    return () => {
      renderer.dispose();
      containerRef.current.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={containerRef} className="w-full h-screen" />;
};

export default ARViewer;
