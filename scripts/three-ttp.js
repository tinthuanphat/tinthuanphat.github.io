// Gói three.js (giấy phép MIT) dùng cho app/phoi-canh.html, chỉ gồm phần cần dùng. Tạo lại:
//   npm i three@0.188.0 esbuild && npx esbuild scripts/three-ttp.js --bundle --minify --format=esm --outfile=app/thu-vien/three-ttp.min.js
export {WebGLRenderer,Scene,PerspectiveCamera,Color,Vector2,Vector3,Group,Mesh,BufferGeometry,BufferAttribute,PlaneGeometry,BoxGeometry,CylinderGeometry,SphereGeometry,TorusGeometry,CircleGeometry,RingGeometry,TubeGeometry,CatmullRomCurve3,ExtrudeGeometry,Shape,ShapeGeometry,InstancedMesh,Matrix4,MeshStandardMaterial,MeshPhysicalMaterial,MeshBasicMaterial,CanvasTexture,RepeatWrapping,SRGBColorSpace,DirectionalLight,PointLight,SpotLight,HemisphereLight,AmbientLight,RectAreaLight,PMREMGenerator,WebGLCubeRenderTarget,CubeCamera,HalfFloatType,ACESFilmicToneMapping,AgXToneMapping,NeutralToneMapping,PCFSoftShadowMap,PCFShadowMap,DoubleSide,BackSide,FrontSide,Box3,Quaternion,Euler,MathUtils} from 'three';
export {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
export {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export {Reflector} from 'three/examples/jsm/objects/Reflector.js';
