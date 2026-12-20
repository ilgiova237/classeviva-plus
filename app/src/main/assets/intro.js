// Splash in 1080 × 1920 design coordinates, ordered back to front.
const introWaves = [
  {"start":0,"offset":318.4,"color":"#e8463c","points":[[-160,1815.6],[-106.2,1824.6],[-52.3,1849.2],[1.5,1882.6],[55.4,1915.7],[109.2,1939.6],[163.1,1947.6],[216.9,1937.6],[270.8,1912.3],[324.6,1878.6],[378.5,1845.8],[432.3,1822.7],[486.2,1815.7],[540,1826.7],[593.8,1852.7],[647.7,1886.6],[701.5,1919.1],[755.4,1941.4],[809.2,1947.3],[863.1,1935.3],[916.9,1908.7],[970.8,1874.6],[1024.6,1842.5],[1078.5,1821],[1132.3,1816.1],[1186.2,1829],[1240,1856.3],[1240,2240],[-160,2240]]},
  {"start":1,"offset":660.8,"color":"#d72a22","points":[[-160,1532.7],[-106.2,1575.8],[-52.3,1611.3],[1.5,1631.8],[55.4,1633],[109.2,1614.7],[163.1,1580.6],[216.9,1538],[270.8,1495.6],[324.6,1462.3],[378.5,1444.9],[432.3,1447.3],[486.2,1468.7],[540,1504.8],[593.8,1548.1],[647.7,1589.5],[701.5,1620.5],[755.4,1634.5],[809.2,1628.7],[863.1,1604.2],[916.9,1566.3],[970.8,1522.6],[1024.6,1482.5],[1078.5,1454.1],[1132.3,1443.5],[1186.2,1452.7],[1240,1480],[1240,2240],[-160,2240]]},
  {"start":1,"offset":1003.2,"color":"#c40a11","points":[[-160,1254.2],[-106.2,1253.7],[-52.3,1243.8],[1.5,1226.3],[55.4,1203.9],[109.2,1180.4],[163.1,1159.5],[216.9,1144.8],[270.8,1138.6],[324.6,1141.9],[378.5,1154.2],[432.3,1173.5],[486.2,1196.6],[540,1219.8],[593.8,1239.1],[647.7,1251.6],[701.5,1255],[755.4,1249],[809.2,1234.3],[863.1,1213.5],[916.9,1190],[970.8,1167.6],[1024.6,1150],[1078.5,1140],[1132.3,1139.4],[1186.2,1148.1],[1240,1164.9],[1240,2240],[-160,2240]]},
  {"start":2,"offset":1345.6,"color":"#ad0309","points":[[-160,866.7],[-106.2,853],[-52.3,839.4],[1.5,827.8],[55.4,819.8],[109.2,816.3],[163.1,817.8],[216.9,824.2],[270.8,834.6],[324.6,847.6],[378.5,861.5],[432.3,874.5],[486.2,884.8],[540,891.1],[593.8,892.5],[647.7,888.9],[701.5,880.7],[755.4,869.1],[809.2,855.5],[863.1,841.7],[916.9,829.7],[970.8,820.9],[1024.6,816.5],[1078.5,817.2],[1132.3,822.8],[1186.2,832.5],[1240,845.2],[1240,2240],[-160,2240]]},
  {"start":3,"offset":1688,"color":"#b00000","points":[[-160,441],[-106.2,432.3],[-52.3,432.3],[1.5,441],[55.4,457.4],[109.2,479.8],[163.1,505.7],[216.9,532.2],[270.8,556.6],[324.6,576.1],[378.5,588.7],[432.3,592.8],[486.2,588.2],[540,575.2],[593.8,555.4],[647.7,530.8],[701.5,504.2],[755.4,478.4],[809.2,456.3],[863.1,440.3],[916.9,432.1],[970.8,432.5],[1024.6,441.7],[1078.5,458.5],[1132.3,481.2],[1186.2,507.2],[1240,533.7],[1240,2240],[-160,2240]]},
  {"start":4,"offset":2030.4,"color":"#990408","points":[[-160,112.7],[-106.2,136.1],[-52.3,162.6],[1.5,189.7],[55.4,215],[109.2,236.1],[163.1,251.2],[216.9,258.8],[270.8,258.2],[324.6,249.6],[378.5,233.6],[432.3,211.8],[486.2,186.2],[540,159],[593.8,132.8],[647.7,109.9],[701.5,92.6],[755.4,82.2],[809.2,79.8],[863.1,85.7],[916.9,99.2],[970.8,119.1],[1024.6,143.7],[1078.5,170.6],[1132.3,197.4],[1186.2,221.7],[1240,241.2],[1240,2240],[-160,2240]]},
  {"start":4,"offset":2372.8,"color":"#c00511","points":[[-160,-144.3],[-106.2,-135.8],[-52.3,-130.2],[1.5,-127.8],[55.4,-129],[109.2,-133.6],[163.1,-141.2],[216.9,-151.3],[270.8,-163],[324.6,-175.5],[378.5,-187.8],[432.3,-199],[486.2,-208],[540,-214.4],[593.8,-217.5],[647.7,-217.2],[701.5,-213.4],[755.4,-206.4],[809.2,-196.9],[863.1,-185.4],[916.9,-173],[970.8,-160.6],[1024.6,-149.1],[1078.5,-139.5],[1132.3,-132.4],[1186.2,-128.5],[1240,-128],[1240,2240],[-160,2240]]}
];

