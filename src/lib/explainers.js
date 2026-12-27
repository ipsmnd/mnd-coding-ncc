/* ============================================================
   ANIMATED EXPLAINERS — original step-through diagrams,
   designed by MND CODE Academy. Rendered by
   src/components/Explainer.jsx.
   Stage is 720 × 380. Left actor column x 20–215, right actor
   column x 505–705, Eve's notebook in the middle below the wire.
   ============================================================ */
import { XC } from "../components/Explainer.jsx";

const L_END = 205, R_END = 515; // where the wire meets the two actors
const pw = (label, lock) => label.length * 7.3 + (lock ? 40 : 26);
/* A packet that travels along the wire: "lr" on the upper lane, "rl" on the lower */
const pk = (id, label, dir, color, lock = false) => {
  const w = pw(label, lock), y = dir === "lr" ? 44 : 92;
  const a = [L_END, y], b = [R_END - w, y];
  const [from, to] = dir === "lr" ? [a, b] : [b, a];
  return { id, t: "packet", label, color, lock, w, x: to[0], y: to[1], from };
};
const notes = (lines, color = XC.bad) => ({ id: "eve", t: "panel", x: 230, y: 190, w: 260, h: 175, title: "EVE ON THE WIRE SEES", color, lines });
const stage = (left, right) => [
  { id: "wire", t: "line", x1: 200, y1: 82, x2: 520, y2: 82, color: XC.muted, op: 0.45 },
  { id: "tap", t: "line", x1: 360, y1: 82, x2: 360, y2: 190, color: XC.bad, op: 0.6, dash: true },
  { id: "L", t: "node", x: 30, y: 40, w: 170, h: 84, ...left },
  { id: "R", t: "node", x: 520, y: 40, w: 170, h: 84, ...right }
];

const HTTPS = {
  id: "how-https-works", title: "How HTTPS Works", level: "Beginner", minutes: 6, icon: "lock", thumb: 6,
  summary: "Watch a TLS 1.3 handshake step by step: why plain HTTP leaks, how two sides agree on a key in public, how the certificate proves the server, and what Eve can still see.",
  lessons: [["web-and-network-security-2027", "The TLS 1.3 handshake"], ["web-and-network-security-2027", "HTTP in plain text: what anyone on the path can see"], ["networking", "HTTP/HTTPS, DNS, DHCP, SSH, SMTP, and ICMP"], ["cybersecurity-roadmap-2027", "HTTP & HTTPS"]],
  base: stage({ icon: "laptop", label: "Browser", sub: "your laptop", color: XC.cyan }, { icon: "server", label: "Bank server", sub: "bank.example", color: XC.purple }),
  steps: [
    { title: "Your data crosses roads you don't own",
      text: "Between your browser and your bank sit a Wi-Fi router, your internet provider and several other networks. Any of them could read or change your traffic. We'll call that onlooker Eve.",
      els: [notes(["(watching the wire…)"])] },
    { title: "Plain HTTP is a postcard",
      text: "Without encryption, every hop on the path can read the request, and even change it. Eve simply copies your password as it goes past.",
      els: [pk("p-http", "POST /login pw=sunflower7", "lr", XC.bad), notes(["POST /login", "pw=sunflower7", "✗ password exposed"])] },
    { title: "ClientHello: “let's talk securely”",
      text: "The browser sends the ciphers it supports and a key share: a public value made from a fresh private number a. The private number never leaves the laptop. In TLS 1.3 this is usually X25519.",
      els: [pk("p-ch", "ClientHello · key share A", "lr", XC.cyan), { id: "ka", t: "key", x: 30, y: 160, label: "a (private)", color: XC.purple },
        notes(["ClientHello", "key share A (public)"])] },
    { title: "ServerHello: the server answers",
      text: "The server picks a cipher and replies with its own key share B, made from its private number b. Again, only the public part crosses the wire.",
      els: [pk("p-sh", "ServerHello · key share B", "rl", XC.purple), { id: "ka", t: "key", x: 30, y: 160, label: "a (private)", color: XC.purple }, { id: "kb", t: "key", x: 520, y: 160, label: "b (private)", color: XC.purple },
        notes(["ClientHello", "key share A (public)", "ServerHello", "key share B (public)"])] },
    { title: "Both sides compute the same key",
      text: "Each side combines its own private number with the other side's public share (a Diffie–Hellman exchange). Both get the same session key. Eve has both public shares, but without a or b she can't work it out.",
      els: [{ id: "ka", t: "key", x: 30, y: 160, label: "a (private)", color: XC.purple }, { id: "kb", t: "key", x: 520, y: 160, label: "b (private)", color: XC.purple },
        { id: "skl", t: "key", x: 30, y: 196, from: [30, 160], label: "session key", color: XC.gold }, { id: "skr", t: "key", x: 520, y: 196, from: [520, 160], label: "session key", color: XC.gold },
        { id: "fl", t: "text", x: 30, y: 245, text: "key = mix(a, B)", mono: true, color: XC.muted, size: 12 }, { id: "fr", t: "text", x: 520, y: 245, text: "key = mix(b, A)", mono: true, color: XC.muted, size: 12 },
        notes(["key share A (public)", "key share B (public)", "✗ can't work out the key"])] },
    { title: "Proving it's really the bank",
      text: "From here on, everything is encrypted. The server sends its certificate, signed by a certificate authority the browser trusts, plus a signature over the handshake made with its private key. An impostor in the middle can't produce either.",
      els: [pk("p-cert", "certificate + signature", "rl", XC.purple, true), { id: "skl", t: "key", x: 30, y: 160, label: "session key", color: XC.gold }, { id: "skr", t: "key", x: 520, y: 160, label: "session key", color: XC.gold },
        { id: "ok-cert", t: "badge", x: 20, y: 200, label: "✓ signed by trusted CA", color: XC.ok }, { id: "ok-sig", t: "badge", x: 20, y: 234, label: "✓ handshake signed", color: XC.ok },
        notes(["key shares A and B", "████████ (encrypted)", "✗ can't read the certificate", "✗ can't fake the signature"])] },
    { title: "Your password, sealed",
      text: "Requests now travel inside authenticated encryption such as AES-GCM. Eve sees only random-looking bytes. If she changes a single bit, the receiver detects it and throws the record away.",
      els: [pk("p-enc", "9f3a 07c1 e4b2 5d88 …", "lr", XC.ok, true), { id: "skl", t: "key", x: 30, y: 160, label: "session key", color: XC.gold }, { id: "skr", t: "key", x: 520, y: 160, label: "session key", color: XC.gold },
        { id: "pt", t: "text", x: 520, y: 210, text: ["decrypts to:", "pw=sunflower7"], mono: true, color: XC.ok, size: 12 },
        notes(["9f3a 07c1 e4b2 5d88 …", "✓ unreadable", "✓ tampering is detected"], XC.ok)] },
    { title: "Recap",
      text: ["TLS 1.3 sets up a secure channel in a single round trip. Fresh keys for every connection give forward secrecy, so stealing the server's private key later doesn't unlock old recordings.",
        "Eve can still see which site you are visiting and roughly how much data flows, but not what you send."],
      els: [{ id: "r1", t: "badge", x: 20, y: 160, label: "1 round trip", color: XC.cyan }, { id: "r2", t: "badge", x: 20, y: 194, label: "forward secrecy", color: XC.gold }, { id: "r3", t: "badge", x: 20, y: 228, label: "server proven", color: XC.ok },
        { id: "r4", t: "badge", x: 520, y: 160, label: "tamper-evident", color: XC.ok },
        notes(["sees: which site (by name)", "sees: how much data", "✓ can't read the content", "✓ can't change it unnoticed"], XC.ok)] }
  ]
};

