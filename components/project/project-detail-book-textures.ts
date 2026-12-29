import * as THREE from "three";
import type { ProjectApiItem, ProjectImage } from "@/types/api";

export function createMemoryPageTexture(
  type: "cover" | "intro" | "photo",
  project: ProjectApiItem,
  images: ProjectImage[],
  data?: { index: number }
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1440;
  const ctx = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);

  if (type === "cover") {
    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 14;
    ctx.strokeRect(50, 50, canvas.width - 100, canvas.height - 100);
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 4;
    ctx.strokeRect(75, 75, canvas.width - 150, canvas.height - 150);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 38px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✦ PROJECT MEMORY BOOK ✦", canvas.width / 2, 340);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 64px 'Plus Jakarta Sans', sans-serif";
    const titleText = project.title.length > 25 ? project.title.substring(0, 24) + "..." : project.title;
    ctx.fillText(titleText, canvas.width / 2, 480);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "32px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("BUKU KENANGAN & DOKUMENTASI", canvas.width / 2, 600);
    ctx.fillText(`${images.length} Media & Tangkapan Layar`, canvas.width / 2, 660);

    ctx.beginPath();
    ctx.arc(canvas.width / 2, 900, 140, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(251, 191, 36, 0.1)";
    ctx.fill();
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 28px 'Courier New', monospace";
    ctx.fillText("FIQRI ACHMADA", canvas.width / 2, 890);
    ctx.fillText("OFFICIAL ARCHIVES", canvas.width / 2, 930);

    ctx.fillStyle = "#f59e0b";
    ctx.font = "italic 30px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Buka halaman berikutnya →", canvas.width / 2, 1280);
    texture.needsUpdate = true;
    return texture;
  }

  if (type === "intro") {
    ctx.fillStyle = "#fdfdfd";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 4;
    ctx.strokeRect(50, 50, canvas.width - 100, canvas.height - 100);

    ctx.fillStyle = "#6366f1";
    ctx.font = "bold 28px 'Courier New', monospace";
    ctx.textAlign = "left";
    ctx.fillText("OVERVIEW // TENTANG PROYEK", 90, 140);

    ctx.fillStyle = "#0f172a";
    ctx.font = "900 58px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(project.title.substring(0, 22), 90, 230);

    ctx.fillStyle = "#334155";
    ctx.font = "32px 'Plus Jakarta Sans', sans-serif";
    const descWords = (project.description || "Dokumentasi karya dan rekayasa perangkat lunak.").split(" ");
    let line = "";
    let y = 350;
    for (let i = 0; i < descWords.length; i++) {
      const testLine = line + descWords[i] + " ";
      if (ctx.measureText(testLine).width > canvas.width - 180 && i > 0) {
        ctx.fillText(line, 90, y);
        line = descWords[i] + " ";
        y += 52;
        if (y > 900) break;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, 90, y);

    ctx.fillStyle = "#e0e7ff";
    ctx.roundRect(90, 1020, canvas.width - 180, 250, [16]);
    ctx.fill();

    ctx.fillStyle = "#4338ca";
    ctx.font = "bold 32px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("✦ REKAM JEJAK PORTOFOLIO", 130, 1100);

    ctx.fillStyle = "#3730a3";
    ctx.font = "26px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Balik lembaran berikutnya untuk melihat seluruh foto karya.", 130, 1160);
    texture.needsUpdate = true;
    return texture;
  }

  ctx.fillStyle = "#fafafa";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 4;
  ctx.strokeRect(50, 50, canvas.width - 100, canvas.height - 100);

  const imgIdx = data?.index || 0;
  const currentImg = images[imgIdx];

  ctx.fillStyle = "#6366f1";
  ctx.font = "bold 26px 'Courier New', monospace";
  ctx.textAlign = "left";
  ctx.fillText(`FOTO #${imgIdx + 1} // DOKUMENTASI`, 90, 130);

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 52px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(project.title.substring(0, 24), 90, 210);

  const frameX = 90;
  const frameY = 270;
  const frameW = canvas.width - 180;
  const frameH = 760;

  ctx.fillStyle = "#e2e8f0";
  ctx.roundRect(frameX, frameY, frameW, frameH, [16]);
  ctx.fill();

  if (currentImg?.imageUrl) {
    const imgObj = new window.Image();
    imgObj.crossOrigin = "anonymous";
    imgObj.src = currentImg.imageUrl;
    imgObj.onload = () => {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(frameX, frameY, frameW, frameH, [16]);
      ctx.clip();
      ctx.drawImage(imgObj, frameX, frameY, frameW, frameH);
      ctx.restore();

      if (currentImg?.isBanner) {
        ctx.fillStyle = "#4f46e5";
        ctx.fillRect(frameX + 24, frameY + 24, 260, 50);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 24px 'Courier New', monospace";
        ctx.fillText("★ BANNER UTAMA", frameX + 44, frameY + 58);
      }
      texture.needsUpdate = true;
    };
  }

  ctx.fillStyle = "#475569";
  ctx.font = "26px 'Courier New', monospace";
  ctx.fillText(`Tangkapan Layar & Dokumentasi Karya #${imgIdx + 1}`, 90, 1140);
  ctx.fillText(`ID: ${currentImg?.id || "img-" + (imgIdx + 1)}`, 90, 1190);

  ctx.fillStyle = "#6366f1";
  ctx.font = "bold 24px 'Courier New', monospace";
  ctx.fillText("FIQRI ACHMADA ARCHIVES", 90, 1340);

  ctx.textAlign = "right";
  ctx.fillStyle = "#94a3b8";
  ctx.fillText(`HALAMAN 0${imgIdx + 2}`, canvas.width - 90, 1340);

  texture.needsUpdate = true;
  return texture;
}
