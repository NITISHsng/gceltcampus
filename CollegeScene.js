import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { 
    createEnvironment, 
    createGate, createBoundaryWalls, createStars 
} from './CampusProps.js';
import { createOfficeBuilding } from './OfficeProps.js';
import { createBoysHostel } from './HostelProps.js';
import { createBuilding } from './CollegeProps.js';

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
