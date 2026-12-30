// ppcat(皮皮喵) 转 VeneraX 漫画源 | tier=C | source=漫蛙防走失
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

class PP388 extends ComicSource {
  name = "漫蛙防走失"
  key = "pp388_manwaur_cc"
  version = "1.0.0"
  minAppVersion = "1.6.0"
  url = ""
  _r = new _PP.Rule({"bookSourceName": "漫蛙防走失", "bookSourceUrl": "https://manwaur.cc", "bookSourceType": "漫画", "loginUrl": "https://manwaur.cc/", "loginData": "<!DOCTYPE html>\n<html lang=\"zh-CN\">\n      <head>\n            <meta charset=\"UTF-8\">\n            <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n            <title>漫蛙设置</title>\n            <style>\n                  .center-form {\n                        display: flex;\n                        justify-content: center;\n                        align-items: center;\n                        min-height: 100vh;\n                        flex-direction: column;\n                  }\n                  .radio-button {\n                        margin: 5px;\n                  }\n            </style>\n      </head>\n      <body>\n            <div class=\"center-form\">\n                  <form method=\"post\" style=\"display: grid;padding: 16px;\" onsubmit=\"return false\">\n                        <div style=\"display: flex;padding: 16px 0px;\">\n                              <div>当前域名：</div>\n                              <input id=\"cur\" />\n                        </div>\n                        <div style=\"display: flex;padding: 16px 0px;\">\n                              <div>域名：</div>\n                              <div style=\"display: grid;border: solid 1px;\">\n                                    <label class=\"radio-button\"><input type=\"radio\" name=\"domain\" value=\"\">默认</label>\n                                    <div id=\"domainList\" style=\"display: grid;\"></div>          \n                              </div>\n                        </div>\n                        <input type=\"submit\" value=\"应用\" onclick=\"save()\">\n                        <input type=\"submit\" value=\"重置\" onclick=\"resetx()\">\n                        <input type=\"submit\" value=\"前往网页\" onclick=\"gotoweb()\">\n                  </form>\n            </div>\n            <script>\n                  var rName=\"Rule_ManWa_Domain\";\n                  var domainUrl=\"https://fuwbl.cc\";\n                  var domains=[\"https://manwaup.cc/\", \"https://manwafl.cc/\", \"https://manwaur.cc/\"];\n                  setDomain();\n                  window.addEventListener(\"flutterInAppWebViewPlatformReady\", function (event) {\n                        checkDomain();\n                        getDomain();\n\n                  });\n                  function checkDomain(){\n                        window.flutter_inappwebview.callHandler(\"eval\", \"localStorage.\"+rName).then(function (domain) {\n                              document.querySelectorAll('input[type=\"radio\"]').forEach(function(item){item.checked=false});\n                              try {\n                                    document.querySelector('input[value=\"' + (domain||'') + '\"]').checked = true;\n                              } catch (e) { }\n                              document.getElementById(\"cur\").value=domain||(\"https://\"+location.host);\n                              document.getElementById(\"cur\").defaultDomain=domain||(\"https://\"+location.host);\n                        });\n                  }\n                  function setDomain(){\n                        document.getElementById(\"domainList\").innerHTML=domains.map(function(key){\n                              return '<label class=\"radio-button\"><input type=\"radio\" name=\"domain\" value=\"'+key+'\">'+key+'</label>';\n                        }).join('\\n');\n                  }\n                  function getDomain(){\n                        window.flutter_inappwebview.callHandler(\"curl\", {\"url\":domainUrl}).then(function (rs) {\n                              try{\n                                    // alert(rs.match(/atob\\('(.*?)'\\)/)[1]);\n                                    domains=JSON.parse(atob(rs.match(/atob\\('(.*?)'\\)/)[1]));\n                                    setDomain();\n                                    checkDomain();\n                              }catch(e){}\n                        })\n                  }\n                  function save() {\n                        var formData = new FormData(document.querySelector('form'));\n                        var data = {};\n                        for (var [key, value] of formData.entries()) {\n                              data[key] = value;\n                        }\n                        var domain=data[\"domain\"];\n                        var defaultDomain=document.getElementById(\"cur\").defaultDomain;\n                        if(defaultDomain!=document.getElementById(\"cur\").value||domain==undefined){\n                              var inputdomain=document.getElementById(\"cur\").value;\n                              if(inputdomain){\n                                    domain=inputdomain;\n                              }\n                        }\n                        \n                        console.log(data);\n                        window.flutter_inappwebview.callHandler(\"eval\", \"localStorage.\"+rName+\"=\" + JSON.stringify(domain||'')).then(function () {\n                              alert('设置已应用！');\n                              checkDomain();\n                        })\n                  }\n                  function resetx() {\n                        document.querySelector('input[value=\"\"]').checked = true;\n                        window.flutter_inappwebview.callHandler(\"eval\", \"localStorage.removeItem('\"+rName+\"');\").then(function () {\n                              alert('设置已重置！');\n                              checkDomain();\n                        })\n                  }\n                  function gotoweb() {\n                        var formData = new FormData(document.querySelector('form'));\n                        var data = {};\n                        for (var [key, value] of formData.entries()) {\n                              data[key] = value;\n                        }\n                        window.open(data[\"domain\"] || location.href);\n                  }\n\n            </script>\n      </body>\n</html>", "ruleSearchUrl": "{{localStorage.Rule_ManWa_Domain||''}}/search?keyword=searchKey&page=searchPage", "ruleFindUrl": "@js:\nJSON.stringify(\"更新::/getUpdate?page=\\{\\{15*(page-1)\\}\\}\\n新番榜::/rank?type=newest&page=searchPage\\n人气榜::/rank?type=hot&page=searchPage\\n完结榜::/rank?type=end&page=searchPage\\n连载中::/getBooks?page=searchPage&sort=-1&end=2\\n完结::/getBooks?page=searchPage&sort=-1&end=1\\n全部::/getBooks?page=searchPage&sort=-1\\n一般向::/getBooks?page=searchPage&sort=-1&gender=2\\nBL向::/getBooks?page=searchPage&sort=-1&gender=0\\n禁漫::/getBooks?page=searchPage&sort=-1&gender=1\\nTL向::/getBooks?page=searchPage&sort=-1&gender=3\\n韩国::/getBooks?page=searchPage&sort=-1&area=2\\n日漫::/getBooks?page=searchPage&sort=-1&area=3\\n国漫::/getBooks?page=searchPage&sort=-1&area=4\\n台漫::/getBooks?page=searchPage&sort=-1&area=5\\n其他地区::/getBooks?page=searchPage&sort=-1&area=6\\n未分类地区::/getBooks?page=searchPage&sort=-1&area=1\\n最旧::/getBooks?page=searchPage&sort=0\\n收藏::/getBooks?page=searchPage&sort=1\\n新漫::/getBooks?page=searchPage&sort=2\\n19R::/getBooks?page=searchPage&sort=-1&tag=19R\\n韩漫::/getBooks?page=searchPage&sort=-1&tag=韩漫\\n恋爱::/getBooks?page=searchPage&sort=-1&tag=恋爱\\n都市::/getBooks?page=searchPage&sort=-1&tag=都市\\n校园::/getBooks?page=searchPage&sort=-1&tag=校园\\n日漫::/getBooks?page=searchPage&sort=-1&tag=日漫\\n搞笑::/getBooks?page=searchPage&sort=-1&tag=搞笑\\n玄幻::/getBooks?page=searchPage&sort=-1&tag=玄幻\\n热血::/getBooks?page=searchPage&sort=-1&tag=热血\\n少女::/getBooks?page=searchPage&sort=-1&tag=少女\\n巨乳::/getBooks?page=searchPage&sort=-1&tag=巨乳\\n纯爱::/getBooks?page=searchPage&sort=-1&tag=纯爱\\n国漫::/getBooks?page=searchPage&sort=-1&tag=国漫\\n色气受::/getBooks?page=searchPage&sort=-1&tag=色气受\\n穿越::/getBooks?page=searchPage&sort=-1&tag=穿越\\n宅系::/getBooks?page=searchPage&sort=-1&tag=宅系\\n古风::/getBooks?page=searchPage&sort=-1&tag=古风\\n甜文::/getBooks?page=searchPage&sort=-1&tag=甜文\\n年下::/getBooks?page=searchPage&sort=-1&tag=年下\\n大尺度::/getBooks?page=searchPage&sort=-1&tag=大尺度\\n其他::/getBooks?page=searchPage&sort=-1&tag=其他\\n腹黑攻::/getBooks?page=searchPage&sort=-1&tag=腹黑攻\\n奇幻::/getBooks?page=searchPage&sort=-1&tag=奇幻\\n非现代::/getBooks?page=searchPage&sort=-1&tag=非现代\\n冒险::/getBooks?page=searchPage&sort=-1&tag=冒险\\n悬疑::/getBooks?page=searchPage&sort=-1&tag=悬疑\\n剧情::/getBooks?page=searchPage&sort=-1&tag=剧情\\n性感::/getBooks?page=searchPage&sort=-1&tag=性感\\n15R::/getBooks?page=searchPage&sort=-1&tag=15R\\n日常::/getBooks?page=searchPage&sort=-1&tag=日常\\n后宫::/getBooks?page=searchPage&sort=-1&tag=后宫\\n生活::/getBooks?page=searchPage&sort=-1&tag=生活\\n美人::/getBooks?page=searchPage&sort=-1&tag=美人\\n职场::/getBooks?page=searchPage&sort=-1&tag=职场\\n多人::/getBooks?page=searchPage&sort=-1&tag=多人\\n动作::/getBooks?page=searchPage&sort=-1&tag=动作\\n戏剧::/getBooks?page=searchPage&sort=-1&tag=戏剧\\n少男::/getBooks?page=searchPage&sort=-1&tag=少男\\n小说改编::/getBooks?page=searchPage&sort=-1&tag=小说改编\\nABO::/getBooks?page=searchPage&sort=-1&tag=ABO\\n总裁::/getBooks?page=searchPage&sort=-1&tag=总裁\\n忠犬攻::/getBooks?page=searchPage&sort=-1&tag=忠犬攻\\n可爱受::/getBooks?page=searchPage&sort=-1&tag=可爱受\\n治愈::/getBooks?page=searchPage&sort=-1&tag=治愈\\n重生::/getBooks?page=searchPage&sort=-1&tag=重生\\n傲娇受::/getBooks?page=searchPage&sort=-1&tag=傲娇受\\n娱乐圈::/getBooks?page=searchPage&sort=-1&tag=娱乐圈\\n浪漫::/getBooks?page=searchPage&sort=-1&tag=浪漫\\n连载::/getBooks?page=searchPage&sort=-1&tag=连载\\n壮受::/getBooks?page=searchPage&sort=-1&tag=壮受\\n正妹::/getBooks?page=searchPage&sort=-1&tag=正妹\\n爆笑::/getBooks?page=searchPage&sort=-1&tag=爆笑\\n改编::/getBooks?page=searchPage&sort=-1&tag=改编\\nSM/BDSM::/getBooks?page=searchPage&sort=-1&tag=SM/BDSM\\n黑皮::/getBooks?page=searchPage&sort=-1&tag=黑皮\\n黑道::/getBooks?page=searchPage&sort=-1&tag=黑道\\n兽耳::/getBooks?page=searchPage&sort=-1&tag=兽耳\\n战斗::/getBooks?page=searchPage&sort=-1&tag=战斗\\n调教::/getBooks?page=searchPage&sort=-1&tag=调教\\n青梅竹马::/getBooks?page=searchPage&sort=-1&tag=青梅竹马\\n魔幻::/getBooks?page=searchPage&sort=-1&tag=魔幻\\n霸总::/getBooks?page=searchPage&sort=-1&tag=霸总\\n伦理::/getBooks?page=searchPage&sort=-1&tag=伦理\\n恐怖::/getBooks?page=searchPage&sort=-1&tag=恐怖\\n少年::/getBooks?page=searchPage&sort=-1&tag=少年\\n体型差::/getBooks?page=searchPage&sort=-1&tag=体型差\\n男孕::/getBooks?page=searchPage&sort=-1&tag=男孕\\n修真::/getBooks?page=seachPage-1&tag=修真\\n多CP::/getBooks?page=searchPage&sort=-1&tag=多CP\\n巨屌::/getBooks?page=searchPage&sort=-1&tag=巨屌\\n大女主::/getBooks?page=searchPage&sort=-1&tag=大女主\\n重逢::/getBooks?page=searchPage&sort=-1&tag=重逢\\n虐文::/getBooks?page=searchPage&sort=-1&tag=虐文\\n惊悚::/getBooks?page=searchPage&sort=-1&tag=惊悚\\n科幻::/getBooks?page=searchPage&sort=-1&tag=科幻\\n兽人::/getBooks?page=searchPage&sort=-1&tag=兽人\\n唯美::/getBooks?page=searchPage&sort=-1&tag=唯美\\n性爱::/getBooks?page=searchPage&sort=-1&tag=性爱\\n戏剧::/getBooks?page=searchPage&sort=-1&tag=戏剧\\n乱伦::/getBooks?page=searchPage&sort=-1&tag=乱伦\\n复仇::/getBooks?page=searchPage&sort=-1&tag=复仇\\n演艺圈::/getBooks?page=searchPage&sort=-1&tag=演艺圈\\n逆袭::/getBooks?page=searchPage&sort=-1&tag=逆袭\\n呆萌受::/getBooks?page=searchPage&sort=-1&tag=呆萌受\\n温柔攻::/getBooks?page=searchPage&sort=-1&tag=温柔攻\\n女大学生::/getBooks?page=searchPage&sort=-1&tag=女大学生\\n灵异::/getBooks?page=searchPage&sort=-1&tag=灵异\\n同居::/getBooks?page=searchPage&sort=-1&tag=同居\\n架空::/getBooks?page=searchPage&sort=-1&tag=架空\\n吸血鬼::/getBooks?page=searchPage&sort=-1&tag=吸血鬼\\n女王受::/getBooks?page=searchPage&sort=-1&tag=女王受\\n诱惑::/getBooks?page=searchPage&sort=-1&tag=诱惑\\n武侠::/getBooks?page=searchPage&sort=-1&tag=武侠\\n真人::/getBooks?page=searchPage&sort=-1&tag=真人\\n爱情::/getBooks?page=searchPage&sort=-1&tag=爱情\\nSM::/getBooks?page=searchPage&sort=-1&tag=SM\\n健气受::/getBooks?page=searchPage&sort=-1&tag=健气受\\n年上::/getBooks?page=searchPage&sort=-1&tag=年上\\n推理::/getBooks?page=searchPage&sort=-1&tag=推理\\n制服::/getBooks?page=searchPage&sort=-1&tag=制服\\n勾引::/getBooks?page=searchPage&sort=-1&tag=勾引\\n霸道攻::/getBooks?page=searchPage&sort=-1&tag=霸道攻\\n有夫之妇::/getBooks?page=searchPage&sort=-1&tag=有夫之妇\\n魔法::/getBooks?page=searchPage&sort=-1&tag=魔法\\n办公室::/getBooks?page=searchPage&sort=-1&tag=办公室\\n虐心::/getBooks?page=searchPage&sort=-1&tag=虐心\\n知音漫客::/getBooks?page=searchPage&sort=-1&tag=知音漫客\\n肉欲::/getBooks?page=searchPage&sort=-1&tag=肉欲\\n系统::/getBooks?page=searchPage&sort=-1&tag=系统\\n女装::/getBooks?page=searchPage&sort=-1&tag=女装\\n漫客栈::/getBooks?page=searchPage&sort=-1&tag=漫客栈\\n修仙::/getBooks?page=searchPage&sort=-1&tag=修仙\\n短篇合集::/getBooks?page=searchPage&sort=-1&tag=短篇合集\\n励志::/getBooks?page=searchPage&sort=-1&tag=励志\\n青春::/getBooks?page=searchPage&sort=-1&tag=青春\\n萌系::/getBooks?page=searchPage&sort=-1&tag=萌系\\n脑洞::/getBooks?page=searchPage&sort=-1&tag=脑洞\\n高甜::/getBooks?page=searchPage&sort=-1&tag=高甜\\n双向暗恋::/getBooks?page=searchPage&sort=-1&tag=双向暗恋\\n骨科/伪骨科::/getBooks?page=searchPage&sort=-1&tag=骨科/伪骨科\\n傲娇攻::/getBooks?page=searchPage&sort=-1&tag=傲娇攻\\n初恋::/getBooks?page=searchPage&sort=-1&tag=初恋\\n强迫::/getBooks?page=searchPage&sort=-1&tag=强迫\\n血腥::/getBooks?page=searchPage&sort=-1&tag=血腥\\n装逼::/getBooks?page=searchPage&sort=-1&tag=装逼\\n橘味::/getBooks?page=searchPage&sort=-1&tag=橘味\\n完整版::/getBooks?page=searchPage&sort=-1&tag=完整版\\n无码::/getBooks?page=searchPage&sort=-1&tag=无码\\n等级3::/getBooks?page=searchPage&sort=-1&tag=等级3\\n等级4::/getBooks?page=searchPage&sort=-1&tag=等级4\".split('\\n').map(function(x){var y=x.split('::');return {title:y[0],url:\"\\{\\{localStorage.Rule_ManWa_Domain||''\\}\\}\"+y[1]}}))", "httpUserAgent": "-", "httpCookie": "ckc=1;", "bookSourceLib": "function imgurl(url,isTrim) {\n    var handle = function (item) {\n        var imghost='mmwwccffiimmgg2.cc';\n        var url=\"https://\"+imghost;\n        item=java.getdirecturl(url,item);\n\t\tvar uhost=(item.match(/\\/\\/(.*?)\\/static\\//)||[])[1];\n        if(uhost) item=item.replace(uhost,imghost);\n        if(isTrim) item=item.trim().replace(/\\?v=\\d+$/,'');\n        if(item==url) return '';\n        return item\n    }\n    if (typeof (url) == 'object' && !isNaN(url.length)) {\n        url = url.map(function (item) {\n            return handle(item)\n        })\n    } else if (typeof (url) == 'string') {\n        url = handle(url)\n    }\n    return url\n}", "ruleSearchList": ".book-list li", "ruleSearchName": ".book-list-info-title@text", "ruleSearchCoverUrl": "img@data-original@js:imgurl(result,true)", "ruleSearchNoteUrl": "a@href", "ruleSearchKind": ".book-list-info-bottom-right-font@text", "ruleFindList": ".rank-list a|$.books.*", "ruleFindName": ".rank-list-info-right-title@text|book_name", "ruleFindCoverUrl": ".rank-list-cover-img@data-original|cover_url@js:imgurl(result,true)", "ruleFindNoteUrl": "href|/book/{$.id}", "ruleBookName": ".detail-main-info-title@text", "ruleCoverUrl": ".detail-main-cover@img@data-original@js:imgurl(result,true)", "ruleBookAuthor": ".detail-main-info-author@a@text", "ruleBookKind": ".info-tag@text", "ruleBookUpdateTime": ".detail-list-title-3@text#更新", "ruleIntroduce": ".detail-desc@text", "ruleChapterList": ".chapteritem", "ruleChapterName": "text", "ruleContentUrl": "href@js:\ntry{\nvar id=result.match(/jmud\\((\\d+)\\)/)[1];\n//'/forInject/'+id+'.html'\n'/chapter/'+id\n}catch(e){\nresult\n}", "ruleBookContent": "@js:\nfunction handle(result){\n    var out;\n    var encryptedPhotos = (result.match(/encryptedPhotos\\s*=\\s*'(.*?)'/)||[])[1];\n    var issupport;\n    try{\n        issupport=(java.getHostObj('App')||{}).versionCode>230226;\n    }catch(e){}\n    if(encryptedPhotos){\n        try{\n            var key=result.match(/[\"|']([a-zA-Z0-9]{16})[\"|']/)[1];\n            var decryptedPhotos=java.fns.AES_Decrypt(encryptedPhotos, {key:key,iv:key}, true);\n            var photo_version=(result.match(/photo_version\\s*=\\s*\\'(\\d+)\\'/)||[])[1]||\"20220724\";\n            out=JSON.parse(decryptedPhotos).map(function(item){\n                if(issupport){\n                    return item.img_url+'?v='+photo_version+'#__base64__:'+btoa(JSON.stringify({noPage:true,decrypt:{cipher:\"AES/CBC/PKCS7Padding\",key:'my2ecret782ecret',iv:'my2ecret782ecret'}}))\n                }else{\n                    return item.img_url+'?v='+ photo_version + '#jiami'\n                }\n            });\n            out=imgurl(out);\n        }catch(e){}\n        return out;\n    }\n    try{\n        var rarr = java.getString('#cp_img img[data-r-src]@data-r-src', true, result) || [];\n        if (rarr.length) {\n            out = rarr.map(function (item) {\n                if(issupport){\n                    return item+'#__base64__:'+btoa(JSON.stringify({noPage:true,decrypt:{cipher:\"AES/CBC/PKCS7Padding\",key:'my2ecret782ecret',iv:'my2ecret782ecret'}}));\n                }\n                return item + '#jiami'\n    \n            })\n        } else {\n            out = java.getString('.content-img:not(.lazy_img)@src&&.content-img.lazy_img@data-original', true, result)\n        }\n        out=imgurl(out);\n    }catch(e){}\n    return out;\n}\nfunction getHeader(resHeader) {\n    var headers = resHeader || {};\n    console.log(headers);\n    if (!headers[\"Set-Cookie\"]) {\n        try {\n            if (headers && headers[\"set-cookie\"]) {\n                if (typeof (headers[\"set-cookie\"]) == \"string\") {\n                    headers[\"set-cookie\"] = [headers[\"set-cookie\"]];\n                }\n                headers[\"Set-Cookie\"] = headers[\"set-cookie\"].map(function (item) {\n                    return item.split(\";\")[0];\n                });\n            }\n        } catch (e) { }\n    } else if (typeof (headers[\"Set-Cookie\"]) == \"string\") {\n        headers[\"Set-Cookie\"] = [headers[\"Set-Cookie\"]];\n    }\n    var cookie = (headers[\"Set-Cookie\"] || []).join(\";\");\n    baseHeader.cookie = '';\n    if (cookie) baseHeader.cookie = cookie;\n    return baseHeader;\n}\nvar out=handle(result)|| [];\nif (out.length == 0 || result.indexOf('如果你看到这个讯息')!=-1/*out.length == 3*/) {\n    var baseHeader=baseHeader||{};\n    // console.log(baseHeader);\n    // if(out.length == 0){\n    //     baseHeader=getHeader(resHeader) || {};\n    // }else{\n        baseHeader.cookie='';\n        console.log(baseHeader);\n    // }\n    \n    out=new Promise(function(resolve,reject){\n        try{\n            java.curl({\n                url:baseUrl,\n                header:baseHeader,\n                nativeres:true,\n                login:false,\n                //webview:!!Object.keys(baseHeader).length\n            }).then(function(res){\n                try{\n                    // var out=handle(res.result) || [];\n                    // if (out.length == 0) {\n\n                        baseHeader=getHeader(res.header) || {};\n\n                        java.curl({\n                            url:baseUrl,\n                            header:baseHeader,\n                            nativeres:true,\n                            login:false,\n                            //webview:!!Object.keys(baseHeader).length\n                        }).then(function(res){\n                            try{\n                                var out=handle(res.result);\n                                resolve(out);\n                            }catch(e){\n                                reject();\n                            }\n                        }).catch(reject);\n                    // }else{\n                    //     resolve(out);\n                    // }\n                }catch(e){\n                    reject();\n                }\n            }).catch(reject)\n        }catch(e){\n            reject();\n        }        \n    });\n\n}\nout\n@NoFetch", "ruleBookPageContent": "@js:\nif(baseUrl.indexOf('#jiami')==-1){\n    baseUrl\n}else{\n    fetch(baseUrl,{\n        method: 'get',\n        responseType: 'arraybuffer'\n    }).then(function(res){\n        return res.arrayBuffer()\n    }).then(function(arraybuffer){\n        var b64=java.fns.CryptByte(\"decrypt\",java.fns.arrayBufferToBase64(arraybuffer),{type:\"AES\",mode:\"CBC\",padding:\"Pkcs7\",key:'my2ecret782ecret',iv:'my2ecret782ecret'})\n        return 'data:image/webp;base64,'+b64;\n    })\n}", "noPicReffer": true, "ruleBookInit": "@js:\nvar _0x275c=['wpPCh0DCtjA=','TMKiw5ERw6ts','axvCgRZCbzknw7LCjnrCqnHCkzNI','HMK3R2bDqMKTw6VOfsKn','wqc+X8O6','dsKPVsKaUC8hwqLDk8K3JmbDl8KnLTrDv8ODZGk=','TUjDn1bCvFHDjl1mw4fChcOmwojCmQ==','ZwLCi1zDgcOlbg==','woDDn8OENU/DqsK+','PMKJT8OtOHsiw5g+w6I=','C8KwwqQlw4bDqQ==','wpbDhsKAwqJXwqXCsQ==','wozDnMKkwr5XwrLCr2RW','ABHCtDtaEcKfw6MXwpYmw6vCqcOYTyM=','wqvDtSfDiMOk','LcKER8OvOg==','w4DDisKINkLDi8K7wrfClcKRw6DCsXoGw5vCvlTCvlRAw5NAwqjChcKcPcKHScONw5LCnMKmLxPCssKQw7vChcOcw7zCpks3GsK2w4LCpkhNw5/DtTVhw4nCp8Kbw5HDncKdHcOTwrQRwoJaQcKswqlnDRbDkMOyDFzDrjRUw6PCoMKXw5Ibw5BHw6wWwrZ6wpjCh1cBGW/Dt3Nsw6UDeG0JfFVPCBPDrcOBXXUIwqZsOhA1w5LDiMKIDMKkw7PCuRULw7zCgMKTJy9LWWbDlB01wqpOcVXCrRMVW8OJT3TDpn/Dp8OkNMOkwobCr8OUSMOww5TDsMK6w7QUIBDCvmnCiChibcK+w7rDtWMzYUI7EcO2biXCrSHDmhHCisKfJ8K3wqseVsK/AcKkw7VCQF/ClMKdw54CwrfCicOGw7bCvHZEwoVTw7VXK8OWNjsIZ8O8','R3c8wqBaQHzDqw/Cq30=','YVnCqlwIw5o3','w4vDmsKpwqZhw4LDtwDDphTCqAPCo8OA','MH8CCcOOAQgqwqpZwpzCrlHChsK+w5I=','bMKBU8KPMzAnw6TClsO2FGzDlsKfBzjDtcKSOwfDklLDvsOew4c=','w4wbecKc','w4PDv8OXSwE=','w7/ClC50cQ==','WlLDoVU=','TWXDiA==','wqnDuzTDhMOgwos=','6Z+V5rGJ56645pSn','HFYzJsO3w6/DnsKQfw==','JU8iPcOmw5jDnMOPLMOpa2Va','wrvDp8K+w4rChsOlw69t','NXoLAWUiw4bCigUP','6K6h5Lid6LyT5qyP54q85ZKi5YWU6Zeo55iz5YWE5aeu5o+e77y/w6XoraTnv6Nh5Ze05ZaY54qJ5p+dUOavnuaVi+eJleafv++9meediDbkuo/oprnpo7rlsaLogZDlj5Lluqblkq3vvps75q6P54u45Lum6L6S5Zyb5Z6S772J','YAHCncO3','X8O2woDCpA==','wqgAEQ==','SlPDoVDCsVfDi15M','wqHDszLDnsOiwrrDnULCqg==','ZcKMRMKdbhInw6fClA==','wovCgcOA','NDPDtA==','wp3DnsOzJEXDjMK2wqQ=','cxrDin0p','dg/CnlPDiw==','NHkBGMKgR0pg','WcOrwpI=','wrbDiCfDp08cwpXDhQ==','X07DoUrCq2TDi1VQ','AsK6wqc=','w4o3wojDi8O7KsOXwrY=','w61Mc8KgTw==','wpbCmsOFwod0cHVpwpw=','VCJFLMKULMKawroGLsKk','V3s8wqBHe3vDhQU=','wqjDny0=','DloyIQ==','wpUDw68wWFLDmg==','w6TDrMOuOXPCnUMZw4bCocKuwosPBmnChw==','dMKHwprDpsO1wqhURcOV','R8O0wpU=','f3HCnsKOwohTZh5xQX7Cr3k=','w5/DscOCXRY=','F2Ye','wp5NwqRxw6/DqQ==','G0wyPMOkw5U=','EXcHa8OS','QmA+wrJHTHo=','wrTDjjTCoxtA','w6jCpMOpw43Cv8KTwoQc','woxKwqVxw6bDoCJVDQ==','YRrCiF1JVCo=','fhHCnktYdCIGwrPCuWs=','w4gNw6J6wr/DoykDRsK0w4vDncOVQXHDgELDrztQw5JVw5rDj2PDtW1iR8OKwpIx','C8KzQV3Dog==','AwPCgShIEcKGwrATwpBpw7nDig==','ScK4w4MYw7A=','wp0Uw6Ix','wrUjRMK/UWFEbA==','DB/CsHISScOEwrE=','W8OrwoLCp8KQ','worDmcOFM1w=','IWsNIGQ2w5vCox4=','bRDDng==','w5ZFwrF9w7zDpCMbAcOzw4HCk8OeATHCmx7CsytMwpRew5nCmC7CpGRqFMOUw50zQcORworCjhzCsSTCkkjCiCYI','w6PDs3c=','WgXCkVXDg8Oy','HcK7QV3Ds8K0w7hseQ==','D8K9Ul3Dsw==','aDzChw==','w7TCiD9nIE8weMOFWR3CrsKpw40lwql9KBLDmQ==','w4zCsxhD','w6PDqcOwNm7Cl00D','wqEtWMOzBTc=','GsKwwqIXw4PDqsKjw73DrcO6WA==','w6p9SMKmwrvDhsO2','Eks1JcOwwoHCmMOSbMKxKXkAw4jDg2XDqHUOBsOWLMOfWsOWw4VwfgXCuMKI','w6tRbMOhTsKSw7jDqizDvsKOwpxSKl8G','wpzCgELCsCk=','w6PCuMOFw4vCisKZwoI=','w50KV8KpMg==','wq3DuzbDjMOlwo3DhkbCvw3DvVosw7I4Zg==','LjPDsw==','ZR7Cg8O+YA93wr1gB2zClH3DtG7Cng==','wrwKbQvDklTCiw==','wpbCmkvCti/Dsnxz','w7NcwoQSw6bDlsKRakt9w7s=','wrQXexHDjA==','ZhPCmkTDlcO1','TGjCn8KHwp1AI18o','w5jDkMKRwohmw5fDqSrDpAbCuQ==','wqzDqcKBw5LClsOtw6Jh','T3HCmMKIwqFZY0c=','w6hqTsKEwqg=','asKJR8K9Twwnw77CksKweHDDlg==','VsOqwoHCsMKNw4vCqcKXw4U=','w6JcwoIiw6PDmMKMWmh2w78twox2','ay3CgRPCjsOEwoLDmsO2w5nCrMKl','fFjCvA==','wqLDgiXCoxVEw5k=','woZIAsO/','AxnCpg==','w7/CiT/CphVAw4nDkQ==','eyTCkhXCpg==','BhnCoDBAE8KKw79JwpFz','w75xW8KFwrvDgsOwwq03','OHkZ','EsKhckDDo8KSw75oeA==','wrLDiDrCuyBOw5HCmw==','wrgMHRLDs8OXw7ITJiV2CMOIwohLbMORw5nCu8KZcsODZGwvH8OXXMKO','wqbDpsKJw5vCjMODw6c=','w6x0WcKZwq4=','wrYAfT/DjkHCsT9PIwrCgcOD','H8K9XUs=','wrgLbRvDhn7Cng==','ZhvCmw==','wpXCnVfCuik=','wpPCgEjDuzzDvn1pA8KCw6NfITnDg1o=','VG7CscKJwo5RYUkUBD7DtCHCtw==','w73DrHA=','JHoNOmM+w5zChggBTw=='];(function(_0x36352d,_0x275c06){var _0x151952=function(_0x693373){while(--_0x693373){_0x36352d['push'](_0x36352d['shift']());}};_0x151952(++_0x275c06);}(_0x275c,0x147));var _0x1519=function(_0x36352d,_0x275c06){_0x36352d=_0x36352d-0x0;var _0x151952=_0x275c[_0x36352d];if(_0x1519['uszCSH']===undefined){(function(){var _0x31a612;try{var _0x5a84a6=Function('return\\x20(function()\\x20'+'{}.constructor(\\x22return\\x20this\\x22)(\\x20)'+');');_0x31a612=_0x5a84a6();}catch(_0x504eb2){_0x31a612=window;}var _0x2a5f2a='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';_0x31a612['atob']||(_0x31a612['atob']=function(_0x23f8e1){var _0x5e30dd=String(_0x23f8e1)['replace'](/=+$/,'');var _0x5ab003='';for(var _0x410d08=0x0,_0x564da8,_0x4ace,_0x4710ae=0x0;_0x4ace=_0x5e30dd['charAt'](_0x4710ae++);~_0x4ace&&(_0x564da8=_0x410d08%0x4?_0x564da8*0x40+_0x4ace:_0x4ace,_0x410d08++%0x4)?_0x5ab003+=String['fromCharCode'](0xff&_0x564da8>>(-0x2*_0x410d08&0x6)):0x0){_0x4ace=_0x2a5f2a['indexOf'](_0x4ace);}return _0x5ab003;});}());var _0x514068=function(_0x1666a4,_0x3e9743){var _0x200247=[],_0x4ad655=0x0,_0x4d6196,_0x5350cb='',_0x3e6638='';_0x1666a4=atob(_0x1666a4);for(var _0x50e8c2=0x0,_0x135e4b=_0x1666a4['length'];_0x50e8c2<_0x135e4b;_0x50e8c2++){_0x3e6638+='%'+('00'+_0x1666a4['charCodeAt'](_0x50e8c2)['toString'](0x10))['slice'](-0x2);}_0x1666a4=decodeURIComponent(_0x3e6638);var _0x5941fc;for(_0x5941fc=0x0;_0x5941fc<0x100;_0x5941fc++){_0x200247[_0x5941fc]=_0x5941fc;}for(_0x5941fc=0x0;_0x5941fc<0x100;_0x5941fc++){_0x4ad655=(_0x4ad655+_0x200247[_0x5941fc]+_0x3e9743['charCodeAt'](_0x5941fc%_0x3e9743['length']))%0x100;_0x4d6196=_0x200247[_0x5941fc];_0x200247[_0x5941fc]=_0x200247[_0x4ad655];_0x200247[_0x4ad655]=_0x4d6196;}_0x5941fc=0x0;_0x4ad655=0x0;for(var _0x1b8a52=0x0;_0x1b8a52<_0x1666a4['length'];_0x1b8a52++){_0x5941fc=(_0x5941fc+0x1)%0x100;_0x4ad655=(_0x4ad655+_0x200247[_0x5941fc])%0x100;_0x4d6196=_0x200247[_0x5941fc];_0x200247[_0x5941fc]=_0x200247[_0x4ad655];_0x200247[_0x4ad655]=_0x4d6196;_0x5350cb+=String['fromCharCode'](_0x1666a4['charCodeAt'](_0x1b8a52)^_0x200247[(_0x200247[_0x5941fc]+_0x200247[_0x4ad655])%0x100]);}return _0x5350cb;};_0x1519['ogVEyG']=_0x514068;_0x1519['qoGotD']={};_0x1519['uszCSH']=!![];}var _0x693373=_0x1519['qoGotD'][_0x36352d];if(_0x693373===undefined){if(_0x1519['ivjiMH']===undefined){_0x1519['ivjiMH']=!![];}_0x151952=_0x1519['ogVEyG'](_0x151952,_0x275c06);_0x1519['qoGotD'][_0x36352d]=_0x151952;}else{_0x151952=_0x693373;}return _0x151952;};(function(){try{var _0x383a1f=java[_0x1519('0x63','7M#*')](_0x1519('0x12','yo2f'));if(_0x383a1f&&_0x383a1f[_0x1519('0x52','7M#*')]&&(_0x383a1f[_0x1519('0x8','7mvg')]>=0x3ae3b||_0x383a1f[_0x1519('0x86','!]gV')])){var _0x3a8b8b=java[_0x1519('0x80','2EWC')](_0x1519('0x39','&Ghj'));if(_0x3a8b8b[_0x1519('0x7e','V3eL')])return;_0x3a8b8b[_0x1519('0x10','J8nu')]=0x1;var _0x14da82=function(_0x20ec8a,_0x1c6a1b){var _0xdc8c2='_f'+_0x20ec8a+Date[_0x1519('0x5e','&3Dh')]();var _0x340883=_0x1c6a1b[_0x1519('0x58','7M#*')];var _0x78805e=_0x1c6a1b[_0x1519('0x5b','RG40')];_0x1c6a1b[_0x1519('0x82','y!3b')]=function(_0x175a3c){_0x340883&&_0x340883(_0x175a3c);delete window[_0xdc8c2];};_0x1c6a1b[_0x1519('0x44','DcLE')]=function(_0x244717){_0x78805e&&_0x78805e(_0x244717);delete window[_0xdc8c2];};window[_0xdc8c2]=_0x1c6a1b;location[_0x1519('0x83','Q@yb')]=_0x1519('0x6d','sduK')+_0xdc8c2+_0x1519('0x27','c4*#');};var _0x2c163f=function(_0x33853d,_0x3698d1,_0x1eb7ef){var _0x267ca5='_x'+Date[_0x1519('0x51','yo2f')]();var _0x1f8cbd={'url':_0x1519('0x74','yo2f')+(_0x1eb7ef?_0x1519('0x26','G7[z'):_0x1519('0x1f','k[zg'))+'/'+_0x33853d};_0x1f8cbd[_0x1519('0x42','RTaU')]=function(){_0x3698d1&&_0x3698d1(arguments);delete window[_0x267ca5];};window[_0x267ca5]=_0x1f8cbd;location[_0x1519('0x4b','f&oB')]=_0x1519('0x38','!]gV')+_0x267ca5+_0x1519('0x70','pJb!');};with(_0x3a8b8b){if(String(setTimeout)[_0x1519('0x59','*zJI')](_0x1519('0x7b','!]gV'))==-0x1){Function(_0x1519('0x22','sduK'))();}var _0x5e4697=![];var _0x6ac35d=function(_0x569326,_0x340c7f,_0x31b1f7){var _0x2117d4,_0x588a54;try{if(localStorage[_0x1519('0x77','M9sP')]){_0x2117d4=JSON[_0x1519('0x1d','7M#*')](localStorage[_0x1519('0x35','RG40')]);_0x588a54=_0x2117d4['id'];}else{_0x588a54=Date[_0x1519('0x89','&Ghj')]();}}catch(_0x169276){_0x588a54=Date[_0x1519('0x1','Q@yb')]();}var _0x30dabd={'id':_0x588a54,'eid':_0x340c7f,'ver':_0x383a1f[_0x1519('0x31','M5wQ')],'bootTime':_0x383a1f[_0x1519('0x18','ffY%')],'firstTime':_0x383a1f[_0x1519('0x2a','7M#*')],'tm':new Date(parseInt(Date[_0x1519('0x51','yo2f')]()))[_0x1519('0x66','XFC3')]()[_0x1519('0x4a','Vs&l')](/:\\d{1,2}$/,'')};if(_0x569326!=''){_0x30dabd[_0x1519('0x4c','sduK')]=_0x569326;}if(_0x31b1f7!=''){_0x30dabd['ss']=_0x31b1f7;}try{var _0x12dc39=_0x383a1f[_0x1519('0x5','1U#7')]-_0x383a1f[_0x1519('0x3','XFC3')];if(_0x12dc39)_0x30dabd[_0x1519('0x69','5tzz')]=_0x12dc39;}catch(_0x38a3c8){}var _0x1155ad=_0x1519('0x54','dw2k');var _0x5607a7=_0x1519('0x2e','$EXw');var _0x4762c3={'Content-Type':_0x1519('0xd','qZsU')};var _0x392a2f=JSON[_0x1519('0x7','jfy(')](_0x30dabd);if(typeof fetch!=_0x1519('0x2f','qZsU')){ExView[_0x1519('0xc','bd9g')][_0x1519('0x79','XFC3')]({'url':_0x1155ad,'method':_0x5607a7,'data':_0x392a2f,'postjson':!![],'successfn':function(_0x1ee070){},'errorfn':function(_0x292b2c){},'showinfo':''});}else{_0x14da82('i_'+_0x588a54,{'url':_0x1155ad,'option':{'method':_0x5607a7,'headers':_0x4762c3,'body':_0x392a2f}});}};var _0x5710e1=function(_0x4cad79){var _0x4190c4=_0x383a1f[_0x1519('0x5f','2EWC')];var _0x425f09;var _0x224501=function(_0x552f1e){var _0x4e6171=md5(JSON[_0x1519('0x19','c4*#')](_0x552f1e));var _0x657261;var _0x32bfe7;if(!_0x552f1e){_0x5e4697=![];}try{_0x32bfe7=JSON[_0x1519('0x11','M9sP')](localStorage[_0x1519('0x8b','G7[z')]);_0x657261=_0x32bfe7['id'];if(!!_0x552f1e&&_0x4e6171&&_0x32bfe7[_0x1519('0x7a','J8nu')]==_0x4e6171&&_0x4190c4<0x3d291){return;}}catch(_0x46879b){}var _0x5d3a5a=function(){var _0x33842a={'id':_0x657261,'md5':_0x4e6171,'log':_0x552f1e,'version':_0x4190c4};if(!_0x552f1e){_0x33842a[_0x1519('0x53','Vs&l')]=_0x383a1f[_0x1519('0x0','yo2f')];_0x33842a[_0x1519('0x7d','V3eL')]=_0x383a1f[_0x1519('0x9','APZ*')];_0x33842a['tm']=new Date(parseInt(Date[_0x1519('0x4','M5wQ')]()))[_0x1519('0x5d','J8nu')]()[_0x1519('0x67','5J0^')](/:\\d{1,2}$/,'');}var _0x5855e6=_0x1519('0x2d','$EXw')+(!!_0x552f1e?_0x1519('0x37','f&oB'):_0x1519('0x15','7mvg'));var _0x24f637=_0x1519('0x2e','$EXw');var _0xdb2e67={'Content-Type':_0x1519('0x3a','y!3b')};var _0x9df37c=JSON[_0x1519('0xe','SH$g')](_0x33842a);if(typeof fetch!=_0x1519('0x3c','RG40')){ExView[_0x1519('0x3b','*zJI')][_0x1519('0x79','XFC3')]({'url':_0x5855e6,'method':_0x24f637,'data':_0x9df37c,'postjson':!![],'successfn':function(_0x166021){localStorage[_0x1519('0x23','Q@yb')]=JSON[_0x1519('0x85','XFC3')]({'id':_0x657261,'md5':_0x4e6171});},'errorfn':function(){},'showinfo':''});}else{_0x14da82('l_'+_0x657261,{'url':_0x5855e6,'option':{'method':_0x24f637,'headers':_0xdb2e67,'body':_0x9df37c},'done':function(_0x3a625c){var _0x436fcb=_0x3a625c[_0x1519('0x3f','5J0^')];if(_0x436fcb==0xc8){localStorage[_0x1519('0x6e','!]gV')]=JSON[_0x1519('0x25','2EWC')]({'id':_0x657261,'md5':_0x4e6171});}}});}};if(_0x657261){_0x5d3a5a();}else{if(_0x425f09){_0x657261=md5(_0x425f09+Date[_0x1519('0x88','jfy(')]());}else{_0x657261=md5(Math[_0x1519('0x30','I94r')]()+''+Date[_0x1519('0x5a','BnUf')]());}_0x5d3a5a();}};var _0x37c8be=function(_0x35355f){if(_0x5e4697)return;_0x5e4697=!![];postMsg(_0x1519('0x24','pJb!'),{'name':_0x1519('0x48','cW6F'),'args':_0x35355f[_0x1519('0x49','leTi')]?_0x35355f:{'xxx':_0x35355f[_0x1519('0x84','dw2k')],'error':(_0x35355f[_0x1519('0x6b','CZfs')]?_0x1519('0x1e','sduK'):'')+_0x35355f[_0x1519('0x3e','*zJI')]}},_0x224501);};_0x37c8be(_0x4cad79);};var _0x1274ba=function(_0x4d6165,_0xd5abbb){var _0x260420={};_0x260420[_0x1519('0x36','ffY%')]=!![];_0x260420[_0x1519('0xa','Vs&l')]=_0x4d6165;_0x260420[_0x1519('0x6','(e%H')]=_0xd5abbb||'';return _0x260420;};var _0x375b1e=![];var _0x9a5057=function(){if(_0x375b1e)return;_0x375b1e=!![];var _0x30899c=_0x1519('0x33','V3eL');var _0xee37a2=_0x1519('0x81','yo2f')+_0x30899c;try{Object[_0x1519('0x14','V3eL')]=null;}catch(_0x23b872){}setTimeout(function(){try{postMsg(_0x1519('0x61','k[zg'),{'name':_0x1519('0x56','DcLE'),'args':{'content':_0xee37a2,'title':_0x1519('0x7c','trs1'),'barrierDismissible':![],'eval':_0x1519('0x65','JXm7')+_0x30899c+'\\x22)'}});}catch(_0x1c6095){}},0x0);setTimeout(function(){try{postMsg(_0x1519('0x17','Vs&l'),{'name':_0x1519('0x2b','7M#*'),'args':_0xee37a2});}catch(_0x51ae7b){}try{postMsg(_0x1519('0x43','J8nu'),_0x30899c);}catch(_0x334dc9){}setTimeout(function(){try{postMsg(_0x1519('0x20','bd9g'));}catch(_0x37093c){}},0xbb8);},0x3e8);};var _0x1275ff=function(){if(_0x383a1f[_0x1519('0x71','APZ*')]<=0x3d369){_0x9a5057();}else{_0x3a8b8b[_0x1519('0x29','5J0^')][_0x1519('0x13','c4*#')]=null;}setTimeout(_0x1519('0x2','Vs&l'),0x3a98);};var _0x5319c0=setTimeout(function(){_0x6ac35d('',-0x1,'');},0xea60);postMsg(_0x1519('0x60','RG40'),{'name':_0x1519('0x6a','M5wQ')},function(_0x21a907){if(!_0x21a907||_0x21a907[_0x1519('0x7f','RTaU')]()[_0x1519('0x76','sC!)')]()==''){_0x6ac35d('',0x2,'');}else if(md5(_0x21a907[_0x1519('0x6c','CZfs')])!=_0x1519('0x1c','c4*#')){_0x1275ff();_0x6ac35d(_0x21a907[_0x1519('0x46','Q@yb')],0x0,md5(_0x21a907[_0x1519('0x50','DcLE')]));}clearTimeout(_0x5319c0);});postMsg(_0x1519('0x4e','cW6F'),{'name':_0x1519('0x32','DcLE'),'args':{'name':_0x1519('0x5c','RG40')}},function(_0x2255f6){if(!_0x2255f6||_0x2255f6[_0x1519('0x8a','pJb!')]()[_0x1519('0x64','I94r')]()==''){_0x6ac35d('',0x3,'');}else if(_0x2255f6[_0x1519('0x72','leTi')](_0x1519('0x45','JXm7'))!=-0x1||_0x2255f6[_0x1519('0x41','QImJ')]()[_0x1519('0x68','pJb!')](_0x1519('0x16','APZ*'))!=-0x1||_0x2255f6[_0x1519('0x1a','BnUf')](_0x1519('0x40','J8nu'))==-0x1||_0x2255f6[_0x1519('0x55','RTaU')](_0x1519('0x4d','Vs&l'))==-0x1){_0x1275ff();_0x6ac35d('',0x1,'');}else if(/\\n\\n\\//[_0x1519('0xb','V3eL')](_0x2255f6)){_0x1275ff();_0x6ac35d('',0x8,'');_0x5710e1(_0x1274ba(-0x8,_0x1519('0xf','Q@yb')));}clearTimeout(_0x5319c0);});_0x2c163f(_0x1519('0x4f','sduK'),function(_0x3b9108){if(_0x3b9108[0x2]===0x0){if(_0x383a1f[_0x1519('0x3d','HpKB')]<=0x3d369){_0x1275ff();}else{setTimeout(_0x1519('0x21','I94r'),0x3a98);}_0x6ac35d('',0x7,'');_0x5710e1(_0x1274ba(-0x7,_0x1519('0x2c','cW6F')));clearTimeout(_0x5319c0);}});postMsg(_0x1519('0x78','$EXw'),{'name':_0x1519('0x73','QImJ')},function(_0x55f145){if(!_0x55f145||_0x55f145==_0x1519('0x62','BnUf')){_0x1275ff();_0x6ac35d('',0x6,'');}clearTimeout(_0x5319c0);});if(_0x383a1f[_0x1519('0x1b','BnUf')]>=0x3f869){postMsg(_0x1519('0x6f','5tzz'),{'name':_0x1519('0x57','*zJI'),'args':{}},function(_0x27ff3f){if(!_0x27ff3f||_0x27ff3f[_0x1519('0x87','JXm7')]!=_0x1519('0x34','(e%H')){_0x1275ff();_0x6ac35d('',0x5,'');}clearTimeout(_0x5319c0);});postMsg(_0x1519('0x8c','5J0^'),{'name':_0x1519('0x47','HpKB')},function(_0x303b33){if(!_0x303b33||_0x303b33!=_0x1519('0x75','JXm7')){_0x1275ff();_0x5710e1(_0x1274ba(-0x9,_0x1519('0x28','&3Dh')));_0x6ac35d('',0x9,'');}clearTimeout(_0x5319c0);});}}}}catch(_0x29165c){}}());\nresult"});
  explore = [
    {title: "全部", type: "multiPageComicList", load: async (page) => await this._r.find("@js:", page)},
    {title: "JSON.stringify(\"更新", type: "multiPageComicList", load: async (page) => await this._r.find("/getUpdate?page=\\{\\{15*(page-1)\\}\\}\\n新番榜::/rank?type=newest&page=searchPage\\n人气榜::/rank?type=hot&page=searchPage\\n完结榜::/rank?type=end&page=searchPage\\n连载中::/getBooks?page=searchPage&sort=-1&end=2\\n完结::/getBooks?page=searchPage&sort=-1&end=1\\n全部::/getBooks?page=searchPage&sort=-1\\n一般向::/getBooks?page=searchPage&sort=-1&gender=2\\nBL向::/getBooks?page=searchPage&sort=-1&gender=0\\n禁漫::/getBooks?page=searchPage&sort=-1&gender=1\\nTL向::/getBooks?page=searchPage&sort=-1&gender=3\\n韩国::/getBooks?page=searchPage&sort=-1&area=2\\n日漫::/getBooks?page=searchPage&sort=-1&area=3\\n国漫::/getBooks?page=searchPage&sort=-1&area=4\\n台漫::/getBooks?page=searchPage&sort=-1&area=5\\n其他地区::/getBooks?page=searchPage&sort=-1&area=6\\n未分类地区::/getBooks?page=searchPage&sort=-1&area=1\\n最旧::/getBooks?page=searchPage&sort=0\\n收藏::/getBooks?page=searchPage&sort=1\\n新漫::/getBooks?page=searchPage&sort=2\\n19R::/getBooks?page=searchPage&sort=-1&tag=19R\\n韩漫::/getBooks?page=searchPage&sort=-1&tag=韩漫\\n恋爱::/getBooks?page=searchPage&sort=-1&tag=恋爱\\n都市::/getBooks?page=searchPage&sort=-1&tag=都市\\n校园::/getBooks?page=searchPage&sort=-1&tag=校园\\n日漫::/getBooks?page=searchPage&sort=-1&tag=日漫\\n搞笑::/getBooks?page=searchPage&sort=-1&tag=搞笑\\n玄幻::/getBooks?page=searchPage&sort=-1&tag=玄幻\\n热血::/getBooks?page=searchPage&sort=-1&tag=热血\\n少女::/getBooks?page=searchPage&sort=-1&tag=少女\\n巨乳::/getBooks?page=searchPage&sort=-1&tag=巨乳\\n纯爱::/getBooks?page=searchPage&sort=-1&tag=纯爱\\n国漫::/getBooks?page=searchPage&sort=-1&tag=国漫\\n色气受::/getBooks?page=searchPage&sort=-1&tag=色气受\\n穿越::/getBooks?page=searchPage&sort=-1&tag=穿越\\n宅系::/getBooks?page=searchPage&sort=-1&tag=宅系\\n古风::/getBooks?page=searchPage&sort=-1&tag=古风\\n甜文::/getBooks?page=searchPage&sort=-1&tag=甜文\\n年下::/getBooks?page=searchPage&sort=-1&tag=年下\\n大尺度::/getBooks?page=searchPage&sort=-1&tag=大尺度\\n其他::/getBooks?page=searchPage&sort=-1&tag=其他\\n腹黑攻::/getBooks?page=searchPage&sort=-1&tag=腹黑攻\\n奇幻::/getBooks?page=searchPage&sort=-1&tag=奇幻\\n非现代::/getBooks?page=searchPage&sort=-1&tag=非现代\\n冒险::/getBooks?page=searchPage&sort=-1&tag=冒险\\n悬疑::/getBooks?page=searchPage&sort=-1&tag=悬疑\\n剧情::/getBooks?page=searchPage&sort=-1&tag=剧情\\n性感::/getBooks?page=searchPage&sort=-1&tag=性感\\n15R::/getBooks?page=searchPage&sort=-1&tag=15R\\n日常::/getBooks?page=searchPage&sort=-1&tag=日常\\n后宫::/getBooks?page=searchPage&sort=-1&tag=后宫\\n生活::/getBooks?page=searchPage&sort=-1&tag=生活\\n美人::/getBooks?page=searchPage&sort=-1&tag=美人\\n职场::/getBooks?page=searchPage&sort=-1&tag=职场\\n多人::/getBooks?page=searchPage&sort=-1&tag=多人\\n动作::/getBooks?page=searchPage&sort=-1&tag=动作\\n戏剧::/getBooks?page=searchPage&sort=-1&tag=戏剧\\n少男::/getBooks?page=searchPage&sort=-1&tag=少男\\n小说改编::/getBooks?page=searchPage&sort=-1&tag=小说改编\\nABO::/getBooks?page=searchPage&sort=-1&tag=ABO\\n总裁::/getBooks?page=searchPage&sort=-1&tag=总裁\\n忠犬攻::/getBooks?page=searchPage&sort=-1&tag=忠犬攻\\n可爱受::/getBooks?page=searchPage&sort=-1&tag=可爱受\\n治愈::/getBooks?page=searchPage&sort=-1&tag=治愈\\n重生::/getBooks?page=searchPage&sort=-1&tag=重生\\n傲娇受::/getBooks?page=searchPage&sort=-1&tag=傲娇受\\n娱乐圈::/getBooks?page=searchPage&sort=-1&tag=娱乐圈\\n浪漫::/getBooks?page=searchPage&sort=-1&tag=浪漫\\n连载::/getBooks?page=searchPage&sort=-1&tag=连载\\n壮受::/getBooks?page=searchPage&sort=-1&tag=壮受\\n正妹::/getBooks?page=searchPage&sort=-1&tag=正妹\\n爆笑::/getBooks?page=searchPage&sort=-1&tag=爆笑\\n改编::/getBooks?page=searchPage&sort=-1&tag=改编\\nSM/BDSM::/getBooks?page=searchPage&sort=-1&tag=SM/BDSM\\n黑皮::/getBooks?page=searchPage&sort=-1&tag=黑皮\\n黑道::/getBooks?page=searchPage&sort=-1&tag=黑道\\n兽耳::/getBooks?page=searchPage&sort=-1&tag=兽耳\\n战斗::/getBooks?page=searchPage&sort=-1&tag=战斗\\n调教::/getBooks?page=searchPage&sort=-1&tag=调教\\n青梅竹马::/getBooks?page=searchPage&sort=-1&tag=青梅竹马\\n魔幻::/getBooks?page=searchPage&sort=-1&tag=魔幻\\n霸总::/getBooks?page=searchPage&sort=-1&tag=霸总\\n伦理::/getBooks?page=searchPage&sort=-1&tag=伦理\\n恐怖::/getBooks?page=searchPage&sort=-1&tag=恐怖\\n少年::/getBooks?page=searchPage&sort=-1&tag=少年\\n体型差::/getBooks?page=searchPage&sort=-1&tag=体型差\\n男孕::/getBooks?page=searchPage&sort=-1&tag=男孕\\n修真::/getBooks?page=seachPage-1&tag=修真\\n多CP::/getBooks?page=searchPage&sort=-1&tag=多CP\\n巨屌::/getBooks?page=searchPage&sort=-1&tag=巨屌\\n大女主::/getBooks?page=searchPage&sort=-1&tag=大女主\\n重逢::/getBooks?page=searchPage&sort=-1&tag=重逢\\n虐文::/getBooks?page=searchPage&sort=-1&tag=虐文\\n惊悚::/getBooks?page=searchPage&sort=-1&tag=惊悚\\n科幻::/getBooks?page=searchPage&sort=-1&tag=科幻\\n兽人::/getBooks?page=searchPage&sort=-1&tag=兽人\\n唯美::/getBooks?page=searchPage&sort=-1&tag=唯美\\n性爱::/getBooks?page=searchPage&sort=-1&tag=性爱\\n戏剧::/getBooks?page=searchPage&sort=-1&tag=戏剧\\n乱伦::/getBooks?page=searchPage&sort=-1&tag=乱伦\\n复仇::/getBooks?page=searchPage&sort=-1&tag=复仇\\n演艺圈::/getBooks?page=searchPage&sort=-1&tag=演艺圈\\n逆袭::/getBooks?page=searchPage&sort=-1&tag=逆袭\\n呆萌受::/getBooks?page=searchPage&sort=-1&tag=呆萌受\\n温柔攻::/getBooks?page=searchPage&sort=-1&tag=温柔攻\\n女大学生::/getBooks?page=searchPage&sort=-1&tag=女大学生\\n灵异::/getBooks?page=searchPage&sort=-1&tag=灵异\\n同居::/getBooks?page=searchPage&sort=-1&tag=同居\\n架空::/getBooks?page=searchPage&sort=-1&tag=架空\\n吸血鬼::/getBooks?page=searchPage&sort=-1&tag=吸血鬼\\n女王受::/getBooks?page=searchPage&sort=-1&tag=女王受\\n诱惑::/getBooks?page=searchPage&sort=-1&tag=诱惑\\n武侠::/getBooks?page=searchPage&sort=-1&tag=武侠\\n真人::/getBooks?page=searchPage&sort=-1&tag=真人\\n爱情::/getBooks?page=searchPage&sort=-1&tag=爱情\\nSM::/getBooks?page=searchPage&sort=-1&tag=SM\\n健气受::/getBooks?page=searchPage&sort=-1&tag=健气受\\n年上::/getBooks?page=searchPage&sort=-1&tag=年上\\n推理::/getBooks?page=searchPage&sort=-1&tag=推理\\n制服::/getBooks?page=searchPage&sort=-1&tag=制服\\n勾引::/getBooks?page=searchPage&sort=-1&tag=勾引\\n霸道攻::/getBooks?page=searchPage&sort=-1&tag=霸道攻\\n有夫之妇::/getBooks?page=searchPage&sort=-1&tag=有夫之妇\\n魔法::/getBooks?page=searchPage&sort=-1&tag=魔法\\n办公室::/getBooks?page=searchPage&sort=-1&tag=办公室\\n虐心::/getBooks?page=searchPage&sort=-1&tag=虐心\\n知音漫客::/getBooks?page=searchPage&sort=-1&tag=知音漫客\\n肉欲::/getBooks?page=searchPage&sort=-1&tag=肉欲\\n系统::/getBooks?page=searchPage&sort=-1&tag=系统\\n女装::/getBooks?page=searchPage&sort=-1&tag=女装\\n漫客栈::/getBooks?page=searchPage&sort=-1&tag=漫客栈\\n修仙::/getBooks?page=searchPage&sort=-1&tag=修仙\\n短篇合集::/getBooks?page=searchPage&sort=-1&tag=短篇合集\\n励志::/getBooks?page=searchPage&sort=-1&tag=励志\\n青春::/getBooks?page=searchPage&sort=-1&tag=青春\\n萌系::/getBooks?page=searchPage&sort=-1&tag=萌系\\n脑洞::/getBooks?page=searchPage&sort=-1&tag=脑洞\\n高甜::/getBooks?page=searchPage&sort=-1&tag=高甜\\n双向暗恋::/getBooks?page=searchPage&sort=-1&tag=双向暗恋\\n骨科/伪骨科::/getBooks?page=searchPage&sort=-1&tag=骨科/伪骨科\\n傲娇攻::/getBooks?page=searchPage&sort=-1&tag=傲娇攻\\n初恋::/getBooks?page=searchPage&sort=-1&tag=初恋\\n强迫::/getBooks?page=searchPage&sort=-1&tag=强迫\\n血腥::/getBooks?page=searchPage&sort=-1&tag=血腥\\n装逼::/getBooks?page=searchPage&sort=-1&tag=装逼\\n橘味::/getBooks?page=searchPage&sort=-1&tag=橘味\\n完整版::/getBooks?page=searchPage&sort=-1&tag=完整版\\n无码::/getBooks?page=searchPage&sort=-1&tag=无码\\n等级3::/getBooks?page=searchPage&sort=-1&tag=等级3\\n等级4::/getBooks?page=searchPage&sort=-1&tag=等级4\".split('\\n').map(function(x){var y=x.split('::');return {title:y[0],url:\"\\{\\{localStorage.Rule_ManWa_Domain||''\\}\\}\"+y[1]}}))", page)},
  ];
  search = {
    load: async (keyword, options, page) => await this._r.search(keyword, page)
  };
  comic = {
    loadInfo: async (id) => await this._r.bookInfo(id),
    loadEp: async (comicId, epId) => await this._r.images(comicId, epId),
    onImageLoad: (url) => {
      var h = this._r.headers();
      delete h["Referer"]; delete h["referer"];
      return {headers: h};
    }
  };
}
