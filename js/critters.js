'use strict';

// Build one set of geometries per stage. Instances share the meshes' resources,
// but have independent joints and patrol phases.
class Critters {
  constructor() {
    this.ball = new THREE.SphereGeometry(1,18,12);
    this.cone = new THREE.ConeGeometry(1,1,14);
    this.colors = new Map();
    this.parts = new Map();
  }

  mesh(parent, geometry, color, x,y,z, sx=1,sy=1,sz=1, flat=false) {
    const key = color + ':' + flat;
    if (!this.colors.has(key)) {
      this.colors.set(key, flat ? new THREE.MeshBasicMaterial({color}) :
        new THREE.MeshPhongMaterial({color, specular:0x27243c, shininess:26, emissive:color, emissiveIntensity:.17}));
    }
    const obj = new THREE.Mesh(geometry,this.colors.get(key));
    obj.position.set(x,y,z);
    obj.scale.set(sx,sy,sz);
    parent.add(obj);
    return obj;
  }

  shape(name, make) {
    if (!this.parts.has(name)) this.parts.set(name,make());
    return this.parts.get(name);
  }

  wing() {
    const path = new THREE.Shape();
    path.moveTo(0,.08);
    path.quadraticCurveTo(.33,.52,.73,.38);
    path.quadraticCurveTo(.57,.26,.6,-.09);
    path.quadraticCurveTo(.40,.07,.32,-.19);
    path.quadraticCurveTo(.19,-.055,0,-.22);
    path.closePath();
    const geo = new THREE.ExtrudeGeometry(path,{depth:.018,curveSegments:7,bevelSegments:2,bevelSize:.01,bevelThickness:.01});
    // Bow the membranes back from the knuckle.
    for(const v of geo.vertices) v.z -= .23*v.x*v.x;
    geo.computeFaceNormals();
    geo.computeVertexNormals();
    return geo;
  }

