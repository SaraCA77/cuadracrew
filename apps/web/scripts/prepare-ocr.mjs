import {createRequire} from "node:module";
import {mkdir,copyFile} from "node:fs/promises";
import {dirname,join} from "node:path";
import {fileURLToPath} from "node:url";
const require=createRequire(import.meta.url);
const out=fileURLToPath(new URL("../public/ocr/",import.meta.url));
await mkdir(out,{recursive:true});
for(const lang of ["spa","eng"]){
 const root=dirname(require.resolve("@tesseract.js-data/"+lang+"/package.json"));
 await copyFile(join(root,"4.0.0_best_int",lang+".traineddata.gz"),join(out,lang+".traineddata.gz"));
}
