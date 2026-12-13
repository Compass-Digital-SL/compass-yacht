// Entry used to build assets/vendor/three.custom.min.js (tree-shaken three.js r187).
// Rebuild: npx esbuild tools/three-entry.js --bundle --minify --format=esm --outfile=assets/vendor/three.custom.min.js
export {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BufferGeometry, Float32BufferAttribute,
  MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, CylinderGeometry,
  SphereGeometry, TorusGeometry, BoxGeometry, ExtrudeGeometry, TubeGeometry, Shape, Vector2, Vector3,
  CatmullRomCurve3, HemisphereLight, DirectionalLight, PMREMGenerator, Color, MathUtils,
  ACESFilmicToneMapping, SRGBColorSpace, PCFSoftShadowMap, DoubleSide, FrontSide, BackSide,
  CanvasTexture, TextureLoader, RepeatWrapping, MeshBasicMaterial, Points, PointsMaterial,
  Sprite, SpriteMaterial, PointLight, AdditiveBlending, Object3D
} from 'three';
export { Water } from 'three/examples/jsm/objects/Water.js';
export { Sky } from 'three/examples/jsm/objects/Sky.js';
