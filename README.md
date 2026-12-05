# Md. Nafis Hasan Rakib (`>_ NafisPhantomX`) — Cybersecurity & Network Engineering Portfolio

Interactive, zero-build personal portfolio built with semantic HTML5, modern CSS (60-30-10 Ink / Cobalt Blue / Acid Lime tactical palette), Vanilla JavaScript, and custom WebGL2 / Three.js graphics. Designed for fast static hosting (Vercel, Netlify, GitHub Pages, Cloudflare Pages) as well as zero-setup offline preview.

---

## Key Features & Interactive Craft

- **3D Physics-Driven Hanging ID Badge (`lanyard.js` + Three.js)**
  - Real-time Verlet strap simulation with inertia, gravity, breeze oscillation, mouse drag physics, click-to-flip, and timed auto-flip revealing the back QR badge.
  - Progressive WebP texture loading (`lanyard-front.webp` and `lanyard-strap.webp` prioritized on first paint; `lanyard-back.webp` loaded cleanly behind) rendered into GPU-optimized `1600px` textures.
- **WebGL2 Halftone Reveal Portrait (`script.js`)**
  - Dual-texture GLSL shader with a ping-pong framebuffer reveal mask, interactive pointer bursts, and viewport-aware `IntersectionObserver` pausing when scrolled offscreen.
- **Interactive 8-Domain Technical Network Graph (`script.js`)**
  - Clickable and hoverable radial topology hub synchronized with animated telemetry beams, competency bars, and a detail HUD covering Networking & Security, Pentesting, Web App Security, Active Directory, Scripting, Troubleshooting, Linux & Virtualization, and IT Support.
- **WebGL2 Fluid Cursor Glow (`GlowCursor.js`)**
  - Navier-Stokes GPU fluid simulation that automatically sleeps when idle and maps coordinates cleanly across browser zoom levels.
- **Sprite-Cached Starfield Canvas (`script.js`)**
  - Mouse-reactive background starfield using a pre-rendered offscreen glow sprite (zero per-frame gradient allocations) and tab-visibility throttling.
- **Network Engineering Projects & Architecture Modal (`#projects`)**
  - Showcases 5 network engineering labs with live status tracking: **01** Enterprise Hotel Network Infrastructure (`Completed`, interactive topology & IP/VoIP/ACL specification modal), **02** ISP Network Infrastructure `ISP-NET-002` (`In Progress`), **03** Data Center Network Infrastructure (`Planned`), **04** Site-to-Site VPN Infrastructure (`Planned`), and **05** NOC Operations & Network Troubleshooting Lab (`Planned`).
- **Contact Form & Analytics**
  - Integrated with **Web3Forms** + **hCaptcha** client verification and **Vercel Web Analytics** (`/_vercel/insights/script.js`).

---

## Verified Credentials Included (`assets/`)

All resume and certificate PDFs are bundled cleanly inside [`assets/`](./assets):

| Credential | Issuer / Vendor | Year | File |
| :--- | :--- | :---: | :--- |
| MikroTik Certified Network Associate (**MTCNA**) | MikroTik | 2026 | [`assets/Nafis-MTCNA.pdf`](./assets/Nafis-MTCNA.pdf) |
| MikroTik Certified Routing Engineer (**MTCRE**) | MikroTik | 2026 | [`assets/Nafis-MTCRE.pdf`](./assets/Nafis-MTCRE.pdf) |
| MikroTik Certified Security Engineer (**MTCSE**) | MikroTik | 2026 | [`assets/Nafis-MTCSE.pdf`](./assets/Nafis-MTCSE.pdf) |
| IT Support Service Level-4 | NSDA / BTEB | 2026 | [`assets/Certificate L4_Md. Nafis Hasan Rakib.pdf`](./assets/Certificate%20L4_Md.%20Nafis%20Hasan%20Rakib.pdf) |
| IT Support Service Level-3 | NSDA / BTEB | 2026 | [`assets/Certificate L3_Md. Nafis Hasan Rakib.pdf`](./assets/Certificate%20L3_Md.%20Nafis%20Hasan%20Rakib.pdf) |
| Certified Network Security Practitioner (**CNSP**) | SecOps Group | 2025 | [`assets/CNSP.pdf`](./assets/CNSP.pdf) |
| Ethical Hacking for Professionals (**EHP**) | Byte Capsule | 2025 | [`assets/EHP.pdf`](./assets/EHP.pdf) |
| Ethical Hacking Essentials (**EHE**) | Byte Capsule | 2024 | [`assets/EHE.pdf`](./assets/EHE.pdf) |
| Curriculum Vitae / Resume | — | 2026 | [`assets/Resume of Nafis Hasan Rakib.pdf`](./assets/Resume%20of%20Nafis%20Hasan%20Rakib.pdf) |

---

## Project Structure

```text
.
├── index.html                  # Main single-page application
├── style.css                   # Tactical dark UI system, responsive layout, native 95% scale
├── script.js                   # Starfield sprite engine, 8-domain graph, WebGL2 halftone & form logic
├── lanyard.js                  # 3D Three.js physics & progressive texture loader
├── Lanyard.css                 # Lanyard canvas styling
├── GlowCursor.js               # WebGL2 fluid cursor trail simulation
├── GlowCursor.css              # Cursor canvas viewport positioning
├── README.md                   # Project documentation
└── assets/
    ├── three.min.js            # Local Three.js runtime
    ├── lanyard-front.webp      # Compressed 1600×2250 front ID texture
    ├── lanyard-back.webp       # Compressed 1600×2250 QR back texture
    ├── lanyard-strap.webp      # Compressed 2048×512 strap texture
    ├── rakib-halftone.webp     # About section primary portrait (RGBA WebP)
    ├── ronaldo-halftone.webp   # About section halftone reveal portrait (RGBA WebP)
    ├── hotel-topology.webp     # Project 01 Cisco Packet Tracer enterprise topology diagram
    ├── lanyard-textures.js     # Offline file:// WebP fallback bundle (ignored on HTTP/HTTPS)
    ├── halftone-data.js        # Offline file:// WebP fallback bundle (ignored on HTTP/HTTPS)
    └── *.pdf                   # Resume & 8 official certification PDFs
```

---

## Running & Deployment

No build step, bundler, or Node.js runtime is required. The entire project directory is **~6.2 MB**.

### Deploy Directly (Vercel / Netlify / GitHub Pages / Cloudflare Pages)
Upload the repository/folder directly as a static site (root directory `.`, no build command needed):
- Over `http://` and `https://`, the browser skips the offline Base64 JS fallback bundles (`lanyard-textures.js` and `halftone-data.js`) and fetches the optimized binary `.webp` textures directly (~1.98 MB total initial uncompressed transfer).

### Run Locally
Option 1 — Using any local static server (recommended):
```bash
python -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

Option 2 — Offline direct open:
Double-click [`index.html`](./index.html) directly (`file://` protocol). Offline WebP data bundles automatically engage so WebGL textures render without canvas CORS restrictions.

---

## Contact

- **Email:** [pentester.nafishasan@gmail.com](mailto:pentester.nafishasan@gmail.com)
- **GitHub:** [github.com/Nafis-Hasan-Rakib](https://github.com/Nafis-Hasan-Rakib)
- **LinkedIn:** [linkedin.com/in/md-nafis-hasan-rakib](https://www.linkedin.com/in/md-nafis-hasan-rakib/)
- **Facebook:** [facebook.com/NafisPhantomX](https://www.facebook.com/NafisPhantomX/)
