// Entry used to build assets/vendor/three.custom.min.js (tree-shaken three.js r187).
// Rebuild: npx esbuild tools/three-entry.js --bundle --minify --format=esm --outfile=assets/vendor/three.custom.min.js
export {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BufferGeometry, Float32BufferAttribute,
  MeshPhysicalMaterial, MeshStandardMaterial, ShadowMaterial, PlaneGeometry, CylinderGeometry,
  SphereGeometry, TorusGeometry, BoxGeometry, ExtrudeGeometry, TubeGeometry, Shape, Vector2, Vector3,
  CatmullRomCurve3, HemisphereLight, DirectionalLight, PMREMGenerator, Color, MathUtils,
  ACESFilmicToneMapping, SRGBColorSpace, PCFSoftShadowMap, DoubleSide
} from 'three';
export { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
