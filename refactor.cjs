const fs = require('fs');

const origCollege = fs.readFileSync('CollegeScene.js', 'utf8');

const startIndex = origCollege.indexOf('  createGate() {');
const endIndex = origCollege.lastIndexOf('}');
let fns = origCollege.substring(startIndex, endIndex);

// Add export function
fns = fns.replace(/^  ([a-zA-Z0-9_]+)\((.*?)\)\s*\{/gm, 'export function $1($2) {');

// The functions that use scene:
// createGate, createBoundaryWalls, createOfficeBuilding, createEnvironment, createHorizontalRoad
// createRoad, createTiledArea, createCourtyardPatches, createLamppost, createBoysHostel
// createBuilding, createTrees, createSimpleGate, createStars

const sceneFns = [
    'createGate', 'createBoundaryWalls', 'createOfficeBuilding', 'createEnvironment',
    'createHorizontalRoad', 'createRoad', 'createTiledArea', 'createCourtyardPatches',
    'createLamppost', 'createBoysHostel', 'createBuilding', 'createTrees',
    'createSimpleGate', 'createStars'
];

// Update definitions to accept scene
sceneFns.forEach(fn => {
    fns = fns.replace(new RegExp(`export function ${fn}\\((.*?)\\)`, 'g'), (match, args) => {
        if (args.trim() === '') return `export function ${fn}(scene)`;
        return `export function ${fn}(scene, ${args})`;
    });
});

// Update assets
fns = fns.replace(/export function createGate\(scene\)/, 'export function createGate(scene, assets)');
fns = fns.replace(/export function createBoundaryWalls\(scene\)/, 'export function createBoundaryWalls(scene, assets)');

// Update this.scene.add to scene.add
fns = fns.replace(/this\.scene\./g, 'scene.');
// Update this.assets to assets
fns = fns.replace(/this\.assets/g, 'assets');
// Update this. calls to normal calls
fns = fns.replace(/this\./g, '');

// Now we need to update the CALLS to the sceneFns to pass `scene` as the first argument.
sceneFns.forEach(fn => {
    // Look for fn(...) and add scene
    fns = fns.replace(new RegExp(`${fn}\\((.*?)\\)`, 'g'), (match, args) => {
        if (match.startsWith('export')) return match; // skip definitions
        if (args.trim() === '') return `${fn}(scene)`;
        return `${fn}(scene, ${args})`;
    });
});

// For assets passing
fns = fns.replace(/createGate\(scene\)/, 'createGate(scene, assets)');
fns = fns.replace(/createBoundaryWalls\(scene\)/, 'createBoundaryWalls(scene, assets)');

fs.appendFileSync('CampusProps.js', '\n' + fns);

const newCollege = `import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { 
    createEnvironment, createBuilding, createOfficeBuilding, createBoysHostel, 
    createGate, createBoundaryWalls, createStars 
} from './CampusProps.js';

export class CollegeScene {
  constructor(scene) {
    this.scene = scene;
    this.textureLoader = new THREE.TextureLoader();
    this.assets = {};
    this.init();
  }

  async init() {
    await this.loadTextures();
    createEnvironment(this.scene);
    createBuilding(this.scene);
    createOfficeBuilding(this.scene);
    createBoysHostel(this.scene);
    createGate(this.scene, this.assets);
    createBoundaryWalls(this.scene, this.assets);
    createStars(this.scene);
  }

  async loadTextures() {
    const load = (path) => new Promise((resolve) => this.textureLoader.load(path, resolve));
    
    // Fallback to basic colors if textures fail to load
    try {
      this.assets.brick = await load('/assets/brick.png');
      this.assets.brick.wrapS = this.assets.brick.wrapT = THREE.RepeatWrapping;
      this.assets.brick.repeat.set(2, 2);

      this.assets.roof = await load('/assets/roof.png');
      this.assets.roof.wrapS = this.assets.roof.wrapT = THREE.RepeatWrapping;
      this.assets.roof.repeat.set(4, 4);

      this.assets.sandstone = await load('/assets/sandstone.png');
      this.assets.sandstone.wrapS = this.assets.sandstone.wrapT = THREE.RepeatWrapping;
    } catch (e) {
      console.warn("Could not load textures, using default materials", e);
    }
  }
}
`;

fs.writeFileSync('CollegeScene.js', newCollege);

console.log('Refactoring complete!');
