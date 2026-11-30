# Adam Menczykowski

convert to webp:

`cwebp -q 95 2026-09-16-hepworth.png -o 2026-09-16-hepworth.webp`


[![Nuxt UI](https://img.shields.io/badge/Made%20with-Nuxt%20UI-00DC82?logo=nuxt&labelColor=020420)](https://ui.nuxt.com)

Use this template to create your own portfolio with [Nuxt UI](https://ui.nuxt.com).

- [Live demo](https://portfolio-template.nuxt.dev/)
- [Documentation](https://ui.nuxt.com/docs/getting-started/installation/nuxt)

<a href="https://portfolio-template.nuxt.dev/" target="_blank">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://ui.nuxt.com/assets/templates/nuxt/portfolio-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="https://ui.nuxt.com/assets/templates/nuxt/portfolio-light.png">
    <img alt="Nuxt Portfolio Template" src="https://ui.nuxt.com/assets/templates/nuxt/portfolio-light.png">
  </picture>
</a>

## Quick Start

```bash [Terminal]
npm create nuxt@latest -- -t ui/portfolio
```

## Deploy your own

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-name=portfolio&repository-url=https%3A%2F%2Fgithub.com%2Fnuxt-ui-templates%2Fportfolio&demo-image=https%3A%2F%2Fui.nuxt.com%2Fassets%2Ftemplates%2Fnuxt%2Fportfolio-dark.png&demo-url=https%3A%2F%2Fportfolio-template.nuxt.dev%2F&demo-title=Nuxt%20Portfolio%20Template&demo-description=A%20sleek%20portfolio%20template%20to%20showcase%20your%20work%2C%20skills%20and%20blog%20powered%20by%20Nuxt%20Content.)

## Setup

Make sure to install the dependencies:

```bash
pnpm install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
pnpm dev
```

## Production

Build the application for production:

```bash
pnpm build
```

Locally preview production build:

```bash
pnpm preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.

## Newsletter signup

The blog signup uses Nuxt server routes, so deploy with `nuxt build` rather than static generation. Set these server environment variables (or copy `.env.example` to `.env` for local development):

- `NUXT_NIGHTMAIL_API_KEY`: a Nightmail key with sending access for the sender domain and workspace-wide Audience & content read/write access.
- `NUXT_NIGHTMAIL_FROM`: a sender address on your verified Nightmail domain.
- `NUXT_NEWSLETTER_SECRET`: generate with `openssl rand -hex 32`. Changing it invalidates outstanding confirmation links.
- `NUXT_NEWSLETTER_ORIGIN`: defaults to `https://adammenczykowski.com`. Set it to `http://localhost:3000` to test locally.

Nightmail deduplicates confirmation emails per address within 15-minute windows. On Cloudflare, configure a per-IP rate limit on `POST /api/newsletter/subscribe` to limit attempts across different addresses.

## Renovate integration

Install [Renovate GitHub app](https://github.com/apps/renovate/installations/select_target) on your repository and you are good to go.
