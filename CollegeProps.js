import * as THREE from 'three';

export function createGCELTBoard() {
  const boardW = 16;
  const boardH = 3.5;
  const boardD = 0.6;
  
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#ffd700'; 
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 140px "Orbitron", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('GCELT', canvas.width / 2, canvas.height / 2 + 10);
  
  const boardTex = new THREE.CanvasTexture(canvas);
  const boardMat = new THREE.MeshStandardMaterial({ map: boardTex });
  const sideMat = new THREE.MeshStandardMaterial({ color: 0x0a1930 });
  const materials = [sideMat, sideMat, sideMat, sideMat, boardMat, sideMat];
  
  return new THREE.Mesh(new THREE.BoxGeometry(boardW, boardH, boardD), materials);
}

export function createBuilding(scene) {
    const bGroup = new THREE.Group();
    bGroup.position.set(59, 0, 15); // Shifted +25
    bGroup.scale.set(1.5, 1.5, 1.5); // Scaled up building size
    
    // Materials
    const facadeMat = new THREE.MeshStandardMaterial({ color: 0x4a7eb0 }); // Premium Blue
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x2a5e90 });   // Darker Blue for base/towers
    const windowMat = new THREE.MeshStandardMaterial({ color: 0x1a2e41, metalness: 0.8, roughness: 0.1 });
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0xdddddd });

    // 1. Back-Left Wing (Joined at corner, extended towards main road)
    const backLeftWing = createWing(56, 22, 10, facadeMat, windowMat, baseMat, true, pillarMat, true, true); // Increased width to 56
    backLeftWing.position.set(-25, 11, -17.5); 
    bGroup.add(backLeftWing);
    
    // --- GCELT BOARD ON LEFT WING ---
    const boardMesh = createGCELTBoard();
    boardMesh.position.set(0, 22/2 + 3.5/2 + 0.5, 9/2 - 0.6/2 + 0.1); 
    backLeftWing.add(boardMesh);
    
    // 2. Detailed Central Facade (Connected and Rotated)
    const facadeGroup = new THREE.Group();
    facadeGroup.position.set(5, 0, 0); 
    facadeGroup.rotation.y = -Math.PI / 2; // Rotated 180 degrees from previous PI/2
    bGroup.add(facadeGroup);

    const fWidth = 44;
    const fHeight = 24;
    const fDepth = 4;
    const facadeBody = new THREE.Mesh(new THREE.BoxGeometry(fWidth, fHeight, fDepth), facadeMat);
    facadeBody.position.y = fHeight / 2;
    facadeGroup.add(facadeBody);

    const winFrameMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const winGlassMat = new THREE.MeshStandardMaterial({ color: 0x112233, metalness: 0.9 });

    // Function to create arched windows (Top 2 tiers)
    const createArchWin = (x, y, z = fDepth/2 + 0.1) => {
        const archGroup = new THREE.Group();
        const archGeo = new THREE.CircleGeometry(2.5, 32, 0, Math.PI);
        const glass = new THREE.Mesh(archGeo, winGlassMat);
        archGroup.add(glass);
        const frame = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.6, 32, 1, 0, Math.PI), winFrameMat);
        archGroup.add(frame);
        const bar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.2, 0.1), winFrameMat);
        bar.position.y = 0;
        archGroup.add(bar);
        
        archGroup.position.set(x, y, z);
        facadeGroup.add(archGroup);
    };



    const facadeShift = 2; 
    const projectionD = 3.5; 
    
    const risalitW = 16;
    const risalit = new THREE.Mesh(new THREE.BoxGeometry(risalitW, fHeight, projectionD), facadeMat);
    risalit.position.set(facadeShift, fHeight / 2, fDepth / 2 + projectionD / 2);
    facadeGroup.add(risalit);

    for (let xPosRaw of [-4.5, 4.5]) {
        const xPos = xPosRaw + facadeShift;
        const zFront = fDepth / 2 + projectionD + 0.1;
        createArchWin(xPos, 21, zFront); 
        createArchWin(xPos, 15, zFront); 
        const circleWin = createCircularWindow(2.2, winGlassMat, winFrameMat);
        circleWin.position.set(xPos, 9.5, zFront);
        facadeGroup.add(circleWin); 
    }

    const sideWinRadius = 2.5;
    const createSideCircleWin = (x, y) => {
        const win = new THREE.Group();
        win.add(new THREE.Mesh(new THREE.CircleGeometry(sideWinRadius, 32), winGlassMat));
        win.add(new THREE.Mesh(new THREE.TorusGeometry(sideWinRadius, 0.1, 16, 64), winFrameMat));
        const barH = new THREE.Mesh(new THREE.BoxGeometry(sideWinRadius * 2, 0.12, 0.1), winFrameMat);
        const barV = new THREE.Mesh(new THREE.BoxGeometry(0.12, sideWinRadius * 2, 0.1), winFrameMat);
        win.add(barH, barV);

        win.position.set(x, y, fDepth/2 + 0.1);
        facadeGroup.add(win);
    };

    const sideXPos = [facadeShift - 11, facadeShift + 13]; 
    const sideYPos = [3.5, 9, 14.5, 20];
    
    sideXPos.forEach(x => {
        sideYPos.forEach(y => {
            createSideCircleWin(x, y);
        });
    });

    for (let xPos of [-16, -7, 2, 12]) {
        const archBack1 = new THREE.Group();
        const archGeo = new THREE.CircleGeometry(2.5, 32, 0, Math.PI);
        const glass = new THREE.Mesh(archGeo, winGlassMat);
        archBack1.add(glass);
        const frame = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.6, 32, 1, 0, Math.PI), winFrameMat);
        archBack1.add(frame);
        const bar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.2, 0.1), winFrameMat);
        bar.position.y = 0;
        archBack1.add(bar);
        archBack1.position.set(xPos, 21, -fDepth/2 - 0.1);
        archBack1.rotation.y = Math.PI;
        facadeGroup.add(archBack1);

        const archBack2 = archBack1.clone();
        archBack2.position.y = 15;
        facadeGroup.add(archBack2);

        const circleBack = new THREE.Group();
        circleBack.add(new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), winGlassMat));
        circleBack.add(new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.1, 16, 64), winFrameMat));
        circleBack.position.set(xPos, 9.5, -fDepth/2 - 0.1);
        circleBack.rotation.y = Math.PI;
        facadeGroup.add(circleBack);

        const rectWin = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.5, 0.1), winGlassMat);
        rectWin.position.set(xPos, 3.5, -fDepth/2 - 0.1);
        rectWin.rotation.y = Math.PI;
        facadeGroup.add(rectWin);
        const rectFrame = new THREE.Mesh(new THREE.BoxGeometry(4.7, 3.7, 0.05), winFrameMat);
        rectFrame.position.set(xPos, 3.5, -fDepth/2 - 0.12);
        rectFrame.rotation.y = Math.PI;
        facadeGroup.add(rectFrame);
    }

    const entW = 13;
    const entH = 6.0;
    const entD = 6;
    const off = projectionD + 6; 
    const entX = facadeShift; 
    
    const cav = new THREE.Mesh(new THREE.BoxGeometry(entW, entH, entD), new THREE.MeshStandardMaterial({ color: 0xeeeeee }));
    cav.position.set(entX, entH/2, fDepth/2 - entD/2 + off);
    facadeGroup.add(cav);

    [-entW/2 + 0.5, 0, entW/2 - 0.5].forEach(xOffset => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(1.5, entH, 1.5), baseMat);
        p.position.set(entX + xOffset, entH/2, fDepth/2 + 0.1 + off);
        facadeGroup.add(p);
    });

    const beam = new THREE.Mesh(new THREE.BoxGeometry(entW + 2, 1.0, 2), facadeMat);
    beam.position.set(entX, entH + 0.5, fDepth/2 + 0.2 + off);
    facadeGroup.add(beam);

    const sMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
    for (let i = 0; i < 3; i++) {
        const s = new THREE.Mesh(new THREE.BoxGeometry(entW + 4, 0.4, 1.2), sMat);
        s.position.set(entX, 0.2 + i * 0.4, fDepth/2 + 1.8 - i * 1.0 + off);
        facadeGroup.add(s);
    }

    
    const door = new THREE.Mesh(new THREE.BoxGeometry(4, 5, 0.1), windowMat);
    door.position.set(entX, 2.5, fDepth/2 - entD + 0.1 + off);
    facadeGroup.add(door);

    // 3. Front-Right Wing (Joined at corner, width increased)
    const frontRightWing = createWing(46, 22, 12, facadeMat, windowMat, baseMat, true, pillarMat);
    frontRightWing.position.set(28, 11, 23.5); // Shifted forward to 25.5
    bGroup.add(frontRightWing);
    
    const tallTower = createCylTower(6.5, 24.8, baseMat, true); // Increased radius to 6.5 and height to 32
    tallTower.position.set(-48, 10, -16); // Adjusted height position
    tallTower.rotation.y = Math.PI ; 
    bGroup.add(tallTower);
    
    const tower3 = createCylTower(6, 24, baseMat, true); // Right-edge tower
    tower3.position.set(48, 10, 23); // Shifted forward with the wing
    tower3.rotation.y = 0; 
    bGroup.add(tower3);

    const tower4 = createCylTower(5, 27, baseMat, true); // New tower at inner junction
    tower4.position.set(5, 10, 23); // Shifted forward with the wing
    tower4.rotation.y = Math.PI; // Facade facing outward
    bGroup.add(tower4);

    scene.add(bGroup);
}

