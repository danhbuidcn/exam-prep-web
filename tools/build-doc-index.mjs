#!/usr/bin/env node
// Builds docs/index.html: a searchable catalogue of every committed doc.
// Usage (from repo root): node tools/build-doc-index.mjs
// The file list comes from `git ls-files`, so ignored files (.env, ai_logs...) never appear.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const REPO = 'https://github.com/danhbuidcn/exam-prep-web/blob/main/';
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28 });
const files = git('ls-files', '-z').split('\0').filter(Boolean);

// Hand-written entries for the "start here" chapter: path -> [title, description].
const START = [
  ['docs/specs/index.md', 'Bản mô tả tổng thể sản phẩm', 'Sản phẩm làm gì, cho ai, gồm những phần nào. Đọc đầu tiên.'],
  ['docs/decisions.md', 'Các quyết định của owner', 'Mỗi dòng một quyết định kèm ngày, mới nhất ở trên. Khi nghi ngờ, ưu tiên file này.'],
  ['wip/index.md', 'Bảng việc đang làm và đã xong', 'Mỗi việc một dòng: trạng thái, ngày, file chi tiết.'],
  ['docs/release.md', 'Cách phát hành bản mới', 'Các bước đưa web lên mạng, làm file APK và đăng bản mới.'],
  ['docs/specs/design-system.md', 'Màu, chữ và thành phần dùng chung', 'Quy ước giao diện để mọi màn nhìn giống nhau.'],
  ['docs/specs/design/demo/index.html', 'Bản demo giao diện (mở xem được)', 'Các màn của app dạng trang xem thử; không phải sản phẩm thật.'],
  ['docs/architecture.md', 'Kiến trúc hệ thống', 'App chia thành các phần nào và chúng nói chuyện với nhau ra sao.'],
  ['README.md', 'Giới thiệu dự án và cách chạy', 'Cách cài, chạy và kiểm tra dự án trên máy.'],
];
// Hand-written descriptions for files that have none (html pages, bare lists).
const MANUAL = new Map([
  ['docs/specs/design/public-home-v1/index.html', 'Bản mẫu trang chủ cho khách chưa đăng nhập (trang xem thử).'],
  ['docs/specs/architecture/exam-prep.html', 'Sơ đồ kiến trúc dạng trang web, mở xem được.'],
  ['docs/specs/architecture/exam-prep.visual-check.html', 'Bản kiểm tra hình của sơ đồ kiến trúc.'],
  ['supabase/templates/recovery.html', 'Mẫu email quên mật khẩu (mã 6 số).'],
  ['wip/bugs.md', 'Bảng lỗi giao diện chờ sửa: ngày, lỗi, ảnh, nơi sửa.'],
]);
const startMap = new Map(START.map(([p, t, d]) => [p, { title: t, desc: d }]));

const isDoc = (f) => /\.(md|html)$/i.test(f);
const SELF = new Set(['docs/index.html', 'tools/doc-index-template.html']);
const docs = files.filter((f) => isDoc(f) && !SELF.has(f));

// Last commit date per file (one pass over the log).
const lastDate = new Map();
for (const block of git('log', '--format=@@%as', '--name-only', '--no-renames').split('@@')) {
  const [d, ...names] = block.split('\n').filter(Boolean);
  if (!d) continue;
  for (const n of names) if (!lastDate.has(n)) lastDate.set(n, d);
}

