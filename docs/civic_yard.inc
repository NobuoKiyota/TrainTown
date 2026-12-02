function veh(S, x, yb, w, kind) {
  const r = w * 0.09, bh = w * 0.2, by = yb - r * 1.7 - bh, col = { fire: '#e63946', police: '#f4f4f0', amb: '#ffffff' }[kind];
  S.push(ell(x - 0.02, yb - r * 0.9, w + 0.04, r * 1.2, '#000000', { a: 0.22 }));
  S.push(rect(x, by, w, bh, col, ol2));
  if (kind === 'fire') {
    S.push(rect(x, by + bh * 0.45, w, bh * 0.18, '#ffffff')); S.push(rect(x + w * 0.62, by - bh * 0.55, w * 0.38, bh * 0.6, '#e63946', ol2)); S.push(rect(x + w * 0.67, by - bh * 0.45, w * 0.27, bh * 0.3, GL, { lit: true, r: 0.003 }));
    S.push(line([[x + w * 0.05, by - 0.03], [x + w * 0.55, by - 0.03]], '#cfd5db', 0.018)); S.push(line([[x + w * 0.05, by - 0.065], [x + w * 0.55, by - 0.065]], '#cfd5db', 0.018));
    for (let i = 0; i < 5; i++) S.push(line([[x + w * (0.1 + i * 0.1), by - 0.065], [x + w * (0.1 + i * 0.1), by - 0.03]], '#cfd5db', 0.01));
    S.push(ell(x + w * 0.75, by - bh * 0.72, w * 0.12, bh * 0.2, '#ffd23f', { lit: true, bl: 1, stroke: K, sw: 0.006 }));
  } else {
    S.push(poly([[x + w * 0.22, by], [x + w * 0.32, by - bh * 0.7], [x + w * 0.72, by - bh * 0.7], [x + w * 0.85, by]], col, ol2));
    S.push(poly([[x + w * 0.27, by - 0.01], [x + w * 0.34, by - bh * 0.6], [x + w * 0.5, by - bh * 0.6], [x + w * 0.5, by - 0.01]], GL, { lit: true }));
    S.push(poly([[x + w * 0.54, by - 0.01], [x + w * 0.54, by - bh * 0.6], [x + w * 0.7, by - bh * 0.6], [x + w * 0.8, by - 0.01]], GL, { lit: true }));
    if (kind === 'police') {
      S.push(rect(x, by + bh * 0.5, w, bh * 0.25, '#2f4a8a')); S.push(rect(x + w * 0.38, by - bh * 0.9, w * 0.12, bh * 0.2, '#e63946', { lit: true, bl: 1, r: 0.003 })); S.push(rect(x + w * 0.5, by - bh * 0.9, w * 0.12, bh * 0.2, '#2f6fd0', { lit: true, bl: 2, r: 0.003 }));
    } else {
      S.push(rect(x, by + bh * 0.55, w, bh * 0.15, '#e63946')); S.push(rect(x + w * 0.1, by + bh * 0.05, w * 0.05, bh * 0.35, '#e63946')); S.push(rect(x + w * 0.07, by + bh * 0.15, w * 0.11, bh * 0.15, '#e63946')); S.push(rect(x + w * 0.4, by - bh * 0.9, w * 0.2, bh * 0.2, '#e63946', { lit: true, bl: 1, r: 0.003 }));
    }
  }
  [0.2, 0.75].forEach(f => { S.push(ell(x + w * f - r, yb - r * 2.2, r * 2, r * 2, '#2b2f36', ol2)); S.push(ell(x + w * f - r * 0.45, yb - r * 1.65, r * 0.9, r * 0.9, '#cfd5db')); });
}
function cone(S, x, yb) { S.push(poly([[x, yb], [x + 0.07, yb], [x + 0.035, yb - 0.11]], '#f4842b', ol2)); S.push(rect(x + 0.015, yb - 0.06, 0.04, 0.02, '#ffffff')); }
function tree(S, x, yb, sc) { S.push(rect(x + 0.04 * sc, yb - 0.12 * sc, 0.03 * sc, 0.12 * sc, '#8a5a33', ol2)); S.push(ell(x, yb - 0.3 * sc, 0.11 * sc, 0.2 * sc, '#3fa34d', ol2)); S.push(ell(x + 0.02 * sc, yb - 0.27 * sc, 0.04 * sc, 0.07 * sc, '#7fd48a', { a: 0.7 })); }
function schoolYard(S, c) {
  const { W, H, g } = c, y0 = g.yb + 0.06, yw = H - 0.1;
  S.push(poly([[0.35, yw - 0.02], [W - 0.5, yw - 0.02], [W - 0.4, y0 + 0.02], [0.45, y0 + 0.02]], '#e0b988', { a: 0.9 }));
  S.push(line([[0.5, yw - 0.03], [W - 0.55, yw - 0.03], [W - 0.45, y0 + 0.03], [0.55, y0 + 0.03], [0.5, yw - 0.03]], '#ffffff', 0.012));
  S.push(line([[W / 2 - 0.05, yw - 0.03], [W / 2 + 0.05, y0 + 0.03]], '#ffffff', 0.012));
  S.push(rect(0.08, yw - 0.2, 0.014, 0.2, '#ffffff', ol2)); S.push(rect(0.08, yw - 0.2, 0.2, 0.014, '#ffffff', ol2)); S.push(rect(0.27, yw - 0.2, 0.014, 0.2, '#ffffff', ol2)); S.push(rect(0.08, yw - 0.19, 0.2, 0.19, '#ffffff', { a: 0.18 }));
  tree(S, W - 0.35, yw + 0.02, 1.1);
  const sx = W - 0.85; S.push(rect(sx, yw - 0.2, 0.025, 0.2, '#e63946', ol2)); S.push(rect(sx + 0.15, yw - 0.2, 0.025, 0.2, '#e63946', ol2)); S.push(rect(sx - 0.01, yw - 0.22, 0.2, 0.03, '#ffd23f', ol2)); S.push(poly([[sx + 0.17, yw - 0.2], [sx + 0.3, yw - 0.02], [sx + 0.25, yw - 0.02], [sx + 0.15, yw - 0.17]], '#2f6fd0', ol2));
  const bx = W / 2 - 0.05; S.push(ell(bx, yw - 0.08, 0.1, 0.1, '#ffffff', ol2)); S.push(ell(bx + 0.025, yw - 0.06, 0.05, 0.05, '#2b2f36', { a: 0.3 }));
}
