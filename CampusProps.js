import * as THREE from 'three';
//tiger
export function createTiger(parent, x, y, material, flipped = false) {
  const tiger = new THREE.Group();
  tiger.position.set(x, y+.2, 0);
  if (flipped) tiger.rotation.y = Math.PI;

  const body = new THREE.Mesh(new THREE.BoxGeometry(3, 1.2, 1.4), material);
  tiger.add(body);

  const head = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 1.1), material);
  head.position.set(1.8, 0.6, 0);
  tiger.add(head);

  const earGeo = new THREE.ConeGeometry(0.2, 0.4, 6);
  const ear1 = new THREE.Mesh(earGeo, material);
  ear1.position.set(2, 1.2, 0.3);
  const ear2 = ear1.clone();
  ear2.position.z = -0.3;
  tiger.add(ear1, ear2);

  const legGeo = new THREE.CylinderGeometry(0.2, 0.25, 1.5, 8);
  const leg1 = new THREE.Mesh(legGeo, material);
  leg1.position.set(1, -1, 0.4);
  const leg2 = leg1.clone();
  leg2.position.z = -0.4;
  tiger.add(leg1, leg2);

  const backLeg = new THREE.Mesh(new THREE.BoxGeometry(1, 0.7, 0.6), material);
  backLeg.position.set(-1, -0.5, 0.4);
  const backLeg2 = backLeg.clone();
  backLeg2.position.z = -0.4;
  tiger.add(backLeg, backLeg2);

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.08, 2.5, 8), material);
  tail.position.set(-2, 0.2, 0);
  tail.rotation.z = Math.PI / 3;
  tiger.add(tail);

  parent.add(tiger);
}
//camel
export function createCamel(parent, x, y, material, flipped = false) {
  const camel = new THREE.Group();
  camel.position.set(x, y-.3, 0);
  camel.scale.set(0.4, 0.4, 0.4);
  if (flipped) camel.rotation.y = Math.PI;

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xc19a6b, roughness: 0.8 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x5a3e2b });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(1.2, 2.5, 8, 16), bodyMat);
  body.rotation.z = Math.PI / 2;
  camel.add(body);

  const hump = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 16), bodyMat);
  hump.position.set(0, 1, 0);
  hump.scale.set(1.2, 0.9, 1);
  camel.add(hump);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 2.4, 12), bodyMat);
  neck.position.set(1.8, 1.4, 0);
  neck.rotation.z = -Math.PI / 3.5;
  camel.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 0.7), bodyMat);
  head.position.set(2.8, 2.2, 0);
  camel.add(head);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.4), darkMat);
  snout.position.set(3.2, 2.1, 0);
  camel.add(snout);

  const earGeo = new THREE.ConeGeometry(0.15, 0.4, 8);
  const ear1 = new THREE.Mesh(earGeo, bodyMat);
  ear1.position.set(3, 2.7, 0.3);
  const ear2 = ear1.clone();
  ear2.position.z = -0.3;
  camel.add(ear1, ear2);

  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeMat);
  const eye1 = eye.clone();
  eye1.position.set(3.1, 2.3, 0.25);
  const eye2 = eye.clone();
  eye2.position.z = -0.25;
  camel.add(eye1, eye2);

  const upperLegGeo = new THREE.CylinderGeometry(0.2, 0.25, 1.5, 10);
  const lowerLegGeo = new THREE.CylinderGeometry(0.15, 0.18, 1.5, 10);

  const createLeg = (xPos, zPos) => {
    const leg = new THREE.Group();
    const upper = new THREE.Mesh(upperLegGeo, bodyMat);
    upper.position.y = -0.8;
    const lower = new THREE.Mesh(lowerLegGeo, bodyMat);
    lower.position.y = -2.2;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.6), darkMat);
    foot.position.y = -3;
    leg.add(upper, lower, foot);
    leg.position.set(xPos, 0, zPos);
    return leg;
  };

  camel.add(
    createLeg(1.2, 0.5), createLeg(1.2, -0.5),
    createLeg(-1.2, 0.5), createLeg(-1.2, -0.5)
  );

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.4, 8), bodyMat);
  tail.position.set(-2, 0.4, 0);
  tail.rotation.z = Math.PI / 2.8;

  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), darkMat);
  tailTip.position.set(-2.6, 0.2, 0);
  camel.add(tail, tailTip);

  parent.add(camel);
}
//grill
export function createDetailedGrill(width, height, isMain, ironMat, goldMat) {
  const group = new THREE.Group();
  const barSpacing = 0.4;
  const barCount = Math.floor(width / barSpacing);
  
  const getHeightAt = (x) => {
      if (!isMain) return height; 
      const absX = Math.abs(x);
      const archWidth = width * 0.6;
      if (absX > archWidth / 2) {
          return height * 0.8;
      } else {
          const archX = absX / (archWidth / 2);
          return height + Math.cos(archX * Math.PI / 2) * 2.5;
      }
  };

  for (let i = 0; i <= barCount; i++) {
      const x = (i / barCount - 0.5) * width;
      const h = getHeightAt(x);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, h), ironMat);
      bar.position.set(x, h/2 - height/2, 0);
      group.add(bar);
      if (Math.abs(x) < 0.1) bar.scale.set(1.5, 1, 1.5);
  }

  const bottomFrame = new THREE.Mesh(new THREE.BoxGeometry(width, 0.4, 0.4), ironMat);
  bottomFrame.position.y = -height / 2 + 0.4;
  group.add(bottomFrame);

  for (let i = 0; i < barCount; i++) {
      const x = (i / barCount - 0.5) * width;
      const xNext = ((i+1) / barCount - 0.5) * width;
      const h = getHeightAt(x);
      const hNext = getHeightAt(xNext);
      const segmentLen = Math.sqrt(Math.pow(xNext - x, 2) + Math.pow(hNext - h, 2));
      const segment = new THREE.Mesh(new THREE.BoxGeometry(segmentLen + 0.1, 0.3, 0.3), ironMat);
      segment.position.set((x + xNext) / 2, (h + hNext) / 2 - height / 2, 0);
      segment.rotation.z = Math.atan2(hNext - h, xNext - x);
      group.add(segment);
  }

  addLatticeBand(group, width, 1.2, -height/2 + 1.0, goldMat);
  addLatticeBand(group, width, 1.2, 0, goldMat, isMain, getHeightAt, height);

  if (isMain) addCircularMotifs(group, width, height, goldMat);

  return group;
}

