import * as THREE from 'three';

export function createOfficeBuilding(scene) {
    const group = new THREE.Group();
    group.position.set(10, 0, -88); // Shifted near back wall
    
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x98b8d8, roughness: 0.7 });
    const darkBlueMat = new THREE.MeshStandardMaterial({ color: 0x5a7a9a });
    const glassMat = new THREE.MeshStandardMaterial({ 
        color: 0x88ccff, 
        metalness: 0.9, 
        roughness: 0.05,
        emissive: 0x112233,
        emissiveIntensity: 0.5
    });
    const stairMat = new THREE.MeshStandardMaterial({ color: 0xdddddd });

    const width = 40; // Increased length from 22
    const height = 18;
    const depth = 14;

    // 1. Main Structure
    const mainBody = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), blueMat);
    mainBody.position.y = 9;
    mainBody.castShadow = true;
    group.add(mainBody);

    // --- ROOF PARAPET WALL (Half Wall) ---
    const pHeight = 1.2;
    const pThickness = 0.2;
    const pMat = blueMat;
    const pCapMat = blueMat;

    // Front/Back
    [depth/2, -depth/2].forEach(z => {
        const pWall = new THREE.Mesh(new THREE.BoxGeometry(width + pThickness, pHeight, pThickness), pMat);
        pWall.position.set(0, height + pHeight/2, z);
        group.add(pWall);
        const pCap = new THREE.Mesh(new THREE.BoxGeometry(width + pThickness + 0.2, 0.15, pThickness + 0.1), pCapMat);
        pCap.position.set(0, height + pHeight + 0.05, z);
        group.add(pCap);
    });
    // Sides
    [-width/2, width/2].forEach(x => {
        const pWall = new THREE.Mesh(new THREE.BoxGeometry(pThickness, pHeight, depth - pThickness), pMat);
        pWall.position.set(x, height + pHeight/2, 0);
        group.add(pWall);
        const pCap = new THREE.Mesh(new THREE.BoxGeometry(pThickness + 0.1, 0.15, depth + 0.2), pCapMat);
        pCap.position.set(x, height + pHeight + 0.05, 0);
        group.add(pCap);
    });

    // 2. NEW ROW-BASED FACADE DESIGN
    const addRound = (x, y) => {
        const g = new THREE.Group();
        // Top windows are now dark/void (no glass)
        g.add(new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), new THREE.MeshStandardMaterial({ color: 0x0a1018 })));
        g.add(new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.1, 16, 64), darkBlueMat));
        
        // Vertical Railing Grill (Based on Image) - Yellow
        const railMat = new THREE.MeshStandardMaterial({ color: 0xffcc00, metalness: 0.8, roughness: 0.2 });
        const barSpacing = 0.25;
        const railHeight = 1.8;
        const topRailY = -2.2 + railHeight;

        for (let bx = -2.1; bx <= 2.1; bx += barSpacing) {
            const circleY = -Math.sqrt(Math.max(0, 2.2 * 2.2 - bx * bx));
            if (topRailY > circleY) {
                const barH = topRailY - circleY;
                const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, barH, 0.04), railMat);
                bar.position.set(bx, circleY + barH/2, 0.1);
                g.add(bar);
            }
        }
        // Top horizontal rail for the circle
        const railW = Math.sqrt(2.2*2.2 - Math.pow(topRailY, 2)) * 2;
        const hRail = new THREE.Mesh(new THREE.BoxGeometry(railW, 0.08, 0.08), railMat);
        hRail.position.set(0, topRailY, 0.1);
        g.add(hRail);

        g.position.set(x, y, depth/2 + 0.05);
        group.add(g);
    };

    const addRect = (x, y, w, h, hasGrill = false, useGlass = true, isRailing = false) => {
        // Interior backing
        const back = new THREE.Mesh(new THREE.BoxGeometry(w-0.1, h-0.1, 0.1), new THREE.MeshStandardMaterial({ color: 0x050505 }));
        back.position.set(x, y, depth/2 + 0.02);
        group.add(back);

        if (useGlass) {
            const win = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.2), glassMat);
            win.position.set(x, y, depth/2 + 0.05);
            group.add(win);
        }

        if (isRailing) {
            const railMat = new THREE.MeshStandardMaterial({ color: 0xffcc00, metalness: 0.8, roughness: 0.2 });
            const spacing = 0.25;
            const rHeight = h * 0.4;
            for (let rx = -w/2 + 0.1; rx <= w/2 - 0.1; rx += spacing) {
                const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, rHeight, 0.04), railMat);
                bar.position.set(x + rx, y - h/2 + rHeight/2, depth/2 + 0.12);
                group.add(bar);
            }
            const topRail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.08), railMat);
            topRail.position.set(x, y - h/2 + rHeight, depth/2 + 0.12);
            group.add(topRail);
        }
        
        const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, h + 0.3, 0.1), darkBlueMat);
        frame.position.set(x, y, depth/2 + 0.01);
        group.add(frame);

        if (hasGrill) {
            const grillGroup = new THREE.Group();
            const ironMat = new THREE.MeshStandardMaterial({ color: 0xffcc00, metalness: 0.8, roughness: 0.2 });
            const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 1, roughness: 0.2 });
            
            const vCount = 4;
            const hCount = 3;
            
            for (let i = 0; i <= vCount; i++) {
                const bx = -w/2 + (i/vCount) * w;
                const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, h, 8), ironMat);
                bar.position.set(bx, 0, 0.12);
                grillGroup.add(bar);
                
                for (let j = 0; j <= hCount; j++) {
                    const by = -h/2 + (j/hCount) * h;
                    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), goldMat);
                    sphere.position.set(bx, by, 0.12);
                    grillGroup.add(sphere);
                }
            }
            
            for (let i = 0; i <= hCount; i++) {
                const by = -h/2 + (i/hCount) * h;
                const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, w, 8), ironMat);
                bar.rotation.z = Math.PI / 2;
                bar.position.set(0, by, 0.12);
                grillGroup.add(bar);
            }
            
            grillGroup.position.set(x, y, depth/2 + 0.05);
            group.add(grillGroup);
        }
    };

    const addSideRect = (x, y, z, w, h, isLeft = true, hasGrill = false, useGlass = true, isRailing = false) => {
        const sideGroup = new THREE.Group();
        
        // Interior backing
        const back = new THREE.Mesh(new THREE.BoxGeometry(w-0.1, h-0.1, 0.1), new THREE.MeshStandardMaterial({ color: 0x050505 }));
        back.position.set(0, 0, -0.03);
        sideGroup.add(back);

        // Glass
        if (useGlass) {
            const win = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.2), glassMat);
            sideGroup.add(win);
        }
        
        // Frame
        const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, h + 0.3, 0.1), darkBlueMat);
        frame.position.set(0, 0, -0.04);
        sideGroup.add(frame);

        if (hasGrill) {
            const grillGroup = new THREE.Group();
            const ironMat = new THREE.MeshStandardMaterial({ color: 0xffcc00, metalness: 0.8, roughness: 0.2 });
            const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 1, roughness: 0.2 });
            
            const vCount = 4;
            const hCount = 3;
            
            for (let i = 0; i <= vCount; i++) {
                const bx = -w/2 + (i/vCount) * w;
                const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, h, 8), ironMat);
                bar.position.set(bx, 0, 0.08);
                grillGroup.add(bar);
                
                for (let j = 0; j <= hCount; j++) {
                    const by = -h/2 + (j/hCount) * h;
                    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), goldMat);
                    sphere.position.set(bx, by, 0.08);
                    grillGroup.add(sphere);
                }
            }
            
            for (let i = 0; i <= hCount; i++) {
                const by = -h/2 + (i/hCount) * h;
                const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, w, 8), ironMat);
                bar.rotation.z = Math.PI / 2;
                bar.position.set(0, by, 0.08);
                grillGroup.add(bar);
            }
            sideGroup.add(grillGroup);
        }

        if (isRailing) {
            const railMat = new THREE.MeshStandardMaterial({ color: 0xffcc00, metalness: 0.8, roughness: 0.2 });
            const spacing = 0.25;
            const rHeight = h * 0.4;
            for (let rx = -w/2 + 0.1; rx <= w/2 - 0.1; rx += spacing) {
                const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, rHeight, 0.04), railMat);
                bar.position.set(rx, -h/2 + rHeight/2, 0.08);
                sideGroup.add(bar);
            }
            const topRail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.08), railMat);
            topRail.position.set(0, -h/2 + rHeight, 0.08);
            sideGroup.add(topRail);
        }

        sideGroup.position.set(x, y, z);
        sideGroup.rotation.y = isLeft ? -Math.PI / 2 : Math.PI / 2;
        group.add(sideGroup);
    };


    // --- TOP ROW (New Pattern: Circle, Circle, Big Rect, Circle, Circle) ---
    addRound(-15, 12.5);
    addRound(-8, 12.5);
    addRect(0, 12.5, 9, 5, false, false, true); // Big Rect (Center)
    addRound(8, 12.5);
    addRound(15, 12.5);

    // Removed vertical ribs (architectural columns) as requested

    // --- BOTTOM ROW ---
    addRect(-16, 4.5, 5, 4.5, true);
    addRect(-8, 4.5, 5, 4.5, true);
    
    // Office Entrance (Porch Style)
    const entW = 10;
    const entH = 6.5;
    const entD = 4;
    const entCav = new THREE.Mesh(new THREE.BoxGeometry(entW, entH, entD), new THREE.MeshStandardMaterial({ color: 0xeeeeee }));
    entCav.position.set(0, entH/2, depth/2 - entD/2 + 1);
    group.add(entCav);

    // Removed porch pillars

    const entBeam = new THREE.Mesh(new THREE.BoxGeometry(entW + 1.5, 1, 1.5), blueMat);
    entBeam.position.set(0, entH + 0.5, depth/2 + 1.2);
    group.add(entBeam);

    for (let i = 0; i < 3; i++) {
        const s = new THREE.Mesh(new THREE.BoxGeometry(entW + 2, 0.4, 1), stairMat);
        s.position.set(0, 0.2 + i * 0.4, depth/2 + 1.8 - i * 0.8);
        group.add(s);
    }

    const entDoor = new THREE.Mesh(new THREE.BoxGeometry(4, 5, 0.1), glassMat);
    entDoor.position.set(0, 2.5, depth/2 - entD + 1.1);
    group.add(entDoor);

    // Entrance Windows (Side panels)
    [-2.8, 2.8].forEach(ex => {
        const ew = 1.8;
        const eh = 4;
        const ewin = new THREE.Mesh(new THREE.BoxGeometry(ew, eh, 0.1), glassMat);
        ewin.position.set(ex, 2.5, depth/2 - entD + 1.1);
        group.add(ewin);
        const eframe = new THREE.Mesh(new THREE.BoxGeometry(ew + 0.2, eh + 0.2, 0.05), darkBlueMat);
        eframe.position.set(ex, 2.5, depth/2 - entD + 1.08);
        group.add(eframe);
    });

    addRect(8, 4.5, 5, 4.5, true);
    addRect(16, 4.5, 5, 4.5, true);

    // --- SIDE WINDOWS (Shifted Back) ---
    addSideRect(-width/2 - 0.05, 4.5, depth/2 - 4, 5, 4.5, true, true);  // Left side
    addSideRect(width/2 + 0.05, 4.5, depth/2 - 4, 5, 4.5, false, true); // Right side

    // --- TOP SIDE WINDOWS (Shifted Back) ---
    addSideRect(-width/2 - 0.05, 12.5, depth/2 - 4, 5, 4.5, true, false, false, true);  // Left side
    addSideRect(width/2 + 0.05, 12.5, depth/2 - 4, 5, 4.5, false, false, false, true); // Right side

    scene.add(group);
}
