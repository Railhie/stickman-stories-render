import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const root = process.cwd();
const frames = [60,165,330,450,540,645,735,855,960,1065,1160,1275,1400,1540,1660,1750];
const only = process.argv.slice(2).map(Number);
const serveUrl = await bundle({ entryPoint: path.join(root,"src/index.ts"), publicDir: path.join(root,"assets") });
const composition = await selectComposition({ serveUrl, id: "Cone" });
for (let i=0;i<frames.length;i++){
  if (only.length && !only.includes(i+1)) continue;
  await renderStill({ composition, serveUrl, frame: frames[i], scale: 0.5,
    output: path.join(root,`out/qa-v3match/scene-${i+1}.png`), chromiumOptions:{gl:"swangle"} });
  console.log("scene",i+1,"frame",frames[i]);
}
console.log("DONE");