export function addCircularMotifs(parent, width, height, material) {
  const motifGroup = new THREE.Group();
  const count = 5;
  const radius = 0.8;
  for (let i = 0; i < count; i++) {
      const x = (i / (count - 1) - 0.5) * (width * 0.8);
      const circleGeo = new THREE.TorusGeometry(radius, 0.08, 16, 32);
      const circle = new THREE.Mesh(circleGeo, material);
      circle.position.set(x, 0, 0);
      const cross1 = new THREE.Mesh(new THREE.BoxGeometry(radius * 2, 0.1, 0.1), material);
      const cross2 = cross1.clone();
      cross2.rotation.z = Math.PI / 2;
      circle.add(cross1, cross2);
      motifGroup.add(circle);
  }
  parent.add(motifGroup);
}

export function addLatticeBand(parent, width, height, yPos, material, followProfile = false, profileFn = null, baseH = 0) {
  const band = new THREE.Group();
  const count = Math.floor(width / 0.35);
  const barGeo = new THREE.CylinderGeometry(0.03, 0.03, height * 1.4);
  for (let i = 0; i < count; i++) {
      const x = (i / count - 0.5) * width;
      let y = followProfile ? (profileFn(x) - baseH - height/2 - 0.2) : yPos;
      const latticeUnit = new THREE.Group();
      const b1 = new THREE.Mesh(barGeo, material);
      b1.rotation.z = Math.PI / 4;
      latticeUnit.add(b1);
      const b2 = new THREE.Mesh(barGeo, material);
      b2.rotation.z = -Math.PI / 4;
      latticeUnit.add(b2);
      latticeUnit.position.set(x, y, 0);
      band.add(latticeUnit);
  }
  parent.add(band);
}



