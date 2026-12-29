"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { ProjectApiItem, ProjectImage } from "@/types/api";
import { createMemoryPageTexture } from "./project-detail-book-textures";

interface UseProjectDetailBookSceneOptions {
  mountRef: React.RefObject<HTMLDivElement | null>;
  project: ProjectApiItem;
  images: ProjectImage[];
  totalPages: number;
  currentPage: number;
  zoomRef: React.RefObject<number>;
  panRef: React.RefObject<{ x: number; y: number }>;
  updateZoom: (updater: number | ((prev: number) => number)) => void;
}

export function useProjectDetailBookScene({
  mountRef,
  project,
  images,
  totalPages,
  currentPage,
  zoomRef,
  panRef,
  updateZoom,
}: UseProjectDetailBookSceneOptions) {
  const [isMobileView, setIsMobileView] = useState(false);
  const pagesMeshRef = useRef<THREE.Mesh[]>([]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight || 560;
    const mobile = width < 640;
    setIsMobileView(mobile);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(mobile ? 48 : 40, width / height, 0.1, 1000);
    camera.position.set(0, mobile ? 0 : 0.05, (mobile ? 3.4 : 3.9) / zoomRef.current);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1.8));
    const dirLight = new THREE.DirectionalLight(0xfffdf5, 2.2);
    dirLight.position.set(2, 4, 3.5);
    dirLight.castShadow = true;
    scene.add(dirLight);
    const fillLight = new THREE.DirectionalLight(0xdbeafe, 1.0);
    fillLight.position.set(-3, 1, 2);
    scene.add(fillLight);

    const bookGroup = new THREE.Group();
    scene.add(bookGroup);
    bookGroup.position.set(mobile ? -0.75 : 0, 0, 0);

    const pageWidth = 1.48;
    const pageHeight = 2.08;
    const pagesList: THREE.Mesh[] = [];

    for (let i = 0; i < totalPages; i++) {
      const pageGeo = new THREE.PlaneGeometry(pageWidth, pageHeight, 32, 1);
      pageGeo.translate(pageWidth / 2, 0, 0);
      const pageType = i === 0 ? "cover" : i === 1 ? "intro" : "photo";
      const texture = createMemoryPageTexture(pageType, project, images, { index: i - 2 });
      const pageMat = new THREE.MeshStandardMaterial({
        map: texture,
        side: THREE.DoubleSide,
        roughness: 0.5,
        metalness: 0.05,
      });
      const mesh = new THREE.Mesh(pageGeo, pageMat);
      mesh.position.set(0.01, 0, -i * 0.002);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      bookGroup.add(mesh);
      pagesList.push(mesh);
    }

    pagesMeshRef.current = pagesList;

    let animationFrameId = 0;
    let isMobileCurrent = mobile;
    let targetRotY = mobile ? 0 : 0.04;
    let targetRotX = mobile ? 0 : 0.04;

    const onPointerMove = (e: MouseEvent) => {
      if (isMobileCurrent) return;
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      targetRotY = x * 0.12;
      targetRotX = 0.04 - y * 0.06;
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) > 0) {
        e.preventDefault();
        updateZoom((z) => z + (e.deltaY < 0 ? 0.12 : -0.12));
      }
    };

    container.addEventListener("mousemove", onPointerMove);
    container.addEventListener("wheel", onWheel, { passive: false });

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      bookGroup.rotation.y += (targetRotY - bookGroup.rotation.y) * 0.08;
      bookGroup.rotation.x += (targetRotX - bookGroup.rotation.x) * 0.08;
      const baseX = isMobileCurrent ? -0.75 : 0;
      bookGroup.position.x += (baseX + panRef.current.x - bookGroup.position.x) * 0.14;
      bookGroup.position.y += (panRef.current.y - bookGroup.position.y) * 0.14;
      const targetZ = (isMobileCurrent ? 3.4 : 3.9) / zoomRef.current;
      camera.position.z += (targetZ - camera.position.z) * 0.12;
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight || 560;
      const newMobile = newWidth < 640;
      isMobileCurrent = newMobile;
      setIsMobileView(newMobile);
      camera.aspect = newWidth / newHeight;
      camera.fov = newMobile ? 48 : 40;
      camera.position.set(0, newMobile ? 0 : 0.05, (newMobile ? 3.4 : 3.9) / zoomRef.current);
      camera.updateProjectionMatrix();
      bookGroup.position.set(newMobile ? -0.75 : 0, 0, 0);
      renderer.setSize(newWidth, newHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      container.removeEventListener("mousemove", onPointerMove);
      container.removeEventListener("wheel", onWheel);
      renderer.dispose();
      container.innerHTML = "";
    };
  }, [project, images, totalPages, updateZoom, mountRef, zoomRef, panRef]);

  useEffect(() => {
    pagesMeshRef.current.forEach((mesh, index) => {
      const isFlipped = index < currentPage;
      const targetAngle = isFlipped ? -Math.PI + index * 0.025 : 0;
      const startTime = performance.now();
      const initialAngle = mesh.rotation.y;
      const duration = 650;

      const flipStep = (now: number) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        mesh.rotation.y = initialAngle + (targetAngle - initialAngle) * ease;
        const pos = mesh.geometry.attributes.position;
        const flexAmount = Math.sin(progress * Math.PI) * 0.28;
        for (let i = 0; i < pos.count; i++) {
          pos.setZ(i, -Math.sin((pos.getX(i) / 1.48) * Math.PI) * flexAmount);
        }
        pos.needsUpdate = true;
        if (progress < 1) requestAnimationFrame(flipStep);
      };
      requestAnimationFrame(flipStep);
    });
  }, [currentPage]);

  return { isMobileView };
}
