import * as THREE from "three";
import type { ProjectImage } from "@/types/api";

function drawBlueprintGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  strokeStyle: string
) {
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = 1;
  const gridSize = 32;
  for (let x = 0; x < width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

export function createMonoTexture(
  pageIndex: number,
  images: ProjectImage[],
  projectTitle: string,
  totalPages: number
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1440;
  const ctx = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);

  if (pageIndex === 0) {
    ctx.fillStyle = "#f8f9fa";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawBlueprintGrid(ctx, canvas.width, canvas.height, "rgba(59, 130, 246, 0.18)");

    ctx.fillStyle = "#2563eb";
    ctx.font = "bold 20px 'Courier New', monospace";
    ctx.textAlign = "left";
    ctx.fillText("paper mono", 70, 70);
    ctx.fillStyle = "#64748b";
    ctx.font = "16px 'Courier New', monospace";
    ctx.fillText("color = 0;", 70, 105);
    ctx.fillText("glyphname = eight;", 70, 130);
    ctx.fillText("layers = (", 70, 155);

    ctx.textAlign = "right";
    ctx.fillStyle = "#2563eb";
    ctx.font = "bold 20px 'Courier New', monospace";
    ctx.fillText("numbers", canvas.width - 70, 70);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "15px 'Courier New', monospace";
    ctx.fillText("width = 606;", canvas.width - 70, 105);
    ctx.fillText("layerId = 742FEEFA-C05E-41A8", canvas.width - 70, 130);

    const cx = canvas.width / 2;
    const cy = 680;
    const rTop = 220;
    const rBottom = 260;

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy - 200, rTop, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy + 240, rBottom, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(100, 116, 139, 0.4)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 320, cy - 200);
    ctx.lineTo(cx + 320, cy - 200);
    ctx.moveTo(cx - 350, cy + 240);
    ctx.lineTo(cx + 350, cy + 240);
    ctx.moveTo(cx, cy - 480);
    ctx.lineTo(cx, cy + 560);
    ctx.stroke();

    const drawDiamond = (x: number, y: number, color = "#3b82f6") => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = color;
      ctx.fillRect(-8, -8, 16, 16);
      ctx.restore();
    };

    const drawHandle = (x1: number, y1: number, x2: number, y2: number) => {
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#94a3b8";
      ctx.beginPath();
      ctx.arc(x2, y2, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };

    drawDiamond(cx, cy - 200 - rTop);
    drawDiamond(cx, cy - 200 + rTop);
    drawDiamond(cx - rTop, cy - 200);
    drawDiamond(cx + rTop, cy - 200);
    drawHandle(cx - rTop, cy - 200, cx - rTop, cy - 310);
    drawHandle(cx + rTop, cy - 200, cx + rTop, cy - 310);

    drawDiamond(cx, cy + 240 - rBottom);
    drawDiamond(cx, cy + 240 + rBottom);
    drawDiamond(cx - rBottom, cy + 240);
    drawDiamond(cx + rBottom, cy + 240);
    drawHandle(cx - rBottom, cy + 240, cx - rBottom, cy + 120);
    drawHandle(cx + rBottom, cy + 240, cx + rBottom, cy + 120);

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(cx - 40, cy + 10, 16, 16);
    ctx.fillRect(cx + 24, cy + 10, 16, 16);

    ctx.fillStyle = "#64748b";
    ctx.font = "bold 20px 'Courier New', monospace";
    ctx.textAlign = "left";
    ctx.fillText("by paper.design", 70, 1370);
    ctx.textAlign = "right";
    ctx.fillText("for the love of design", canvas.width - 70, 1370);

    ctx.fillStyle = "#93c5fd";
    ctx.font = "26px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText("|- z * a * * * * -|", cx, 1220);
    ctx.fillText("• | - * a a a a * z - |", cx, 1260);
    ctx.fillText("|- z a a a a a a * -|", cx, 1300);
    texture.needsUpdate = true;
    return texture;
  }

  ctx.fillStyle = "#fcfdfd";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawBlueprintGrid(ctx, canvas.width, canvas.height, "rgba(59, 130, 246, 0.12)");

  const currentImg = images[pageIndex - 1];
  ctx.fillStyle = "#2563eb";
  ctx.font = "bold 22px 'Courier New', monospace";
  ctx.textAlign = "left";
  ctx.fillText(`0${pageIndex} // ARCHIVE SPECIMEN`, 65, 80);

  ctx.fillStyle = "#64748b";
  ctx.textAlign = "right";
  ctx.fillText(`SPEC.${pageIndex} • ${projectTitle.substring(0, 20)}`, canvas.width - 65, 80);

  ctx.fillStyle = "#0f172a";
  ctx.font = "900 110px 'Plus Jakarta Sans', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("M O N O", 65, 210);

  const frameX = 65;
  const frameY = 260;
  const frameW = canvas.width - 130;
  const frameH = 750;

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
        ctx.fillStyle = "#2563eb";
        ctx.fillRect(frameX + 24, frameY + 24, 250, 48);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 22px 'Courier New', monospace";
        ctx.fillText("★ BANNER UTAMA", frameX + 44, frameY + 56);
      }
      texture.needsUpdate = true;
    };
  }

  ctx.fillStyle = "#0f172a";
  ctx.font = "900 78px 'Plus Jakarta Sans', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("P A P E R", 65, 1100);

  ctx.fillStyle = "#475569";
  ctx.font = "18px 'Courier New', monospace";
  ctx.fillText("Dokumentasi karya rekayasa perangkat lunak dan arsitektur UI/UX", 65, 1150);
  ctx.fillText(`ID: ${currentImg?.id || "specimen-" + pageIndex} • Geser sentuh jari untuk buka lembar`, 65, 1185);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "18px 'Courier New', monospace";
  ctx.textAlign = "left";
  ctx.fillText("FIQRI ACHMADA // RESEARCH ARCHIVE", 65, 1370);
  ctx.textAlign = "right";
  ctx.fillText(`PAGE 0${pageIndex} OF 0${totalPages - 1}`, canvas.width - 65, 1370);

  texture.needsUpdate = true;
  return texture;
}