export function createWing(w, h, d, facadeMat, windowMat, baseMat, hasPillars = false, pillarMat = null, showFrontWindows = true, useAlternatingPattern = false) {
    const wing = new THREE.Group();

    const baseH = h * 0.35;
    if (hasPillars) {
        // Front side: Rounded Pillars
        const pillarGeo = new THREE.CylinderGeometry(0.5, 0.5, baseH, 16);
        const pSpacing = w / 5;
        for (let i = 0; i < 6; i++) {
            const p = new THREE.Mesh(pillarGeo, pillarMat);
            p.position.set(-w/2 + i * pSpacing, -h/2 + baseH/2, d/2 - 1);
            wing.add(p);
        }

        // Back side: Solid Wall (Classroom)
        const classroomGeo = new THREE.BoxGeometry(w, baseH, d/2);
        const classroom = new THREE.Mesh(classroomGeo, baseMat);
        classroom.position.set(0, -h/2 + baseH/2, -d/4);
        wing.add(classroom);

        // Classroom windows (Back only)
        const cols = Math.floor(w / 4);
        for (let c = 0; c < cols; c++) {
            const win = createArchedWindow(2.2, 2.8, windowMat);
            const xPos = (c - (cols-1)/2) * 4;
            win.position.set(xPos, -h/2 + baseH/2, -d/2 - 0.1);
            win.rotation.y = Math.PI;
            wing.add(win);
        }

        // Small dark floor under the facade
        const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.5, d), new THREE.MeshStandardMaterial({ color: 0x333333 }));
        floor.position.y = -h/2 + baseH;
        wing.add(floor);
    } else {
        const base = new THREE.Mesh(new THREE.BoxGeometry(w, baseH, d), baseMat);
        base.position.y = -h/2 + baseH/2;
        wing.add(base);
    }

    const facadeH = h * 0.65;
    const facade = new THREE.Mesh(new THREE.BoxGeometry(w, facadeH, d), facadeMat);
    facade.position.y = h/2 - facadeH/2;
    wing.add(facade);

    const rows = 4;
    const spacing = 5; // Increased spacing for larger windows
    const cols = Math.floor(w / spacing);
    
    // Add grouped vertical projections for tiered columns (Merged Risalits)
    if (showFrontWindows && useAlternatingPattern) {
        const groupWidth = 3 * spacing + 0.5; 
        const centerX1 = (2 - (cols-1)/2) * spacing; 
        const centerX2 = (6 - (cols-1)/2) * spacing; 
        
        [centerX1, centerX2].forEach(x => {
            const projection = new THREE.Mesh(new THREE.BoxGeometry(groupWidth, facadeH, 1.8), facadeMat); // Increased depth to 1.8
            projection.position.set(x, h/2 - facadeH/2, d/2 + 0.9);
            wing.add(projection);
        });
    } else if (showFrontWindows && !useAlternatingPattern) {
        const projection = new THREE.Mesh(new THREE.BoxGeometry(w - 2, facadeH, 1.8), facadeMat); // Increased depth to 1.8
        projection.position.set(0, h/2 - facadeH/2, d/2 + 0.9);
        wing.add(projection);
    }

    for (let c = 0; c < cols; c++) {
      const xPos = (c - (cols-1)/2) * spacing;
      const isFullCircleCol = useAlternatingPattern && (c % 4 === 0);

      for (let r = 1; r < rows; r++) {
        const yPos = (r - (rows-1)/2) * 4 + 2;
        let winFront;

        if (isFullCircleCol) {
            winFront = createCircularWindow(1.6, windowMat, new THREE.MeshStandardMaterial({ color: 0x333333 })); // Increased radius
        } else if (r === 1) {
            winFront = createCircularWindow(1.6, windowMat, new THREE.MeshStandardMaterial({ color: 0x333333 })); // Increased radius
        } else {
            winFront = createArchedWindow(3.2, 3, windowMat); // Increased width to 3.2
        }

        // --- DYNAMIC Z-SHIFT BASED ON PROJECTIONS ---
        let isOnProjection = false;
        if (showFrontWindows) {
            if (useAlternatingPattern) {
                const groupWidth = 3 * spacing + 0.5;
                const centerX1 = (2 - (cols-1)/2) * spacing;
                const centerX2 = (6 - (cols-1)/2) * spacing;
                if (Math.abs(xPos - centerX1) < groupWidth/2 || Math.abs(xPos - centerX2) < groupWidth/2) {
                    isOnProjection = true;
                }
            } else {
                // Front-right wing has a single wide projection
                if (Math.abs(xPos) < (w - 2)/2) {
                    isOnProjection = true;
                }
            }
        }

        const zFront = d/2 + 0.1 + (isOnProjection && !isFullCircleCol ? 1.8 : 0);
        winFront.position.set(xPos, yPos, zFront);
        
        if (showFrontWindows) {
            wing.add(winFront);
        }

        // Back side: Always use tiered pattern (Arch-Arch-Circle) for ALL columns
        let winBack;
        if (r === 1) {
            winBack = createCircularWindow(1.6, windowMat, new THREE.MeshStandardMaterial({ color: 0x333333 }));
        } else {
            winBack = createArchedWindow(3.2, 3, windowMat);
        }
        winBack.position.set(xPos, yPos, -d/2 - 0.1);
        winBack.rotation.y = Math.PI;
        wing.add(winBack);
      }
    }

    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.5, d + 0.5), new THREE.MeshStandardMaterial({ color: 0xeeeeee }));
    roof.position.y = h/2 + 0.25;
    wing.add(roof);

    const notchGeo = new THREE.BoxGeometry(3, 1, 3);
    const notchCoords = [[w/2, h/2 + 0.5, d/2], [-w/2, h/2 + 0.5, d/2], [w/2, h/2 + 0.5, -d/2], [-w/2, h/2 + 0.5, -d/2]];
    notchCoords.forEach(pos => {
        const notch = new THREE.Mesh(notchGeo, facadeMat);
        notch.position.set(pos[0], pos[1], pos[2]);
        wing.add(notch);
    });

    return wing;
}

