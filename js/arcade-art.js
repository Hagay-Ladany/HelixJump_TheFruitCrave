'use strict';

// 3. ARCADE ART 3D MODELS (Merged from PR #9 js/arcade-art.js + Upgrades)
    // =========================================================================
    const ArcadeArt = {
      enamel(color, emissive = 0x000000, emissiveIntensity = 0.15) {
        return new THREE.MeshStandardMaterial({
          color,
          roughness: 0.28,
          metalness: 0.12,
          emissive,
          emissiveIntensity
        });
      },

      // Top and wall share a texture atlas. Wrap the top along the arc so the
      // stripe markings and edge highlights stay aligned on every wedge.
      wedgeGeometry(inner, outer, angle) {
        const shape = new THREE.Shape();
        const pad = .032;
        shape.absarc(0, 0, outer, pad, angle - pad, false);
        shape.absarc(0, 0, inner, angle - pad, pad, true);
        shape.closePath();
        const geometry = new THREE.ExtrudeGeometry(shape, {
          depth: .34, bevelSegments: 2, bevelSize: .046, bevelThickness: .045,
          curveSegments: 5
        });
        geometry.faces.forEach((face, i) => {
          const ids = [face.a,face.b,face.c];
          geometry.faceVertexUvs[0][i] = ids.map(id => {
            const {x,y,z} = geometry.vertices[id];
            const u = Math.atan2(y,x) / angle;
            const radial = (Math.hypot(x,y) - inner) / (outer - inner);
            return new THREE.Vector2(u, face.normal.z > .95
              ? .52 + .46 * radial
              : .03 + .44 * (z + .045) / .43);
          });
        });
        geometry.rotateX(-Math.PI/2);
        return geometry;
      },

      tileMaterial(color, hazard = false) {
        const c = document.createElement('canvas');
        c.width = c.height = 256;
        const ctx = c.getContext('2d');
        ctx.fillStyle = hazard ? '#ff183d' : '#' + color.toString(16).padStart(6, '0');
        ctx.fillRect(0,0,256,256);
        if (hazard) {
          ctx.fillStyle = '#730c37';
          for (let i=-128;i<384;i+=86) {
            ctx.beginPath();
            ctx.moveTo(i,0); ctx.lineTo(i+34,0);
            ctx.lineTo(i+104,128); ctx.lineTo(i+70,128); ctx.fill();
          }
          ctx.fillStyle = 'white';
          ctx.font = 'bold 108px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('!',128,103);
        }
        const gradient = ctx.createLinearGradient(0,0,0,256);
        for (const [position, shade] of [
          [0,'#ffffffa0'],[.12,'#ffffff40'],[.35,'#ffffff00'],[.5,'#19105250'],
          [.51,'#ffffffcc'],[.58,'#ffffff30'],[.63,'#15005233'],
          [.84,'#17004399'],[.9,'#200046bc'],[.93,'#ffffff65'],[1,'#13083c']
        ]) gradient.addColorStop(position, shade);
        ctx.fillStyle = gradient;
        ctx.fillRect(0,0,256,256);
        ctx.strokeStyle = '#ffffff9c';
        ctx.lineWidth = 5;
        ctx.strokeRect(16,13,224,105);
        const texture = new THREE.CanvasTexture(c);
        return new THREE.MeshBasicMaterial({map:texture});
      },

      createPoleTexture() {
        const c = document.createElement('canvas');
        c.width = 512; c.height = 256;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#5b40ae';
        ctx.fillRect(0,0,512,256);
        for (let i = -512; i < 768; i+=256) {
          ctx.fillStyle = '#8260dc';
          ctx.beginPath();
          ctx.moveTo(i,0); ctx.lineTo(i+114,0);
          ctx.lineTo(i+370,256); ctx.lineTo(i+256,256);
          ctx.fill();
          ctx.strokeStyle = '#aa82ed';
          ctx.lineWidth = 5;
          ctx.stroke();
        }
        const texture = new THREE.CanvasTexture(c);
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        return texture;
      },

      createFruitHero() {
        const group = new THREE.Group();
        const ink = new THREE.MeshBasicMaterial({color:0x281332});
        const white = new THREE.MeshBasicMaterial({color:0xfffce3});
        const pink = new THREE.MeshBasicMaterial({color:0xff5255});
        const sphere = new THREE.SphereGeometry(1,24,16);
        function oval(mat, x,y,z, w,h,d) {
          const part = new THREE.Mesh(sphere,mat);
          part.position.set(x,y,z);
          part.scale.set(w,h,d);
          group.add(part);
          return part;
        }
        const bodyMat = new THREE.MeshPhongMaterial({
          color:0xff9207, emissive:0xff4600, shininess:45, specular:0xffe889
        });
        const body = oval(bodyMat,0,0,0,.42,.42,.42);
        oval(new THREE.MeshBasicMaterial({color:0x401638,side:THREE.BackSide}),0,0,0,.44,.44,.44);
        const leaf = oval(this.enamel(0x87f518,0x46ba16,.28),.12,.47,0,.19,.08,.065);
        leaf.rotation.z = .48;
        oval(this.enamel(0x823614),-.02,.46,0,.032,.107,.034).rotation.z = .29;
        for (const sign of [-1,1]) {
          const x = sign*.164;
          oval(ink,x,.045,.382,.063,.093,.043);
          oval(white,x-.015,.08,.421,.021,.022,.012);
          oval(pink,sign*.25,-.054,.33,.06,.032,.021).rotation.y = sign*.68;
        }
        oval(ink,0,-.099,.41,.113,.082,.018);
        oval(pink,0,-.13,.42,.075,.039,.014);
        oval(white,-.18,.244,.294,.066,.024,.02).rotation.z = .54;
        const aura = new THREE.Mesh(
          new THREE.TorusGeometry(.56,.045,10,28),
          new THREE.MeshBasicMaterial({color:0x38bdf8,transparent:true,opacity:0,depthWrite:false})
        );
        aura.rotation.x = Math.PI / 2;
        group.add(aura);
        group.userData = {body,bodyMat,aura,leaf};
        return group;
      },

      createPickupModel(type) {
        const g = new THREE.Group();
        if (type === 'apple') {
          const red = this.enamel(0xef233c, 0x9b111e, 0.2);
          const l1 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), red);
          const l2 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), red);
          l1.position.x = -0.09; l2.position.x = 0.09;
          l1.scale.y = 1.08; l2.scale.y = 1.08;
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.18, 6), this.enamel(0x5c3a21));
          stem.position.y = 0.28;
          const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), this.enamel(0x22c55e));
          leaf.scale.set(1.4, 0.4, 0.8);
          leaf.position.set(0.1, 0.3, 0);
          leaf.rotation.z = 0.4;
          g.add(l1, l2, stem, leaf);
        } else if (type === 'banana') {
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.22, 0.24, 0),
            new THREE.Vector3(-0.14, -0.09, 0),
            new THREE.Vector3(0.25, -0.13, 0)
          ]);
          const tube = new THREE.Mesh(
            new THREE.TubeGeometry(curve, 16, 0.095, 10, false),
            this.enamel(0xfde047, 0xf59e0b, 0.22)
          );
          const tip1 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), this.enamel(0x713f12));
          tip1.position.set(-0.22, 0.24, 0);
          const tip2 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), this.enamel(0x713f12));
          tip2.position.set(0.25, -0.13, 0);
          g.add(tube, tip1, tip2);
        } else if (type === 'choco') {
          const base = new THREE.Mesh(
            new THREE.BoxGeometry(0.46, 0.58, 0.14),
            this.enamel(0x5c3317, 0x3b1f0e, 0.18)
          );
          g.add(base);
          const sqMat = this.enamel(0x7b4420);
          for (let r = -1; r <= 1; r++) {
            for (let c = -0.5; c <= 0.5; c += 1) {
              const sq = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.15, 0.08), sqMat);
              sq.position.set(c * 0.2, r * 0.17, 0.06);
              g.add(sq);
            }
          }
          g.rotation.z = -0.2;
        } else if (type === 'diamond') {
          const gem = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.36, 0),
            new THREE.MeshPhongMaterial({
              color: 0x38bdf8,
              emissive: 0x0284c7,
              emissiveIntensity: 0.45,
              shininess: 140,
              flatShading: true
            })
          );
          g.add(gem);
        } else if (type === 'rotten') {
          const blob = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.28, 0),
            this.enamel(0x65a30d, 0x365314, 0.35)
          );
          const fume = new THREE.Mesh(
            new THREE.SphereGeometry(0.1, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0xa3e635, transparent: true, opacity: 0.65 })
          );
          fume.position.set(0.14, 0.32, 0);
          g.add(blob, fume);
        } else {
          // Cockroach
          const shell = new THREE.Mesh(
            new THREE.SphereGeometry(0.24, 12, 12),
            this.enamel(0x3f2305, 0x1c1917, 0.2)
          );
          shell.scale.set(0.8, 0.55, 1.45);
          const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff2a2a });
          [-0.08, 0.08].forEach(x => {
            const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), eyeMat);
            e.position.set(x, 0.06, 0.3);
            g.add(e);
          });
          g.add(shell);
        }
        return g;
      },

      createEnemyModel(type, level) {
        const g = new THREE.Group();
        if (type === 'monster') {
          const colors = { 1: 0x32cd32, 2: 0x22c55e, 3: 0x8a2be2, 4: 0xff8c00, 5: 0xff4500, 6: 0x9333ea };
          const scale = level >= 5 ? 1.15 : 1.0;
          const body = new THREE.Mesh(
            new THREE.BoxGeometry(0.56 * scale, 0.56 * scale, 0.56 * scale),
            this.enamel(colors[level] || 0x32cd32, 0x111111, 0.15)
          );
          body.castShadow = true;
          g.add(body);
          const hornMat = this.enamel(0xfef08a);
          [-0.2, 0.2].forEach(x => {
            const horn = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 6), hornMat);
            horn.position.set(x, 0.38 * scale, 0);
            horn.rotation.z = x < 0 ? 0.3 : -0.3;
            g.add(horn);
          });
          const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
          [-0.13, 0.13].forEach(x => {
            const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), eyeMat);
            eye.position.set(x, 0.08, 0.28 * scale);
            g.add(eye);
          });
        } else if (type === 'bat') {
          const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), this.enamel(0x1f2937));
          g.add(body);
          const wingMat = this.enamel(0x374151);
          const wL = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 4), wingMat);
          wL.rotation.z = Math.PI / 2;
          wL.position.x = -0.36;
          const wR = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 4), wingMat);
          wR.rotation.z = -Math.PI / 2;
          wR.position.x = 0.36;
          const eyeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
          [-0.08, 0.08].forEach(x => {
            const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), eyeMat);
            e.position.set(x, 0.06, 0.21);
            g.add(e);
          });
          g.add(wL, wR);
          g.userData = { wL, wR };
        } else {
          // Flying Ghost (Level 6 Finale)
          const ghostMat = new THREE.MeshStandardMaterial({
            color: 0xe0f2fe,
            emissive: 0x38bdf8,
            emissiveIntensity: 0.45,
            transparent: true,
            opacity: 0.85
          });
          const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 14), ghostMat);
          head.position.y = 0.16;
          const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.52, 12), ghostMat);
          skirt.position.y = -0.1;
          const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
          [-0.1, 0.1].forEach(x => {
            const e = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
            e.position.set(x, 0.2, 0.24);
            g.add(e);
          });
          g.add(head, skirt);
        }
        return g;
      }
    };

    // =========================================================================
