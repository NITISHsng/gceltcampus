import * as THREE from 'three';

export function createBoysHostel(scene) {
    const group = new THREE.Group();
    group.position.set(85, 0, -82); // Shifted near back wall
    group.scale.set(1.5, 1.5, 1.5); // Scaled up hostel size
    
    // Materials
    const wallWhite = new THREE.MeshStandardMaterial({ color: 0xe5ebee }); // Pale cool white
    const pillarBlue = new THREE.MeshStandardMaterial({ color: 0x4a7eb0 }); // Matches the image's blue
    const darkBlue = new THREE.MeshStandardMaterial({ color: 0x2a5e90 });
    const glassMat = new THREE.MeshStandardMaterial({ 
        color: 0x1D3040, 
        metalness: 0.9, 
        roughness: 0.1, 
        transparent: true, 
        opacity: 0.6 
    });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x333333 }); // For window grills
    const innerWallMat = new THREE.MeshStandardMaterial({ color: 0xfff9c4 }); // Pale yellow for entrance
    const tankMat = new THREE.MeshStandardMaterial({ color: 0x222222 }); // Roof tanks

    const width = 58; // Increased from 52 to accommodate wider bays
    const height = 18;
    const depth = 20; // L-shape feeling

    // 1. Main Facade Block
    const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallWhite);
    body.position.set(0, height/2, 0);
    body.castShadow = true;
    group.add(body);

    // Black Roof on top
    const roofBlackMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.9 });
    const roof = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 0.4, depth + 0.2), roofBlackMat);
    roof.position.set(0, height + 0.2, 0);
    group.add(roof);

    // --- ROOF PARAPET WALL (Half Wall) ---
    const pHeight = 1.5;
    const pThickness = 0.4;
    const pMat = wallWhite;
    const pCapMat = wallWhite; // Changed from pillarBlue to match building color

    // Front/Back
    [depth/2, -depth/2].forEach(z => {
        const pWall = new THREE.Mesh(new THREE.BoxGeometry(width + pThickness, pHeight, pThickness), pMat);
        pWall.position.set(0, height + pHeight/2, z); // Lowered to roof base
        group.add(pWall);
        const pCap = new THREE.Mesh(new THREE.BoxGeometry(width + pThickness + 0.2, 0.15, pThickness + 0.1), pCapMat);
        pCap.position.set(0, height + pHeight + 0.05, z); // Lowered cap
        group.add(pCap);
    });
    // Sides
    [-width/2, width/2].forEach(x => {
        const pWall = new THREE.Mesh(new THREE.BoxGeometry(pThickness, pHeight, depth - pThickness), pMat);
        pWall.position.set(x, height + pHeight/2, 0); // Lowered to roof base
        group.add(pWall);
        const pCap = new THREE.Mesh(new THREE.BoxGeometry(pThickness + 0.1, 0.15, depth + 0.2), pCapMat);
        pCap.position.set(x, height + pHeight + 0.05, 0); // Lowered cap
        group.add(pCap);
    });

    // 2. Horizontal Bands
    const bandGeo = new THREE.BoxGeometry(width + 0.2, 0.4, depth + 0.2);
    for (let floor = 1; floor <= 3; floor++) {
        // Only the top beam (3rd floor) is same as building color, others are blue
        const bandMat = (floor === 3) ? wallWhite : pillarBlue;
        const band = new THREE.Mesh(bandGeo, bandMat);
        band.position.y = floor * 6 - 0.2;
        group.add(band);
    }

    // 3. Vertical Blue Ribs (Symmetric Pattern)
    // Updated spacing: Outer(6.6), Narrow(4.0), Wide(9.2), CenterWide(9.2)
    const ribPositions = [-width/2, -22.4, -18.4, -9.2, 0, 9.2, 18.4, 22.4, width/2];
    
    const ribHeightTotal = height + pHeight;
    const ribGeo = new THREE.BoxGeometry(1.2, ribHeightTotal, 1.2);
    ribPositions.forEach(x => {
        // Skip ribs that interfere with the entrance door areas, but ALLOW the center one (under light)
        if (x !== 0 && x > -8 && x < 8) return; 
        
        const rib = new THREE.Mesh(ribGeo, pillarBlue);
        rib.position.set(x, ribHeightTotal/2, depth/2 + 0.1);
        group.add(rib);
    });

    // --- SIDE PILLARS (Left and Right Side) ---
    [-5, 0, 5].forEach(z => {
        // Left
        const leftRib = new THREE.Mesh(ribGeo, pillarBlue);
        leftRib.position.set(-width/2 - 0.1, ribHeightTotal/2, z);
        group.add(leftRib);
        // Right
        const rightRib = new THREE.Mesh(ribGeo, pillarBlue);
        rightRib.position.set(width/2 + 0.1, ribHeightTotal/2, z);
        group.add(rightRib);
    });

    // --- BACK PILLARS (7 Pillars, Equal Spacing) ---
    for (let i = 0; i < 7; i++) {
        const x = -width/2 + (i * width/6);
        const backRib = new THREE.Mesh(ribGeo, pillarBlue);
        backRib.position.set(x, ribHeightTotal/2, -depth/2 - 0.1);
        group.add(backRib);
    }

    // --- ROOF LIGHTS ---
    ribPositions.forEach(x => {
        createRoofLight(group, x, ribHeightTotal, depth/2 + 0.1);
    });

    // 5. New Double-Bay Entrance (Based on Image) - MOVED FRONT
    const entWidth = 11; // Reduced from 13
    const entHeight = 6.3; // Reduced from 6.5
    const entDepth = 6;
    const frontOffset = 4.5; // Increased pop out from main wall
    
    // Recess for the entrance area (Yellow inner walls) - Widened
    const cavityGeo = new THREE.BoxGeometry(entWidth + 1.6, entHeight, entDepth);
    const cavity = new THREE.Mesh(cavityGeo, innerWallMat);
    cavity.position.set(0, entHeight/2, depth/2 - entDepth/2 + frontOffset);
    group.add(cavity);

    // Central Pillar (Blue)
    const centerPillar = new THREE.Mesh(new THREE.BoxGeometry(1.5, entHeight, 1.5), pillarBlue);
    centerPillar.position.set(0, entHeight/2-0.1, depth/2 + 0.1 + frontOffset);
    group.add(centerPillar);

    // Side Pillars (Blue)
    [-entWidth/2, entWidth/2].forEach(x => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(1.5, entHeight, 1.5), pillarBlue);
        p.position.set(x, entHeight/2-0.1, depth/2 + 0.1 + frontOffset);
        group.add(p);
    });

    // Top Beam (Blue) - Matches the pillars
    const beamGeo = new THREE.BoxGeometry(entWidth + 1.5, 1.2, 1.8);
    // --- ENTRANCE BALCONY ---
    const balWidthActual = entWidth + 2.1; // Increased for wider spacing
    const balconyRailGeo = new THREE.BoxGeometry(balWidthActual, 3, 0.2);
    const balconyRail = new THREE.Mesh(balconyRailGeo, wallWhite); 
    balconyRail.position.set(0, entHeight-0.39 + 0.8, depth/2 + 1.0 + frontOffset);
    group.add(balconyRail);

    // Extended side railings to join with the main wall - Shifted 0.3 further out
    const sideRailDepth = frontOffset + 1.0;
    const sideRailGeo = new THREE.BoxGeometry(0.2, 3, sideRailDepth);
    [-entWidth/2 - 0.9, entWidth/2 + 0.9].forEach(x => {
        const sideRail = new THREE.Mesh(sideRailGeo, wallWhite); 
        sideRail.position.set(x, entHeight-0.39 + 0.8, depth/2 + sideRailDepth/2);
        group.add(sideRail);
    });

    // Balcony Door behind it - Shifted to avoid collision with window
    const balDoor = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 4.5), glassMat);
    balDoor.position.set(-2.1, entHeight + 2.5, depth/2 + 0.1);
    group.add(balDoor);

    // Steps (Dark Grey)
    const stepMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const createSteps = (xOffset) => {
        for (let i = 0; i < 3; i++) {
             const step = new THREE.Mesh(new THREE.BoxGeometry(4, 0.4, 1), stepMat);
            step.position.set(xOffset, 0.9 + i * 0.4, depth/2 + 1.5 - i * 0.8 + frontOffset);
            group.add(step);
        }
    };
    createSteps(-entWidth/3.5 +.42);
    createSteps(entWidth/3.5 -.42);

    // Doors and Windows inside bays
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x3e2723 }); // Dark brown
    const createInterior = (xOffset) => {
        const door = new THREE.Mesh(new THREE.BoxGeometry(2, 4, 0.1), doorMat);
        door.position.set(xOffset - 1.5, 2.2, depth/2 - entDepth + 0.1 + frontOffset);
        group.add(door);
        const win = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 0.1), glassMat);
        win.position.set(xOffset + 1.5, 2.5, depth/2 - entDepth + 0.1 + frontOffset);
        group.add(win);
    };
    createInterior(-entWidth/3.5);
    createInterior(entWidth/3.5);


    // 6. Windows (Front, Left, and Right)
    const winGeo = new THREE.BoxGeometry(4.5, 2.8, 0.2);
    // Front face
    for (let floor = 0; floor < 3; floor++) {
        for (let i = 0; i < ribPositions.length - 1; i++) {
            const x1 = ribPositions[i];
            const x2 = ribPositions[i+1];
            let x = (x1 + x2) / 2;
            
            // Entrance area: Skip only the ground floor windows in the center
            if (x > -5.5 && x < 5.5 && floor === 0) continue; 
            
            const bayWidth = x2 - x1;
            let widthFactor = (i === 1 || i === 6) ? 0.5 : 0.7; // Reduce width for 2nd and 7th bays
            
            // Fix collision with balcony door on Floor 1
            if (floor === 1 && i === 3) {
                widthFactor = 0.5;
                x = -6; 
            }
            
            // Top floor middle 4 bays: 2 small windows and a small door (gate)
            if (floor === 2 && i >= 2 && i <= 5) {
                const doorW = 1.6;
                const winW = 1.2; // Reduced width significantly
                
                // Door shifted left - near balcony left side
                const sDoor = new THREE.Mesh(new THREE.BoxGeometry(doorW, 3.8, 0.1), doorMat);
                sDoor.position.set(x - 0.8, floor * 6 + 3.2, depth/2 + 0.05); 
                group.add(sDoor);
                
                // Two small windows - Positioned near the pillars
                const winSmallGeo = new THREE.BoxGeometry(winW, 2.8, 0.2);
                const leftSwinX = x1 + winW/2 + 0.8;
                const rightSwinX = x2 - winW/2 - 0.8;
                
                const lwin = new THREE.Mesh(winSmallGeo, glassMat);
                lwin.position.set(leftSwinX, floor * 6 + 3.6, depth/2 + 0.1); // Shifted top
                group.add(lwin);
                
                const rwin = new THREE.Mesh(winSmallGeo, glassMat);
                rwin.position.set(rightSwinX, floor * 6 + 3.6, depth/2 + 0.1); // Shifted top
                group.add(rwin);

                // --- ADDED BALCONY ---
                const balW = 3.5; // Reduced width
                const balH = 1.8;
                const balD = 1.5;
                const balGroup = new THREE.Group();
                // Floor
                const balFloor = new THREE.Mesh(new THREE.BoxGeometry(balW, 0.2, balD), pillarBlue);
                balFloor.position.set(0, 0, balD/2);
                balGroup.add(balFloor);
                // Front Railing (Expanded Grill Design)
                const grillW = balW - 0.4;
                const sideW = (balW - grillW) / 2;
                const grillMat = new THREE.MeshStandardMaterial({ color: 0xffcc00, metalness: 0.8, roughness: 0.2 });
                
                // Small solid corners
                [-1, 1].forEach(side => {
                    const bSide = new THREE.Mesh(new THREE.BoxGeometry(sideW, balH, 0.15), pillarBlue);
                    bSide.position.set(side * (grillW/2 + sideW/2), balH/2, balD);
                    balGroup.add(bSide);
                });
                
                // Vertical Grill Bars (Front)
                for (let bx = -grillW/2; bx <= grillW/2; bx += 0.2) {
                    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, balH, 0.05), grillMat);
                    bar.position.set(bx, balH/2, balD);
                    balGroup.add(bar);
                }
                // Continuous horizontal rails for the front (joining the corners)
                [0.1, balH].forEach(by => {
                    const hRail = new THREE.Mesh(new THREE.BoxGeometry(balW, 0.15, 0.16), pillarBlue);
                    hRail.position.set(0, by, balD);
                    balGroup.add(hRail);
                });

                // --- SIDE GRILLS ---
                [-balW/2, balW/2].forEach(sx => {
                    // Vertical bars for side
                    for (let bz = 0.2; bz <= balD - 0.2; bz += 0.25) {
                        const sBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, balH, 0.05), grillMat);
                        sBar.position.set(sx, balH/2, bz);
                        balGroup.add(sBar);
                    }
                    // Side rails (top/bottom)
                    [0.1, balH].forEach(by => {
                        const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.15, balD), pillarBlue);
                        sideRail.position.set(sx, by, balD/2);
                        balGroup.add(sideRail);
                    });
                    // Corner pillar
                    const cornerP = new THREE.Mesh(new THREE.BoxGeometry(0.15, balH, 0.15), pillarBlue);
                    cornerP.position.set(sx, balH/2, 0);
                    balGroup.add(cornerP);
                });
                balGroup.position.set(x, floor * 6 + 1.2, depth/2 + 0.1);
                group.add(balGroup);

                // --- TOP HOOD (Box Style from Image) ---
                const hoodW = balW + 0.2;
                const hoodH = 2.5;
                const hoodD = balD - 0.2;
                const hood = new THREE.Mesh(new THREE.BoxGeometry(hoodW, hoodH, hoodD), pillarBlue);
                // Position it above the windows, extending towards the roof
                hood.position.set(x, floor * 6 + 6.4, depth/2 + hoodD/2 + 0.1);
                group.add(hood);
                
                continue;
            }

            // Window with Grill
            const winW = bayWidth * widthFactor;
            const winH = 2.8;
            const win = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.05), glassMat);
            win.position.set(x, 3.6 + floor * 6, depth/2 + 0.1);
            group.add(win);
            
            // Add Grill Bars
            const vCount = 3;
            for(let gi=0; gi<=vCount; gi++) {
                const gx = -winW/2 + (gi/vCount)*winW;
                const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, winH, 0.05), ironMat);
                vBar.position.set(x + gx, 3.6 + floor * 6, depth/2 + 0.13);
                group.add(vBar);
            }
            const hBar = new THREE.Mesh(new THREE.BoxGeometry(winW, 0.05, 0.05), ironMat);
            hBar.position.set(x, 3.6 + floor * 6, depth/2 + 0.13);
            group.add(hBar);
        }
    }
    // --- Helper for Balcony and Hood ---
    const addBalconyDesign = (x, y, z, rotation, balW, balH, balD) => {
        const balGroup = new THREE.Group();
        balGroup.rotation.y = rotation;
        
        // Floor
        const balFloor = new THREE.Mesh(new THREE.BoxGeometry(balW, 0.2, balD), pillarBlue);
        balFloor.position.set(0, 0, balD/2);
        balGroup.add(balFloor);

        // Front Railing
        const grillW = balW - 0.4;
        const sideW = (balW - grillW) / 2;
        const grillMat = new THREE.MeshStandardMaterial({ color: 0xffcc00, metalness: 0.8, roughness: 0.2 });

        [-1, 1].forEach(side => {
            const bSide = new THREE.Mesh(new THREE.BoxGeometry(sideW, balH, 0.15), pillarBlue); // Changed back to pillarBlue
            bSide.position.set(side * (grillW/2 + sideW/2), balH/2, balD);
            balGroup.add(bSide);
        });

        for (let bx = -grillW/2; bx <= grillW/2; bx += 0.2) {
            const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, balH, 0.05), grillMat);
            bar.position.set(bx, balH/2, balD);
            balGroup.add(bar);
        }

        [0.1, balH].forEach(by => {
            const hRail = new THREE.Mesh(new THREE.BoxGeometry(balW, 0.15, 0.16), pillarBlue); // Changed back to pillarBlue
            hRail.position.set(0, by, balD);
            balGroup.add(hRail);
        });

        // Side Railings
        [-balW/2, balW/2].forEach(sx => {
            for (let bz = 0.2; bz <= balD - 0.2; bz += 0.25) {
                const sBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, balH, 0.05), grillMat);
                sBar.position.set(sx, balH/2, bz);
                balGroup.add(sBar);
            }
            [0.1, balH].forEach(by => {
                const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.15, balD), pillarBlue); // Changed back to pillarBlue
                sideRail.position.set(sx, by, balD/2);
                balGroup.add(sideRail);
            });
            const cornerP = new THREE.Mesh(new THREE.BoxGeometry(0.15, balH, 0.15), pillarBlue); // Changed back to pillarBlue
            cornerP.position.set(sx, balH/2, 0);
            balGroup.add(cornerP);
        });

        balGroup.position.set(x, y, z);
        group.add(balGroup);

        // Hood
        const hoodW = balW + 0.2;
        const hoodH = 2.5;
        const hoodD = balD - 0.2;
        const hoodMat = pillarBlue;
        const hood = new THREE.Mesh(new THREE.BoxGeometry(hoodW, hoodH, hoodD), hoodMat);
        
        const hoodContainer = new THREE.Group();
        hoodContainer.rotation.y = rotation;
        hood.position.set(0, hoodH/2, hoodD/2);
        hoodContainer.add(hood);
        hoodContainer.position.set(x, y + 3.9, z); // Lowered from 5.2
        group.add(hoodContainer);
    };

    // Side faces
    const sideWinGeo = new THREE.BoxGeometry(0.2, 2.8, 3.5); 
    for (let floor = 0; floor < 3; floor++) {
        for (let z = -7.5; z <= 7.5; z += 5) {
            // Left Side
            if (floor === 1 || floor === 2) {
                // Window made as gate (door)
                const sGate = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.8, 1.8), doorMat);
                sGate.position.set(-width/2 - 0.05, floor * 6 + 3.2, z);
                group.add(sGate);
                // Balcony and Hood
                addBalconyDesign(-width/2 - 0.1, floor * 6 + 1.2, z, -Math.PI/2, 2.50, 1.8, 1.5);
            } else {
                const leftWin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.8, 3.5), glassMat);
                leftWin.position.set(-width/2 - 0.1, 3.6 + floor * 6, z);
                group.add(leftWin);
                // Side Grill (Left)
                const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 3.5), ironMat);
                hBar.position.set(-width/2 - 0.08, 3.6 + floor * 6, z);
                group.add(hBar);
            }

            // Right Side
            if (floor === 1 || floor === 2) {
                // Window made as gate (door)
                const sGate = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.8, 1.8), doorMat);
                sGate.position.set(width/2 + 0.05, floor * 6 + 3.2, z);
                group.add(sGate);
                // Balcony and Hood
                addBalconyDesign(width/2 + 0.1, floor * 6 + 1.2, z, Math.PI/2, 2.50, 1.8, 1.5);
            } else {
                const rightWin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.8, 3.5), glassMat);
                rightWin.position.set(width/2 + 0.1, 3.6 + floor * 6, z);
                group.add(rightWin);
                // Side Grill (Right)
                const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 3.5), ironMat);
                hBar.position.set(width/2 + 0.08, 3.6 + floor * 6, z);
                group.add(hBar);
            }
        }
    }
    // Back face windows - 6 columns between the 7 pillars
    for (let floor = 0; floor < 3; floor++) {
        for (let i = 0; i < 6; i++) {
            const x1 = -width/2 + (i * width/6);
            const x2 = -width/2 + ((i+1) * width/6);
            const x = (x1 + x2) / 2;
            
            if (floor === 1 || floor === 2) {
                // Window made as gate (door)
                const sGate = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.8, 0.2), doorMat);
                sGate.position.set(x, floor * 6 + 3.2, -depth/2 - 0.05);
                group.add(sGate);
                // Balcony and Hood (facing back)
                addBalconyDesign(x, floor * 6 + 1.2, -depth/2 - 0.1, Math.PI, 4.5, 1.8, 1.5);
            } else {
                const backWin = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.8, 0.05), glassMat);
                backWin.position.set(x, 3.6 + floor * 6, -depth/2 - 0.1);
                group.add(backWin);
                // Back Grill
                const hBar = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.05, 0.05), ironMat);
                hBar.position.set(x, 3.6 + floor * 6, -depth/2 - 0.13);
                group.add(hBar);
            }
        }
    }

    // 7. Roof Water Tanks
    const tankGeo = new THREE.CylinderGeometry(1.5, 1.5, 2, 16);
    const cornerPositions = [
        { x: -width/2 + 4, z: -depth/2 + 4 },
        { x: width/2 - 4,  z: -depth/2 + 4 },
        { x: -width/2 + 4, z: depth/2 - 4 },
        { x: width/2 - 4,  z: depth/2 - 4 }
    ];
    cornerPositions.forEach(pos => {
        const tank = new THREE.Mesh(tankGeo, tankMat);
        tank.position.set(pos.x, height + 1, pos.z);
        group.add(tank);
    });

    scene.add(group);
}

