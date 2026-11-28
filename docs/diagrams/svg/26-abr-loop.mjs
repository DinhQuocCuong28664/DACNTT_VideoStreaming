/**
 * Hình 4.8 — Vòng chọn chất lượng của hls.js với cấu hình của trình phát
 * (web/src/components/Video/VideoPlayer.tsx: startLevel -1, capLevelToPlayerSize true).
 * Giá trị mặc định ghi theo tài liệu API của hls.js: ước lượng ban đầu 500 kbit/s,
 * abrBandWidthFactor 0,95.
 */
import { card, group, edge, text, document_, write, enableLayoutCheck, PALETTE, TYPE } from './render.mjs';

enableLayoutCheck();
Object.assign(TYPE, { cardTitle: 24, cardSub: 21, cardSubLH: 25, groupLabel: 21, edgeLabel: 20 });

const W = 1360;
const H = 500;
const p = [];

// Kept short on purpose: the text of Section 4.5.2 explains each step.
const start = card({ x: 40, y: 100, w: 250, h: 90, title: 'Start', sub: ['estimate 500 kbit/s'], tone: 'plain' });
p.push(start.svg);

const loop = group({ x: 340, y: 40, w: 640, h: 420, label: 'For every segment', stroke: PALETTE.network.stroke, fill: '#f6fbf6' });
p.push(loop.svg);
const load = card({ x: 380, y: 100, w: 250, h: 90, title: 'Load segment', sub: ['through the CDN'], tone: 'network' });
const measure = card({ x: 700, y: 100, w: 250, h: 90, title: 'Measure', sub: ['download throughput'], tone: 'network' });
const estimate = card({ x: 700, y: 320, w: 250, h: 90, title: 'Estimate', sub: ['average × 0.95'], tone: 'network' });
const choose = card({ x: 380, y: 320, w: 250, h: 90, title: 'Choose a rung', sub: ['highest that fits'], tone: 'network' });
p.push(load.svg, measure.svg, estimate.svg, choose.svg);

const limits = card({ x: 1030, y: 320, w: 290, h: 90, title: 'Limits', sub: ['player size, manual choice'], tone: 'plain' });
const buffer = card({ x: 1030, y: 100, w: 290, h: 90, title: 'Buffer running low', sub: ['drop a rung at once'], tone: 'secret' });
p.push(limits.svg, buffer.svg);

p.push(edge([[start.box.r, start.box.cy], [load.box.x, start.box.cy]]));
p.push(edge([[load.box.r, load.box.cy], [measure.box.x, load.box.cy]]));
p.push(edge([[measure.box.cx, measure.box.b], [measure.box.cx, estimate.box.y]]));
p.push(edge([[estimate.box.x, estimate.box.cy], [choose.box.r, estimate.box.cy]]));
p.push(edge([[choose.box.cx, choose.box.y], [choose.box.cx, load.box.b]]));
p.push(edge([[limits.box.x, limits.box.cy], [estimate.box.r, limits.box.cy]], { dashed: true }));
p.push(edge([[buffer.box.x, buffer.box.cy], [measure.box.r, buffer.box.cy]], { dashed: true }));

const svg = document_({ width: W, height: H, body: p.join('\n') });
const out = write('26-abr-loop', svg, 3);
console.log(`26-abr-loop -> ${(out.bytes / 1024).toFixed(0)} KB`);
