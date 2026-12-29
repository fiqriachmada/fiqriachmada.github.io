import * as THREE from "three";

export function createProjectBookPageTexture(
  title: string,
  subtitle: string,
  isCover = false
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1400;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = isCover ? "#0f172a" : "#fbfbfb";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (isCover) {
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 14;
    ctx.strokeRect(60, 60, canvas.width - 120, canvas.height - 120);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 4;
    ctx.strokeRect(90, 90, canvas.width - 180, canvas.height - 180);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 44px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✦ YEARBOOK PORTFOLIO ✦", canvas.width / 2, 380);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 82px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("PROJECTS", canvas.width / 2, 580);
    ctx.fillText("CHRONICLE", canvas.width / 2, 690);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "34px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("BUKU KENANGAN KARYA & PROYEK", canvas.width / 2, 850);
    ctx.fillText("Fiqri Achmada Portfolio", canvas.width / 2, 920);

    ctx.fillStyle = "#f59e0b";
    ctx.font = "italic 32px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Buka halaman berikutnya →", canvas.width / 2, 1200);
  } else {
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);

    ctx.fillStyle = "#64748b";
    ctx.font = "bold 28px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("PORTFOLIO CASE STUDY", 80, 120);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 54px 'Plus Jakarta Sans', sans-serif";
    const maxTitleWidth = canvas.width - 160;
    ctx.fillText((title || "Project").substring(0, 26), 80, 220);

    ctx.fillStyle = "#f1f5f9";
    if (ctx.roundRect) {
      ctx.roundRect(80, 280, canvas.width - 160, 650, [20]);
    } else {
      ctx.fillRect(80, 280, canvas.width - 160, 650);
    }
    ctx.fill();

    ctx.fillStyle = "#64748b";
    ctx.font = "italic 32px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("📷 Showcase Proyek", canvas.width / 2, 620);

    ctx.fillStyle = "#334155";
    ctx.font = "32px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "left";

    const descWords = (
      subtitle || "Karya dan portofolio pengembangan aplikasi web."
    ).split(" ");
    let line = "";
    let y = 1010;
    for (let i = 0; i < descWords.length; i++) {
      const testLine = line + descWords[i] + " ";
      if (ctx.measureText(testLine).width > maxTitleWidth && i > 0) {
        ctx.fillText(line, 80, y);
        line = descWords[i] + " ";
        y += 48;
        if (y > 1220) break;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, 80, y);

    ctx.fillStyle = "#0284c7";
    ctx.font = "bold 28px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("FIQRI ACHMADA ARCHIVES", 80, 1320);
  }

  return new THREE.CanvasTexture(canvas);
}
