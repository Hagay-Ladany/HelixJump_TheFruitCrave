// Run inside the Playwright page. No input moves the tower off its first safe tile.
() => {
  const g = window.helixGame;
  const assert = (ok, name) => { if (!ok) throw new Error(name); };
  const step = fps => g.advanceFrame(1000/fps);
  const sample = fps => {
    g.startNewRun(1);
    const result = [];
    for (let i = 1; i <= fps*3; ++i) {
      step(fps);
      if (i % (fps/6) === 0) result.push([g.ballY, g.ballVel, g.playerGroup.scale.y]);
    }
    return JSON.stringify(result);
  };
  const reference = sample(60);
  for (const fps of [30,90,120,144]) assert(reference === sample(fps), 'timing at '+fps+' Hz');

  const cfg = CONFIG.PHYSICS;
  g.loadLevel(1);
  let compressed = false, stretched = false, apex = 0;
  for (let i = 0; i < 116; i++) {
    step(120);
    const {scale, position} = g.playerGroup;
    assert(Math.abs(scale.x*scale.y*scale.z-1)<1e-6, 'volume');
    assert(position.y-cfg.RADIUS*scale.y >= cfg.TOP-1e-6, 'no deck penetration');
    if (scale.y < .88) {
      compressed = true;
      assert(Math.abs(position.y-cfg.RADIUS*scale.y-cfg.TOP)<1e-6,'grounded compression');
    }
    if (compressed) {
      stretched ||= scale.y > 1.08;
      apex = Math.max(apex,g.ballY);
    }
  }
  assert(compressed && stretched, 'impact and release');
  const expected = cfg.TOP+cfg.RADIUS + cfg.JUMP_FORCE**2/(2*cfg.BASE_GRAVITY);
  assert(Math.abs(apex-expected)<.002,'parabolic apex');
  g.motion.land(g,cfg.TOP+cfg.RADIUS,cfg.BASE_GRAVITY,cfg.JUMP_FORCE,cfg.RESTITUTION,2.72,true);
  const low = g.motion.speed;
  g.ballVel=-.46;
  g.motion.land(g,cfg.TOP+cfg.RADIUS,cfg.BASE_GRAVITY,cfg.JUMP_FORCE,cfg.RESTITUTION,2.72,true);
  assert(g.motion.speed > low && g.motion.speed**2/(2*cfg.BASE_GRAVITY) <= 2.721,'bounded rebound');

  g.startNewRun(2);
  const bat = g.floors[1].enemies[0];
  assert(bat?.type === 'bat','upper patrol');
  for (let i=0; i<300; i++) {
    g.critters.animate(bat,1,i,0,true);
    assert(bat.mesh.position.y>2.5 && bat.mesh.position.y<3.25,'flight height');
  }
  const item = type => g.collectItem({type,mesh:{visible:true}});
  item('apple');
  assert(g.lives===4,'apple');
  item('cockroach');
  item('rotten');
  assert(g.hasCockroachDebuff && g.slowTimer>0,'debuffs');
  item('banana');
  assert(!g.hasCockroachDebuff && !g.slowTimer && g.fastTimer>0,'turbo');
  const time = g.timeLeft;
  item('choco');
  assert(g.timeLeft===time+5,'chocolate');
  item('diamond');
  for (let i=0; i<160 && !g.floors[0].passed; i++) step(120);
  assert(g.drillFloors===4 && g.counts.floors===1 && g.ballVel<0,'drill penetration');
  g.returnToMenu();
}
