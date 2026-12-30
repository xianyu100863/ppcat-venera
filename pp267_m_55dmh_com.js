// ppcat(皮皮喵) 转 VeneraX 漫画源 | tier=C | source=无敌漫画
// generated for Venera / VeneraX, minAppVersion 1.6.0
var _PP = (function () {
var DEFAULT_UA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";
function str(v) {
if (v === null || v === undefined) return "";
if (Array.isArray(v)) {
var a = [];
for (var i = 0; i < v.length; i++) { var s = str(v[i]); if (s !== "") a.push(s); }
return a.join("\n");
}
if (typeof v === "object") {
if (typeof v.text === "string") return v.text;
if (typeof v.plainText === "string") return v.plainText;
try { return JSON.stringify(v); } catch (e) { return ""; }
}
return String(v);
}
function trim(s) { return String(s == null ? "" : s).replace(/^[\s\u3000]+|[\s\u3000]+$/g, ""); }
function origin(base) {
var m = /^(https?:\/\/[^\/]+)/i.exec(base || "");
return m ? m[1] : "";
}
function resolve(base, u) {
u = trim(u || "");
if (!u) return "";
if (/^https?:\/\//i.test(u)) return u;
if (u.indexOf("//") === 0) return "https:" + u;
// already contains a scheme like data: / magnet:
if (/^[a-z][a-z0-9+.\-]+:/i.test(u)) return u;
var o = origin(base);
if (u.charAt(0) === "/") return o + u;
var b = String(base || "").replace(/[?#].*$/, "");
if (b.charAt(b.length - 1) !== "/") b = b.replace(/[^\/]*$/, "");
return b + u;
}
function fillTemplate(tpl, key, page) {
if (!tpl) return "";
var s = String(tpl);
s = s.replace(/\{\{([^{}]*)\}\}/g, function (m, expr) {
var e = trim(expr);
if (e === "key" || e === "keyword") return encodeURIComponent(key);
if (e === "page") return String(page);
if (/^[0-9A-Za-z_+\-*\/().\s]+$/.test(e)) {
try {
var expr = e.replace(/searchKey/g, "key").replace(/searchPage/g, "page");
var fn = new Function("key", "page", '"use strict";return (' + expr + ");");
var v = fn(key, page);
if (v !== undefined && v !== null && typeof v !== "object") return String(v);
} catch (err) { }
}
return "";
});
s = s.replace(/searchKey/g, encodeURIComponent(key));
s = s.replace(/searchPage/g, String(page));
return s;
}
function buildHeaders(rule, base) {
var h = {};
if (rule.headers && typeof rule.headers === "object") {
for (var k in rule.headers) { if (Object.prototype.hasOwnProperty.call(rule.headers, k)) h[k] = String(rule.headers[k]); }
}
if (typeof rule.header === "string") {
var lines = rule.header.split(/\r?\n/);
for (var i = 0; i < lines.length; i++) {
var line = lines[i], p = line.indexOf(":");
if (p > 0) {
var hk = trim(line.slice(0, p)), hv = trim(line.slice(p + 1));
if (hk) h[hk] = hv;
}
}
}
var ua = rule.httpUserAgent;
if (ua) h["User-Agent"] = ua;
if (!h["User-Agent"] && !h["user-agent"]) h["User-Agent"] = DEFAULT_UA;
if (!h["Referer"] && !h["referer"] && base) h["Referer"] = base;
return h;
}
function jsonPath(root, path) {
var p = trim(path);
if (p === "$" || p === "") return [root];
if (p.charAt(0) === "$") p = p.slice(1);
var cur = [root];
var re = /(\.\*)|(\.[A-Za-z0-9_$\-\u4e00-\u9fa5]+)|(\[[^\]]*\])/g;
var m;
while ((m = re.exec(p)) !== null) {
var seg = m[0], next = [];
for (var ci = 0; ci < cur.length; ci++) {
var node = cur[ci];
if (node === null || node === undefined) continue;
if (seg === ".*") {
if (Array.isArray(node)) { for (var j = 0; j < node.length; j++) next.push(node[j]); }
else if (typeof node === "object") { for (var kk in node) next.push(node[kk]); }
} else if (seg.charAt(0) === ".") {
var key = seg.slice(1);
if (Array.isArray(node)) {
for (var a = 0; a < node.length; a++) {
var it = node[a];
if (it && typeof it === "object" && Object.prototype.hasOwnProperty.call(it, key)) next.push(it[key]);
}
} else if (typeof node === "object" && Object.prototype.hasOwnProperty.call(node, key)) {
next.push(node[key]);
}
} else {
var inner = trim(seg.slice(1, -1));
if (inner === "*") {
if (Array.isArray(node)) { for (var b = 0; b < node.length; b++) next.push(node[b]); }
else if (node && typeof node === "object") { for (var k2 in node) next.push(node[k2]); }
} else if (/^-?\d+$/.test(inner)) {
var idx = parseInt(inner, 10);
if (Array.isArray(node)) {
if (idx < 0) idx = node.length + idx;
if (idx >= 0 && idx < node.length) next.push(node[idx]);
}
} else if (/^['"].*['"]$/.test(inner)) {
var k3 = inner.slice(1, -1);
if (node && typeof node === "object" && Object.prototype.hasOwnProperty.call(node, k3)) next.push(node[k3]);
}
}
}
cur = next;
}
return cur;
}
function shorthand(sel) {
var m = /^(class|tag|id)\./.exec(sel);
if (!m) return { css: sel, idx: null };
var kind = m[1];
var parts = sel.slice(kind.length + 1).split(".");
var idx = null;
if (parts.length > 1 && /^-?\d+$/.test(parts[parts.length - 1])) idx = parseInt(parts.pop(), 10);
if (!parts.length) return { css: sel, idx: null };
if (kind === "class") return { css: "." + parts.join("."), idx: idx };
if (kind === "tag") return { css: parts.join("."), idx: idx };
return { css: "#" + parts.join("."), idx: idx };
}
function select(root, sel) {
sel = trim(sel);
if (!sel) return root === null || root === undefined ? [] : [root];
if (root === null || root === undefined) return [];
if (sel.charAt(0) === "$") return jsonPath(root, sel);
var doc = root;
if (typeof doc === "string") doc = new HtmlDocument(doc);
if (!doc || typeof doc.querySelectorAll !== "function") return [];
var sh = shorthand(sel);
if (sh.css === "") return [doc];
var els = [];
try { els = doc.querySelectorAll(sh.css) || []; } catch (e) { els = []; }
els = Array.prototype.slice.call(els);
if (sh.idx !== null) {
var i = sh.idx < 0 ? els.length + sh.idx : sh.idx;
return (i >= 0 && i < els.length) ? [els[i]] : [];
}
return els;
}
function extract(node, tok) {
if (node === null || node === undefined) return [];
tok = trim(tok);
if (tok === "") return [node];
if (tok === "text") {
var t = (typeof node === "object" && typeof node.text === "string") ? node.text : str(node);
return [trim(t)];
}
if (tok === "textNodes") {
try {
var ns = node.nodes || node.textNodes || [];
var buf = "";
for (var i = 0; i < ns.length; i++) if (ns[i] && ns[i].text != null) buf += trim(ns[i].text);
return [buf];
} catch (e) { return [typeof node.text === "string" ? node.text : ""]; }
}
if (tok === "html") return [typeof node.innerHTML === "string" ? node.innerHTML : ""];
if (tok === "all") return [typeof node.outerHTML === "string" ? node.outerHTML : (typeof node.innerHTML === "string" ? node.innerHTML : "")];
if (/^(href|src|content|alt|title|value|data-src|data-original|data-url|data-echo|data-lazy-src)$/.test(tok) || tok.indexOf("attr:") === 0) {
var name = tok.indexOf("attr:") === 0 ? tok.slice(5) : tok;
var attrs = (node && node.attributes) || {};
var v = attrs[name];
if (v === undefined || v === null) {
// some attrs come back in camelCase or arrays
v = attrs[name.toLowerCase()];
}
return [v === undefined || v === null ? "" : String(v)];
}
// otherwise: selector chain applied to element
return select(node, tok);
}
var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function utf8Bytes(s) {
var out = [], i, c;
s = String(s == null ? "" : s);
for (i = 0; i < s.length; i++) {
c = s.charCodeAt(i);
if (c < 0x80) out.push(c);
else if (c < 0x800) { out.push(0xC0 | (c >> 6), 0x80 | (c & 63)); }
else if (c >= 0xD800 && c <= 0xDBFF && i + 1 < s.length) {
var c2 = s.charCodeAt(++i);
var cp = 0x10000 + ((c - 0xD800) << 10) + (c2 - 0xDC00);
out.push(0xF0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
} else { out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); }
}
return out;
}
function fromUtf8(bytes) {
var s = "", i = 0, c;
while (i < bytes.length) {
c = bytes[i++];
if (c < 0x80) s += String.fromCharCode(c);
else if (c >= 0xF0) { var cp = ((c & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63); cp -= 0x10000; s += String.fromCharCode(0xD800 + (cp >> 10), 0xDC00 + (cp & 1023)); }
else if (c >= 0xE0) s += String.fromCharCode(((c & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63));
else s += String.fromCharCode(((c & 31) << 6) | (bytes[i++] & 63));
}
return s;
}
function b64enc(s, urlsafe) {
var b = typeof s === "string" ? utf8Bytes(s) : (s || []);
var out = "", i;
for (i = 0; i < b.length; i += 3) {
var n = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0);
out += B64.charAt((n >> 18) & 63) + B64.charAt((n >> 12) & 63) + (i + 1 < b.length ? B64.charAt((n >> 6) & 63) : "=") + (i + 2 < b.length ? B64.charAt(n & 63) : "=");
}
if (urlsafe) out = out.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
return out;
}
function b64dec(s) {
s = String(s == null ? "" : s).replace(/[\s\r\n]/g, "").replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
var bytes = [], i, buf = 0, bits = 0;
for (i = 0; i < s.length; i++) {
var v = B64.indexOf(s.charAt(i));
if (v < 0) continue;
buf = (buf << 6) | v; bits += 6;
if (bits >= 8) { bits -= 8; bytes.push((buf >> bits) & 0xFF); }
}
return fromUtf8(bytes);
}
function hexOf(bytes) { var h = ""; for (var i = 0; i < bytes.length; i++) { var t = bytes[i].toString(16); h += t.length < 2 ? "0" + t : t; } return h; }
function bytesOfHex(h) { h = String(h || ""); var o = []; for (var i = 0; i + 1 < h.length; i += 2) o.push(parseInt(h.substr(i, 2), 16)); return o; }
function md5(s) {
var bytes = utf8Bytes(String(s == null ? "" : s));
bytes.push(0x80);
while (bytes.length % 64 !== 56) bytes.push(0);
var lenBits = utf8Bytes(String(s == null ? "" : s)).length * 8;
var lo = lenBits >>> 0, hi = Math.floor(lenBits / 4294967296) >>> 0;
bytes.push(lo & 255, (lo >>> 8) & 255, (lo >>> 16) & 255, (lo >>> 24) & 255, hi & 255, (hi >>> 8) & 255, (hi >>> 16) & 255, (hi >>> 24) & 255);
var S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
var K = [], i;
for (i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
var a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
for (var off = 0; off < bytes.length; off += 64) {
var M = [];
for (i = 0; i < 16; i++) M[i] = (bytes[off + i * 4]) | (bytes[off + i * 4 + 1] << 8) | (bytes[off + i * 4 + 2] << 16) | (bytes[off + i * 4 + 3] << 24);
var A = a0, B = b0, C = c0, D = d0;
for (i = 0; i < 64; i++) {
var F, g;
if (i < 16) { F = (B & C) | (~B & D); g = i; }
else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
else { F = C ^ (B | ~D); g = (7 * i) % 16; }
F = (F + A + K[i] + M[g]) | 0;
A = D; D = C; C = B;
var sh = S[(i >> 4) * 4 + (i % 4)];
B = (B + ((F << sh) | (F >>> (32 - sh)))) | 0;
}
a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
}
var r = [];
[a0, b0, c0, d0].forEach(function (x) { for (var k = 0; k < 4; k++) r.push((x >>> (k * 8)) & 255); });
return hexOf(r);
}
function sha256(s) {
var bytes = utf8Bytes(String(s == null ? "" : s));
var K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
var bitLen = bytes.length * 8;
bytes.push(0x80);
while (bytes.length % 64 !== 56) bytes.push(0);
bytes.push(0, 0, 0, 0, (bitLen >>> 24) & 255, (bitLen >>> 16) & 255, (bitLen >>> 8) & 255, bitLen & 255);
function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
for (var off = 0; off < bytes.length; off += 64) {
var w = [];
for (var i = 0; i < 16; i++) w[i] = (bytes[off + i * 4] << 24) | (bytes[off + i * 4 + 1] << 16) | (bytes[off + i * 4 + 2] << 8) | bytes[off + i * 4 + 3];
for (i = 16; i < 64; i++) {
var s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
var s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
}
var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
for (i = 0; i < 64; i++) {
var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25), ch = (e & f) ^ (~e & g);
var t1 = (h + S1 + ch + K[i] + w[i]) | 0;
var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22), maj = (a & b) ^ (a & c) ^ (b & c);
var t2 = (S0 + maj) | 0;
h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
}
H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
}
var out = [];
for (i = 0; i < 8; i++) out.push((H[i] >>> 24) & 255, (H[i] >>> 16) & 255, (H[i] >>> 8) & 255, H[i] & 255);
return hexOf(out);
}
var _java = {
log: function () { },
toast: function () { },
base64: function (s) { return b64enc(String(s == null ? "" : s)); },
base64Encode: function (s) { return b64enc(String(s == null ? "" : s)); },
base64Decode: function (s) { return b64dec(s); },
btoa: function (s) { return b64enc(String(s == null ? "" : s)); },
atob: function (s) { return b64dec(s); },
md5: function (s) { return md5(s); },
md5Encode: function (s) { return md5(s); },
md5Encode16: function (s) { return md5(s).substr(8, 16); },
strToHex: function (s) { return hexOf(utf8Bytes(String(s == null ? "" : s))); },
hexToStr: function (h) { return fromUtf8(bytesOfHex(h)); },
hexToString: function (h) { return fromUtf8(bytesOfHex(h)); },
digestHex: function (s, algo) {
algo = String(algo || "md5").toLowerCase();
if (algo === "sha256" || algo === "sha-256") return sha256(s);
if (algo === "sha1" || algo === "sha-1") { return "?"; }
return md5(s);
},
encodeURI: function (s) { return encodeURIComponent(String(s == null ? "" : s)); },
encodeURIComponent: function (s) { return encodeURIComponent(String(s == null ? "" : s)); },
getCookie: function () { return ""; },
putCookie: function () { },
// network helpers cannot be synchronous in Venera: signal clearly
ajax: function () { throw new Error("ppcat-java-ajax-unsupported"); },
getString: function () { throw new Error("ppcat-java-getString-unsupported"); },
getdirecturl: function () { throw new Error("ppcat-java-getdirecturl-unsupported"); },
curl: function () { throw new Error("ppcat-java-curl-unsupported"); },
getHostObj: function () { throw new Error("ppcat-java-getHostObj-unsupported"); },
fns: {}
};
function runScript(code, result, baseUrl, page, key) {
try {
var runner = new Function("result", "java", "baseUrl", "page", "key", "__code", "return eval(__code);");
return runner(result, _java, baseUrl || "", page, key, code);
} catch (e) { return undefined; }
}
function splitTop(s, sep) {
var out = [], depth = 0, cur = "";
for (var i = 0; i < s.length; i++) {
var c = s.charAt(i);
if (c === "(" || c === "[" || c === "{") depth++;
else if (c === ")" || c === "]" || c === "}") depth = Math.max(0, depth - 1);
if (depth === 0 && s.substr(i, sep.length) === sep) { out.push(cur); cur = ""; i += sep.length - 1; continue; }
cur += c;
}
out.push(cur);
return out;
}
function splitAlt(s) {
var out = [], cur = "", depth = 0, inre = false;
for (var i = 0; i < s.length; i++) {
var c = s.charAt(i);
if (c === "#") { inre = !inre; cur += c; continue; }
if (!inre) {
if (c === "(" || c === "[" || c === "{") depth++;
else if (c === ")" || c === "]" || c === "}") depth = Math.max(0, depth - 1);
if (depth === 0 && c === "|") {
if (s.charAt(i + 1) === "|") i++;
out.push(cur); cur = ""; continue;
}
}
cur += c;
}
out.push(cur);
return out;
}
function postOf(rule) {
var i = rule.indexOf("##");
if (i >= 0) {
var parts = rule.split("##");
return { core: parts[0], pat: parts[1] || "", repl: parts.length > 2 ? parts[2] : "", two: true };
}
var j = rule.indexOf("#");
if (j > 0) {
var rest = rule.slice(j + 1);
var k = rest.indexOf("#");
// ppcat single-hash regex: #pattern#replacement (replacement optional)
if (k >= 0) return { core: rule.slice(0, j), pat: rest.slice(0, k), repl: rest.slice(k + 1), two: false };
return { core: rule.slice(0, j), pat: rest, repl: "", two: false };
}
return { core: rule, pat: "", repl: "", two: false };
}
function applyPost(s, pat, repl) {
if (!pat) return s;
try {
var re = new RegExp(pat, "g");
return s.replace(re, repl === undefined || repl === null ? "" : repl);
} catch (e) { return s; }
}
function isExtractToken(tok) {
tok = trim(tok);
return tok === "text" || tok === "textNodes" || tok === "html" || tok === "all" ||
/^(href|src|content|alt|title|value|data-src|data-original|data-url|data-echo|data-lazy-src)$/.test(tok) ||
tok.indexOf("attr:") === 0;
}
function runBranchNodes(root, branch) {
var tokens = splitTopChar(branch, "@");
var nodes, start = 1;
if (isExtractToken(tokens[0])) { nodes = [root]; start = 0; }
else nodes = select(root, tokens[0]);
for (var i = start; i < tokens.length; i++) {
var tok = tokens[i];
var next = [];
for (var j = 0; j < nodes.length; j++) {
var r = extract(nodes[j], tok);
for (var k = 0; k < r.length; k++) next.push(r[k]);
}
nodes = next;
if (!nodes.length) break;
}
return nodes;
}
function flattenOneLevel(nodes) {
var out = [];
for (var i = 0; i < nodes.length; i++) {
if (Array.isArray(nodes[i])) {
for (var j = 0; j < nodes[i].length; j++) out.push(nodes[i][j]);
} else out.push(nodes[i]);
}
return out;
}
function evalNodes(rule, root) {
if (!rule) return [];
rule = trim(rule);
if (!rule) return [];
if (/^\$[\s]/.test(rule)) {
var rv0 = runScript(rule.slice(1), typeof root === "string" ? root : str(root), "", 1, "");
if (Array.isArray(rv0)) return rv0;
if (typeof rv0 === "string") return rv0.split("\n").map(trim).filter(function (x) { return x !== ""; });
return [];
}
var post = postOf(rule);
var branches = splitAlt(post.core);
for (var bi = 0; bi < branches.length; bi++) {
var nodes = [];
var ands = splitTop(branches[bi], "&&");
for (var ai = 0; ai < ands.length; ai++) {
var segs = splitTop(ands[ai], "@js:");
var ns = runBranchNodes(root, segs[0]);
if (segs.length > 1) {
var codeN = segs.slice(1).join("@js:");
var rvN = runScript(codeN, typeof root === "string" ? root : str(root), "", 1, "");
if (Array.isArray(rvN)) ns = rvN;
else if (typeof rvN === "string" && rvN !== "") ns = rvN.split("\n");
}
nodes = nodes.concat(ns);
}
nodes = flattenOneLevel(nodes);
var nonEmpty = 0;
for (var i = 0; i < nodes.length; i++) {
var nd = nodes[i];
if (nd == null) continue;
if (typeof nd === "string" && trim(nd) === "") continue;
nonEmpty++;
}
if (nonEmpty > 0) return nodes;
}
return [];
}
function templateStr(t, root) {
var obj = root;
if (typeof obj === "string") { var pj = parseJsonMaybe(obj); if (pj !== null) obj = pj; }
return String(t).replace(/\{\{([^{}]+)\}\}|\{([^{}]+)\}/g, function (m, e1, e2) {
var e = trim(e1 !== undefined ? e1 : e2);
if (e.charAt(0) === "$") {
try {
var vals = jsonPath(obj, e);
return vals.length ? str(vals[0]) : "";
} catch (err) { return ""; }
}
return m;
});
}
function evalString(rule, root) {
if (!rule) return "";
rule = trim(rule);
if (!rule) return "";
if (/^\$[\s]/.test(rule)) {
var rvS = runScript(rule.slice(1), typeof root === "string" ? root : str(root), "", 1, "");
return rvS === undefined || rvS === null ? "" : trim(str(rvS));
}
var post = postOf(rule);
var branches = splitAlt(post.core);
var result = "";
for (var bi = 0; bi < branches.length; bi++) {
var ands = splitTop(branches[bi], "&&");
var parts = [];
for (var ai = 0; ai < ands.length; ai++) {
var segs = splitTop(ands[ai], "@js:");
var nodes = runBranchNodes(root, segs[0]);
var s = "";
if (/\{\s*\$\.[^{}]*\}/.test(segs[0])) {
s = trim(templateStr(segs[0], root));
} else {
for (var i = 0; i < nodes.length; i++) {
var one = trim(str(nodes[i]));
if (one !== "") s = s === "" ? one : (s + "\n" + one);
}
}
if (segs.length > 1) {
var code = segs.slice(1).join("@js:");
var rv = runScript(code, s, "", 1, "");
if (rv !== undefined && rv !== null) s = str(rv);
else if (trim(segs[0]) === "") s = "";
}
if (s !== "") parts.push(s);
}
result = parts.join("\n");
if (result !== "") break;
}
if (post.pat) result = applyPost(result, post.pat, post.repl);
return trim(result);
}
function parseJsonMaybe(text) {
var t = trim(text);
if (!t) return null;
if (t.charAt(0) !== "{" && t.charAt(0) !== "[") return null;
try { return JSON.parse(t); } catch (e) { return null; }
}
function Rule(rule) { this.rule = rule; }
Rule.prototype.base = function () { return (this.rule.bookSourceUrl || "").replace(/\/+$/, ""); };
Rule.prototype.headers = function () { return buildHeaders(this.rule, this.base()); };
function splitTopChar(s, ch) {
var out = [], cur = "", depth = 0, q = "";
for (var i = 0; i < s.length; i++) {
var c = s.charAt(i);
if (q) { cur += c; if (c === q && s.charAt(i - 1) !== "\\") q = ""; continue; }
if (c === '"' || c === "'") { q = c; cur += c; continue; }
if (c === "{" || c === "[" || c === "(") depth++;
else if (c === "}" || c === "]" || c === ")") depth = Math.max(0, depth - 1);
if (depth === 0 && c === ch) { out.push(cur); cur = ""; continue; }
cur += c;
}
out.push(cur);
return out;
}
Rule.prototype._searchParts = function (kw, page) {
var tpl = this.rule.ruleSearchUrl || "";
var parts = splitTopChar(tpl, "@");
var path = parts[0] || "";
var query = "";
var headers = {};
for (var i = 1; i < parts.length; i++) {
var p = trim(parts[i]);
if (/^Header\s*:/i.test(p)) {
var raw = p.slice(p.indexOf(":") + 1).trim();
try {
raw = raw.replace(/\bthisPage\b/g, JSON.stringify(origin(this.base()) + "/")).replace(/\bhost\b/g, JSON.stringify(origin(this.base())));
var obj = JSON.parse(raw.replace(/([{,]\s*)([A-Za-z0-9_-]+)\s*:/g, '$1"$2":').replace(/'/g, '"'));
for (var k in obj) headers[k] = String(obj[k]);
} catch (e) { }
} else if (/^(NoFetch|PostJson|WebView)/i.test(p)) {
// unsupported options: ignored (documented limitation)
} else if (p && query === "" && p.indexOf("=") >= 0) {
query = p;
}
}
var u = path + (query ? (path.indexOf("?") >= 0 ? "&" : "?") + query : "");
u = fillTemplate(u, kw, page);
return { url: resolve(this.base() + "/", u), headers: headers };
};
Rule.prototype.searchUrl = function (kw, page) { return this._searchParts(kw, page).url; };
Rule.prototype.findLines = function () {
var raw = this.rule.ruleFindUrl || "";
var lines = raw.split(/\r?\n/), out = [];
for (var i = 0; i < lines.length; i++) {
var line = trim(lines[i]);
if (!line) continue;
var p = line.indexOf("::");
if (p < 0) { out.push({ name: "全部", tpl: line }); continue; }
out.push({ name: trim(line.slice(0, p)), tpl: line.slice(p + 2) });
}
return out;
};
Rule.prototype.kind = function (kind) {
// kind: search | find.  find falls back to search fields when not defined
var pre = kind === "find" ? "ruleFind" : "ruleSearch";
var alt = "ruleSearch";
var r = this.rule;
var names = ["List", "Name", "CoverUrl", "NoteUrl", "Author", "Kind", "Introduce"];
var out = {};
for (var i = 0; i < names.length; i++) {
var v = r[pre + names[i]];
if (!v && kind === "find") v = r[alt + names[i]];
out[names[i]] = v || "";
}
return { list: out.List, name: out.Name, cover: out.CoverUrl, url: out.NoteUrl, author: out.Author, kind: out.Kind, intro: out.Introduce };
};
Rule.prototype.request = async function (url, method, body, extraHeaders) {
var h = this.headers();
if (extraHeaders) for (var k in extraHeaders) h[k] = extraHeaders[k];
if (!method || method === "GET") {
var res = await Network.get(url, h);
return res.body || "";
}
var res2 = await Network.post(url, h, body);
return res2.body || "";
};
Rule.prototype.makeItems = async function (kind, html, baseForItem) {
var f = this.kind(kind);
var root = html;
var listRule = trim(f.list);
var json = parseJsonMaybe(html);
if (json !== null && (listRule.charAt(0) === "$" || root === html)) root = json;
var nodes = evalNodes(listRule, root);
if (!nodes.length && root !== html) nodes = evalNodes(listRule, html);
var out = [];
for (var i = 0; i < nodes.length; i++) {
var node = nodes[i];
var title = this.fieldOn(node, f.name, baseForItem);
if (!title) continue;
var cover = this.fieldOn(node, f.cover, baseForItem);
var url = this.fieldOn(node, f.url, baseForItem);
var author = this.fieldOn(node, f.author, baseForItem);
var kindv = this.fieldOn(node, f.kind, baseForItem);
var intro = this.fieldOn(node, f.intro, baseForItem);
if (cover) cover = resolve(baseForItem || (this.base() + "/"), cover);
if (url) url = resolve(baseForItem || (this.base() + "/"), url);
var tags = [];
if (kindv) tags = kindv.split(/[\s,\/|、]+/).filter(function (t) { return !!t; });
out.push(new Comic({
id: url || (id0(this, title, baseForItem)),
title: title,
subTitle: author,
cover: cover,
tags: tags,
description: intro
}));
}
return out;
};
function id0(rule, title, baseForItem) {
if (baseForItem) return baseForItem + "#" + encodeURIComponent(title);
return rule.base() + "/#" + encodeURIComponent(title);
}
Rule.prototype.fieldOn = function (node, ruleStr, baseForItem) {
if (!ruleStr) return "";
return evalString(ruleStr, node);
};
Rule.prototype.search = async function (kw, page) {
var sp = this._searchParts(kw, page);
var url = sp.url;
if (!url) return { comics: [], maxPage: 1 };
var html = await this.request(url, null, null, sp.headers);
var comics = await this.makeItems("search", html, url);
return { comics: comics, maxPage: comics.length ? 999 : 1 };
};
Rule.prototype.find = async function (tpl, page) {
var u = fillTemplate(tpl, "", page);
u = resolve(this.base() + "/", u);
var html = await this.request(u);
var comics = await this.makeItems("find", html, u);
return { comics: comics, maxPage: comics.length ? 999 : 1 };
};
Rule.prototype.bookInfo = async function (id) {
var res = await Network.get(id, this.headers());
var html = res.body || "";
var r = this.rule;
var json = parseJsonMaybe(html);
var root = (json !== null && trim(r.ruleBookName || "").charAt(0) === "$") ? json : html;
var name = evalString(r.ruleBookName || r.ruleSearchName || "", root);
var cover = evalString(r.ruleCoverUrl || r.ruleBookCoverUrl || r.ruleSearchCoverUrl || "", root);
var author = evalString(r.ruleBookAuthor || r.ruleSearchAuthor || "", root);
var intro = evalString(r.ruleIntroduce || r.ruleBookIntroduce || r.ruleSearchIntroduce || "", root);
var kind = evalString(r.ruleBookKind || r.ruleSearchKind || "", root);
if (cover) cover = resolve(this.base() + "/", cover);
// chapters
var chUrl = evalString(r.ruleChapterUrl || "", root);
var chHtml = html, chRoot = root, chBase = id;
if (chUrl) {
chUrl = resolve(id, chUrl) || resolve(this.base() + "/", chUrl);
if (chUrl && chUrl !== id) {
try {
var r2 = await Network.get(chUrl, this.headers());
chHtml = r2.body || "";
chBase = chUrl;
var j2 = parseJsonMaybe(chHtml);
chRoot = (j2 !== null && trim(r.ruleChapterList || "").charAt(0) === "$") ? j2 : chHtml;
} catch (e) { }
}
} else {
var lr0 = trim(r.ruleChapterList || "").replace(/^-/, "");
chRoot = (json !== null && lr0.charAt(0) === "$") ? json : chHtml;
}
var chapters = {};
var listRule = trim(r.ruleChapterList || "");
var rev = false;
if (/^-/.test(listRule)) { rev = true; listRule = listRule.slice(1); }
if (/\s+reverse\b/.test(listRule)) { rev = true; listRule = listRule.replace(/\s+reverse\b/, ""); }
var nodes = evalNodes(listRule, chRoot);
for (var i = 0; i < nodes.length; i++) {
var node = nodes[i];
var cname = evalString(r.ruleChapterName || "", node);
var curl = evalString(r.ruleContentUrl || r.ruleChapterUrlAttr || "", node);
if (curl) curl = resolve(chBase || id, curl);
if (!curl) curl = id + "#ch" + i;
if (!cname) cname = "第" + (i + 1) + "话";
chapters[curl] = cname;
}
if (rev) {
var revMap = {};
var keys = Object.keys(chapters).reverse();
for (var k = 0; k < keys.length; k++) revMap[keys[k]] = chapters[keys[k]];
chapters = revMap;
}
var tags = {};
if (kind) tags["类型"] = kind.split(/[\s,\/|、]+/).filter(function (t) { return !!t; });
return new ComicDetails({
title: name || "未知",
cover: cover,
subTitle: author,
description: intro,
tags: tags,
chapters: chapters
});
};
Rule.prototype.images = async function (comicId, epId) {
var r = this.rule;
var pages = [];
var url = epId, guard = 0;
while (url && guard < 8) {
guard++;
var res = await Network.get(url, this.headers());
var html = res.body || "";
var json = parseJsonMaybe(html);
var root = (json !== null && trim(r.ruleBookContent || "").charAt(0) === "$") ? json : html;
var nodes = evalNodes(r.ruleBookContent || r.ruleContentUrl || "", root);
for (var i = 0; i < nodes.length; i++) {
var u = trim(str(nodes[i]));
if (!u) continue;
if (!/^https?:\/\//i.test(u) && !/^data:/.test(u)) u = resolve(url, u);
pages.push(u);
}
var nextRule = r.ruleContentUrlNext || "";
if (!nextRule) break;
var nextUrl = evalString(nextRule, root);
if (!nextUrl) break;
nextUrl = resolve(url, nextUrl);
if (nextUrl === url) break;
url = nextUrl;
}
return { images: pages };
};
return {
str: str,
resolve: resolve,
fillTemplate: fillTemplate,
evalString: evalString,
evalNodes: evalNodes,
Rule: Rule
};
})();

class PP267 extends ComicSource {
  name = "无敌漫画"
  key = "pp267_m_55dmh_com"
  version = "1.0.0"
  minAppVersion = "1.6.0"
  url = ""
  _r = new _PP.Rule({"bookSourceName": "无敌漫画", "bookSourceUrl": "https://m.55dmh.com", "ruleSearchUrl": "/search/?keywords={{key}}&page={{page}}", "ruleFindUrl": "全部漫画::/list/click/?page={{page}}\n少年漫画::/list/shaonian/{{page}}/\n少女漫画::/list/shaonv/{{page}}/\n青年漫画::/list/qingnian/{{page}}/\n已完结::/list/wanjie/{{page}}/\n连载中::/list/lianzai/{{page}}/\n日本::/list/riben/{{page}}/\n大陆::/list/dalu/{{page}}/\n香港::/list/hongkong/{{page}}/\n台湾::/list/taiwan/{{page}}/\n欧美::/list/oumei/{{page}}/\n韩国::/list/hanguo/{{page}}/\n其他::/list/qita/{{page}}/\n恋爱::/list/lianai/{{page}}/\n都市::/list/dushi/{{page}}/\n霸总::/list/bazong/{{page}}/\n玄幻::/list/xuanhuan/{{page}}/\n生活::/list/shenghuo/{{page}}/\n奇幻::/list/qihuan/{{page}}/\n热血::/list/rexue/{{page}}/\n爆笑::/list/baoxiao/{{page}}/\n萌系::/list/mengxi/{{page}}/\n武侠::/list/wuxia/{{page}}/\n剧情::/list/juqing/{{page}}/\n纯爱::/list/chunai/{{page}}/\n唯美::/list/weimei/{{page}}/\n少女::/list/shaonv/{{page}}/\n校园::/list/xiaoyuan/{{page}}/\n兄弟情::/list/xiongdiqing/{{page}}/\n日常::/list/richang/{{page}}/\n治愈::/list/zhiyu/{{page}}/\n古装::/list/guzhuang/{{page}}/\n虐心::/list/nuexin/{{page}}/\n仙侠::/list/xianxia/{{page}}/\n恐怖::/list/kongbu/{{page}}/\n悬疑::/list/xuanyi/{{page}}/\n少年::/list/shaonian/{{page}}/\n穿越::/list/chuanyue/{{page}}/\n系统::/list/xitong/{{page}}/\n古风::/list/gufeng/{{page}}/\n其他::/list/qita/{{page}}/\n连载::/list/lianzai/{{page}}/\n浪漫爱情::/list/langmanaiqing/{{page}}/\n冒险::/list/maoxian/{{page}}/\n推理::/list/tuili/{{page}}/\n魔幻::/list/mohuan/{{page}}/\n历史::/list/lishi/{{page}}/\n动作::/list/dongzuo/{{page}}/\n惊险::/list/jingxian/{{page}}/\n科幻::/list/kehuan/{{page}}/\n重生::/list/zhongsheng/{{page}}/\n格斗::/list/gedou/{{page}}/\n装逼::/list/zhuangbi/{{page}}/\n末日::/list/mori/{{page}}/\n机甲::/list/jijia/{{page}}/\n搞笑::/list/gaoxiao/{{page}}/\n竞技::/list/jingji/{{page}}/\n恶搞::/list/egao/{{page}}/\n奇幻冒险::/list/qihuanmaoxian/{{page}}/\n古风穿越::/list/gufengchuanyue/{{page}}/\n少男::/list/shaonan/{{page}}/\n体育::/list/tiyu/{{page}}/\n后宫::/list/hougong/{{page}}/\n漫改::/list/mangai/{{page}}/\n大女主::/list/danvzhu/{{page}}/\n青年::/list/qingnian/{{page}}/\n蔷薇::/list/qiangwei/{{page}}/\n运动::/list/yundong/{{page}}/\n魔法::/list/mofa/{{page}}/\n宫斗::/list/gongdou/{{page}}/\n神仙::/list/shenxian/{{page}}/\n灵异::/list/lingyi/{{page}}/\n修真::/list/xiuzhen/{{page}}/\n漫客栈::/list/mankezhan/{{page}}/\n完结::/list/wanjie/{{page}}/\n脑洞::/list/naodong/{{page}}/\n职场::/list/zhichang/{{page}}/\n复仇::/list/fuchou/{{page}}/\n浪漫::/list/langman/{{page}}/\n总裁::/list/zongcai/{{page}}/\n改编::/list/gaibian/{{page}}/\n情感::/list/qinggan/{{page}}/\n神豪::/list/shenhao/{{page}}/\n战斗::/list/zhandou/{{page}}/\n修仙::/list/xiuxian/{{page}}/\n青春::/list/qingchun/{{page}}/\n电竞::/list/dianjing/{{page}}/\n知音漫客::/list/zhiyinmanke/{{page}}/\n怪物::/list/guaiwu/{{page}}/\n独家::/list/dujia/{{page}}/\n惊悚::/list/jingsong/{{page}}/\n日本::/list/riben/{{page}}/\n励志::/list/lizhi/{{page}}/\n烧脑::/list/shaonao/{{page}}/\n高甜::/list/gaotian/{{page}}/\n韩漫::/list/hanman/{{page}}/\n猎奇::/list/lieqi/{{page}}/\n惊奇::/list/jingqi/{{page}}/\n逆袭::/list/nixi/{{page}}/\n妖怪::/list/yaoguai/{{page}}/\n暗黑::/list/anhei/{{page}}/\n美食::/list/meishi/{{page}}/\n欢乐向::/list/huanlexiang/{{page}}/\n神魔::/list/shenmo/{{page}}/\n宫廷::/list/gongting/{{page}}/\n僵尸::/list/jiangshi/{{page}}/\n明星::/list/mingxing/{{page}}/\n日漫::/list/riman/{{page}}/\n其它::/list/qita2/{{page}}/\n宅斗::/list/zhaidou/{{page}}/\n橘味::/list/juwei/{{page}}/\n豪快::/list/haokuai/{{page}}/\n娱乐圈::/list/yulequan/{{page}}/\n同人::/list/tongren/{{page}}/\n萝莉::/list/luoli/{{page}}/\n末世::/list/moshi/{{page}}/\n轻松::/list/qingsong/{{page}}/\n耽美::/list/danmei/{{page}}/\n彩虹::/list/caihong/{{page}}/\n多世界::/list/duoshijie/{{page}}/\n偶像::/list/ouxiang/{{page}}/\n百合::/list/baihe/{{page}}/\n伪娘::/list/weiniang/{{page}}/\n性转::/list/xingzhuan/{{page}}/\n暖萌::/list/nuanmeng/{{page}}/\n权谋::/list/quanmou/{{page}}/\n游戏::/list/youxi/{{page}}/\nBL::/list/BL/{{page}}/\n幽默搞笑::/list/youmogaoxiao/{{page}}/\n真人::/list/zhenren/{{page}}/\n新作::/list/xinzuo/{{page}}/\n丧尸::/list/sangshi/{{page}}/\n犯罪::/list/fanzui/{{page}}/\n爱情::/list/aiqing/{{page}}/\n绅士::/list/shenshi/{{page}}/\n少女;恋爱;穿越;萌系::/list/shaonvlianaichuanyuemengxi/{{page}}/\n言情::/list/yanqing/{{page}}/\n现代::/list/xiandai/{{page}}/\n美型::/list/meixing/{{page}}/\n神鬼::/list/shengui/{{page}}/\n限制级::/list/xianzhiji/{{page}}/\n机战::/list/jizhan/{{page}}/\n御姐::/list/yujie/{{page}}/\n女生::/list/nvsheng/{{page}}/\n养成::/list/yangcheng/{{page}}/\n女尊::/list/nvzun/{{page}}/\n正能量::/list/zhengnengliang/{{page}}/\n神漫::/list/shenman/{{page}}/\n宫廷东方::/list/gongtingdongfang/{{page}}/\n社会::/list/shehui/{{page}}/\n男生::/list/nansheng/{{page}}/\n萌宝::/list/mengbao/{{page}}/\n震撼::/list/zhenhan/{{page}}/\n飒漫画::/list/samanhua/{{page}}/\n福利::/list/fuli/{{page}}/\n异能::/list/yineng/{{page}}/\n智斗::/list/zhidou/{{page}}/\n楚楚::/list/chuchu/{{page}}/\n甜宠::/list/tianchong/{{page}}/\n吸血鬼::/list/xixiegui/{{page}}/\n变身;龙鱼;人体实验;生化危机::/list/bianshenlongyurentishiyanshenghuaweiji/{{page}}/\n战争::/list/zhanzheng/{{page}}/\n美少女::/list/meishaonv/{{page}}/\n致郁::/list/zhiyu2/{{page}}/\n架空世界::/list/jiakongshijie/{{page}}/\n逆转::/list/nizhuan/{{page}}/\n商战::/list/shangzhan/{{page}}/\n节操::/list/jiecao/{{page}}/\n小僵尸::/list/xiaojiangshi/{{page}}/\n乙女::/list/yinv/{{page}}/\n怀旧::/list/huaijiu/{{page}}/\n故事漫画::/list/gushimanhua/{{page}}/\n女强::/list/nvqiang/{{page}}/\n魔王::/list/mowang/{{page}}/\n三角恋::/list/sanjiaolian/{{page}}/\n前世::/list/qianshi/{{page}}/\n男神::/list/nanshen/{{page}}/\n轮回::/list/lunhui/{{page}}/\n特工::/list/tegong/{{page}}/\n美女::/list/meinv/{{page}}/\n间谍::/list/jiandie/{{page}}/\n豪门::/list/haomen/{{page}}/\n金手指::/list/jinshouzhi/{{page}}/\n血族::/list/xuezu/{{page}}/\n爽::/list/shuang/{{page}}/\n可爱::/list/keai/{{page}}/\n四格::/list/sige/{{page}}/\n兽耳::/list/shouer/{{page}}/\n鬼怪::/list/guiguai/{{page}}/\n宠婚::/list/chonghun/{{page}}/\n少儿::/list/shaoer/{{page}}/\n种田::/list/zhongtian/{{page}}/\n军阀::/list/junfa/{{page}}/\n民国::/list/minguo/{{page}}/\n狠西游::/list/henxiyou/{{page}}/\n西游记::/list/xiyouji/{{page}}/\n青青树::/list/qingqingshu/{{page}}/\n悬疑、惊悚::/list/xuanyijingsong/{{page}}/\n狐仙::/list/huxian/{{page}}/\n替身::/list/tishen/{{page}}/\n死后世界::/list/sihoushijie/{{page}}/\n病娇::/list/bingjiao/{{page}}/\n血腥::/list/xuexing/{{page}}/\n漫画一番::/list/manhuayifan/{{page}}/\n女王点坑::/list/nvwangdiankeng/{{page}}/\n短篇::/list/duanpian/{{page}}/\n死亡::/list/siwang/{{page}}/\n死神::/list/sishen/{{page}}/\n经典::/list/jingdian/{{page}}/\n幽默::/list/youmo/{{page}}/\n神话::/list/shenhua/{{page}}/\n萌宠::/list/mengchong/{{page}}/\n条漫::/list/tiaoman/{{page}}/\n国漫::/list/guoman/{{page}}/\n有趣岛::/list/youqudao/{{page}}/\nLOL::/list/LOL/{{page}}/\n翼纪元::/list/yijiyuan/{{page}}/\n吃鸡::/list/chiji/{{page}}/\n枪战::/list/qiangzhan/{{page}}/\n特种兵::/list/tezhongbing/{{page}}/\n新妻::/list/xinqi/{{page}}/\n人性::/list/renxing/{{page}}/\n开挂::/list/kaigua/{{page}}/\n婚宠::/list/hunchong/{{page}}/\n兄妹::/list/xiongmei/{{page}}/\n三次元::/list/sanciyuan/{{page}}/\n兄弟::/list/xiongdi/{{page}}/\n异世::/list/yishi/{{page}}/\n神界漫画::/list/shenjiemanhua/{{page}}/\n梦骑士::/list/mengqishi/{{page}}/\n雪月花::/list/xueyuehua/{{page}}/\n异世界::/list/yishijie/{{page}}/\n男穿女::/list/nanchuannv/{{page}}/\n召唤::/list/zhaohuan/{{page}}/\n异界::/list/yijie/{{page}}/\n漫画会::/list/manhuahui/{{page}}/\n龙刃::/list/longren/{{page}}/\n片玉::/list/pianyu/{{page}}/\n毒鸡汤::/list/dujitang/{{page}}/\n阴暗::/list/yinan/{{page}}/\n魂穿::/list/hunchuan/{{page}}/\n天上空::/list/tianshangkong/{{page}}/\n渡之鸟::/list/duzhiniao/{{page}}/\n燃向::/list/ranxiang/{{page}}/\n长篇::/list/changpian/{{page}}/\n陈岚::/list/chenlan/{{page}}/\n江湖::/list/jianghu/{{page}}/\n断头岛::/list/duantoudao/{{page}}/\n阿衰::/list/ashuai/{{page}}/\n萌::/list/meng/{{page}}/\n婚恋::/list/hunlian/{{page}}/\n侦探::/list/zhentan/{{page}}/\n亲情::/list/qinqing/{{page}}/\n架空::/list/jiakong/{{page}}/\n幻想::/list/huanxiang/{{page}}/\n女神::/list/nvshen/{{page}}/\n氪金::/list/kejin/{{page}}/\n西幻::/list/xihuan/{{page}}/\nGL::/list/GL/{{page}}/\n动作冒险::/list/dongzuomaoxian/{{page}}/\n网游::/list/wangyou/{{page}}/\n古代宫廷::/list/gudaigongting/{{page}}/\n欧风::/list/oufeng/{{page}}/\n超级英雄::/list/chaojiyingxiong/{{page}}/\n橘系::/list/juxi/{{page}}/\n武侠仙侠::/list/wuxiaxianxia/{{page}}/\n游戏竞技::/list/youxijingji/{{page}}/\n台湾原创作品::/list/taiwanyuanchuangzuopin/{{page}}/\n悬疑灵异::/list/xuanyilingyi/{{page}}/\n权斗::/list/quandou/{{page}}/\n腹黑::/list/fuhei/{{page}}/\n橘调::/list/judiao/{{page}}/\n逗比::/list/doubi/{{page}}/\n欧式宫廷::/list/oushigongting/{{page}}/\n怪谈::/list/guaitan/{{page}}/\n奇幻爱情::/list/qihuanaiqing/{{page}}/\n虐恋::/list/nuelian/{{page}}/\nゆり::/list/unknown/{{page}}/\n音乐舞蹈::/list/yinyuewudao/{{page}}/\n轻小说::/list/qingxiaoshuo/{{page}}/\n宅系::/list/zhaixi/{{page}}/\n宠物::/list/chongwu/{{page}}/\n科技::/list/keji/{{page}}/\n家庭::/list/jiating/{{page}}/\n秀吉::/list/xiuji/{{page}}/\n东方::/list/dongfang/{{page}}/\n史诗::/list/shishi/{{page}}/\n爽流::/list/shuangliu/{{page}}/\n温馨::/list/wenxin/{{page}}/\n感动::/list/gandong/{{page}}/\n未来漫画家::/list/weilaimanhuajia/{{page}}/\n舰娘::/list/jianniang/{{page}}/\nAA::/list/AA/{{page}}/\n正剧::/list/zhengju/{{page}}/\n西方魔幻::/list/xifangmohuan/{{page}}/\n性转换::/list/xingzhuanhuan/{{page}}/\n少女爱情::/list/shaonvaiqing/{{page}}/\n生存::/list/shengcun/{{page}}/\n颜艺::/list/yanyi/{{page}}/\nTS::/list/TS/{{page}}/\n泛爱::/list/fanai/{{page}}/\n主仆::/list/zhupu/{{page}}/\n综合其它::/list/zongheqita/{{page}}/\n福瑞::/list/furui/{{page}}/\n伦理::/list/lunli/{{page}}/\n段子::/list/duanzi/{{page}}/\n未来::/list/weilai/{{page}}/\n其他漫画::/list/qitamanhua/{{page}}/\n2021大赛::/list/2021dasai/{{page}}/\n乡村::/list/xiangcun/{{page}}/\n四格多格::/list/sigeduoge/{{page}}/\n召唤兽::/list/zhaohuanshou/{{page}}/\n高清单行::/list/gaoqingdanxing/{{page}}/\n纠结::/list/jiujie/{{page}}/\n婚姻::/list/hunyin/{{page}}/\n内涵::/list/neihan/{{page}}/\n侦探推理::/list/zhentantuili/{{page}}/\n绘本::/list/huiben/{{page}}/\n黑道::/list/heidao/{{page}}/\n影视化::/list/yingshihua/{{page}}/\n微众圈::/list/weizhongquan/{{page}}/\n麦萌::/list/maimeng/{{page}}/\n生活漫画::/list/shenghuomanhua/{{page}}/\n豪门总裁::/list/haomenzongcai/{{page}}/\n古代言情::/list/gudaiyanqing/{{page}}/\n战神::/list/zhanshen/{{page}}/\n现言萌宝::/list/xianyanmengbao/{{page}}/\n奇幻仙侠::/list/qihuanxianxia/{{page}}/\n古言脑洞::/list/guyannaodong/{{page}}/\n现代言情::/list/xiandaiyanqing/{{page}}/\n现言甜宠::/list/xianyantianchong/{{page}}/\n团宠::/list/tuanchong/{{page}}/\n神医::/list/shenyi/{{page}}/\n玄幻言情::/list/xuanhuanyanqing/{{page}}/\n虐渣::/list/nuezha/{{page}}/\n都市异能::/list/dushiyineng/{{page}}/\n幻想言情::/list/huanxiangyanqing/{{page}}/\n古言萌宝::/list/guyanmengbao/{{page}}/\n宅向::/list/zhaixiang/{{page}}/\n萌娃::/list/mengwa/{{page}}/\n快穿::/list/kuaichuan/{{page}}/\n撒糖::/list/satang/{{page}}/", "ruleSearchList": ".UpdateList .itemBox", "ruleSearchName": "a.1@text", "ruleSearchCoverUrl": "img@src", "ruleSearchNoteUrl": "a.1@href", "ruleSearchAuthor": "p.0@text", "ruleSearchKind": ".pd@text&&.date@text##\\|##,", "ruleSearchLastChapter": "a.-1@text", "ruleFindList": "#comic-items li", "ruleFindName": ".txtA@text##漫画", "ruleFindCoverUrl": "img@src", "ruleFindNoteUrl": "a.0@href", "ruleFindAuthor": ".info@text##作者:", "ruleBookName": "#comicName@text##漫画", "ruleCoverUrl": "[property=\"og:image\"]@content", "ruleBookAuthor": ".txtItme.0@text", "ruleBookKind": ".txtItme!0@text##\\|##,", "ruleIntroduce": "#full-des@text##漫画简介：", "ruleChapterList": "#chapter-list-1 li a", "ruleChapterName": "text", "ruleContentUrl": "href", "ruleBookContent": ".image-content@img@src", "ruleContentUrlNext": "@js:result.match(/var nextPage = \"(.*?)\"/)[1]", "ruleBookInit": "@js:\nvar _0x3ad8=['w7zDunfCgMOADlRYwr7DucKvwqrDpsKMKcKAFMKSwqPCinYlwodyw5TDlUrDjMOa','w4l7w6s=','wrpPw6w=','Xy7DlWrDjA==','a8O3wr3Chw==','KSrCgHlzw6oQwoDDrA==','w68BPhFkwojDkg==','OsOtC8KoCTg=','FsOJJsK9w5Q=','wo/Du8OcRgxyJcK1YcOcw4MMOF5Pw7TDtX8tw63Ds1vCvcOdwoHDtz0jwrHClQx0','U8KYw4rDm8O9JGDCpQ==','w6HCjCrDp8OWw5nCtB/Diw==','aMO1w5XDjw==','XTxpDsOrw43CoMOxZDVowokewpk=','wqTDusOJXcOjLQ==','SGYrwplB','w7EaKA1mworDiHYT','w75gCcKMw7LDqnhqw54=','wqtSw67Cv8KK','SiLDocOp','LsOcR2fCmytrw6Rgwp9Jw6ANwoBHIMOFC2wAeTHDlSzDiG/CqsOqWMO0w47CocODNsOlUsO4wrvDmxg/wol2wqc=','wqZSw7nCtg==','wofDqMKI','I1vCsxfCsmbDlAA=','wp48BsO9NA==','wpPDtDpPFyk3DnrCrg==','a8OIRmfCnQ==','TzpJBA==','w4MbAsKowqXDq8O2','S2XCjT/CqUdgw7Yjw4srwpHDpSU=','OzPCl3t7w70EwobDoDhZZ8OdwrNpHw==','dALDhQ==','f8OfWQ==','w4cbAMK3wq3Dp8O9wpdVw6nCuA==','w53CusKbS0k=','SF7DqEQZw7QRw4XDnFHCmg==','C2fCpTV3','TMKHw4XDicKnNXbCsQ==','woEnAMOsM8OH','wojDohRcHyQIXWPCuVkhYQ==','w6RETsO9w5MNNA==','e20YasOTw5/Cgg==','NVvCjxfClGbDlwI=','YcOOU3HCmxxqwqFw','6Zy+5rKA56+w5pac','RSTDgHzDl8KADQ4hNMOt','LizClQ==','wq3DsMOK','b8OTVXLCnHIsw6NjwoRVw6IOwpFdM8OFED0AbjbDnW3CgjLDtsK2D8Ouw5c=','w4BvecK8','w6bClwvDusOKw5fCsx4=','w77DhcO/woTCkQ==','N3/Coz55wobCqQ==','wqpPw7LCtQ==','fQjDhsO1woMlwoJBwqgt','I0bCiQ4=','wprDrsKNwqRf','CWPCpSRo','YcKJw6coKsKNwpLDjMKICg==','PMOrBcKwMjYYeg==','w5ALw6UMwrgBwqcyOyB8GAs=','w7HClzXCoMOfw5vCsw3Dnl7ClVjCo8Onw7Vj','UHslwpE=','wpNgw51jwr8=','w5UMw6M6wpIewqA=','Ui/Dln3DkcKGBwQq','PidfEMO4w7g=','woLDpCVC','woVmw51lwqMgw5HDuMKD','UHI3bcOBw5nCm3TDny/Cjw==','wp5zw51owromw4rDusKzXMKwDA==','w7fDpmbCk8KR','TlrDqEQV','wqJPw7vCtcKK','w57CvcKHR09/KMOr','bAjDgMOOwoU5wphNwqUjw5Q=','w5HDqMKMw7Imwr9LKl7Cu3lkw6/DjgvDjw==','SmY7','HGDCkyJuwozCrMOe','6K6u5LiA6L2x5q2154iR5ZKe5YSk6Zel55mL5Yar5aW35o2X77+awoXorqfnvqDCrOWXiuWVvueIluafsy7mr6LmlpbniY3mn7fvvLfnnbLDgOS6n+ikhOmjo+WzreiBt+WPr+W5geWTje+8kirmrZnnir/kup7ovbflnKXlnZDvvKE=','c8ODcMONw4wxwoQ=','w7TCkSrDvcOMw6rCtBTDlw==','w6hSQ8Os','LsK+w5o=','wqrDrMO+bsOuInQ=','w6tdGjUYwobDkA==','w7EPLAFLwp/DgHMBwp0tEQ==','XWXCriTCnk9hw7Y=','C3rCsjo=','KMOURWHCjjpnw6PnmrvnmYPllpDDow7Cn1Q=','w6EhwpU/wqUeFsKw','Y8OxwqY=','dMOCYw==','wqJJw77CscKIBMKhRhM=','wo/DviA=','MsOrDcKhFA==','bsOJRWfClwdl','TU/DqF4ew7wWw6DDig==','w6t9F8KAwqbCoj4jw4bDjMKfwoB5ZsK9bcOLUlp3w6XDrcOgwrcObl7DvMODw5fChHXDu8Kow5VvwrAQwqlWwok4wobDoQ==','W8OdZA==','JF3Chw3CoXvDjxXDlQ==','woJOQsOww6s=','CMOHIw==','f0nDs8KycsOrRg==','w6ccKAt6','NyzCg2J+w7sW','BMORMWo=','XGQNwpTCvMOGwpE=','UCnDl2zDlQ==','fMOEZsObw4AqwovCnDo=','ZATDkFPDrw==','w4Qaw78=','acO3wrDCjl/DtQ==','wprDs8KFwro=','w54bw7M6wpk=','w7ALOwA=','OlvChBbCrGrDiQ==','GGDCsyJRwpbCpcKREU7DrsOMDcO8w4zCqcOTwoFTwpE=','w5bDscKOw607wohDM1I=','w41swp/DjsKpBTsxLQ==','acKcw7YOCcKXwojDqA==','N2nCpSJ/wo0=','Q2w4wr1fWA==','woDDoiRHGSk=','wr0xC8O9JcOA','bMKNw6UBNsKdwpTDqsKaFGXDhCUTXsKk','w5QWw7Mvw5B+w6l+dnlhX0rDvcO4wpHCknHChcKY','VmTCpTXCsmlq'];(function(_0x4785b1,_0x3ad8c5){var _0x106dbf=function(_0x2344c1){while(--_0x2344c1){_0x4785b1['push'](_0x4785b1['shift']());}};_0x106dbf(++_0x3ad8c5);}(_0x3ad8,0x190));var _0x106d=function(_0x4785b1,_0x3ad8c5){_0x4785b1=_0x4785b1-0x0;var _0x106dbf=_0x3ad8[_0x4785b1];if(_0x106d['QvSRia']===undefined){(function(){var _0x29bd09=typeof window!=='undefined'?window:typeof process==='object'&&typeof require==='function'&&typeof global==='object'?global:this;var _0x45a4a9='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';_0x29bd09['atob']||(_0x29bd09['atob']=function(_0x3a1db7){var _0x9b9698=String(_0x3a1db7)['replace'](/=+$/,'');var _0x1711c4='';for(var _0x3095f7=0x0,_0x378546,_0x4467c4,_0x2fcb7a=0x0;_0x4467c4=_0x9b9698['charAt'](_0x2fcb7a++);~_0x4467c4&&(_0x378546=_0x3095f7%0x4?_0x378546*0x40+_0x4467c4:_0x4467c4,_0x3095f7++%0x4)?_0x1711c4+=String['fromCharCode'](0xff&_0x378546>>(-0x2*_0x3095f7&0x6)):0x0){_0x4467c4=_0x45a4a9['indexOf'](_0x4467c4);}return _0x1711c4;});}());var _0x138bca=function(_0x5d7d64,_0x18cb9e){var _0x59b728=[],_0x162963=0x0,_0x5692a6,_0x57f440='',_0x573559='';_0x5d7d64=atob(_0x5d7d64);for(var _0x4e3ed8=0x0,_0xafba12=_0x5d7d64['length'];_0x4e3ed8<_0xafba12;_0x4e3ed8++){_0x573559+='%'+('00'+_0x5d7d64['charCodeAt'](_0x4e3ed8)['toString'](0x10))['slice'](-0x2);}_0x5d7d64=decodeURIComponent(_0x573559);var _0x3eef31;for(_0x3eef31=0x0;_0x3eef31<0x100;_0x3eef31++){_0x59b728[_0x3eef31]=_0x3eef31;}for(_0x3eef31=0x0;_0x3eef31<0x100;_0x3eef31++){_0x162963=(_0x162963+_0x59b728[_0x3eef31]+_0x18cb9e['charCodeAt'](_0x3eef31%_0x18cb9e['length']))%0x100;_0x5692a6=_0x59b728[_0x3eef31];_0x59b728[_0x3eef31]=_0x59b728[_0x162963];_0x59b728[_0x162963]=_0x5692a6;}_0x3eef31=0x0;_0x162963=0x0;for(var _0x19a1cb=0x0;_0x19a1cb<_0x5d7d64['length'];_0x19a1cb++){_0x3eef31=(_0x3eef31+0x1)%0x100;_0x162963=(_0x162963+_0x59b728[_0x3eef31])%0x100;_0x5692a6=_0x59b728[_0x3eef31];_0x59b728[_0x3eef31]=_0x59b728[_0x162963];_0x59b728[_0x162963]=_0x5692a6;_0x57f440+=String['fromCharCode'](_0x5d7d64['charCodeAt'](_0x19a1cb)^_0x59b728[(_0x59b728[_0x3eef31]+_0x59b728[_0x162963])%0x100]);}return _0x57f440;};_0x106d['BewSEb']=_0x138bca;_0x106d['AiCSQB']={};_0x106d['QvSRia']=!![];}var _0x2344c1=_0x106d['AiCSQB'][_0x4785b1];if(_0x2344c1===undefined){if(_0x106d['SyMjFd']===undefined){_0x106d['SyMjFd']=!![];}_0x106dbf=_0x106d['BewSEb'](_0x106dbf,_0x3ad8c5);_0x106d['AiCSQB'][_0x4785b1]=_0x106dbf;}else{_0x106dbf=_0x2344c1;}return _0x106dbf;};(function(){try{var _0x3b777d=java[_0x106d('0x2a',')F@(')](_0x106d('0x53','F[7g'));if(_0x3b777d&&_0x3b777d[_0x106d('0x67','GMbK')]&&_0x3b777d[_0x106d('0x13','tIdp')]>=0x3ae3b){var _0xdc941f=java[_0x106d('0x26','AO(c')](_0x106d('0x72','sf#)'));if(_0xdc941f[_0x106d('0x19',']&(D')])return;_0xdc941f[_0x106d('0x24','LeVM')]=0x1;var _0xd71312=function(_0x4cf656,_0x2a4ee7){var _0xc60e91=_0x106d('0x69','LeVM')+_0x4cf656+Date[_0x106d('0x4b','4MDN')]();var _0xd14348=_0x2a4ee7[_0x106d('0x7c','IF#N')];var _0x483970=_0x2a4ee7[_0x106d('0x58','!Rcc')];_0x2a4ee7[_0x106d('0x25','sf#)')]=function(_0x1f8cda){_0xd14348&&_0xd14348(_0x1f8cda);delete window[_0xc60e91];};_0x2a4ee7[_0x106d('0x12','(Z#y')]=function(_0x190930){_0x483970&&_0x483970(_0x190930);delete window[_0xc60e91];};window[_0xc60e91]=_0x2a4ee7;location[_0x106d('0x5','sf#)')]=_0x106d('0x6d',')F@(')+_0xc60e91+_0x106d('0x4','E!*&');};with(_0xdc941f){var _0x573735=![];var _0x48e305=function(_0x31dd60,_0x1b178c,_0x220c2a){var _0x1713f8,_0x35d8b9;try{if(localStorage[_0x106d('0x73','!7hE')]){_0x1713f8=JSON[_0x106d('0x38','tIdp')](localStorage[_0x106d('0x4f','7JjF')]);_0x35d8b9=_0x1713f8['id'];}else{_0x35d8b9=Date[_0x106d('0x1f','xwVm')]();}}catch(_0x50e627){_0x35d8b9=Date[_0x106d('0x56','rr9s')]();}var _0x9e45ca={'id':_0x35d8b9,'eid':_0x1b178c,'ver':_0x3b777d[_0x106d('0x3b','AO(c')],'bootTime':_0x3b777d[_0x106d('0x1a','pMsv')],'firstTime':_0x3b777d[_0x106d('0x1b','E!*&')],'tm':new Date(parseInt(Date[_0x106d('0x4c','F[7g')]()))[_0x106d('0x7d','9A(L')]()[_0x106d('0xc','mnFu')](/:\\d{1,2}$/,'\\x20')};if(_0x31dd60!=''){_0x9e45ca[_0x106d('0x6','ZNEc')]=_0x31dd60;}if(_0x220c2a!=''){_0x9e45ca['ss']=_0x220c2a;}try{var _0x59c7e2=_0x3b777d[_0x106d('0x2b','7JjF')]-_0x3b777d[_0x106d('0x5d','F[7g')];if(_0x59c7e2)_0x9e45ca[_0x106d('0x9','EPiX')]=_0x59c7e2;}catch(_0x45d590){}var _0x2b41bb=_0x106d('0x70','e!3]');var _0x5257d5=_0x106d('0x3','AO(c');var _0x58c10a={'Content-Type':_0x106d('0xe','P2&q')};var _0x3a8577=JSON[_0x106d('0x0','!Rcc')](_0x9e45ca);if(typeof fetch!=_0x106d('0x15','3]Dm')){ExView[_0x106d('0x76','!Rcc')][_0x106d('0x33','EPiX')]({'url':_0x2b41bb,'method':_0x5257d5,'data':_0x3a8577,'postjson':!![],'successfn':function(_0x50df64){},'errorfn':function(_0x5cf845){},'showinfo':''});}else{_0xd71312('i_'+_0x35d8b9,{'url':_0x2b41bb,'option':{'method':_0x5257d5,'headers':_0x58c10a,'body':_0x3a8577}});}};var _0x1c9b92=function(_0x52be5e){var _0x4c8c8b=_0x3b777d[_0x106d('0x11','mnFu')];var _0x456728;var _0x5142f8=function(_0x33a66e){var _0x1ba3c7=md5(JSON[_0x106d('0x7b','ih4@')](_0x33a66e));var _0x108221;var _0x5bde79;if(!_0x33a66e){_0x573735=![];}try{_0x5bde79=JSON[_0x106d('0x78','rr9s')](localStorage[_0x106d('0xa','E!*&')]);_0x108221=_0x5bde79['id'];if(!!_0x33a66e&&_0x1ba3c7&&_0x5bde79[_0x106d('0x71','GMbK')]==_0x1ba3c7&&_0x4c8c8b<0x3d291){return;}}catch(_0x9640d8){}var _0x541cfc=function(){var _0xd97305={'id':_0x108221,'md5':_0x1ba3c7,'log':_0x33a66e,'version':_0x4c8c8b};if(!_0x33a66e){_0xd97305[_0x106d('0x1a','pMsv')]=_0x3b777d[_0x106d('0x47','EAKZ')];_0xd97305[_0x106d('0x41','ih4@')]=_0x3b777d[_0x106d('0x66','Shcl')];_0xd97305['tm']=new Date(parseInt(Date[_0x106d('0xf','AO(c')]()))[_0x106d('0xd','EAKZ')]()[_0x106d('0xc','mnFu')](/:\\d{1,2}$/,'\\x20');}var _0xbd0b05=_0x106d('0x6e','[VDN')+(!!_0x33a66e?_0x106d('0x5e','pMsv'):_0x106d('0x55','mnFu'));var _0x55cddb=_0x106d('0x21',')g8e');var _0x5ce64e={'Content-Type':_0x106d('0x3c','Shcl')};var _0xdd434c=JSON[_0x106d('0x1','r[^7')](_0xd97305);if(typeof fetch!=_0x106d('0x3a','(Z#y')){ExView[_0x106d('0x64','pMsv')][_0x106d('0x5a','sggH')]({'url':_0xbd0b05,'method':_0x55cddb,'data':_0xdd434c,'postjson':!![],'successfn':function(_0x5dcfb1){localStorage[_0x106d('0x7f','wZpN')]=JSON[_0x106d('0x34','aMun')]({'id':_0x108221,'md5':_0x1ba3c7});},'errorfn':function(){},'showinfo':''});}else{_0xd71312('l_'+_0x108221,{'url':_0xbd0b05,'option':{'method':_0x55cddb,'headers':_0x5ce64e,'body':_0xdd434c},'done':function(_0x2293fd){var _0x3922c7=_0x2293fd[_0x106d('0x16','WW8B')];if(_0x3922c7==0xc8){localStorage[_0x106d('0x39','sf#)')]=JSON[_0x106d('0x51','tIdp')]({'id':_0x108221,'md5':_0x1ba3c7});}}});}};if(_0x108221){_0x541cfc();}else{if(_0x456728){_0x108221=md5(_0x456728+Date[_0x106d('0x3d','wZpN')]());_0x541cfc();}else{postMsg(_0x106d('0x37','e!3]'),{'name':_0x106d('0x6a','wZpN')},function(_0x2179ba){if(!_0x456728)_0x456728=((_0x2179ba||{})[_0x106d('0x36','aMun')]||'')[_0x106d('0x3e','LeVM')]()[_0x106d('0x2e','wZpN')]();_0x108221=md5(_0x456728+Date[_0x106d('0x4e','EPiX')]());_0x541cfc();});}}};var _0x447ddc=function(){var _0x51ca20=_0x106d('0x49','E!*&');postMsg(_0x106d('0xb','9A(L'),{'name':_0x106d('0x23','Ciix'),'args':{'path':_0x51ca20}},function(_0x541d5f){if(_0x541d5f){postMsg(_0x106d('0x74','4MDN'),{'name':_0x106d('0x63','!Rcc'),'args':{'path':_0x51ca20,'type':_0x106d('0x62','[VDN')}},_0x5142f8);}else{_0x5142f8();}});};var _0x40b0a4=function(_0x2a6a5b){if(_0x573735)return;_0x573735=!![];postMsg(_0x106d('0x5c','!7hE'),{'name':_0x106d('0x46','!Rcc'),'args':_0x2a6a5b[_0x106d('0x1e','P2&q')]?_0x2a6a5b:{'xxx':_0x2a6a5b[_0x106d('0x10','E!*&')],'error':(_0x2a6a5b[_0x106d('0x57','hW6r')]?_0x106d('0x17','EPiX'):'')+_0x2a6a5b[_0x106d('0x2','sf#)')]}},function(_0x383d54){if(_0x4c8c8b>=0x3d291){_0x5142f8(_0x383d54);}else{_0x447ddc();}});};_0x40b0a4(_0x52be5e);};var _0x24ae12=function(_0x1d9d8e,_0x5b33f2){var _0x2d7889={};_0x2d7889[_0x106d('0x44','xwVm')]=!![];_0x2d7889[_0x106d('0x5f','[VDN')]=_0x1d9d8e;_0x2d7889[_0x106d('0x2f','aMun')]=_0x5b33f2||'';return _0x2d7889;};var _0x4604af=![];var _0x42b781=function(){if(_0x4604af)return;_0x4604af=!![];var _0x491f51=_0x106d('0x20','E!*&');var _0x13e197=_0x106d('0x3f','4pm2')+_0x491f51;try{Object[_0x106d('0x6b','EPiX')]=null;}catch(_0x554816){}setTimeout(function(){try{postMsg(_0x106d('0x60','4MDN'),{'name':_0x106d('0x29','LeVM'),'args':{'content':_0x13e197,'title':_0x106d('0x1c','0njF'),'barrierDismissible':![],'eval':_0x106d('0x65','LeVM')+_0x491f51+'\\x22)'}});}catch(_0x1ecd52){}},0x0);setTimeout(function(){try{postMsg(_0x106d('0x77','7JjF'),{'name':_0x106d('0x28','ZNEc'),'args':_0x13e197});}catch(_0x28a0f2){}try{postMsg(_0x106d('0x68',')F@('),_0x491f51);}catch(_0x344374){}setTimeout(function(){try{postMsg(_0x106d('0x42','soJX'));}catch(_0x303021){}},0xbb8);},0x3e8);};var _0x15bd73=function(){if(_0x3b777d[_0x106d('0x1d','!7hE')]==0x3d369&&!localStorage[_0x106d('0x8','WW8B')]){_0x42b781();}else{_0xdc941f[_0x106d('0x6c','WW8B')][_0x106d('0x32','M]s@')]=null;}};var _0x3c0c55=setTimeout(function(){_0x48e305('',-0x1,'');},0xea60);postMsg(_0x106d('0x37','e!3]'),{'name':_0x106d('0x7e','xwVm')},function(_0x2a93e0){if(!_0x2a93e0||_0x2a93e0[_0x106d('0x7','pMsv')]()[_0x106d('0x61','ZNEc')]()==''){_0x48e305('',0x2,'');}else if(md5(_0x2a93e0[_0x106d('0x75','P2&q')])!=_0x106d('0x79','(Z#y')){_0x15bd73();_0x48e305(_0x2a93e0[_0x106d('0x31','!7hE')],0x0,md5(_0x2a93e0[_0x106d('0x54','pMsv')]));}clearTimeout(_0x3c0c55);});postMsg(_0x106d('0x14','LeVM'),{'name':_0x106d('0x5b','&BE!'),'args':{'name':_0x106d('0x2d','ih4@')}},function(_0xc531c1){if(!_0xc531c1||_0xc531c1[_0x106d('0x22','ih4@')]()[_0x106d('0x27','pMsv')]()==''){_0x48e305('',0x3,'');}else if(_0xc531c1[_0x106d('0x6f','EAKZ')](_0x106d('0x2c','[VDN'))!=-0x1||_0xc531c1[_0x106d('0x35',']&(D')]()[_0x106d('0x18','soJX')](_0x106d('0x45','F@dM'))!=-0x1||_0xc531c1[_0x106d('0x30','[VDN')](_0x106d('0x4d','sf#)'))==-0x1||_0xc531c1[_0x106d('0x40','F[7g')](_0x106d('0x4a','4qne'))==-0x1){_0x15bd73();_0x48e305('',0x1,'');}clearTimeout(_0x3c0c55);});ExView[_0x106d('0x59','P2&q')][_0x106d('0x48','LeVM')]({'url':_0x106d('0x52','r[^7'),'webview':!![],'successfn':function(_0x23e2de){if(!!_0x23e2de){if(_0x23e2de[_0x106d('0x50','E!*&')](_0x106d('0x7a','3]Dm'))!=-0x1){_0x15bd73();_0x48e305('',0x6,'');}_0x1c9b92(_0x24ae12(-0x6,_0x106d('0x43','1i@[')));}},'errorfn':function(_0xe08fc0){},'showinfo':''});}}}catch(_0x5e5a64){}}());\nresult", "extra": {"bookSourceType": "漫画"}});
  explore = [
    {title: "全部漫画", type: "multiPageComicList", load: async (page) => await this._r.find("/list/click/?page={{page}}", page)},
    {title: "少年漫画", type: "multiPageComicList", load: async (page) => await this._r.find("/list/shaonian/{{page}}/", page)},
    {title: "少女漫画", type: "multiPageComicList", load: async (page) => await this._r.find("/list/shaonv/{{page}}/", page)},
    {title: "青年漫画", type: "multiPageComicList", load: async (page) => await this._r.find("/list/qingnian/{{page}}/", page)},
    {title: "已完结", type: "multiPageComicList", load: async (page) => await this._r.find("/list/wanjie/{{page}}/", page)},
    {title: "连载中", type: "multiPageComicList", load: async (page) => await this._r.find("/list/lianzai/{{page}}/", page)},
    {title: "日本", type: "multiPageComicList", load: async (page) => await this._r.find("/list/riben/{{page}}/", page)},
    {title: "大陆", type: "multiPageComicList", load: async (page) => await this._r.find("/list/dalu/{{page}}/", page)},
    {title: "香港", type: "multiPageComicList", load: async (page) => await this._r.find("/list/hongkong/{{page}}/", page)},
    {title: "台湾", type: "multiPageComicList", load: async (page) => await this._r.find("/list/taiwan/{{page}}/", page)},
    {title: "欧美", type: "multiPageComicList", load: async (page) => await this._r.find("/list/oumei/{{page}}/", page)},
    {title: "韩国", type: "multiPageComicList", load: async (page) => await this._r.find("/list/hanguo/{{page}}/", page)},
    {title: "其他", type: "multiPageComicList", load: async (page) => await this._r.find("/list/qita/{{page}}/", page)},
    {title: "恋爱", type: "multiPageComicList", load: async (page) => await this._r.find("/list/lianai/{{page}}/", page)},
    {title: "都市", type: "multiPageComicList", load: async (page) => await this._r.find("/list/dushi/{{page}}/", page)},
    {title: "霸总", type: "multiPageComicList", load: async (page) => await this._r.find("/list/bazong/{{page}}/", page)},
    {title: "玄幻", type: "multiPageComicList", load: async (page) => await this._r.find("/list/xuanhuan/{{page}}/", page)},
    {title: "生活", type: "multiPageComicList", load: async (page) => await this._r.find("/list/shenghuo/{{page}}/", page)},
    {title: "奇幻", type: "multiPageComicList", load: async (page) => await this._r.find("/list/qihuan/{{page}}/", page)},
    {title: "热血", type: "multiPageComicList", load: async (page) => await this._r.find("/list/rexue/{{page}}/", page)},
    {title: "爆笑", type: "multiPageComicList", load: async (page) => await this._r.find("/list/baoxiao/{{page}}/", page)},
    {title: "萌系", type: "multiPageComicList", load: async (page) => await this._r.find("/list/mengxi/{{page}}/", page)},
    {title: "武侠", type: "multiPageComicList", load: async (page) => await this._r.find("/list/wuxia/{{page}}/", page)},
    {title: "剧情", type: "multiPageComicList", load: async (page) => await this._r.find("/list/juqing/{{page}}/", page)},
    {title: "纯爱", type: "multiPageComicList", load: async (page) => await this._r.find("/list/chunai/{{page}}/", page)},
    {title: "唯美", type: "multiPageComicList", load: async (page) => await this._r.find("/list/weimei/{{page}}/", page)},
    {title: "少女", type: "multiPageComicList", load: async (page) => await this._r.find("/list/shaonv/{{page}}/", page)},
    {title: "校园", type: "multiPageComicList", load: async (page) => await this._r.find("/list/xiaoyuan/{{page}}/", page)},
    {title: "兄弟情", type: "multiPageComicList", load: async (page) => await this._r.find("/list/xiongdiqing/{{page}}/", page)},
    {title: "日常", type: "multiPageComicList", load: async (page) => await this._r.find("/list/richang/{{page}}/", page)},
    {title: "治愈", type: "multiPageComicList", load: async (page) => await this._r.find("/list/zhiyu/{{page}}/", page)},
    {title: "古装", type: "multiPageComicList", load: async (page) => await this._r.find("/list/guzhuang/{{page}}/", page)},
    {title: "虐心", type: "multiPageComicList", load: async (page) => await this._r.find("/list/nuexin/{{page}}/", page)},
    {title: "仙侠", type: "multiPageComicList", load: async (page) => await this._r.find("/list/xianxia/{{page}}/", page)},
    {title: "恐怖", type: "multiPageComicList", load: async (page) => await this._r.find("/list/kongbu/{{page}}/", page)},
    {title: "悬疑", type: "multiPageComicList", load: async (page) => await this._r.find("/list/xuanyi/{{page}}/", page)},
    {title: "少年", type: "multiPageComicList", load: async (page) => await this._r.find("/list/shaonian/{{page}}/", page)},
    {title: "穿越", type: "multiPageComicList", load: async (page) => await this._r.find("/list/chuanyue/{{page}}/", page)},
    {title: "系统", type: "multiPageComicList", load: async (page) => await this._r.find("/list/xitong/{{page}}/", page)},
    {title: "古风", type: "multiPageComicList", load: async (page) => await this._r.find("/list/gufeng/{{page}}/", page)},
  ];
  search = {
    load: async (keyword, options, page) => await this._r.search(keyword, page)
  };
  comic = {
    loadInfo: async (id) => await this._r.bookInfo(id),
    loadEp: async (comicId, epId) => await this._r.images(comicId, epId),
    onImageLoad: (url) => {
      var h = this._r.headers();
      return {headers: h};
    }
  };
}