export function createArchedWindow(width, height, material) {
    const group = new THREE.Group();
    // Pure Half-Circle design (No rectangular base)
    const archGeo = new THREE.CircleGeometry(width / 2, 32, 0, Math.PI);
    const arch = new THREE.Mesh(archGeo, material);
    group.add(arch);
    
    // Add a simple frame/border
    const frameGeo = new THREE.RingGeometry(width / 2, width / 2 + 0.1, 32, 1, 0, Math.PI);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const frame = new THREE.Mesh(frameGeo, frameMat);
    group.add(frame);

    return group;
}

export function createCircularWindow(radius, glassMat, frameMat) {
    const win = new THREE.Group();
    win.add(new THREE.Mesh(new THREE.CircleGeometry(radius, 32), glassMat));
    win.add(new THREE.Mesh(new THREE.TorusGeometry(radius, 0.1, 16, 64), frameMat));
    
    // Add Grid (Cross)
    const barH = new THREE.Mesh(new THREE.BoxGeometry(radius * 2, 0.15, 0.1), frameMat);
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.15, radius * 2, 0.1), frameMat);
    win.add(barH, barV);
    
    return win;
}

export function createCylTower(r, h, material, isHalf = false) {
    const group = new THREE.Group();
    const towerMat = material.clone();
    towerMat.side = THREE.DoubleSide;

    if (isHalf) {
        // Bottom part: Hollow Half-Cylinder
        const hBottom = h * 0.6;
        const geoBottom = new THREE.CylinderGeometry(r, r, hBottom, 32, 1, true, 0, Math.PI);
        const bottom = new THREE.Mesh(geoBottom, towerMat);
        bottom.position.y = -h/2 + hBottom/2;
        group.add(bottom);

        // Top part: Solid (Full) Cylinder
        const hTop = h * 0.4;
        const geoTop = new THREE.CylinderGeometry(r, r, hTop, 32);
        const top = new THREE.Mesh(geoTop, towerMat);
        top.position.y = h/2 - hTop/2;
        group.add(top);

        // Cap/Floor between them
        const capGeo = new THREE.CircleGeometry(r, 32);
        const cap = new THREE.Mesh(capGeo, towerMat);
        cap.rotation.x = -Math.PI / 2;
        cap.position.y = -h/2 + hBottom;
        group.add(cap);
    } else {
        const geo = new THREE.CylinderGeometry(r, r, h, 32);
        const tower = new THREE.Mesh(geo, towerMat);
        group.add(tower);
    }

    // Add small circular windows (Roundels)
    const winMat = new THREE.MeshStandardMaterial({ color: 0x1a2e41 });
    const winGeo = new THREE.CircleGeometry(r * 0.1, 16);
    
    const arc = isHalf ? Math.PI : Math.PI * 2;
    for (let y = -h/2 + 5; y < h/2 - 5; y += 8) {
        const currentArc = (isHalf && y > h/2 - h*0.4) ? Math.PI * 2 : arc;
        const steps = currentArc === Math.PI ? 4 : 8;
        for (let i = 0; i <= steps; i++) {
            const a = (i / steps) * currentArc;
            const win = new THREE.Mesh(winGeo, winMat);
            win.position.set(Math.cos(a) * (r + 0.1), y, Math.sin(a) * (r + 0.1));
            win.rotation.y = -a + Math.PI / 2;
            group.add(win);
        }
    }

    return group;
}
