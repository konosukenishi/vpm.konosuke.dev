# vpm.konosuke.dev

My VRChat Package Manager (VPM) repository, built with [OpenVPM](https://github.com/openvpm/compose).

OpenVPM Compose collects packages from GitHub Releases and resolves their Unity Package Manager (UPM) dependencies. It writes the package ZIPs and VPM index (`index.json`) to `dist/` for deployment alongside the site.

Built with React, TypeScript, Tailwind CSS, and shadcn/ui. Hosted on Cloudflare Workers.

[Visit vpm.konosuke.dev](https://vpm.konosuke.dev)

<p align="center">
  <img src="docs/images/screenshot.png" alt="Screenshot of the Konosuke VPM Listing" width="360" />
</p>

## Development

Use Node.js 26 and the pnpm version specified in `package.json`.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

```bash
pnpm build    # Build for production
pnpm preview  # Preview the production build
```

On pushes to `main`, GitHub Actions builds the site and deploys it alongside the generated repository to Cloudflare Workers.
