"use client";

import type React from "react";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { ProjectApiItem } from "@/types/api";
import { createProjectBookPageTexture } from "./project-book-textures";

interface UseProjectBookSceneOptions {
  mountRef: React.RefObject<HTMLDivElement | null>;
  projects: ProjectApiItem[];
  currentPage: number;
  zoomRef: React.RefObject<number>;
  panRef: React.RefObject<{ x: number; y: number }>;
  updateZoom: (updater: number | ((prev: number) => number)) => void;
}

export function useProjectBookScene({
  mountRef,
  projects,
  currentPage,
  zoomRef,
  panRef,
  updateZoom,
}: UseProjectBookSceneOptions) {
  const pagesMeshRef = useRef<THREE.Object3D[]>([]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
    camera.position.set(0, 1.8 / zoomRef.current, 4.2 / zoomRef.current);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1.6));
    const dirLight = new THREE.DirectionalLight(0xfff8e7, 1.8);
    dirLight.position.set(3, 5, 4);
    dirLight.castShadow = true;
    scene.add(dirLight);
    const leftFillLight = new THREE.DirectionalLight(0xffffff, 1.5);
    leftFillLight.position.set(-3, 4, 3);
    scene.add(leftFillLight);
    const fillLight = new THREE.DirectionalLight(0x90b0ff, 0.8);
    fillLight.position.set(0, 3, -2);
    scene.add(fillLight);

    const bookGroup = new THREE.Group();
    scene.add(bookGroup);

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 10),
      new THREE.ShadowMaterial({ opacity: 0.15 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.05;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    const spine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 2.2, 16, 1, true, -Math.PI / 2, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.2 })
    );
    spine.rotation.x = Math.PI / 2;
    spine.rotation.z = Math.PI / 2;
    bookGroup.add(spine);

    const coverWidth = 1.6;
    const coverHeight = 2.2;
    const coverDepth = 0.04;
    const coverOuterMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.1 });
    const coverInnerMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    const coverMat = [coverOuterMat, coverOuterMat, coverInnerMat, coverOuterMat, coverOuterMat, coverOuterMat];

    const leftCover = new THREE.Mesh(new THREE.BoxGeometry(coverWidth, coverDepth, coverHeight), coverMat);
    leftCover.position.set(-coverWidth / 2 - 0.05, -coverDepth / 2, 0);
    leftCover.castShadow = true;
    leftCover.receiveShadow = true;
    bookGroup.add(leftCover);

    const rightCover = new THREE.Mesh(new THREE.BoxGeometry(coverWidth, coverDepth, coverHeight), coverMat);
    rightCover.position.set(coverWidth / 2 + 0.05, -coverDepth / 2, 0);
    rightCover.castShadow = true;
    rightCover.receiveShadow = true;
    bookGroup.add(rightCover);

    const pagesList: THREE.Object3D[] = [];
    const pageGeo = new THREE.BoxGeometry(coverWidth - 0.05, 0.008, coverHeight - 0.05);

    const coverTex = createProjectBookPageTexture("Cover", "", true);
    const coverBackTex = createProjectBookPageTexture("Daftar Karya", "Buku portofolio & kumpulan proyek terpilih.", false);
    const darkEdge = () => new THREE.MeshStandardMaterial({ color: 0x0f172a });
    const coverPageMesh = new THREE.Mesh(pageGeo, [
      darkEdge(), darkEdge(),
      new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.3 }),
      new THREE.MeshStandardMaterial({ map: coverBackTex, roughness: 0.5 }),
      darkEdge(), darkEdge(),
    ]);
    coverPageMesh.geometry.translate((coverWidth - 0.05) / 2, 0, 0);
    coverPageMesh.position.set(0.04, 0.02, 0);
    bookGroup.add(coverPageMesh);
    pagesList.push(coverPageMesh);

    const whiteEdge = () => new THREE.MeshStandardMaterial({ color: 0xffffff });
    projects.forEach((proj, i) => {
      const pageTex = createProjectBookPageTexture(proj.title, proj.description || "");
      const nextProj = projects[i + 1];
      const backDesc = nextProj ? `Halaman Berikutnya: ${nextProj.title}` : "Akhir dari buku kenangan.";
      const pageBackTex = createProjectBookPageTexture(proj.title + " (Catatan)", proj.description || backDesc);
      const pMesh = new THREE.Mesh(pageGeo, [
        whiteEdge(), whiteEdge(),
        new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ map: pageBackTex, roughness: 0.5 }),
        whiteEdge(), whiteEdge(),
      ]);
      pMesh.geometry.translate((coverWidth - 0.05) / 2, 0, 0);
      pMesh.position.set(0.04, 0.015 - i * 0.001, 0);
      bookGroup.add(pMesh);
      pagesList.push(pMesh);
    });

    pagesMeshRef.current = pagesList;

    let animationFrameId = 0;
    let targetRotationY = 0;
    let targetRotationX = 0.35;

    const onPointerMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      targetRotationY = x * 0.25;
      targetRotationX = 0.35 - y * 0.15;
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
      bookGroup.rotation.y += (targetRotationY - bookGroup.rotation.y) * 0.05;
      bookGroup.rotation.x += (targetRotationX - bookGroup.rotation.x) * 0.05;
      bookGroup.position.x += (panRef.current.x - bookGroup.position.x) * 0.14;
      bookGroup.position.y += (panRef.current.y - bookGroup.position.y) * 0.14;
      camera.position.y += (1.8 / zoomRef.current - camera.position.y) * 0.12;
      camera.position.z += (4.2 / zoomRef.current - camera.position.z) * 0.12;
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      camera.aspect = container.clientWidth / (container.clientHeight || 450);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight || 450);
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
  }, [projects, updateZoom, mountRef, zoomRef, panRef]);

  useEffect(() => {
    pagesMeshRef.current.forEach((mesh, index) => {
      const isFlipped = index < currentPage;
      const targetAngle = isFlipped ? -Math.PI + 0.08 * (index * 0.05) : 0;
      const startTime = performance.now();
      const initialAngle = mesh.rotation.z;
      const duration = 650;

      const flipStep = (now: number) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        mesh.rotation.z = initialAngle + (targetAngle - initialAngle) * ease;
        if (progress < 1) requestAnimationFrame(flipStep);
      };
      requestAnimationFrame(flipStep);
    });
  }, [currentPage]);
}
