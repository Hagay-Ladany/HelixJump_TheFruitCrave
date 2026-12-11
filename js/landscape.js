// Layered scenery shared by the title screen and the playfield.
(() => {
  const sky = document.getElementById('landscape');
  const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('');
  const cloud = (x, y, size) => `<use href="#cloud" transform="translate(${x} ${y}) scale(${size})"/>`;
  const tree = (x,y,size) => `<use href="#tree" transform="translate(${x} ${y}) scale(${size})"/>`;
  const grove = (x,y,scale) => `<g transform="translate(${x} ${y}) scale(${scale})">
    ${repeat(15, i => tree(i*122, Math.sin(i*1.1)*38, .66+.24*Math.sin(i*4)))}
  </g>`;
  sky.innerHTML = `
    <svg width="100%" height="100%" viewBox="0 0 1600 1000" preserveAspectRatio="none">
      <defs>
        <linearGradient id="cloudColor" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#c8faff"/></linearGradient>
        <linearGradient id="hill" x2="0" y2="1"><stop stop-color="#b4ed55"/><stop offset="1" stop-color="#2ab96c"/></linearGradient>
        <linearGradient id="leaves" x2="0" y2="1"><stop stop-color="#97e729"/><stop offset=".45" stop-color="#4ac821"/><stop offset="1" stop-color="#027954"/></linearGradient>
        <radialGradient id="red" cx=".38" cy=".3" r=".68"><stop stop-color="#ff9340"/><stop offset=".54" stop-color="#ff4744"/><stop offset="1" stop-color="#d81e49"/></radialGradient>
        <path id="cloud" fill="url(#cloudColor)" d="M0 0 Q-15 -31 39 -32 C42 -61 76 -78 108 -67 C128 -147 247 -145 254 -56 Q310 -75 319 -28 Q372 -29 373 0 Q191 10 0 0"/>
        <g id="appleTree">
          <circle r="13" cy="4" fill="#15482a" opacity=".27"/>
          <path d="M0 -10 Q-1 -24 15 -20 Q12 -10 0 -10" fill="#166d35"/>
          <circle r="12" fill="url(#red)"/><ellipse cx="-5" cy="-5" rx="3" ry="2.4" fill="#fff5aa"/>
        </g>
        <g id="tree">
          <path d="M-15 120 Q-4 65 -10 5 L6 8 L19 120" fill="#99522b"/>
          <path d="M1 87 L-48 28 M2 66 L34 34" fill="none" stroke="#99522b" stroke-width="10"/>
          <path d="M-42 57 C-100 64 -112 1 -82 -17 Q-89 -61 -50 -62 C-38 -112 47 -103 49 -55 Q88 -53 82 -14 C115 31 67 72 29 56 Q2 80 -42 57" fill="url(#leaves)"/>
          <path d="M-69 -20 Q-63 -68 -15 -58 Q12 -91 39 -56 Q-4 -69 -8 -39 Q-46 -57 -69 -20" fill="#d1f748" opacity=".66"/>
          ${[[-54,0],[10,-47],[54,8],[-10,34]].map(([x,y])=>`<use href="#appleTree" x="${x}" y="${y}"/>`).join('')}
          <path d="M-68 26 q10 -4 16 9 q-12 3 -16 -9 M11 0 q0 -15 14 -16 q1 12 -14 16" fill="#baf735"/>
        </g>
      </defs>
      <g class="clouds">
        ${cloud(-145,300,1.45)}${cloud(690,242,.59)}${cloud(1260,356,1.47)}
        ${cloud(223,426,.66)}${cloud(870,462,.86)}
        <path fill="#e2fbff" d="M0 540 Q60 500 130 546 Q165 450 277 528 Q435 463 520 568 Q788 481 838 578 Q903 451 1097 554 Q1195 391 1377 520 Q1499 407 1600 467 V1000 H0Z"/>
        <path fill="#8cded9" d="M0 490 Q134 381 210 661 Q388 481 528 670 Q750 362 840 633 Q1057 407 1280 637 Q1466 347 1600 520 V1000 H0Z"/>
        <path fill="#51c9ba" d="M0 587 Q166 506 328 671 Q620 544 845 716 Q1007 528 1170 613 Q1399 479 1600 625 V1000 H0Z"/>
      </g>
      <g class="orchard">
        <path fill="url(#hill)" d="M0 647 Q306 559 848 766 Q1178 589 1600 610 V1000 H0Z"/>
        <g opacity=".55">${grove(0,707,.57)}${grove(910,700,.55)}</g>
        <path fill="url(#hill)" d="M0 726 Q365 655 921 829 Q1238 650 1600 698 V1000 H0Z"/>
        <path fill="#e0f94a" opacity=".55" d="M0 767 Q504 690 915 874 Q1330 671 1600 746 V997 H0Z"/>
        ${tree(206,789,.86)}${tree(1400,759,1.05)}${tree(28,702,1.75)}${tree(1584,687,1.82)}
        <path fill="url(#hill)" d="M0 848 Q325 777 880 919 Q1503 769 1600 782 V1000 H0Z"/>
        ${repeat(42,i=>`<path fill="#fff9a7" d="M${(i*283)%1600} ${850+(i*73)%148} q5 -13 10 0 q13 2 0 7 q-3 10 -9 0 q-12 -4 -1 -7"/>`)}
        ${tree(38,1064,2.28)}${tree(271,1038,1.2)}${tree(1490,1074,1.95)}${tree(1643,961,1.97)}
      </g>
      <g class="night-sky">
        <circle cx="350" cy="267" r="131" fill="#a7ebff" opacity=".1"/>
        <path fill="#fff8c4" d="M377 169 A105 105 0 1 0 449 305 A89 89 0 0 1 377 169"/>
      </g>
      <g class="canopy" fill="#073c39">
        ${repeat(12, i=>`<path transform="translate(${i*140} 0) scale(${i%2?1:-1} ${.5+(i%3)*.3})" d="M0 0 Q-54 124 9 206 Q47 94 0 0 M12 0 Q25 119 135 135 Q106 13 12 0" />`)}
        ${repeat(7, i=>`<path transform="translate(${i*285} 0) scale(1 ${i%2?.66:1})" d="M0 0 Q88 296 271 0" fill="none" stroke="#08413b" stroke-width="12"/>`)}
      </g>
      <g class="volcano">
        <circle cx="1092" cy="373" r="177" fill="#ffb540" opacity=".82"/>
        ${repeat(6,i=>`<g transform="translate(${i*339-80} ${(i%3)*88+415})">
          <path fill="#6f1b36" d="M-403 560L-58 0H65L405 580Z"/>
          <path fill="#ff6425" d="M-181 200L-58 0H65L155 155L45 62L36 327L-21 49Z"/>
          <path fill="#ffcb32" d="M-108 80L-58 0H65L96 45L28 25L23 131L-20 19Z"/>
        </g>`)}
        <path fill="#421436" d="M0 615L197 815L530 924L925 810L1210 890L1600 610V1000H0Z"/>
        <path fill="#ff691b" d="M0 920L442 940L995 875L1400 955L1600 895V1000H0Z"/>
      </g>
      <g class="planets">
        <g transform="translate(406 380) rotate(-23)">
          <circle r="155" fill="#9552d5"/><path d="M-155 0A155 155 0 0 1 154 -18Q-80 -85 -155 0" fill="#cf8af8"/>
          <path d="M-159 -43C-510 43 535 42 154 -43C619 89 -627 119 -159 -43" fill="#ffc5ef"/>
        </g>
        <circle cx="1210" cy="725" r="94" fill="#7066ef"/>
        <circle cx="1179" cy="704" r="22" fill="#5245ba"/>
        <circle cx="1232" cy="760" r="14" fill="#5245ba"/>
      </g>
      <g class="neon" stroke="#45dbe9" stroke-width="3" opacity=".42">
        ${repeat(25, i=>`<path d="M800 516L${i*320-3040} 1000"/>`)}
        ${repeat(10, i=>`<path d="M0 ${575+i*i*5}h1600"/>`)}
      </g>
      <g fill="#fff" class="stars">
        ${repeat(70,i=>`<path opacity="${.38+(i%5)*.12}" transform="translate(${(i*283)%1600} ${30+(i*137)%890}) scale(${.3+(i%4)*.26})" d="M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10"/>`)}
      </g>
    </svg>`;
})();
