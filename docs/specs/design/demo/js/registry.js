/* Registry: mỗi phân hệ (js/screens/<module>.js) tự đăng ký 1 lần bằng EP.register({...}). Luật + ví dụ: docs/specs/design/README.md.
   Phải nạp TRƯỚC các file module và app.js. */
window.EP = window.EP || {};
EP.modules = [];
EP.register = function (m) {
  if (!m || !m.id) throw new Error('EP.register: thiếu id');
  if (EP.modules.some(function (x) { return x.id === m.id; })) throw new Error('EP.register: trùng id ' + m.id);
  EP.modules.push(m);
  return m;
};
// Danh sách màn cho menu "Màn" và tools/mockup-shots.mjs: [{ module, sprint, title, hash, label }]
EP.screens = function () {
  var out = [];
  EP.modules.forEach(function (m) {
    (m.screens || []).forEach(function (s) { out.push({ module: m.id, sprint: m.sprint || '', title: m.title || m.id, hash: s[0], label: s[1], opts: s[2] || null }); });
  });
  return out;
};