export function createGate(scene, assets) {
    const gateGroup = new THREE.Group();
    gateGroup.position.set(-60, 0, 90); // Shifted forward to 95

    const stoneMat = new THREE.MeshStandardMaterial({ 
      map: assets.sandstone, 
      color: 0xffe4bc 
    });
    
    const metalMat = new THREE.MeshStandardMaterial({ 
      color: 0x333333,
      metalness: 0.8,
      roughness: 0.2
    });

    // 1. Pillars (Plain) - Height reduced to prevent ground overflow
    const pillarGeo = new THREE.BoxGeometry(2.8, 25, 2.8);
    const leftPillar = new THREE.Mesh(pillarGeo, stoneMat);
    leftPillar.position.set(-8, 12.5, 0); 
    leftPillar.castShadow = true;
    gateGroup.add(leftPillar);

    const rightPillar = leftPillar.clone();
    rightPillar.position.x = 8;
    gateGroup.add(rightPillar);

    // 2. Transverse Beams (Architraves) - Plain and Straight
    const sideDist = 14.5; // Positioning constant for side pillars
    const beamData = [
      { y: 14, w: 30, h: 2.2, arch: 0 }, // Lowered from 16
      { y: 18, w: 28, h: 2.2, arch: 0 }, // Lowered from 20
      { y: 23.5, w: 24, h: 2.5, arch: 0 }  // Reduced length from 32
    ];
    
    beamData.forEach((data, index) => {
      const { y, w, h, arch } = data;
      
      if (index === 0) {
        // BOTTOM BEAM: Split into two segments, removing middle part
        const segmentW = 11; // Increased length
        
        // Left Segment (Curves up only on the LEFT end) - Reduced height
        const leftBeam = createCurvedBeam(segmentW, h, 2, arch, stoneMat, 'left', 7, 3.0);
        leftBeam.position.set(-12.5, y, -1); 
        gateGroup.add(leftBeam);
        
        // Right Segment (Curves up only on the RIGHT end) - Reduced height
        const rightBeam = createCurvedBeam(segmentW, h, 2, arch, stoneMat, 'right', 7, 3.0);
        rightBeam.position.set(12.5, y, -1); 
        gateGroup.add(rightBeam);
      } else {
        const curvedMode = (index === 2) ? 'both' : 'none'; 
        // Top beam (index 2) gets a smaller carve height
        const eW = (index === 2) ? 4 : 7;
        const eH = (index === 2) ? 1.5 : 3.0;
        const beam = createCurvedBeam(w, h, 2, arch, stoneMat, curvedMode, eW, eH);
        beam.position.set(0, y, -0.8);
        gateGroup.add(beam);
      }
    });

    // 3. Iconic Statues (Positioned on straight beams)
    const topBeam = beamData[2];
    const topY = topBeam.y + topBeam.h/2;
    createTiger(gateGroup, -5, topY + 1, stoneMat);
    createTiger(gateGroup, 5, topY + 1, stoneMat, true);
    
    const midBeam = beamData[1];
    const midY = midBeam.y + midBeam.h/2;
    createCamel(gateGroup, -4, midY+ 1.4, stoneMat, true);
    createCamel(gateGroup, -1.5, midY + 1.4, stoneMat);
    createCamel(gateGroup, 1.5, midY + 1.4, stoneMat, true);
    createCamel(gateGroup, 4, midY + 1.4, stoneMat);

    // 4. Double Gate Grill (Detailed with lattice)
    const grillMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.8, roughness: 0.2 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffcc33, metalness: 1, roughness: 0.2 });

    // Main Gate
    const mainGrill = createDetailedGrill(13, 11, true, grillMat, goldMat);
    mainGrill.position.set(0, 5, 0);
    gateGroup.add(mainGrill);

    // Pedestrian/Bike Side Pillars & Gates
    const sidePillarGeo = new THREE.BoxGeometry(2.5, 14, 2.5);
    
    // Create side pillars and bike gates
    [-sideDist, sideDist].forEach((x) => {
      const sidePillar = new THREE.Mesh(sidePillarGeo, stoneMat);
      sidePillar.position.set(x, 7, 0);
      gateGroup.add(sidePillar);

      // Bike Gate (Extended width)
      const bikeGrillWidth = 6.5; 
      const bikeGrill = createDetailedGrill(bikeGrillWidth, 9, false, grillMat, goldMat);
      // Position bike grill between the main pillar (at 8) and side pillar (at 14.5)
      bikeGrill.position.x = x > 0 ? (8 + sideDist) / 2 : -(8 + sideDist) / 2;
      bikeGrill.position.y = 4.5;
      gateGroup.add(bikeGrill);
    });

    scene.add(gateGroup);
  }


