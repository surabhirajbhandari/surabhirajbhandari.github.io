// Interactive pond water for the intro. Moving the cursor pushes real waves through a small height map, and the painted
// water underneath is bent and lit by them. The lily pads and lotus sit on their own layers above, so waves pass under them.
// Without WebGL 2, or when less motion is asked for, the painted water simply stays still.
{
  const root = document.documentElement, hero = document.querySelector('.hero'), canvas = hero?.querySelector('.ripple'), paint = hero?.querySelector('.still');
  const gl = canvas && root.classList.contains('anim') ? canvas.getContext('webgl2', { alpha: false, antialias: false }) : null;
  if (gl) {
    const SPEED = .3, CALM = .988, SQUASH = .52; // SQUASH: the pond is seen at a slant, so rings are wider than they are tall
    const compile = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s; };
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, `#version 300 es
      out vec2 uv; void main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; uv = vec2(p.x, 1. - p.y); gl_Position = vec4(p * 2. - 1., 0, 1); }`));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float; in vec2 uv; out vec4 ink; uniform sampler2D scene, waves; uniform vec2 size;
      void main() {
        vec2 s = texture(waves, uv).rg, bend = clamp(s * 190., -30., 30.);
        vec3 c = texture(scene, uv + bend / size).rgb;
        float lit = dot(s, vec2(-.45, -.9)) * 13.;
        c *= 1. + .5 * clamp(lit, -1., 0.);
        c += vec3(.62, .72, .42) * .42 * smoothstep(0., 1.1, lit) + vec3(1., .98, .86) * .3 * smoothstep(.75, 1.6, lit);
        ink = vec4(c, 1);
      }`));
    gl.linkProgram(program);
    if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.useProgram(program);
      const texture = (unit, name) => {
        const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(gl.getUniformLocation(program, name), unit);
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      };
      texture(0, 'scene'); texture(1, 'waves');
      const sizeAt = gl.getUniformLocation(program, 'size');
      let C = 0, R = 0, cell = 5, now, before, slope, edge, frame = 0, last = 0, owed = 0, from = null, walked = 0, lost = false;

      const show = () => {
        gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, C, R, 0, gl.RG, gl.FLOAT, slope);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      const rest = () => { cancelAnimationFrame(frame); frame = 0; from = null; now.fill(0); before.fill(0); slope.fill(0); if (!lost) show(); };
      const fit = () => {
        if (!paint.width || !paint.height || lost) return;
        const W = paint.clientWidth || 1, H = paint.clientHeight || 1;
        canvas.width = paint.width; canvas.height = paint.height; gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(sizeAt, W, H);
        gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paint);
        cell = Math.max(4.6, Math.sqrt(W * H / SQUASH / 90000)); C = Math.ceil(W / cell); R = Math.ceil(H / cell / SQUASH);
        now = new Float32Array(C * R); before = new Float32Array(C * R); slope = new Float32Array(C * R * 2);
        // Waves fade out near the edges instead of bouncing back like in a bathtub.
        const soft = (i, n) => Math.min(1, .86 + .14 * Math.min(i, n - 1 - i) / 12); edge = [Float32Array.from({ length: C }, (_, i) => soft(i, C)), Float32Array.from({ length: R }, (_, j) => soft(j, R))];
        rest();
      };
      const step = () => {
        let peak = 0;
        for (let j = 1; j < R - 1; j++) {
          const calm = CALM * edge[1][j];
          for (let i = 1, k = j * C + 1; i < C - 1; i++, k++) {
            const h = now[k], n = (2 * h - before[k] + SPEED * (now[k - 1] + now[k + 1] + now[k - C] + now[k + C] - 4 * h)) * calm * edge[0][i];
            before[k] = n; if (n > peak) peak = n; else if (-n > peak) peak = -n;
          }
        }
        [now, before] = [before, now]; return peak;
      };
      const press = (x, y, radius, depth) => {
        const r = Math.ceil(radius * 2), ci = Math.round(x), cj = Math.round(y);
        for (let j = Math.max(1, cj - r); j <= Math.min(R - 2, cj + r); j++) for (let i = Math.max(1, ci - r); i <= Math.min(C - 2, ci + r); i++) {
          const d = ((i - x) ** 2 + (j - y) ** 2) / (radius * radius), k = j * C + i; if (d < 4) { const push = depth * Math.exp(-d * 1.6); now[k] -= push; before[k] -= push; }
        }
      };
      const tick = time => {
        frame = 0; owed = Math.min(3, owed + (time - last) * .06); last = time; let peak = 1;
        while (owed >= 1) { peak = step(); owed--; }
        if (peak < .0025) return rest();
        for (let j = 1; j < R - 1; j++) for (let i = 1, k = j * C + 1; i < C - 1; i++, k++) { slope[k * 2] = (now[k + 1] - now[k - 1]) * .5; slope[k * 2 + 1] = (now[k + C] - now[k - C]) * .5; }
        show(); frame = requestAnimationFrame(tick);
      };
      const wake = () => { if (!frame) { last = performance.now(); owed = 1; frame = requestAnimationFrame(tick); } };
      const spot = e => { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * C, (e.clientY - b.top) / b.height * R]; };
      const awake = () => C && !lost && !root.classList.contains('quiet');

      hero.addEventListener('pointermove', e => {
        if (!awake()) return;
        const to = spot(e), time = performance.now();
        if (from && time - from.time < 160) {
          const dx = to[0] - from.at[0], dy = to[1] - from.at[1], far = Math.hypot(dx, dy), n = Math.min(60, Math.ceil(far));
          // Quick sweeps push a little less water per step, so they stay graceful.
          for (let i = 1; i <= n; i++) press(from.at[0] + dx * i / n, from.at[1] + dy * i / n, 2.6, Math.min(1, far / n) * .1 / (1 + far / 45));
          // Every so often the trail lets go of a full ring.
          walked += far; if (walked > 17) { walked = 0; press(...to, 3.2, .75); }
          if (n) wake();
        }
        from = { at: to, time };
      }, { passive: true });
      hero.addEventListener('pointerleave', () => { from = null; });
      hero.addEventListener('pointerdown', e => { if (awake()) { press(...spot(e), 4.2, .85); wake(); } });
      hero.addEventListener('painted', fit);
      document.querySelector('.hush').addEventListener('click', () => { if (C) rest(); });
      canvas.addEventListener('webglcontextlost', () => { lost = true; cancelAnimationFrame(frame); canvas.style.display = 'none'; });
      fit();
    } else canvas.style.display = 'none';
  } else if (canvas) canvas.style.display = 'none';
}
