// Draw the title tower in perspective. The platforms use the selected level's palette.
function drawShowcase(level) {
  const hex = value => '#' + value.toString(16).padStart(6, '0');
  const tier = (y, scale, color, gap) => {
    const point = (i, r, dy = 0) => {
      const a = (i + .13) * Math.PI / 6;
      return [Math.cos(a)*r, Math.sin(a)*r*.34+dy];
    };
    const slice = i => {
      const a = i+.018, b = i+.982;
      const path = (r, h) => `M${point(a,r,h)} A${r} ${r*.34} 0 0 1 ${point(b,r,h)}`;
      const face = `${path(259,0)} L${point(b,130)} A130 44.2 0 0 0 ${point(a,130)}Z`;
      return `<g stroke="#192860" stroke-width="4" stroke-linejoin="round" fill="${hex(color)}">
        <path d="${path(259,0)} L${point(b,259,47)} A259 88.06 0 0 0 ${point(a,259,47)}Z"/>
        <path d="${path(259,0)} L${point(b,259,47)} A259 88.06 0 0 0 ${point(a,259,47)}Z" fill="url(#side)"/>
        <path d="M${point(a,259)}L${point(a,259,47)}L${point(a,130,47)}L${point(a,130)}Z"/>
        <path d="M${point(b,259)}L${point(b,259,47)}L${point(b,130,47)}L${point(b,130)}Z"/>
        <path d="${face}"/><path d="${face}" fill="url(#glaze)"/>
        <path d="${path(244,0)}" fill="none" stroke="white" opacity=".7" stroke-width="5"/>
      </g>`;
    };
    return `<g transform="translate(330 ${y}) scale(${scale})">
      <path d="M-118 0V177 Q0 252 118 177V0Z" fill="url(#core)" stroke="#192860" stroke-width="5"/>
      ${[9,8,10,7,11,6,5,0,4,1,3,2].filter(i=>i!==gap&&i!==gap+1).map(slice).join('')}
    </g>`;
  };
  document.querySelector('#showcase').innerHTML = `
  <svg viewBox="0 0 660 840">
    <defs>
      <linearGradient id="core"><stop stop-color="#48328d"/><stop offset=".2" stop-color="#9477e6"/><stop offset=".32" stop-color="#cfb8ff"/><stop offset=".85" stop-color="#5442ae"/><stop offset="1" stop-color="#302377"/></linearGradient>
      <linearGradient id="side" x2="0" y2="1"><stop stop-color="#001785" stop-opacity=".15"/><stop offset="1" stop-color="#1d0e75" stop-opacity=".68"/></linearGradient>
      <linearGradient id="glaze" x2="0" y2="1"><stop stop-color="white" stop-opacity=".56"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
      <radialGradient id="citrus" cx=".37" cy=".24" r=".79">
        <stop stop-color="#fff879"/><stop offset=".34" stop-color="#ffca19"/><stop offset=".69" stop-color="#ff8710"/><stop offset=".92" stop-color="#fc501c"/><stop offset="1" stop-color="#ffa726"/>
      </radialGradient>
      <linearGradient id="leaf" x2=".25" y2="1"><stop stop-color="#e6fd37"/><stop offset=".53" stop-color="#86eb15"/><stop offset="1" stop-color="#03a849"/></linearGradient>
      <radialGradient id="fruitRed" cx=".32" cy=".27" r=".78"><stop stop-color="#ffb760"/><stop offset=".32" stop-color="#ff4c46"/><stop offset=".84" stop-color="#dd123f"/><stop offset="1" stop-color="#ff5361"/></radialGradient>
      <path id="spark" d="M0 -33 Q3 -4 25 0 Q4 3 0 33 Q-3 4 -25 0 Q-4 -3 0 -33" fill="#fffbb1" stroke="#ffbc09" stroke-width="3"/>
      <g id="eye">
        <ellipse rx="21" ry="32" fill="#361836"/>
        <ellipse cy="-6" rx="18" ry="23" fill="#170f36"/>
        <circle cx="-6" cy="-14" r="8.5" fill="white"/><circle cx="7" cy="9" r="4" fill="white"/>
      </g>
    </defs>
    <g transform="rotate(9 330 470)">
      ${tier(800,.82,level.palette[2],0)}
      ${tier(640,.91,level.palette[1],3)}
      ${tier(462,1,level.palette[0],0)}
      <ellipse cx="330" cy="457" rx="134" ry="49" fill="url(#core)" stroke="#192860" stroke-width="6"/>
      <ellipse cx="330" cy="445" rx="133" ry="48" fill="#ddc4ff" stroke="#192860" stroke-width="5"/>
      <ellipse cx="330" cy="445" rx="104" ry="34" fill="#8663db"/>
      <ellipse cx="330" cy="445" rx="83" ry="25" fill="#382078" opacity=".65"/>
    </g>
    <g class="mascot">
      <g transform="translate(327 240) rotate(-12)" stroke="#301942" stroke-width="8" stroke-linejoin="round">
        <circle r="150" fill="url(#citrus)"/>
        <path d="M-13 -142 Q-17 -188 -36 -202 Q-21 -213 -10 -209 Q9 -188 5 -144" fill="#a9501d"/>
        <path d="M-5 -150 Q10 -237 114 -208 Q71 -126 -5 -150Z" fill="url(#leaf)"/>
        <path d="M0 -149Q27 -182 68 -191Q34 -173 21 -150" fill="#127543" stroke="none"/>
        <g stroke="none">
          <ellipse cx="-80" cy="-86" rx="32" ry="14" transform="rotate(-33 -80 -86)" fill="#fffacf"/>
          <circle cx="-114" cy="-52" r="8" fill="#fffacf"/>
          <ellipse cx="-108" cy="24" rx="23" ry="13" fill="#ff5251"/>
          <ellipse cx="70" cy="24" rx="27" ry="14" fill="#ff5251"/>
          <use href="#eye" x="-80" y="-11"/><use href="#eye" x="39" y="-11"/>
          <path d="M-66 35 Q-20 53 27 30 C20 107 -54 105 -66 35Z" fill="#37142e"/>
          <path d="M-51 68 Q-28 48 11 67 Q-18 102 -51 68" fill="#ff6071"/>
          <path d="M-54 41 L-52 51 Q-39 57 -32 53 L-31 45" fill="white"/>
          <g fill="#ff9c32"><circle cx="104" cy="42" r="6"/><circle cx="117" cy="29" r="4"/><circle cx="119" cy="49" r="4"/></g>
        </g>
      </g>
    </g>
    <g stroke="#351d50" stroke-width="5" stroke-linejoin="round">
      <g class="drift"><g transform="translate(74 305) rotate(-23)">
        <path d="M1 -28 Q-10 -55 7 -68" stroke="#653113" stroke-width="10" fill="none"/>
        <path d="M0 -42 Q20 -77 49 -62 Q35 -31 0 -42" fill="url(#leaf)"/>
        <path d="M0 -32 C82 -70 56 61 14 49 Q0 45 -13 50 C-58 62 -80 -66 0 -32Z" fill="url(#fruitRed)"/>
        <ellipse cx="-29" cy="-15" rx="9" ry="14" fill="#fff6d2" stroke="none"/>
      </g></g>
      <g class="drift late"><g transform="translate(546 213) rotate(28)">
        <path d="M-51 55 Q33 41 10 -41 L7 -55 L22 -59 L27 -42 Q75 -19 52 29 Q27 77 -49 67Z" fill="#ffcc13"/>
        <path d="M-38 56Q49 43 24 -29Q67 48 -38 56" fill="#fff789" stroke="none"/>
        <path d="M10 -46L7 -55L22 -59L24 -49Z M-49 67L-57 65L-56 56L-47 56Z" fill="#834721"/>
      </g></g>
      <g class="drift"><g transform="translate(550 652) rotate(16)">
        <path d="M-60 -17 L-34 -46 H34 L60 -17 L0 45Z" fill="#2dcfff"/>
        <path d="M-60 -17 H60 M-33 -46 L-22 -17 L0 45 L22 -17 L33 -46 M-22 -17L0 -46L22 -17" stroke-width="3" fill="#9cffff"/>
        <path d="M0 40 L24 -15 H54Z" stroke="none" fill="#0085e5"/>
      </g></g>
    </g>
    ${[[130,135,1.2],[465,77,.66],[607,359,1.2],[164,393,.57],[55,558,.83],[507,342,.55],[602,588,.55],[92,178,.46],[634,317,.45]].map(([x,y,r])=>`<use href="#spark" transform="translate(${x} ${y}) scale(${r})"/>`).join('')}
  </svg>`;
}