export function createBoundaryWalls(scene, assets) {
    const wallMat = new THREE.MeshStandardMaterial({ 
      map: assets.sandstone, 
      color: 0xffe4bc 
    });
    const wallLength = 188; // From +90 to -98
    const wallHeight = 4;
    const wallThickness = 0.5;
    
    // Side Walls (Joined with front and back)
    const sideWallGeo = new THREE.BoxGeometry(wallThickness, wallHeight, wallLength);
    const leftWall = new THREE.Mesh(sideWallGeo, wallMat);
    leftWall.position.set(-80, wallHeight/2, -4); 
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(sideWallGeo, wallMat);
    rightWall.position.set(180, wallHeight/2, -4); 
    scene.add(rightWall);

    // Front Walls (Joined with the side pillars)
    const gateWidthTotal = 31.5; 
    const gatePosX = -60; 
    
    // Left segment (from -80 to gate edge)
    const leftSegWidth = 80 + (gatePosX - gateWidthTotal/2);
    const leftSegGeo = new THREE.BoxGeometry(leftSegWidth, wallHeight, wallThickness);
    const frontLeft = new THREE.Mesh(leftSegGeo, wallMat);
    frontLeft.position.set(-80 + leftSegWidth/2, wallHeight/2, 90); // Shifted forward to 95
    scene.add(frontLeft);

    // Right segments (Split to accommodate a second gate at x=135)
    const rightEdgeOfMainGate = gatePosX + gateWidthTotal / 2;
    const secondGatePosX = 150; // Moved right to align with road
    const secondGateWidth = 12;
    
    // Segment 1: Between main gate and second gate
    const wall1Width = (secondGatePosX - secondGateWidth/2) - rightEdgeOfMainGate;
    const wall1Geo = new THREE.BoxGeometry(wall1Width, wallHeight, wallThickness);
    const frontRight1 = new THREE.Mesh(wall1Geo, wallMat);
    frontRight1.position.set(rightEdgeOfMainGate + wall1Width/2, wallHeight/2, 90); // Shifted forward to 95
    scene.add(frontRight1);
    
    // Segment 2: From second gate to x=180
    const wall2Width = 180 - (secondGatePosX + secondGateWidth/2);
    const wall2Geo = new THREE.BoxGeometry(wall2Width, wallHeight, wallThickness);
    const frontRight2 = new THREE.Mesh(wall2Geo, wallMat);
    frontRight2.position.set(180 - wall2Width/2, wallHeight/2, 90); // Shifted forward to 95
    scene.add(frontRight2);
    
    // Simple Second Gate
    createSimpleGate(scene, secondGatePosX, 90, secondGateWidth, wallHeight, wallMat); // Shifted forward to 95

    // Back Wall (Moved further back to z=-120 and widened to 260)
    const backWallGeo = new THREE.BoxGeometry(260, wallHeight, wallThickness);
    const backWall = new THREE.Mesh(backWallGeo, wallMat);
    backWall.position.set(50, wallHeight/2, -98); // Shifted further back
    scene.add(backWall);
  }
export function createCurvedBeam(width, height, depth, archHeight, material, curvedEndMode = 'none', endWidth = 4, endHeight = 2.5) {
    const shape = new THREE.Shape();
    
    if (curvedEndMode === 'none') {
        // --- STANDARD ROUNDED CORNER BEAM (e.g. Middle Beam) ---
        const radius = 0.6;
        shape.moveTo(-width / 2 + radius, -height / 2);
        shape.lineTo(width / 2 - radius, -height / 2);
        shape.absarc(width / 2 - radius, -height / 2 + radius, radius, -Math.PI / 2, 0, false);
        shape.lineTo(width / 2, height / 2 - radius);
        shape.absarc(width / 2 - radius, height / 2 - radius, radius, 0, Math.PI / 2, false);
        shape.lineTo(-width / 2 + radius, height / 2);
        shape.absarc(-width / 2 + radius, height / 2 - radius, radius, Math.PI / 2, Math.PI, false);
        shape.lineTo(-width / 2, -height / 2 + radius);
        shape.absarc(-width / 2 + radius, -height / 2 + radius, radius, Math.PI, Math.PI * 1.5, false);
    } else {
        // --- TORANA STYLE BEAM (Asymmetric curves) ---
        // Bottom Edge
        shape.moveTo(-width/2, -height/2);
        shape.lineTo(width/2, -height/2);
        
        // Right Side Curve
        if (curvedEndMode === 'both' || curvedEndMode === 'right') {
            shape.quadraticCurveTo(width/2 + endWidth, -height/2, width/2 + endWidth, height/2 + endHeight);
            shape.lineTo(width/2 + endWidth - 1.5, height/2 + endHeight + 0.5);
            shape.quadraticCurveTo(width/2 + endWidth - 2, height/2, width/2 - 1, height/2);
        } else {
            shape.lineTo(width/2, height/2);
        }
        
        // Top Center Straight
        shape.lineTo(-width/2 + (curvedEndMode === 'both' || curvedEndMode === 'left' ? 1 : 0), height/2);
        
        // Left Side Curve
        if (curvedEndMode === 'both' || curvedEndMode === 'left') {
            shape.quadraticCurveTo(-width/2 - endWidth + 2, height/2, -width/2 - endWidth + 1.5, height/2 + endHeight + 0.5);
            shape.lineTo(-width/2 - endWidth, height/2 + endHeight);
            shape.quadraticCurveTo(-width/2 - endWidth, -height/2, -width/2, -height/2);
        } else {
            shape.lineTo(-width/2, -height/2);
        }
    }

    const extrudeSettings = {
        steps: 2,
        depth: depth,
        beveledEnabled: true,
        bevelThickness: 0.2,
        bevelSize: 0.2,
        bevelOffset: 0,
        bevelSegments: 3
    };

    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.z = -depth / 2; // Center the depth
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    
    return mesh;
  }