const strip = (s) =>
  s
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[`*_]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const SKIP_LINE = /^(Nhánh|Vai|Lịch|Trạng thái|Phụ thuộc[^:(]*|Thuộc|Route|Tạo|Model|Read|Cỡ|Repo|Repo phụ|Owner duyệt|Tự merge|Mục tiêu|Branch|Status|Date|Ngày)\s*[:(]/i;

function readMd(path) {
  const lines = readFileSync(path, 'utf8').split('\n');
  let title = '';
  let desc = '';
  let inCode = false;
  let inFront = lines[0] === '---';
  for (let i = inFront ? 1 : 0; i < lines.length; i++) {
    const raw = lines[i].trim();
    if (inFront) {
      if (raw === '---') inFront = false;
      continue;
    }
    if (raw.startsWith('```')) {
      inCode = !inCode;
      continue;
    }
    if (inCode || !raw) continue;
    if (!title && /^#\s+/.test(raw)) {
      title = strip(raw.replace(/^#\s+/, ''));
      continue;
    }
    if (desc) break;
    if (/^(#|\||---|===|<!--)/.test(raw) || SKIP_LINE.test(raw)) continue;
    const t = strip(raw.replace(/^(>|[-*+]|\d+\.)\s*/, ''));
    if (t.includes('/home/') || t.length < 25 || !/\p{L}{3}/u.test(t) || /^https?:/.test(t)) continue;
    desc = t;
  }
  return { title, desc };
}

function readHtml(path) {
  const s = readFileSync(path, 'utf8');
  const title = strip((s.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '');
  return { title, desc: '' };
}

function shorten(s, max = 150) {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const dot = cut.lastIndexOf('. ');
  if (dot > 60) return cut.slice(0, dot + 1);
  return cut.slice(0, cut.lastIndexOf(' ')) + '…';
}

function nameFromPath(p) {
  const base = p.split('/').pop().replace(/\.(md|html)$/i, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
  const dir = p.split('/').slice(-2, -1)[0] || '';
  const b = /^(index|README)$/i.test(base) ? dir : base;
  const s = b.replace(/[-_]+/g, ' ').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// chapter rules, first match wins: [chapter, group function]
const month = (p) => {
  const m = p.match(/(\d{4})-(\d{2})-\d{2}/);
  return m ? `Tháng ${m[2]}/${m[1]}` : '';
};
function classify(p) {
  if (startMap.has(p)) return ['Bắt đầu từ đây', ''];
  if (p === 'docs/decisions.md') return ['Quyết định', ''];
  if (p.startsWith('wip/')) {
    if (/release/.test(p)) return ['Phát hành', 'Nhật ký bản phát hành'];
    return ['Nhật ký công việc', month(p)];
  }
  if (p === 'docs/release.md' || p.startsWith('scripts/release')) return ['Phát hành', 'Cách làm'];
  if (p.startsWith('docs/reviews/')) return ['Kết quả kiểm', ''];
  if (p.startsWith('docs/specs/design') || p === 'docs/specs/design-system.md') return ['Giao diện, mẫu', ''];
  if (p.startsWith('docs/specs/architecture/'))
    return /\.html$/.test(p) ? ['Giao diện, mẫu', 'Sơ đồ kiến trúc (trang xem thử)'] : ['Kỹ thuật', 'Kiến trúc'];
  if (p.startsWith('docs/specs/sprint-')) {
    const s = p.match(/sprint-(\d+)/)[1];
    return ['Yêu cầu và tính năng', `Sprint ${s}`];
  }
  if (p.startsWith('docs/specs/') || p === 'docs/queue.md' || p === 'docs/s4-plan-integration.md' || p === 'docs/reset-password-mail.md')
    return ['Yêu cầu và tính năng', 'Chung'];
  if (p.startsWith('docs/research/')) return ['Kỹ thuật', 'Nghiên cứu'];
  if (p.startsWith('content/')) return ['Nội dung học', p.startsWith('content/vocab/') ? 'Từ vựng' : 'Định dạng dữ liệu'];
  if (p.startsWith('playbook/')) return ['Kỹ thuật', 'Bộ kỹ năng cho AI (skills)'];
  return ['Kỹ thuật', 'Chung'];
}

const items = [];
const BATCH = /^content\/vocab\/batches\//;
for (const p of docs) {
  if (BATCH.test(p)) continue;
  if (p.startsWith('docs/reviews/') && /\/(?:\.gitignore)$/.test(p)) continue;
  const hand = startMap.get(p);
  const parsed = /\.html$/i.test(p) ? readHtml(p) : readMd(p);
  const title = hand?.title || parsed.title || nameFromPath(p);
  const desc = hand?.desc || MANUAL.get(p) || shorten(parsed.desc);
  const [chapter, group] = classify(p);
  const d = (p.match(/(\d{4}-\d{2}-\d{2})/) || [])[1] || lastDate.get(p) || '';
  items.push({ p, t: title, d: desc, c: chapter, g: group, date: d, html: /\.html$/i.test(p) ? 1 : 0 });
}

const nBatch = docs.filter((p) => BATCH.test(p)).length;
if (nBatch)
  items.push({ p: 'content/vocab/batches/', t: 'Đề bài viết từ vựng theo lô', d: `${nBatch} file, mỗi file giao 1 lô nhóm từ cho người viết nội dung.`, c: 'Nội dung học', g: 'Từ vựng', date: '', html: 0, dir: 1 });

// Image folders in docs/reviews: one row per top-level folder, with image count.
const imgCount = new Map();
for (const f of files) {
  const m = f.match(/^(docs\/reviews\/[^/]+)\/.+\.(png|jpe?g|webp|gif)$/i);
  if (m) imgCount.set(m[1], (imgCount.get(m[1]) || 0) + 1);
}
for (const [dir, n] of imgCount) {
  const name = dir.split('/').pop();
  const date = (name.match(/^(\d{4}-\d{2}-\d{2})/) || [])[1] || '';
  const label = name.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/-/g, ' ');
  items.push({
    p: dir + '/',
    t: `Thư mục ảnh: ${label}`,
    d: `${n} ảnh chụp màn hình làm bằng chứng kiểm tra.`,
    c: 'Kết quả kiểm',
    g: 'Thư mục ảnh',
    date,
    html: 0,
    dir: 1,
  });
}

const CHAPTERS = [
  ['Bắt đầu từ đây', 'Tám tài liệu nên mở trước.'],
  ['Yêu cầu và tính năng', 'Sản phẩm làm gì, từng sprint một.'],
  ['Giao diện, mẫu', 'Màu, chữ, màn hình mẫu và bản demo.'],
  ['Quyết định', 'Những điều owner đã chốt.'],
  ['Phát hành', 'Đưa bản mới lên mạng và ra file APK.'],
  ['Kỹ thuật', 'Kiến trúc, nguyên tắc viết code, nghiên cứu, bộ kỹ năng AI.'],
  ['Kết quả kiểm', 'Báo cáo rà soát và thư mục ảnh bằng chứng.'],
  ['Nhật ký công việc', 'Mỗi việc đã làm một file, theo tháng, mới trước.'],
  ['Nội dung học', 'Dữ liệu từ vựng và định dạng nội dung.'],
];
const order = new Map(CHAPTERS.map(([n], i) => [n, i]));
const startOrder = new Map(START.map(([p], i) => [p, i]));
items.sort((a, b) => {
  if (a.c !== b.c) return order.get(a.c) - order.get(b.c);
  if (a.c === 'Bắt đầu từ đây') return startOrder.get(a.p) - startOrder.get(b.p);
  const log = a.c === 'Nhật ký công việc' || a.c === 'Kết quả kiểm';
  if (!log) {
    if (a.g !== b.g) return a.g.localeCompare(b.g, 'en', { numeric: true });
    return a.p.localeCompare(b.p, 'en', { numeric: true });
  }
  // logs: newest first
  return a.date === b.date ? (a.p < b.p ? -1 : 1) : a.date < b.date ? 1 : -1;
});
// Logs: group by month, newest month first (dates already sorted desc; regroup stable by first seen).
for (const chap of ['Nhật ký công việc']) {
  const seen = new Map();
  const part = items.filter((i) => i.c === chap);
  for (const i of part) if (!seen.has(i.g)) seen.set(i.g, seen.size);
  part.sort((a, b) => seen.get(a.g) - seen.get(b.g));
  let k = 0;
  for (let i = 0; i < items.length; i++) if (items[i].c === chap) items[i] = part[k++];
}

const data = { repo: REPO, chapters: CHAPTERS, items, total: items.length };
const json = JSON.stringify(data).replace(/</g, '\\u003c');
const html = readFileSync(new URL('./doc-index-template.html', import.meta.url), 'utf8').replace('/*DATA*/null', json);
writeFileSync(new URL('../docs/index.html', import.meta.url), html);
console.log(`docs/index.html: ${items.length} entries`);
