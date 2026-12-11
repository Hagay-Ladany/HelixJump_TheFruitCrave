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

      // A shared atlas for the recessed top panel, bevel, fascia and underside.
      // The upper surface stays exactly at the collision height.
      wedgeGeometry(inner, outer, angle) {
        const shape = new THREE.Shape();
        const pad = .037;
        const depth = .49, bevel = .052;
        shape.absarc(0,0,outer,pad,angle-pad,false);
        shape.absarc(0,0,inner,angle-pad,pad,true);
        shape.closePath();
        const geo = new THREE.ExtrudeGeometry(shape,{
          depth,bevelSegments:3,bevelSize:.044,bevelThickness:bevel,curveSegments:7
        });
        geo.faces.forEach((face,i) => {
          geo.faceVertexUvs[0][i] = [face.a,face.b,face.c].map(id => {
            const {x,y,z} = geo.vertices[id];
            const u = (Math.atan2(y,x)-pad)/(angle-2*pad);
            const r = (Math.hypot(x,y)-inner)/(outer-inner);
            const v = face.normal.z > .99 ? 1 - .5*r :
              face.normal.z < -.99 ? .002 : .495*(z+bevel)/(depth+2*bevel);
            return new THREE.Vector2(u,v);
          });
        });
        geo.translate(0,0,CONFIG.PHYSICS.TOP-depth-bevel);
        geo.rotateX(-Math.PI/2);
        return geo;
      },

      tileMaterial(color, hazard=false, arrow=0) {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 512;
        const ctx = c.getContext('2d');
        const ink = '#161342';
        ctx.fillStyle = hazard ? '#ff2244' : '#' + color.toString(16).padStart(6,'0');
        ctx.fillRect(0,0,256,512);
        const grad = ctx.createLinearGradient(0,0,0,512);
        for (const [row,shade] of [
          [0,'#1a114aca'],[52,'#1513563d'],[152,'#ffffff07'],[235,'#ffffff66'],
          [254,'#ffffffaa'],[256,ink],[263,ink],[266,'#ffffffed'],[278,'#ffffff44'],
          [283,'#1c14515c'],[300,'#1d145d88'],[310,'#140d4590'],[313,'#ffffff48'],
          [319,'#ffffff04'],[430,'#19105478'],[434,'#181044d0'],[452,'#1d1542df'],
          [454,'#ffffff95'],[463,'#ffffff65'],[466,'#1d16499e'],[487,ink],[512,ink]
        ]) grad.addColorStop(row/512,shade);
        ctx.fillStyle=grad;
        ctx.fillRect(0,0,256,512);
        ctx.strokeStyle=ink;
        ctx.lineWidth=12;
        ctx.strokeRect(0,0,256,512);
        ctx.lineJoin='round';
        ctx.strokeStyle='#ffffffaa';
        ctx.lineWidth=5;
        ctx.strokeRect(13,14,230,227);
        if (hazard) {
          ctx.fillStyle = '#630b39';
          for(let x=-256;x<280;x+=98) {
            ctx.beginPath();
            ctx.moveTo(x,8); ctx.lineTo(x+42,8);
            ctx.lineTo(x+205,247); ctx.lineTo(x+163,247); ctx.fill();
          }
          ctx.fillStyle='#ff1731';
          ctx.beginPath(); ctx.arc(128,142,77,0,2*Math.PI); ctx.fill();
          ctx.strokeStyle='#fff3de'; ctx.lineWidth=9; ctx.stroke();
          ctx.fillStyle='#fffbe9'; ctx.font='bold 152px sans-serif'; ctx.textAlign='center';
          ctx.fillText('!',128,196);
          ctx.fillRect(35,370,186,12);
        } else {
          // Enamel edge studs and chevrons pointing into the nearest opening.
          for (const x of [29,227]) {
            ctx.fillStyle='#24144999';
            ctx.beginPath(); ctx.arc(x,375,13,0,2*Math.PI); ctx.fill();
            ctx.fillStyle='#e5feffb3';
            ctx.beginPath(); ctx.arc(x,372,8,0,2*Math.PI); ctx.fill();
          }
          if (arrow) {
            ctx.translate(128,150);
            ctx.scale(arrow,1);
            for(const x of [-58,6]) {
              ctx.beginPath();
              ctx.moveTo(x,-42); ctx.lineTo(x+46,0); ctx.lineTo(x,42);
              ctx.strokeStyle='#173b69af'; ctx.lineWidth=36; ctx.stroke();
              ctx.strokeStyle='#fffbe0'; ctx.lineWidth=21; ctx.stroke();
            }
          }
        }
        const map = new THREE.CanvasTexture(c);
        map.anisotropy = 4;
        return new THREE.MeshBasicMaterial({map});
      },

      shadowTexture() {
        const canvas = document.createElement('canvas');
        canvas.height=canvas.width=64;
        const ctx = canvas.getContext('2d');
        const gradient = ctx.createRadialGradient(32,32,0,32,32,32);
        gradient.addColorStop(0,'white');
        gradient.addColorStop(.54,'#ffffff99');
        gradient.addColorStop(1,'#ffffff00');
        ctx.fillStyle=gradient;
        ctx.fillRect(0,0,64,64);
        return new THREE.CanvasTexture(canvas);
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
        const shell = new THREE.Group();
        group.add(shell);
        const radius = CONFIG.PHYSICS.RADIUS;
        const paint = color => new THREE.MeshBasicMaterial({color});
        const ink = paint(0x291233), ivory = paint(0xfffee9), blush = paint(0xff5455);
        const sphere = new THREE.SphereGeometry(1, 32, 20);
        const oval = (parent,material,x,y,z,w,h,d) => {
          const mesh = new THREE.Mesh(sphere,material);
          mesh.position.set(x,y,z);
          mesh.scale.set(w,h,d);
          parent.add(mesh);
          return mesh;
        };

        // A speckled citrus rind with a warm reflected band near the base.
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        const gradient = ctx.createLinearGradient(0,0,0,256);
        for (const [y,c] of [[0,'#ffeb57'],[.33,'#ffae0d'],[.58,'#ff8b06'],[.8,'#ff5011'],[1,'#ffb238']]) {
          gradient.addColorStop(y,c);
        }
        ctx.fillStyle = gradient;
        ctx.fillRect(0,0,512,256);
        for (let i=0;i<630;i++) {
          ctx.fillStyle = i%2 ? '#ffd52c65' : '#d04b002e';
          ctx.beginPath();
          ctx.arc((i*191)%512,(i*i*3+i*41)%251,1+i%3*.33,0,2*Math.PI);
          ctx.fill();
        }
        const bodyMat = new THREE.MeshPhongMaterial({
          map:new THREE.CanvasTexture(canvas), shininess:38, specular:0xc69856, emissive:0xff5500
        });
        oval(shell,bodyMat,0,0,0,radius,radius,radius);
        const rim = radius+.018;
        oval(shell,new THREE.MeshBasicMaterial({color:0x481636,side:THREE.BackSide}),0,0,0,rim,rim,rim);
        const leaf = new THREE.Group();
        leaf.position.set(0,radius-.003,0);
        shell.add(leaf);
        oval(leaf,this.enamel(0x7dde0a,0x459e0a,.32),.156,0,0,.19,.08,.06);
        oval(leaf,paint(0xd5ff60),.143,.017,.054,.114,.012,.007).rotation.z=.08;
        oval(shell,this.enamel(0x813710),-.02,radius+.025,0,.031,.104,.035).rotation.z=.33;
        const eyes = new THREE.Group();
        eyes.position.set(0,.03,0);
        shell.add(eyes);
        for (const s of [-1,1]) {
          const x = s*.174;
          oval(eyes,ink,x,0,.415,.066,.095,.04);
          oval(eyes,ivory,x-.019,.034,.452,.023,.025,.012);
          oval(eyes,ivory,x+.019,-.03,.453,.009,.01,.006);
          oval(shell,blush,s*.268,-.058,.36,.066,.035,.021).rotation.y=s*.64;
        }
        const smile = new THREE.Group();
        smile.position.set(0,-.088,.455);
        shell.add(smile);
        const grin = new THREE.Shape();
        grin.moveTo(-.13,0);
        grin.quadraticCurveTo(0,-.028,.13,.01);
        grin.bezierCurveTo(.10,-.16,-.09,-.17,-.13,0);
        smile.add(new THREE.Mesh(new THREE.ShapeGeometry(grin),ink));
        oval(smile,blush,.006,-.089,.003,.068,.029,.006);
        oval(smile,ivory,-.048,-.023,.004,.029,.019,.006);
        oval(shell,ivory,-.209,.243,.327,.064,.024,.026).rotation.z=.59;
        const aura = new THREE.Mesh(
          new THREE.TorusGeometry(.62,.036,10,48),
          new THREE.MeshBasicMaterial({color:0x38bdf8,transparent:true,opacity:0,depthWrite:false})
        );
        aura.rotation.x = Math.PI/2;
        group.add(aura);
        group.userData = {shell,bodyMat,aura,leaf,eyes,smile};
        return group;
      },

      // Keep the detailed native color glyphs readable against every stage.
      // Bake each item once per level, including a contrasting sticker edge.
      pickupTexture(type) {
        const glyph = {apple:'🍎',banana:'🍌',choco:'🍫',diamond:'💎',rotten:'🤢',cockroach:'🪳'}[type];
        const canvas = document.createElement('canvas');
        canvas.width=canvas.height=256;
        const ctx=canvas.getContext('2d');
        ctx.textAlign='center';
        ctx.textBaseline='middle';
        ctx.font='165px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
        const draw = symbol => ctx.fillText(symbol,128,134);
        draw(glyph);
        if (type==='cockroach') {
          const pixels=ctx.getImageData(0,0,256,256).data;
          let colored=false;
          for(let i=0;i<pixels.length;i+=4) {
            if(pixels[i] > pixels[i+2]+12) { colored=true; break; }
          }
          if(!colored) { ctx.clearRect(0,0,256,256); draw('🐛'); }
        }
        const outline = (color,radius,drop) => {
          const layer = document.createElement('canvas');
          layer.width=layer.height=256;
          const brush=layer.getContext('2d');
          for(let a=0;a<Math.PI*2;a+=Math.PI/10) {
            brush.drawImage(canvas, radius*Math.cos(a),drop+radius*Math.sin(a));
          }
          brush.globalCompositeOperation='source-in';
          brush.fillStyle=color;
          brush.fillRect(0,0,256,256);
          ctx.globalCompositeOperation='destination-over';
          ctx.drawImage(layer,0,0);
        };
        outline('#fffde5',7,0);
        outline('#201443',5,3);
        return new THREE.CanvasTexture(canvas);
      },

      createPickupModel(type, textures) {
        if (!textures.has(type)) textures.set(type,this.pickupTexture(type));
        const group = new THREE.Group();
        const icon = new THREE.Sprite(new THREE.SpriteMaterial({
          map:textures.get(type),transparent:true,depthWrite:false,fog:false
        }));
        icon.scale.setScalar(1.14);
        group.add(icon);
        const shadow = new THREE.Mesh(new THREE.PlaneGeometry(.92,.92),
          new THREE.MeshBasicMaterial({map:textures.get('shadow'),color:0x1a053b,transparent:true,opacity:.6,depthWrite:false}));
        shadow.rotation.x=-Math.PI/2;
        shadow.position.y=CONFIG.PHYSICS.TOP+.009;
        group.add(shadow);
        group.userData={icon,shadow};
        return group;
      },

      createGhost() {
        const g = new THREE.Group();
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
        return g;
      }
    };

    // =========================================================================
