# STUDIO INSIDE OUT

Demo of the studio desk for quotations, projects, materials, and payments. It runs in the browser and can be packaged as a Mac app. Sample data only — no accounts or payments are processed.

```bash
npm install
npm run dev
```

Open the local address Vite prints. The quotation preview can be printed to PDF, and the WhatsApp button shares that PDF to +91 93134 80008.

```bash
npm run dist:mac
```

This builds `release/Studio-Inside-Out-arm64.dmg` on an Apple Silicon Mac.
