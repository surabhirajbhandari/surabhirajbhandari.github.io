// Pond water for the intro. Moving the cursor pushes real waves through a small height map, and the painted water underneath is
// bent and lit by them. On top lie the pond's own soft ripples: curved lines that drift slowly, wider toward the viewer, and faint
// rings spreading from the lotus. The lily pads and the lotus sit on their own layers above.
// Without WebGL 2 the painted water simply shows. With less motion or Pause everything is there, but still.
{
  const root = document.documentElement, hero = document.querySelector('.hero'), canvas = hero?.querySelector('.ripple'), paint = hero?.querySelector('.still');
  const gl = canvas?.getContext('webgl2', { alpha: false, antialias: false });
  const moves = () => root.classList.contains('anim') && !root.classList.contains('quiet');
  if (gl) {
    const SPEED = .3, CALM = .988, SQUASH = .52; // SQUASH: the pond is seen at a slant, so rings are wider than they are tall
    const compile = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, '#version 300 es\nprecision highp float; precision highp int;\n' + text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; };
    const link = text => { const p = gl.createProgram(); gl.attachShader(p, compile(gl.VERTEX_SHADER, 'void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0, 1); }')); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, text)); gl.linkProgram(p); return p; };
    const plan = link(`
      out vec4 ink; uniform sampler2D scene, waves; uniform vec2 size, pixels; uniform vec3 lotus; uniform float time;
      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      // the height of the slow ripples at a point of the pond
      float swell(vec2 p) {
        p += 26. * (vec2(noise(p / 120. + time * .035), noise(p / 120. + 40. - time * .03)) - .5);
        return noise(p / 78. + vec2(time * .05, time * .03)) * .7 + noise(mat2(.8, .6, -.6, .8) * p / 52. - vec2(time * .045, time * .02)) * .3;
      }
      void main() {
        vec2 uv = vec2(gl_FragCoord.x, pixels.y - gl_FragCoord.y) / pixels, s = texture(waves, uv).rg, at = uv + clamp(s * 190., -30., 30.) / size; vec3 c = texture(scene, at).rgb;
        // seen at a slant: far ripples at the top are small and flat, near ones at the bottom larger
        vec2 q = at * size, p = vec2((q.x - size.x * .5) * mix(1.15, .85, at.y), q.y * (1.3 - .3 * at.y) / .2); float h = swell(p), up = swell(p + vec2(0, 9)), patches = smoothstep(.34, .72, noise(p / vec2(420., 300.) + vec2(time * .012, 7.)));
        float line = smoothstep(.05, 0., abs(h - .56)) + .45 * smoothstep(.035, 0., abs(h - .4)), under = smoothstep(.06, 0., abs(up - .56));
        // rings from the lotus
        vec2 e = (q - lotus.xy) / vec2(1, .36); float d = length(e) - lotus.z, ring = pow(.5 + .5 * sin((d - time * 9.) / (15. + d * .035)), 5.) * smoothstep(0., 16., d) * exp(-max(d, 0.) / (lotus.z * .95)) * (.55 + .45 * noise(e / 60. + 3.));
        float shine = line * patches * .115 + ring * .17; c *= 1. - .1 * under * patches - .05 * ring; c += vec3(.62, .95, .84) * shine * mix(.75, 1.1, at.y);
        float lit = dot(s, vec2(-.45, -.9)) * 13.; c *= 1. + .26 * clamp(lit, -1., 0.);
        c += vec3(.42, .72, .62) * .2 * smoothstep(0., 1.1, lit) + vec3(.94, 1., .95) * .12 * smoothstep(.75, 1.6, lit); ink = vec4(c, 1);
      }`);
    if (gl.getProgramParameter(plan, gl.LINK_STATUS)) {
      const P = Object.fromEntries(['scene', 'waves', 'size', 'pixels', 'lotus', 'time'].map(n => [n, gl.getUniformLocation(plan, n)]));
      const texture = (min, mag) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, mag], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
      const scene = texture(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR), waves = texture(gl.LINEAR, gl.LINEAR);
      gl.useProgram(plan); [[scene, P.scene], [waves, P.waves]].forEach(([t, where], unit) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(where, unit); });
      let C = 0, R = 0, cell = 5, now, before, slope, edge, frame = 0, last = 0, owed = 0, from = null, walked = 0, lost = false, rough = false, seen = true, W = 0, H = 0, clock = 20;

      const show = () => {
        gl.activeTexture(gl.TEXTURE1); if (rough) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, C, R, 0, gl.RG, gl.FLOAT, slope); }
        if (hero.lotusAt) place(); gl.uniform1f(P.time, clock); gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      const flat = () => { now.fill(0); before.fill(0); slope.fill(0); rough = true; show(); rough = false; };
      // Where the lotus pad is, and how wide
      const place = () => { if (hero.lotusAt) return gl.uniform3f(P.lotus, ...hero.lotusAt); const o = hero.getBoundingClientRect(), s = hero.querySelector('.seat').getBoundingClientRect(), u = s.width / 2.15; gl.uniform3f(P.lotus, s.left - o.left + s.width / 2, s.bottom - o.top - u * .36, u * 1.12); };
      const fit = () => {
        if (!paint.width || !paint.height || lost) return;
        W = paint.clientWidth || 1; H = paint.clientHeight || 1; canvas.width = paint.width; canvas.height = paint.height;
        gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(P.size, W, H); gl.uniform2f(P.pixels, canvas.width, canvas.height);
        gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paint); gl.generateMipmap(gl.TEXTURE_2D);
        cell = Math.max(4.6, Math.sqrt(W * H / SQUASH / 90000)); C = Math.ceil(W / cell); R = Math.ceil(H / cell / SQUASH);
        now = new Float32Array(C * R); before = new Float32Array(C * R); slope = new Float32Array(C * R * 2);
        // Waves fade out near the edges instead of bouncing back like in a bathtub.
        const soft = (i, n) => Math.min(1, .86 + .14 * Math.min(i, n - 1 - i) / 12); edge = [Float32Array.from({ length: C }, (_, i) => soft(i, C)), Float32Array.from({ length: R }, (_, j) => soft(j, R))];
        place(); flat(); go();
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
        frame = 0; if (!moves() || !seen || lost) return; const dt = Math.min(.05, (time - last) / 1000);
        // The slow ripples need no more than about 30 pictures a second
        if (!rough && dt < .03) { frame = requestAnimationFrame(tick); return; }
        last = time; clock += dt;
        if (rough) {
          owed = Math.min(3, owed + dt * 60); let peak = 1; while (owed >= 1) { peak = step(); owed--; }
          if (peak < .0025) { flat(); frame = requestAnimationFrame(tick); return; }
          for (let j = 1; j < R - 1; j++) for (let i = 1, k = j * C + 1; i < C - 1; i++, k++) { slope[k * 2] = (now[k + 1] - now[k - 1]) * .5; slope[k * 2 + 1] = (now[k + C] - now[k - C]) * .5; }
        }
        show(); frame = requestAnimationFrame(tick);
      };
      const go = () => { if (!frame && C && moves() && seen && !lost) { last = performance.now(); frame = requestAnimationFrame(tick); } };
      const wake = () => { if (!rough) { rough = true; owed = 1; } go(); };
      const spot = e => { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * C, (e.clientY - b.top) / b.height * R]; };
      const awake = () => C && !lost && moves();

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
      // the bud opens: one big ring (lotus.js)
      hero.addEventListener('plunge', e => { if (awake()) { press(e.detail[0] / W * C, e.detail[1] / H * R, 9, 1.5); wake(); } });
      hero.addEventListener('painted', fit);
      new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }).observe(hero);
      document.querySelector('.hush').addEventListener('click', () => setTimeout(() => { if (!C || lost) return; if (moves()) go(); else { from = null; flat(); } }));
      canvas.addEventListener('webglcontextlost', () => { lost = true; cancelAnimationFrame(frame); canvas.style.display = 'none'; });
      fit();
      // the lotus can move a little once the fonts are here
      document.fonts?.ready.then(() => { if (!C || lost) return; place(); if (!frame) show(); });
    } else canvas.style.display = 'none';
  } else if (canvas) canvas.style.display = 'none';
}