const DH = {
  id: "diffie-hellman", title: "Diffie–Hellman Key Exchange", level: "Beginner", minutes: 7, icon: "route", thumb: 5,
  summary: "Two people agree on a secret key while an eavesdropper hears every word. Worked through with numbers small enough to check on a calculator.",
  lessons: [["cryptography-essentials-2027", "Diffie–Hellman key exchange"], ["web-and-network-security-2027", "The TLS 1.3 handshake"], ["cybersecurity-roadmap-2027", "Encryption"]],
  base: stage({ icon: "person", label: "Alice", sub: "sender", color: XC.cyan }, { icon: "person", label: "Bob", sub: "receiver", color: XC.purple }),
  steps: [
    { title: "A secret, agreed in public",
      text: "Alice and Bob want a shared secret key, but every message between them passes Eve. They have never met, so they couldn't agree a password in advance. Diffie–Hellman (1976) solves exactly this.",
      els: [notes(["(listening to every word…)"])] },
    { title: "Agree on public numbers",
      text: "First they agree on two public numbers: a prime p = 23 and a base g = 5. It doesn't matter that Eve sees them. Real systems use fixed, published values.",
      els: [pk("p-pg", "p = 23, g = 5", "lr", XC.blue), notes(["p = 23, g = 5"])] },
    { title: "Each picks a private number",
      text: "Alice picks a private number a = 6 and Bob picks b = 15. These are never sent anywhere. In practice they are random numbers around 77 digits long, chosen fresh for every session.",
      els: [{ id: "ka", t: "key", x: 30, y: 160, from: [30, 124], label: "a = 6", color: XC.purple }, { id: "kb", t: "key", x: 520, y: 160, from: [520, 124], label: "b = 15", color: XC.purple },
        { id: "ns-l", t: "text", x: 30, y: 192, text: "never sent", mono: true, color: XC.dim, size: 11 }, { id: "ns-r", t: "text", x: 520, y: 192, text: "never sent", mono: true, color: XC.dim, size: 11 },
        notes(["p = 23, g = 5", "nothing new: a, b stay home"])] },
    { title: "Turn private into public",
      text: "Each raises g to their private number and keeps the remainder after dividing by p (that's “mod”). Going forwards is quick. Going backwards, from 8 back to 6, is the hard part.",
      els: [{ id: "ka", t: "key", x: 30, y: 160, label: "a = 6", color: XC.purple }, { id: "kb", t: "key", x: 520, y: 160, label: "b = 15", color: XC.purple },
        { id: "cl", t: "text", x: 30, y: 205, text: ["A = 5⁶ mod 23", "  = 15625 mod 23", "  = 8"], mono: true, color: XC.cyan, size: 13 },
        { id: "cr", t: "text", x: 520, y: 205, text: ["B = 5¹⁵ mod 23", "  = 30517578125 mod 23", "  = 19"], mono: true, color: XC.cyan, size: 13 },
        notes(["p = 23, g = 5"])] },
    { title: "Swap the public values",
      text: "Alice sends A = 8 and Bob sends B = 19. Eve copies both. She now knows p, g, A and B: everything that crossed the wire.",
      els: [pk("p-A", "A = 8", "lr", XC.cyan), pk("p-B", "B = 19", "rl", XC.purple),
        { id: "ka", t: "key", x: 30, y: 160, label: "a = 6", color: XC.purple }, { id: "kb", t: "key", x: 520, y: 160, label: "b = 15", color: XC.purple },
        { id: "cl", t: "text", x: 30, y: 205, text: ["A = 5⁶ mod 23", "  = 15625 mod 23", "  = 8"], mono: true, color: XC.cyan, size: 13 },
        { id: "cr", t: "text", x: 520, y: 205, text: ["B = 5¹⁵ mod 23", "  = 30517578125 mod 23", "  = 19"], mono: true, color: XC.cyan, size: 13 },
        notes(["p = 23, g = 5", "A = 8", "B = 19"])] },
    { title: "Mix in your own secret",
      text: "Alice raises Bob's 19 to her private 6; Bob raises Alice's 8 to his private 15. Both get 2, because (5⁶)¹⁵ and (5¹⁵)⁶ are the same number. The shared secret never crossed the wire.",
      els: [{ id: "ka", t: "key", x: 30, y: 160, label: "a = 6", color: XC.purple }, { id: "kb", t: "key", x: 520, y: 160, label: "b = 15", color: XC.purple },
        { id: "sl", t: "text", x: 30, y: 205, text: ["s = B⁶ mod 23", "  = 19⁶ mod 23", "  = 2"], mono: true, color: XC.gold, size: 13 },
        { id: "sr", t: "text", x: 520, y: 205, text: ["s = A¹⁵ mod 23", "  = 8¹⁵ mod 23", "  = 2"], mono: true, color: XC.gold, size: 13 },
        { id: "shl", t: "key", x: 30, y: 300, from: [30, 260], label: "secret = 2", color: XC.gold }, { id: "shr", t: "key", x: 520, y: 300, from: [520, 260], label: "secret = 2", color: XC.gold },
        notes(["p = 23, g = 5", "A = 8", "B = 19", "✗ the secret was never sent"])] },
    { title: "Why Eve is stuck",
      text: "To get the secret, Eve must find a from 5ᵃ mod 23 = 8. This is the discrete logarithm problem. With p = 23 she could try every value, but real systems use 2048-bit numbers or the X25519 curve, where no known method on ordinary computers comes close. A large quantum computer could, which is why post-quantum key exchange exists.",
      els: [{ id: "shl", t: "key", x: 30, y: 160, label: "secret = 2", color: XC.gold }, { id: "shr", t: "key", x: 520, y: 160, label: "secret = 2", color: XC.gold },
        { id: "sz", t: "text", x: 30, y: 210, text: ["real p: 617 digits", "a: ~77 random digits"], mono: true, color: XC.muted, size: 12 },
        notes(["p = 23, g = 5, A = 8, B = 19", "✗ needs a: 5ᵃ mod 23 = 8", "✗ discrete log problem", "✗ hopeless at real sizes"])] },
    { title: "Where you use it every day",
      text: ["Every HTTPS connection, Signal message and SSH login starts with a key exchange like this, usually on the X25519 curve.",
        "One catch: Diffie–Hellman alone doesn't prove who is on the other end. Someone in the middle could run two separate exchanges, which is why TLS adds certificates and signatures."],
      els: [{ id: "u1", t: "badge", x: 20, y: 160, label: "HTTPS (TLS 1.3)", color: XC.cyan }, { id: "u2", t: "badge", x: 20, y: 194, label: "Signal, WhatsApp", color: XC.cyan }, { id: "u3", t: "badge", x: 20, y: 228, label: "SSH", color: XC.cyan },
        { id: "w1", t: "badge", x: 520, y: 160, label: "! add identity checks", color: XC.warn },
        notes(["public values only", "✓ secret stays secret", "! not proof of identity"], XC.ok)] }
  ]
};

export const EXPLAINERS = [HTTPS, DH];
export const findExplainer = id => EXPLAINERS.find(x => x.id === id);
export const explainersForLesson = (slug, title) => EXPLAINERS.filter(x => x.lessons.some(([s, t]) => s === slug && t === title));