export function createRoofLight(parent, x, y, z) {
    const lightGroup = new THREE.Group();
    lightGroup.position.set(x, y, z);
    
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.3 });
    const headMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.6 });
    const glowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 5 });

    const poleH = 2.0;
    const poleR = 0.08;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(poleR, poleR, poleH, 12), poleMat);
    pole.position.y = poleH / 2;
    lightGroup.add(pole);

    const armGroup = new THREE.Group();
    armGroup.position.set(0, poleH - 0.1, 0);
    const angle = Math.PI / 6;
    armGroup.rotation.x = -angle;

    const armL = 1.5;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(poleR, poleR, armL, 12), poleMat);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(0, 0, armL / 2);
    armGroup.add(arm);

    const headW = 0.5;
    const headH = 0.2;
    const headD = 0.6;
    const head = new THREE.Mesh(new THREE.BoxGeometry(headW, headH, headD), headMat);
    head.position.set(0, 0, armL + headD / 2 - 0.1); 
    armGroup.add(head);

    const glow = new THREE.Mesh(new THREE.PlaneGeometry(headW * 0.8, headD * 0.8), glowMat);
    glow.rotation.x = Math.PI / 2;
    glow.position.set(0, -headH / 2 - 0.01, armL + headD / 2 - 0.1);
    armGroup.add(glow);

    const light = new THREE.SpotLight(0xffffff, 50); 
    light.position.set(0, -headH / 2, armL + headD / 2 - 0.1);
    light.angle = Math.PI / 3;
    light.penumbra = 0.5;
    light.distance = 60;
    light.castShadow = true;
    
    const target = new THREE.Object3D();
    target.position.set(0, -10, armL + headD / 2 - 0.1 + 2);
    armGroup.add(target);
    light.target = target;
    
    armGroup.add(light);
    lightGroup.add(armGroup);

    parent.add(lightGroup);
}
