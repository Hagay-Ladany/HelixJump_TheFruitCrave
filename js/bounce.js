'use strict';

// Time is measured in 60 Hz ticks, distance in tower units. Contact and
// flight are separate phases. The visible squash never moves the collider.
class BounceMotion {
  constructor() {
    this.age = Infinity;
    this.hold = 0;
    this.strength = 0;
    this.speed = 0;
    this.turn = 0;
    this.leaf = 0;
    this.leafSpeed = 0;
    this.flip = false;
  }

  advance(ball, gravity, terminal, dt) {
    // Keep the remaining rise consistent if turbo expires mid-flight.
    if (this.gravity && this.gravity !== gravity) {
      const ratio = Math.sqrt(gravity/this.gravity);
      if (ball.ballVel>0) ball.ballVel *= ratio;
      if (this.age < this.hold) this.speed *= ratio;
    }
    this.gravity = gravity;
    const oldAge = this.age;
    this.age += dt;
    if (oldAge < this.hold) {
      if (this.age < this.hold) return;
      ball.ballVel = this.speed;
      dt = this.age - this.hold;
    }
    // Constant acceleration up to terminal speed, then constant velocity.
    const t = Math.min(dt, Math.max(0,(ball.ballVel - terminal) / gravity));
    ball.ballY += ball.ballVel*t - .5*gravity*t*t + terminal*(dt-t);
    ball.ballVel = Math.max(terminal, ball.ballVel - gravity*t);
  }

  land(ball, height, gravity, launch, restitution, maxRise, allowFlip) {
    // Recover the impact instant within this step. The small remainder
    // belongs to the contact pose, not to the next flight.
    const under = Math.max(0, height - ball.ballY);
    const impact = Math.sqrt(Math.max(0,ball.ballVel**2 - 2*gravity*under));
    this.age = 2*under / Math.max(.001, impact - ball.ballVel);
    this.strength = Math.min(1,impact / .49);
    this.hold = 2.3 + 1.65*this.strength;
    // Powered platforms supply a minimum impulse for indefinite play.
    this.speed = Math.min(Math.sqrt(2*gravity*maxRise), Math.max(launch, restitution*impact));
    this.flight = 2*this.speed / gravity;
    this.flip = allowFlip && this.flight > 24;
    this.leafSpeed = -.12*this.strength;
    ball.ballY = height;
    ball.ballVel = 0;
  }

  pose(ball, dt, clock, radius) {
    const hero = ball.playerGroup;
    const {shell, leaf, eyes, smile, bodyMat} = hero.userData;
    const sinceLaunch = this.age - this.hold;
    const pressure = sinceLaunch < 0 ? Math.sin(Math.PI*this.age / this.hold) : 0;
    const launch = sinceLaunch >= 0 ? Math.min(1,sinceLaunch/2.4) : 0;
    const stretch = Math.min(.31, Math.abs(ball.ballVel)**2 * 2.45) * launch;
    const sy = 1 - (.19 + .22*this.strength)*pressure + stretch;
    const width = 1/Math.sqrt(sy);
    // Scale the parent along the world vertical. The inner rig can turn
    // freely without rotating the squash axis. Pin the bottom on impact.
    hero.scale.set(width,sy,width);
    hero.position.set(0,ball.ballY + radius*(sy-1),CONFIG.PLAYER_ORBIT_Z);

    this.turn += (THREE.Math.clamp(ball.towerVel * 7,-.58,.58) - this.turn)*(1-Math.exp(-.19*dt));
    let roll = 0;
    if (this.flip) {
      const t = THREE.Math.clamp(sinceLaunch/this.flight,0,1);
      roll = 2*Math.PI*t*t*(3-2*t);
    }
    shell.rotation.set(-.51 - .92*ball.ballVel + roll, this.turn, -.35*this.turn + .08*Math.sin(clock*.067));
    this.leafSpeed += (.13*(ball.ballVel - this.leaf) - .21*this.leafSpeed)*dt;
    this.leaf += this.leafSpeed*dt;
    leaf.rotation.z = .46 + this.leaf;
    const blink = Math.max(pressure, Math.max(0,1-Math.abs(clock%188-94)/3.5));
    eyes.scale.y = 1-.93*blink;
    smile.scale.y = 1-.68*pressure;
    bodyMat.emissive.setHex(ball.invincibleTimer > 0 && Math.floor(ball.invincibleTimer/6)%2 ? 0xffdf54 : 0xff5500);
  }
}