  bat() {
    const group = new THREE.Group(), wings = [];
    const ink = 0x160e32;
    this.mesh(group,this.ball,0x322057,0,0,0,.272,.27,.248);
    this.mesh(group,this.ball,0x684195,0,-.14,.118,.15,.14,.088);
    for (const side of [-1,1]) {
      const joint = new THREE.Group();
      joint.position.set(.169*side,.016,-.08);
      joint.scale.x=side;
      group.add(joint);
      wings.push(joint);
      const wing = this.shape('wing',()=>this.wing());
      this.mesh(joint,wing,ink,0,0,0,1,1,1,true);
      this.mesh(joint,wing,0x9e48d4,.008,-.001,.033,.94,.80,1);
      for (const [x,y] of [[.3,-.13],[.55,-.05]]) {
        const rib = this.shape('rib'+x,()=>new THREE.TubeGeometry(
          new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,.02,.079),
            new THREE.Vector3(x*.84,.33,.085),new THREE.Vector3(x,y,.08-.23*x*x)),8,.014,5,false));
        this.mesh(joint,rib,ink,0,0,0,1,1,1,true);
      }
      this.mesh(group,this.cone,0x291747,side*.165,.239,.03,.127,.36,.113).rotation.z=-side*.33;
      this.mesh(group,this.cone,0xff628b,side*.174,.264,.079,.069,.18,.064).rotation.z=-side*.33;
      this.mesh(group,this.ball,0xff3046,side*.109,.039,.225,.078,.058,.027,true).rotation.z=side*.35;
      this.mesh(group,this.ball,0xfff9a3,side*.105,.034,.252,.027,.036,.01,true);
      this.mesh(group,this.cone,0xfffaed,side*.063,-.102,.233,.033,.115,.033,true).rotation.x=Math.PI;
    }
    group.userData = {wings};
    return group;
  }

  monster() {
    const group = new THREE.Group(), feet = [], hands = [], pupils = [];
    const ink = 0x10192b;
    const body = this.shape('body',()=>{
      const geo = new THREE.BoxGeometry(.72,.66,.6,8,8,8);
      for (const v of geo.vertices) {
        const centre = v.clone().clamp(new THREE.Vector3(-.21,-.18,-.15),new THREE.Vector3(.21,.18,.15));
        v.sub(centre).setLength(.15).add(centre);
      }
      geo.mergeVertices();
      geo.computeFaceNormals();
      geo.computeVertexNormals();
      return geo;
    });
    this.mesh(group,body,0x3dbe20,0,0,0);
    this.mesh(group,this.ball,ink,0,-.128,.301,.195,.102,.03,true);
    this.mesh(group,this.ball,0xf8556b,0,-.179,.33,.101,.044,.012,true);
    for (const side of [-1,1]) {
      const horn = this.shape('horn',()=>{
        const geo = new THREE.ConeGeometry(.108,.297,14,7);
        for(const v of geo.vertices) v.x += .135 * Math.pow((v.y+.1485)/.297,2);
        geo.computeVertexNormals();
        return geo;
      });
      this.mesh(group,horn,0xfff6cf,side*.208,.415,.026,side,1,1);
      this.mesh(group,this.ball,ink,side*.14,.084,.307,.126,.119,.038,true);
      this.mesh(group,this.ball,0xffea39,side*.14,.08,.324,.111,.099,.039,true);
      pupils.push(this.mesh(group,this.ball,ink,side*.13,.066,.361,.05,.062,.02,true));
      this.mesh(group,this.ball,0xffffff,side*.117,.089,.382,.018,.018,.008,true);
      this.mesh(group,this.ball,ink,side*.14,.172,.354,.159,.04,.032,true).rotation.z = side*.35;
      this.mesh(group,this.cone,0xffffff,side*.115,-.098,.344,.043,.112,.036,true).rotation.x=Math.PI;
      this.mesh(group,this.ball,0x16923c,side*.35,-.119,.076,.105,.096,.167);
      hands.push(this.mesh(group,this.ball,0x65dc21,side*.403,-.118,.232,.126,.119,.124));
      feet.push(this.mesh(group,this.ball,0x087f40,side*.183,-.363,.073,.137,.107,.187));
    }
    group.userData = {hands,feet,pupils};
    return group;
  }

  create(type, floor, segments) {
    const mesh = type === 'bat' ? this.bat() : type === 'monster' ? this.monster() : ArcadeArt.createGhost();
    const angle = Math.random()*Math.PI*2;
    const speed = (Math.random()<.5?-1:1) * {monster:.019, bat:.032, ghost:.024}[type];
    const enemy = {type,mesh,angle,speed,alive:true,phase:angle,approach:0};
    if (type === 'monster') {
      // The only missing tiles form one opening, which can wrap past zero.
      const first = segments.find(s => !segments.some(other =>
        (other.index+1)%CONFIG.SEGMENTS_PER_FLOOR === s.index));
      const span = segments.length * 2*Math.PI/CONFIG.SEGMENTS_PER_FLOOR;
      enemy.start = first.angleStart+.16;
      enemy.end = first.angleStart+span-.16;
      enemy.angle = enemy.start + Math.random()*(enemy.end-enemy.start);
    }
    floor.add(mesh);
    this.animate(enemy,0,0,0);
    return enemy;
  }

  animate(enemy,dt,clock,rotation,exposed=false) {
    const {mesh,type,phase} = enemy;
    enemy.angle += enemy.speed*dt;
    let r = 2.09;
    const rig = mesh.userData;
    if (type==='bat') {
      const flap = Math.sin(clock*.39+phase);
      // Occupy the upper corridor. The lowest part of the wing clears
      // the deck and the tips stay beneath the next platform.
      // Approach from beyond the rim after the deck above breaks away.
      // A bat hidden under a tile cannot hit the player on the way down.
      if (exposed) enemy.approach = Math.min(1,enemy.approach+dt/27);
      r = 2.31 + .22*Math.sin(clock*.045+phase) + .91*(1-enemy.approach);
      mesh.position.y = 2.88 + .24*Math.sin(clock*.074+phase) - .064*flap;
      rig.wings[0].rotation.z = -flap*.77;
      rig.wings[1].rotation.z = flap*.77;
      mesh.rotation.z = Math.sin(clock*.078+phase)*.16;
    } else if (type==='monster') {
      if (enemy.angle > enemy.end || enemy.angle < enemy.start) {
        enemy.angle=THREE.Math.clamp(enemy.angle,enemy.start,enemy.end);
        enemy.speed *= -1;
      }
      const stride = Math.sin(clock*.23+phase);
      mesh.position.y = CONFIG.PHYSICS.TOP + .468 + .048*Math.abs(stride);
      mesh.rotation.z = .095*stride;
      for (let i=0;i<2;i++) {
        const motion = (i ? 1 : -1)*stride;
        rig.feet[i].position.z = .08 + motion*.12;
        rig.feet[i].position.y = -.36 + Math.max(0,motion)*.072;
        rig.hands[i].position.y = -.105 - motion*.094;
        rig.pupils[i].position.x = (i ? 1 : -1)*.13 + Math.sign(enemy.speed)*.022;
      }
    } else {
      r=2.25;
      mesh.position.y = 1.42 + Math.sin(clock*.068+phase)*.23;
    }
    mesh.position.x=Math.cos(enemy.angle)*r;
    mesh.position.z=-Math.sin(enemy.angle)*r;
    mesh.rotation.order='YXZ';
    mesh.rotation.y = -rotation + Math.sign(enemy.speed)*.24;
    mesh.rotation.x = type==='bat' ? -.36 : -.28;
  }
}
