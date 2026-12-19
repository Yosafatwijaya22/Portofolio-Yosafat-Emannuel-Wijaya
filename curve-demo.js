(() => {
  // Illustrative cumulative percentages, Dec 1–21. Actuals stop on Dec 16.
  const plan = [0,2,4,7,11,16,22,29,37,46,55,63,70,76,81,86,91,95,98,99,100];
  const actual = [0,1,3,5,9,14,19,24,28,35,42,49,54,60,65,69];
  const cutoff = actual.length - 1;
  const date = i => 'Dec ' + (i + 1);
  document.querySelectorAll('.curve-demo').forEach(root => {
    root.innerHTML = `
      <div class="sc-title"><strong>Try the S-curve</strong><span>Simulated data</span></div>
      <div class="sc-period">Dec 2026 · Cumulative progress · Cut-off ${date(cutoff)}</div>
      <div class="sc-stats"><div>Planned<b></b></div><div>Actual<b></b></div><div>Gap (pp)<b></b></div></div>
      <div class="sc-tools"><button aria-pressed="true">Planned</button><button aria-pressed="true">Actual</button><button>Reset ↺</button></div>
      <div class="sc-plot"><svg role="img" aria-label="Planned and actual cumulative progress. Use the date slider to inspect values."></svg><output aria-hidden="true"></output></div>
      <div class="sc-date"><strong></strong><input aria-label="Inspection date, December 2026" type="range" min="0" max="${plan.length-1}" value="${cutoff}"></div>
      <p class="sc-tip">Hover to preview. Tap or click to pin a date. Gap is actual minus planned in percentage points.</p>`;
    const svg = root.querySelector('svg'), tip = root.querySelector('output');
    const slider = root.querySelector('input'), label = root.querySelector('.sc-date strong');
    const stats = root.querySelectorAll('b'), buttons = root.querySelectorAll('button');
    const visible = [true,true], colors = ['#3158ce','#007961'];
    let selected = cutoff, pinned = false, width, x;
    const y = v => 185 - v * 1.68;
    function draw() {
      width = svg.clientWidth;
      if (!width) return;
      x = i => 39 + i * (width-57)/(plan.length-1);
      let html = '';
      for (const v of [0,25,50,75,100]) {
        html += `<path stroke="#dddfe7" d="M39 ${y(v)}H${width-18}"/><text x="32" y="${y(v)+4}" text-anchor="end">${v}%</text>`;
      }
      for (const i of (width<370?[0,5,10,15,20]:[0,4,8,12,16,20])) {
        html += `<text x="${x(i)}" y="205" text-anchor="middle">${i+1}</text>`;
      }
      html += `<path stroke="#a26900" stroke-dasharray="3 4" d="M${x(cutoff)} 12V185"/>`;
      [plan,actual].forEach((values,k) => {
        if (!visible[k]) return;
        const points = values.map((v,i) => x(i)+','+y(v)).join(' ');
        if (k) html += `<polygon points="${points} ${x(cutoff)},185" fill="#00896914"/>`;
        html += `<polyline points="${points}" fill="none" stroke="${colors[k]}" stroke-width="3" stroke-linejoin="round" ${k?'':'stroke-dasharray="6 4"'}/>`;
      });
      svg.innerHTML = html + '<g></g>';
      show(selected);
    }
    function show(i) {
      selected = i;
      const gap = actual[i] - plan[i];
      const values = [plan[i]+'%', i<=cutoff ? actual[i]+'%' : '—', i<=cutoff ? (gap>0?'+':'')+gap : '—'];
      stats.forEach((el,k) => el.textContent=values[k]);
      label.textContent = date(i)+(pinned?' • Pinned':'');
      slider.value = i;
      const summary = date(i)+' · Plan '+values[0]+(i<=cutoff?' · Actual '+values[1]+' · Gap '+values[2]+' pp':' · After cut-off');
      slider.setAttribute('aria-valuetext',summary);
      tip.textContent = summary;
      tip.hidden = !pinned && !svg.matches(':hover');
      if (!width) return;
      tip.style.left = Math.max(0, Math.min(width-tip.offsetWidth,x(i)-tip.offsetWidth/2))+'px';
      tip.style.top = plan[i]>55?'125px':'12px';
      let mark = `<path stroke="#37323b" d="M${x(i)} 10V185"/>`;
      [plan,actual].forEach((values,k) => {
        if (visible[k] && i<values.length) mark += `<circle cx="${x(i)}" cy="${y(values[i])}" r="5" stroke="white" stroke-width="2" fill="${colors[k]}"/>`;
      });
      svg.querySelector('g').innerHTML=mark;
    }
    const nearest = e => Math.max(0,Math.min(plan.length-1,Math.round((e.clientX-svg.getBoundingClientRect().left-39)/(width-57)*(plan.length-1))));
    svg.onpointermove = e => { if (!pinned && e.pointerType==='mouse') show(nearest(e)); };
    svg.onpointerleave = () => { if (!pinned) { show(cutoff); tip.hidden=true; } };
    svg.onclick = e => {
      const i = nearest(e);
      pinned = !pinned || i!==selected;
      show(pinned?i:cutoff);
      tip.hidden=!pinned;
    };
    slider.oninput = () => { pinned=true; show(+slider.value); };
    buttons.forEach((button,k) => button.onclick = () => {
      if (k===2) { pinned=false; selected=cutoff; visible.fill(true); }
      else { visible[k]=!visible[k]; if (!visible[k]) visible[1-k]=true; }
      visible.forEach((v,j) => buttons[j].setAttribute('aria-pressed',v));
      draw();
    });
    root.onkeydown = e => { if (e.key==='Escape') buttons[2].click(); };
    new ResizeObserver(draw).observe(svg);
    draw();
  });
})();