export function createEnvironment(scene) {
    // Black sky
    scene.background = new THREE.Color(0x000000);
    // Fog for depth
    scene.fog = new THREE.FogExp2(0x000000, 0.01);
    
    // Ambient and Directional Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
    scene.add(ambientLight);

    // Small Moon
    const moonGroup = new THREE.Group();
    const moonGeo = new THREE.SphereGeometry(2, 32, 32);
    const moonMat = new THREE.MeshStandardMaterial({ 
      color: 0xffffcc,
      emissive: 0x444422,
      emissiveIntensity: 0.5
    });
    const moon = new THREE.Mesh(moonGeo, moonMat);
    moonGroup.add(moon);

    moonGroup.position.set(-60, 60, -60);
    scene.add(moonGroup);

    // Main Grass Plane (Widened)
    const grassGeo = new THREE.PlaneGeometry(300, 200);
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x122410 });
    const grass = new THREE.Mesh(grassGeo, grassMat);
    grass.rotation.x = -Math.PI / 2;
    grass.position.x = 50; // Shifted center to cover right-side expansion
    grass.receiveShadow = true;
    scene.add(grass);

    // Tiled Area Aligned with left gate (Starts at z=50 and goes outside)
    createTiledArea(scene, -60, 95, 34, 10, 1.2); // Shifted forward

    // Tiled Area for Hostel Entrance (Internal) - Moved back
    createTiledArea(scene, 85, -53, 30, 12, 1.2); 

    // Internal Main Road (Reduced length)
    createRoad(scene, -60, 90, -80, 16); 

    // Connector Road to Main College Building
    createHorizontalRoad(scene, 15, -52, 50, 12); 
    
    // Connector Road to Office Building - Moved back
    createHorizontalRoad(scene, -78, -52, 15, 4); 

    // Road Back Side of College connecting to Hostel area - Moved back
    createHorizontalRoad(scene, -40, -52, 155, 10); // Extended to 155 to connect
    createRoad(scene, 88, -42, -50, 20); // Extended to meet hostel entrance at -82
    
    // New Road on the Right Side of College (Connects front gate to rear horizontal road)
    createRoad(scene, 150, 90, -40, 12); // Extended to connect with back road at -40

    // Front Perimeter Road (Inside front wall, connecting left and right roads)
    createHorizontalRoad(scene, 70, -52, 144, 12); // Extended to 156 to connect

    // Central Entrance Path (Connecting front road to college building)
    createRoad(scene, 40, 64.3, 21, 12); // Connected to relocated front road

    // --- CAMPUS-WIDE STREETLIGHTING ---
    const lampOffset = 8; // Moved closer to the road

    // 1. Main Backbone Road (x = -60) - High-density lighting
    for (let z = 80; z >= -80; z -= 12) {
        // Skip Front Perimeter Road (z=70) and Back Connector Road (z=-40)
        if (Math.abs(z - 70) < 10 || Math.abs(z - (-40)) < 10){ 
       createLamppost(scene, -60 - lampOffset, z, 0);             
          continue;}
        
        createLamppost(scene, -60 + lampOffset, z, Math.PI); // Facing Left
        createLamppost(scene, -60 - lampOffset, z, 0);       // Facing Right
    }

    // 2. Right Perimeter Road (x = 150) - Denser lighting with junction clearance
    for (let z = 80; z >= -20; z -= 20) {
        // Skip Front Perimeter Road (z=70)
        if (Math.abs(z - 70) < 12){
        createLamppost(scene, 150 + lampOffset, z, Math.PI); // Facing Left
        continue;
        };
        
        createLamppost(scene, 150 + lampOffset, z, Math.PI); // Facing Left
        createLamppost(scene, 150 - lampOffset, z, 0);       // Facing Right
    }

    // 3. Front Perimeter Road (z = 70) - Denser lighting with junction clearance
    for (let x = -50; x <= 165; x += 20) {
        // Skip intersections with Main Backbone Road (x=-60) and Right Perimeter Road (x=150)
        if (Math.abs(x - (-60)) < 15 || Math.abs(x - 150) < 15) continue;
        
        createLamppost(scene, x, 70 - lampOffset, -Math.PI / 2); // Facing North
        createLamppost(scene, x, 70 + lampOffset, Math.PI / 2);  // Facing South
    }

    // 4. Back Connector Road (z = -40) - Denser lighting with junction clearance
    for (let x = -48; x <= 170; x += 25) {
        // Skip intersection with Main Backbone Road (x=-60) and Hostel Entrance (x=85)
        if (x > 145 && x < 170){ 
        createLamppost(scene, x, -40 - lampOffset, -Math.PI / 2); // Facing North
        continue;}       
        createLamppost(scene, x, -40 + lampOffset, Math.PI / 2);  // Facing South
        createLamppost(scene, x, -40 - lampOffset, -Math.PI / 2); // Facing North
    }

    // 5. Central Entrance Path (x = 40) - Denser lighting
    for (let z = 60; z >= 25; z -= 10) {
        if (z > 45) {
            createLamppost(scene, 40 + lampOffset, z, Math.PI); // Facing Left
        }
        createLamppost(scene, 40 - lampOffset, z, 0);       // Facing Right
    }

    // 6. College Entrance Connector Road (z = 15) - Strategic lighting
    for (let x = -35; x <= 40; x += 15) {
        // Skip junction with Central Entrance Path (x=40)
        if (Math.abs(x - 40) < 5) continue;   
        createLamppost(scene, x, 15 - lampOffset, -Math.PI / 2); // Facing North
        createLamppost(scene, x, 15 + lampOffset, Math.PI / 2);  // Facing South
    }

    // 7. Office Building Connector Road (z = -78) - Lighting for narrow path
    for (let x = -45; x <= 5; x += 15) {
        createLamppost(scene, x, -78 - 4, -Math.PI / 2); // Facing North
        createLamppost(scene, x, -78 + 4, Math.PI / 2);  // Facing South
    }
  }