// All channels share the same temporal Bézier. Solve x(t) for elapsed time.
function introEase(x) {
  if (x <= 0 || x >= 1) return x <= 0 ? 0 : 1;
  let lo = 0, hi = 1;
  const cubic = (t, a, b) =>
    3 * t * (1 - t) * ((1 - t) * a + t * b) + t ** 3;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (cubic(mid, 0.215, 0.355) < x) lo = mid;
    else hi = mid;
  }
  return cubic((lo + hi) / 2, 0.61, 1);
}

function introFrame(ctx, logo, frame) {
  const progress = (start, duration) => introEase((frame - start) / duration);
  ctx.clearRect(0, 0, 1080, 1920);
  if (frame < 35) {
    for (const wave of introWaves) {
      const y = wave.offset * (1 - progress(wave.start, 27));
      ctx.globalAlpha = 0.8 * progress(wave.start, 4);
      ctx.fillStyle = wave.color;
      ctx.beginPath();
      for (const [px, py] of wave.points) ctx.lineTo(px, py + y);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.globalAlpha = progress(9, 26);
  ctx.fillStyle = "#b00000";
  ctx.fillRect(0, 0, 1080, 1920);
  const reveal = progress(39, 18);
  logo.style.opacity = String(reveal);
  logo.style.transform = "translateY(" + (1 - reveal) * ctx.canvas.clientHeight / 80 +
    "px) scale(" + (0.93 + 0.07 * reveal) + ")";
}

function playIntro(node) {
  const canvas = node.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return node.remove();
  const logo = node.querySelector("b");
  let handle, last = -1, start;
  const close = () => {
    cancelAnimationFrame(handle);
    document.removeEventListener("pointerdown", close);
    document.removeEventListener("keydown", close);
    node.remove();
  };
  function tick(now) {
    if (start === undefined) start = now;
    const frame = Math.floor((now - start) * 30 / 1000);
    if (frame >= 81) return close();
    const ratio = Math.min(devicePixelRatio, 3);
    const w = Math.round(canvas.clientWidth * ratio);
    const h = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      ctx.setTransform(w / 1080, 0, 0, h / 1920, 0, 0);
      last = -1;
    }
    if (frame !== last && (last < 57 || frame <= 57)) {
      introFrame(ctx, logo, frame);
      last = frame;
    }
    handle = requestAnimationFrame(tick);
  }
  document.addEventListener("pointerdown", close);
  document.addEventListener("keydown", close);
  handle = requestAnimationFrame(tick);
}
