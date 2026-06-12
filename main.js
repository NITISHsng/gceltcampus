import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { CollegeScene } from './CollegeScene';
import gsap from 'gsap';

class App {
  constructor() {
    this.container = document.querySelector('#app');
    
    // Scene setup
    this.scene = new THREE.Scene();
    
    // Camera setup
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      3000
    );
    this.camera.position.set(-60, 20, 135);

    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true
    });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // Raycaster for 3D interactions
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.hoveredObject = null;
    this.interactiveObjects = [];

    // Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.minDistance = 20;
    this.controls.maxDistance = 200;
    this.controls.maxPolarAngle = Math.PI / 2.1; // Limit ground view
    this.controls.target.set(-60, 5, 75); // Initial target: Main Gate

    // Light Setup
    this.setupLights();

    // Initialize College Scene
    this.college = new CollegeScene(this.scene);

    // Event Listeners
    window.addEventListener('resize', () => this.onWindowResize());
    window.addEventListener('mousemove', (e) => this.onMouseMove(e));
    window.addEventListener('click', (e) => this.onClick(e));
    
    // 3D Buttons
    this.buttonGroups = {}; 
    this.create3DButtons();
    
    this.currentLocationId = 'main-gate';
    this.updateButtonVisibility('main-gate');
    
    this.animate();
    
    // Audio setup
    this.clickSound = new Audio('/buttonClickSound.mp3');
    this.clickSound.volume = 0.5;
  }

  setupLights() {
    // Ambient light for general visibility
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(ambientLight);

    // Hemisphere light for natural sky/ground bounce
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
    hemiLight.position.set(0, 50, 0);
    this.scene.add(hemiLight);

    // Directional light for shadows (The Sun)
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(50, 60, 65); // Shifted +25
    dirLight.castShadow = true;
    
    // Shadow resolution
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    
    // Shadow camera bounds
    const d = 50;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.camera.far = 200;

    this.scene.add(dirLight);
    
    // Dedicated Gate Light for clarity
    const gateLight = new THREE.SpotLight(0xffffff, 20);
    gateLight.position.set(-60, 40, 95); // Shifted +25
    gateLight.target.position.set(-60, 10, 73); // Shifted +25
    gateLight.angle = Math.PI / 6;
    gateLight.penumbra = 0.5;
    gateLight.decay = 2;
    gateLight.distance = 100;
    
    this.scene.add(gateLight);
    this.scene.add(gateLight.target);
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    
    // Raycasting for hover effects
    this.checkHover();
    
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  onMouseMove(event) {
    this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  }

  onClick(event) {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    
    // Only intersect with objects in the current location's button group
    const currentGroup = this.buttonGroups[this.currentLocationId];
    if (!currentGroup || !currentGroup.visible) return;

    const intersects = this.raycaster.intersectObjects(currentGroup.children, true);
    
    if (intersects.length > 0) {
      const target = intersects[0].object.parent; 
      if (target && target.userData.config) {
        // Play click sound
        this.clickSound.currentTime = 0;
        this.clickSound.play().catch(e => console.log("Audio playback failed:", e));
        
        this.animateTo(target.userData.config);
      }
    }
  }

  checkHover() {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    
    const currentGroup = this.buttonGroups[this.currentLocationId];
    if (!currentGroup || !currentGroup.visible) {
      document.body.style.cursor = 'default';
      return;
    }

    const intersects = this.raycaster.intersectObjects(currentGroup.children, true);
    
    if (intersects.length > 0) {
      const group = intersects[0].object.parent;
      if (this.hoveredObject !== group) {
        if (this.hoveredObject) this.onHoverExit(this.hoveredObject);
        this.hoveredObject = group;
        this.onHoverEnter(group);
      }
      document.body.style.cursor = 'pointer';
    } else {
      if (this.hoveredObject) {
        this.onHoverExit(this.hoveredObject);
        this.hoveredObject = null;
      }
      document.body.style.cursor = 'default';
    }
  }

  onHoverEnter(group) {
    gsap.to(group.scale, { x: 1.1, y: 1.1, z: 1.1, duration: 0.3 });
  }

  onHoverExit(group) {
    gsap.to(group.scale, { x: 1, y: 1, z: 1, duration: 0.3 });
  }

  create3DButtons() {
    const destinations = {
      'main-gate': { 
        name: 'MAIN GATE',
        cam: [-60, 20, 135], 
        target: [-60, 5, 75],
        path: []
      },
      'college-entrance': { 
        name: 'COLLEGE ENTRANCE',
        cam: [15, 15, 15], // Front view of the 90-deg rotated building
        target: [50, 10, 18],
        path: [[-60, 20, 15]]
      },
      'office-building': { 
        name: 'OFFICE BUILDING',
        cam: [10, 25, -45], 
        target: [10, 10, -84],
        path: [[-60, 20, -45]]
      },
      'hostel-building': { 
        name: 'HOSTEL BUILDING',
        cam: [85, 30, -5], 
        target: [85, 10, -70],
        path: [[-60, 20, -25], [85, 20, -25]]
      },
      'second-gate': { 
        name: 'SECOND GATE',
        cam: [145, 20, 135], 
        target: [145, 5, 75],
        path: [[-60, 20, 60], [130, 20, 60]]
      }
    };

    const anchors = [
      { id: 'main-gate', pos: [-60, 0, 75], rotation: 0, zOffset: 20 },
      { id: 'second-gate', pos: [150, 0, 75], rotation: 0, zOffset: 20 },
      { id: 'college-entrance', pos: [59, 0, 18], rotation: -Math.PI/2, zOffset: 10 }, // Moved closer and shifted right
      { id: 'office-building', pos: [10, 0, -84], rotation: 0, zOffset: 6 },
      { id: 'hostel-building', pos: [85, 0, -70], rotation: 0, zOffset: 30 }
    ];

    anchors.forEach(anchor => {
      const anchorGroup = new THREE.Group();
      anchorGroup.name = `anchor-${anchor.id}`;
      this.buttonGroups[anchor.id] = anchorGroup;
      this.scene.add(anchorGroup);
      anchorGroup.visible = false; // Hide by default

      const otherDestinations = Object.entries(destinations).filter(([key]) => key !== anchor.id);
      
      otherDestinations.forEach(([destKey, config], index) => {
        // Local offsets relative to anchor orientation
        let xLocal, yLocal;
        
        const configWithId = { ...config, id: destKey };
        
        if (anchor.id === 'college-entrance') {
          // Single vertical column on the right side
          xLocal = 18; 
          yLocal = 16 - (index * 3.5); 
        } else {
          // Split layout for other anchors
          const isLeft = index < 2;
          xLocal = isLeft ? -10 : 10;
          yLocal = (index % 2 === 0) ? 10 : 7;
        }

        const zLocal = anchor.zOffset;

        // Transform local coordinates to world based on anchor rotation
        const pos = new THREE.Vector3(xLocal, yLocal, zLocal);
        pos.applyAxisAngle(new THREE.Vector3(0, 1, 0), anchor.rotation);
        pos.add(new THREE.Vector3(...anchor.pos));

        const group = new THREE.Group();
        group.position.copy(pos);
        group.rotation.y = anchor.rotation;
        group.userData.config = configWithId;

        // 1. Text Canvas Texture
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 1024;
        canvas.height = 256;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Border Only
        const radius = 40;
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 12; // Thicker border for smaller size
        ctx.beginPath();
        ctx.moveTo(radius, 0); ctx.lineTo(canvas.width - radius, 0);
        ctx.quadraticCurveTo(canvas.width, 0, canvas.width, radius);
        ctx.lineTo(canvas.width, canvas.height - radius);
        ctx.quadraticCurveTo(canvas.width, canvas.height, canvas.width - radius, canvas.height);
        ctx.lineTo(radius, canvas.height);
        ctx.quadraticCurveTo(0, canvas.height, 0, canvas.height - radius);
        ctx.lineTo(0, radius); ctx.quadraticCurveTo(0, 0, radius, 0);
        ctx.closePath();
        
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 15;
        ctx.stroke();
        
        ctx.fillStyle = '#00ffff';
        ctx.font = 'bold 85px "Orbitron", sans-serif'; // Adjusted font
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowBlur = 20;
        ctx.fillText('↑ ' + config.name, canvas.width/2, canvas.height/2);
        
        const texture = new THREE.CanvasTexture(canvas);
        const textGeo = new THREE.PlaneGeometry(6, 1.5); // Smaller size (8x2 -> 6x1.5)
        const textMat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide });
        const textMesh = new THREE.Mesh(textGeo, textMat);
        
        const hitBoxGeo = new THREE.BoxGeometry(6, 1.5, 0.5);
        const hitBoxMat = new THREE.MeshBasicMaterial({ visible: false });
        const hitBox = new THREE.Mesh(hitBoxGeo, hitBoxMat);

        group.add(textMesh, hitBox);
        anchorGroup.add(group);
      });
    });
  }

  updateButtonVisibility(locationId) {
    Object.keys(this.buttonGroups).forEach(id => {
      this.buttonGroups[id].visible = (id === locationId);
    });
  }

  animateTo(config) {
    this.controls.enabled = false;
    this.updateButtonVisibility(null); // Hide buttons during travel
    
    const tl = gsap.timeline({
      onComplete: () => {
        this.controls.enabled = true;
        this.currentLocationId = config.id;
        this.updateButtonVisibility(config.id);
      }
    });

    const startPos = this.camera.position.clone();
    const targetId = config.id;
    const path = [];

    // --- SMART ROAD PATHING ---
    // Transition from current location to target via the road network
    
    const onBackRoad = (id) => id === 'hostel-building' || id === 'office-building';

    // 1. Exit & Direct Pathing Logic
    if (onBackRoad(this.currentLocationId) && onBackRoad(targetId)) {
        // Direct movement between Office and Hostel along the back road (z=-40)
        path.push([ startPos.x, 25, -40 ]);
        if (targetId === 'hostel-building') path.push([ 85, 25, -40 ]);
        else path.push([ 10, 25, -40 ]);
    } else {
        // Standard pathing via main junctions
        if (onBackRoad(this.currentLocationId)) {
            path.push([ startPos.x, 25, -40 ]);
            path.push([ -60, 25, -40 ]); 
        } else if (this.currentLocationId === 'second-gate') {
            // Exit Second Gate via Right Perimeter Road (x=150) and Front Road (z=70)
            path.push([ 150, 25, 135 ]);
            path.push([ 150, 25, 70 ]);
            path.push([ -60, 25, 70 ]);
        } else if (this.currentLocationId === 'college-entrance') {
            path.push([ -60, 25, 15 ]);
        } else if (Math.abs(startPos.x - (-60)) > 5) {
            path.push([ -60, 25, startPos.z ]);
        }

        // 2. Transition along the Backbone to the target's junction
        if (targetId === 'second-gate') {
            // Travel via Front Road (z=70) to Right Perimeter Road (x=150)
            path.push([ -60, 25, 70 ]);
            path.push([ 150, 25, 70 ]);
            path.push([ 150, 25, 135 ]); 
        } else if (targetId === 'college-entrance') {
            path.push([ -60, 25, 15 ]);
        } else if (onBackRoad(targetId)) {
            path.push([ -60, 25, -40 ]);
            if (targetId === 'hostel-building') path.push([ 85, 25, -40 ]);
            else path.push([ 10, 25, -40 ]);
        } else if (targetId === 'main-gate') {
            path.push([ -60, 25, 135 ]);
        }
    }

    // Add final destination
    path.push(config.cam);
    
    // Execute animation
    path.forEach((point, index) => {
      tl.to(this.camera.position, {
        x: point[0],
        y: point[1],
        z: point[2],
        duration: index === path.length - 1 ? 1.5 : 1.0,
        ease: index === path.length - 1 ? "power2.out" : "none",
        onUpdate: () => this.controls.update()
      });
    });

    tl.to(this.controls.target, {
      x: config.target[0],
      y: config.target[1],
      z: config.target[2],
      duration: tl.duration(),
      ease: "power2.inOut",
      onUpdate: () => this.controls.update()
    }, 0);
  }
}

new App();