export function createHorizontalRoad(scene, z, x1, x2, width) {
    const length = Math.abs(x2 - x1);
    const roadGroup = new THREE.Group();
    roadGroup.position.set((x1 + x2) / 2, 0.035, z);

    const roadGeo = new THREE.PlaneGeometry(length, width);
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.8 });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.receiveShadow = true;
    roadGroup.add(road);

    const lineMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, roughness: 0.9 });
    
    // Solid Edge Lines
    const edgeGeo = new THREE.PlaneGeometry(length, 0.2);
    const edge1 = new THREE.Mesh(edgeGeo, lineMat);
    edge1.rotation.x = -Math.PI / 2;
    edge1.position.set(0, 0.01, width/2 - 0.4);
    roadGroup.add(edge1);

    const edge2 = new THREE.Mesh(edgeGeo, lineMat);
    edge2.rotation.x = -Math.PI / 2;
    edge2.position.set(0, 0.01, -width/2 + 0.4);
    roadGroup.add(edge2);

    // Dashed Center Line
    const dashL = 1.5;
    const dashGap = 2;
    const dashGeo = new THREE.PlaneGeometry(dashL, 0.2);
    const startX = -length / 2 + dashL / 2;
    for (let lx = startX; lx < length / 2; lx += dashL + dashGap) {
        const dash = new THREE.Mesh(dashGeo, lineMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(lx, 0.01, 0);
        roadGroup.add(dash);
    }

    scene.add(roadGroup);
  }

export function createRoad(scene, x, z1, z2, width) {
    const length = Math.abs(z2 - z1);
    const roadGroup = new THREE.Group();
    roadGroup.position.set(x, 0.03, (z1 + z2) / 2);

    const roadGeo = new THREE.PlaneGeometry(width, length);
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.8 });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.receiveShadow = true;
    roadGroup.add(road);

    const lineMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, roughness: 0.9 });
    
    // Solid Edge Lines
    const edgeGeo = new THREE.PlaneGeometry(0.2, length);
    const edge1 = new THREE.Mesh(edgeGeo, lineMat);
    edge1.rotation.x = -Math.PI / 2;
    edge1.position.set(width/2 - 0.4, 0.01, 0);
    roadGroup.add(edge1);

    const edge2 = new THREE.Mesh(edgeGeo, lineMat);
    edge2.rotation.x = -Math.PI / 2;
    edge2.position.set(-width/2 + 0.4, 0.01, 0);
    roadGroup.add(edge2);

    // Dashed Center Line
    const dashL = 1.5;
    const dashGap = 2;
    const dashGeo = new THREE.PlaneGeometry(0.2, dashL);
    const startZ = -length / 2 + dashL / 2;
    for (let lz = startZ; lz < length / 2; lz += dashL + dashGap) {
        const dash = new THREE.Mesh(dashGeo, lineMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(0, 0.01, lz);
        roadGroup.add(dash);
    }

    scene.add(roadGroup);
  }

