/**
 * Hình 4.6 — Đường chia đoạn cho video dài (shared/src/media/chunkPlan.ts, transcoder/src/roles,
 * functions/src/stitch.ts). Ba tầng theo thời gian: kế hoạch cắt theo GOP, mã hoá (audio trước,
 * rồi array job các chunk chạy song song), ghép và kiểm tra. Số chunk ví dụ là của video 10 phút
 * đo trên prod (10 chunk của 60 s, 6 slot).
 *
 * Labels are kept short on purpose: the details (GOPs per chunk, the half-frame window, the abort
 * marker, the allowed drift) are in the text of Section 4.4.
 */
import { card, chip, group, edge, document_, write, enableLayoutCheck, PALETTE, TYPE } from './render.mjs';

enableLayoutCheck();
Object.assign(TYPE, { cardTitle: 22, cardSub: 19, cardSubLH: 23, groupLabel: 20, edgeLabel: 18, chipLabel: 18, chipLabelLH: 21 });

const W = 1500;
const H = 750;
const p = [];

// ── 1. Kế hoạch ─────────────────────────────────────────────────────────────
const plan = group({ x: 40, y: 40, w: 1420, h: 140, label: '1. Plan: cut on GOP boundaries', stroke: PALETTE.network.stroke, fill: '#f6fbf6' });
p.push(plan.svg);
const CH_W = 124, CH_GAP = 8, CH_X = 70, CH_Y = 100;
const labels = ['chunk 0', 'chunk 1', 'chunk 2', 'chunk 3', 'chunk 4', 'chunk 5', 'chunk 6', 'chunk 7', 'chunk 8', 'chunk 9'];
labels.forEach((l, i) => p.push(chip({ x: CH_X + i * (CH_W + CH_GAP), y: CH_Y, w: CH_W, h: 50, label: l, tone: 'network' }).svg));

// ── 2. Mã hoá ───────────────────────────────────────────────────────────────
const enc = group({ x: 40, y: 230, w: 1420, h: 230, label: '2. Encode (AWS Batch)', stroke: PALETTE.compute.stroke, fill: '#fffaf3' });
p.push(enc.svg);
const audio = card({ x: 70, y: 326, w: 300, h: 92, title: 'Audio job', sub: ['AAC once, 1 vCPU'], tone: 'compute' });
p.push(audio.svg);
const arr = group({ x: 430, y: 276, w: 1000, h: 164, label: 'Chunk array job: one child per chunk, 4 vCPU each', stroke: PALETTE.compute.stroke, fill: '#fffdf8', dash: '4 4' });
p.push(arr.svg);
const kids = [];
for (let i = 0; i < 6; i += 1) {
  const k = card({ x: 456 + i * 160, y: 326, w: 146, h: 92, title: `child ${i}`, sub: ['all rungs'], tone: 'compute' });
  kids.push(k);
  p.push(k.svg);
}
p.push(edge([[audio.box.r, audio.box.cy], [kids[0].box.x, audio.box.cy]]));

// ── 3. Ghép ────────────────────────────────────────────────────────────────
const st = group({ x: 40, y: 530, w: 1420, h: 180, label: '3. Stitch (Lambda) and publish', stroke: PALETTE.storage.stroke, fill: '#f5fafc' });
p.push(st.svg);
const check = card({ x: 70, y: 590, w: 420, h: 84, title: 'Check every chunk', sub: ['same cut instants in all rungs'], tone: 'storage' });
const join = card({ x: 560, y: 590, w: 420, h: 84, title: 'Join the playlists', sub: ['master playlist last'], tone: 'storage' });
const out = card({ x: 1050, y: 590, w: 380, h: 84, title: 'S3 processed', sub: ['an ordinary VOD package'], tone: 'storage' });
p.push(check.svg, join.svg, out.svg);
p.push(edge([[check.box.r, check.box.cy], [join.box.x, check.box.cy]]));
p.push(edge([[join.box.r, join.box.cy], [out.box.x, join.box.cy]]));

// Nối giữa các tầng
p.push(edge([[700, plan.box.b], [700, arr.box.y]], { label: 'chunk plan', labelDx: 60, labelDy: 6, labelAt: 0.26 }));
p.push(edge([[340, plan.box.b], [340, audio.box.y]], { label: 'bitrates', labelDx: 48, labelDy: 6, labelAt: 0.21 }));
p.push(edge([[930, arr.box.b], [930, 500], [440, 500], [440, check.box.y]], { label: 'chunk results', labelAt: 0.5 }));

const svg = document_({ width: W, height: H, body: p.join('\n') });
const res = write('25-chunked-path', svg, 3);
console.log(`25-chunked-path -> ${(res.bytes / 1024).toFixed(0)} KB`);
