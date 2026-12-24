import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {dequantize} from '@gltf-transform/functions';import {MeshoptDecoder} from 'meshoptimizer';import fs from 'fs';
await MeshoptDecoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const D='x_fitout-assets-1.2.0/package/models/';fs.mkdirSync('/tmp/w/as/tex',{recursive:true});
for(const f of fs.readdirSync(D)){if(/-lite/.test(f)||!/^(plant|decor\.vase|light|wall|floor|timber|art|fabric)/.test(f))continue;const n=f.slice(0,-3);const b=Buffer.from(fs.readFileSync(D+f,'utf8').match(/"([^"]+)"/)[1],'base64');const d=await io.readBinary(b);
await d.transform(dequantize());for(const e of d.getRoot().listExtensionsUsed())if(/meshopt|quantiz/i.test(e.extensionName))e.dispose();
if(/^(wall|floor|timber|fabric)/.test(n)){const m=d.getRoot().listMaterials()[0];for(const [k,t] of [['c',m.getBaseColorTexture()],['n',m.getNormalTexture()],['r',m.getMetallicRoughnessTexture()]])if(t){fs.writeFileSync(`/tmp/w/as/tex/${n}.${k}.webp`,t.getImage());if(k=='c')console.log(n,t.getSize(),[...m.getBaseColorFactor()].slice(0,3).join())}}
else{await io.write('/tmp/w/as/'+n+'.glb',d);console.log(n,'glb')}}
const H='x_pmndrs-assets-1.7.0/package/hdri/';for(const f of ['forest','park','sky','dawn','lobby','apartment']){const s=fs.readFileSync(H+f+'.exr.js','utf8');fs.writeFileSync('/tmp/w/as/'+f+'.exr',Buffer.from(s.match(/base64,([^'"`]+)/)[1],'base64'))}