export function createTiledArea(scene, centerX, centerZ, width, length, tileSize) {
    const group = new THREE.Group();
    const rows = Math.floor(length / tileSize);
    const cols = Math.floor(width / tileSize);
    
    const mat1 = new THREE.MeshStandardMaterial({ color: 0xd39b55, roughness: 0.8 }); // Light Tile
    const mat2 = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.9 }); // Dark Tile
    
    const tileGeo = new THREE.PlaneGeometry(tileSize * 0.9, tileSize * 0.9);
    
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const mat = (r + c) % 2 === 0 ? mat1 : mat2;
        const tile = new THREE.Mesh(tileGeo, mat);
        tile.rotation.x = -Math.PI / 2;
        tile.position.set(
          (c - cols/2) * tileSize + tileSize/2,
          0.02,
          (r - rows/2) * tileSize + tileSize/2
        );
        tile.receiveShadow = true;
        group.add(tile);
      }
    }
    group.position.set(centerX, 0.05, centerZ);
    scene.add(group);
  }

export function createCourtyardPatches(scene) {
    const patchMat = new THREE.MeshStandardMaterial({ color: 0x1e3d1c });
    const patches = [
        { x: -25, z: 35, r: 8 },
        { x: 25, z: 35, r: 8 },
        { x: 0, z: 45, r: 10 }
    ];

    patches.forEach(p => {
        const geo = new THREE.CircleGeometry(p.r, 32);
        const patch = new THREE.Mesh(geo, patchMat);
        patch.rotation.x = -Math.PI / 2;
        patch.position.set(p.x, 0.05, p.z);
        patch.receiveShadow = true;
        scene.add(patch);

        // Lamppost in center
        createLamppost(scene, p.x, p.z);
    });
  }

export function createLamppost(scene, x, z, rotation = 0) {
    const group = new THREE.Group();
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x999999, metalness: 0.8, roughness: 0.2 });
    
    // 1. Base (Small rectangular footing)
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.5), metalMat);
    base.position.y = 0.3;
    group.add(base);

    // 2. Main Pole (Tall and slightly tapered)
    const poleH = 12;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, poleH, 12), metalMat);
    pole.position.y = poleH / 2 + 0.6;
    group.add(pole);

    // 3. The Curved Arm (Using a torus segment for the bend)
    const curveRadius = 2.0;
    const curveGeo = new THREE.TorusGeometry(curveRadius, 0.08, 8, 20, Math.PI / 2.5);
    const curve = new THREE.Mesh(curveGeo, metalMat);
    
    // Position the curve at the top of the pole
    curve.position.set(curveRadius, poleH + 0.5, 0);
    curve.rotation.z = Math.PI / 2; // Flip to arch upwards
    group.add(curve);

    // 4. Sleek Lamp Head
    const headGeo = new THREE.CapsuleGeometry(0.25, 0.8, 4, 12);
    const head = new THREE.Mesh(headGeo, metalMat);
    head.rotation.z = Math.PI / 2;
    // Position at the end of the curve
    head.position.set(curveRadius + 1.2, poleH + 1.8, 0);
    group.add(head);

    // 5. Lamp Glow (Visual emissive element)
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 16, 16),
      new THREE.MeshStandardMaterial({ 
        color: 0xffffcc, 
        emissive: 0xffffcc, 
        emissiveIntensity: 5 
      })
    );
    glow.position.set(curveRadius + 1.5, poleH + 1.55, 0);
    group.add(glow);

    group.rotation.y = rotation;
    group.position.set(x, 0, z);
    scene.add(group);
  }





export function createTrees(scene) {
    const treeGroup = new THREE.Group();
    const trunkGeo = new THREE.CylinderGeometry(0.2, 0.2, 2);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4d2902 });
    const leafGeo = new THREE.ConeGeometry(1.5, 4, 8);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x1e3d1c });

    const spawnTree = (x, z) => {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1;
      g.add(trunk);

      const leaves = new THREE.Mesh(leafGeo, leafMat);
      leaves.position.y = 3.5;
      g.add(leaves);

      g.position.set(x, 0, z);
      g.castShadow = true;
      treeGroup.add(g);
    };

    // Row of trees
    for (let i = -40; i <= 40; i += 10) {
      if (Math.abs(i) > 8) {
        spawnTree(i, 20);
        spawnTree(i, -20);
      }
    }

    scene.add(treeGroup);
  }
export function createSimpleGate(scene, x, z, width, height, material) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    
    // Increase pillar height by 4
    const pillarH = height + 4;
    const pillarGeo = new THREE.BoxGeometry(2, pillarH, 2);
    
    const p1 = new THREE.Mesh(pillarGeo, material);
    p1.position.set(-width/2, pillarH/2, 0);
    p1.castShadow = true;
    group.add(p1);
    
    // Add lantern to left pillar
    const lantern1 = createPostLantern(-width/2, pillarH, 0);
    group.add(lantern1);
    
    const p2 = new THREE.Mesh(pillarGeo, material);
    p2.position.set(width/2, pillarH/2, 0);
    p2.castShadow = true;
    group.add(p2);
    
    // Add lantern to right pillar
    const lantern2 = createPostLantern(width/2, pillarH, 0);
    group.add(lantern2);
    
    // Add Grill (Detailed lattice grill)
    const grillMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.8, roughness: 0.2 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffcc33, metalness: 1, roughness: 0.2 });
    const grill = createDetailedGrill(width, height + 1, false, grillMat, goldMat);
    grill.position.y = (height + 1) / 2;
    group.add(grill);
    
    scene.add(group);
  }

export function createPostLantern(x, y, z) {
    const lanternGroup = new THREE.Group();
    lanternGroup.position.set(x, y, z);
    
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3, metalness: 0.7 });
    const glassMat = new THREE.MeshStandardMaterial({ 
      color: 0xffffff, 
      transparent: true, 
      opacity: 0.8, 
      emissive: 0xffffee, 
      emissiveIntensity: 0.8 
    });
    const lightGlowMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    // 1. Post Base
    const baseH = 0.5;
    const baseGeo = new THREE.CylinderGeometry(0.4, 0.15, baseH, 16);
    const base = new THREE.Mesh(baseGeo, blackMat);
    base.position.y = baseH / 2;
    lanternGroup.add(base);

    // Collar
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.1, 16), blackMat);
    collar.position.y = baseH;
    lanternGroup.add(collar);

    // 2. Glass Section
    const glassH = 0.9;
    const glassGeo = new THREE.CylinderGeometry(0.8, 0.4, glassH, 16);
    const glass = new THREE.Mesh(glassGeo, glassMat);
    glass.position.y = baseH + 0.1 + glassH / 2;
    lanternGroup.add(glass);

    // Inner glowing bulb
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), lightGlowMat);
    bulb.position.y = baseH + 0.1 + glassH / 2;
    lanternGroup.add(bulb);

    // 3. Top Dome Cap
    const cap1H = 0.2;
    const cap1Geo = new THREE.CylinderGeometry(0.6, 0.9, cap1H, 16);
    const cap1 = new THREE.Mesh(cap1Geo, blackMat);
    cap1.position.y = baseH + 0.1 + glassH + cap1H / 2;
    lanternGroup.add(cap1);

    const cap2H = 0.3;
    const cap2Geo = new THREE.CylinderGeometry(0.2, 0.6, cap2H, 16);
    const cap2 = new THREE.Mesh(cap2Geo, blackMat);
    cap2.position.y = baseH + 0.1 + glassH + cap1H + cap2H / 2;
    lanternGroup.add(cap2);
    
    // Top Finial
    const finialH = 0.2;
    const finialGeo = new THREE.CylinderGeometry(0.02, 0.08, finialH, 8);
    const finial = new THREE.Mesh(finialGeo, blackMat);
    finial.position.y = baseH + 0.1 + glassH + cap1H + cap2H + finialH / 2;
    lanternGroup.add(finial);

    // 4. Point Light Source
    const light = new THREE.PointLight(0xffffff, 50, 40); // Intensity 50 for good glow
    light.position.y = baseH + 0.1 + glassH / 2;
    light.castShadow = true;
    lanternGroup.add(light);

    return lanternGroup;
  }

export function createStars(scene) {
    const starCount = 2000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);

    for (let i = 0; i < starCount; i++) {
        // Distribute stars in a large sphere (Upper Hemisphere only)
        const r = 800 + Math.random() * 400;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random()); // Range 0 to PI/2 (only positive Y)

        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.cos(phi); // Y is UP
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
        
        sizes[i] = Math.random() * 2;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.7,
        transparent: true,
        opacity: 0.8,
        sizeAttenuation: true,
        depthWrite: false,
        fog: false
    });

    const stars = new THREE.Points(geometry, material);
    scene.add(stars);
  }
