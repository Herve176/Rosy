# Rosy customer storefront

French Angular 22 storefront for Prophétesse Rosy. This repository deploys independently of the admin dashboard and Rust API.

## Local development

Use Node 22.23.5 or a compatible Node release and npm. From the repository root run

```sh
npm ci
npm start
```

Open http://localhost:4200/ecommerce. Both environments use the live catalogue by default. Change `apiUrl` in `src/environments/environment.development.ts` for development or `src/environments/environment.ts` for production. Use the complete HTTPS API root including `/api` with no trailing slash. Angular selects the development file through `angular.json`. These settings are public. Keep credentials and Cloudflare secrets out of both files.

## Customer flows

- `/ecommerce` reads `GET /articles`. Search matches accents interchangeably. Select a product to open `/ecommerce/:id`, which reads `GET /articles/{id}` independently. Retry is available on errors. No sample catalogue is substituted. Public article responses include ordered `images` with `url`, `thumbnail_url`, `is_primary` and `sort_order`.
- Product cards and search results use the primary image thumbnail. Product details provide a responsive gallery, and cart entries retain the primary full-size image. Existing articles with only `image_url` continue to render. Images are public and require no customer sign-in; missing or broken images fall back to the existing decorative placeholder. Images use lazy loading outside the selected detail image and descriptive alternative text.
- Prices arrive as decimal strings. The store displays two decimal places using French separators. The API supplies no currency code. Confirm the store currency before adding a symbol.
- `/panier` stores the guest selection in local storage on this browser. Old sample entries with nonnumeric IDs are discarded. Saved descriptions and prices reflect the selection at the time it was added. WhatsApp opens a draft for price and availability confirmation. No order or payment is submitted.
- `/connexion` uses `POST /login`. The protected `/compte` page reads `GET /users/me`. Sign out with `POST /logout`. Tokens are held in memory and sent only to the configured profile and logout endpoints. Reloading clears local authentication. Sign out before leaving to revoke the token on the server. If logout fails the browser clears its session and reports that revocation could not be confirmed.
- Registration, cart synchronization, orders, payments and administration are outside this client integration. No Cloudflare Access credentials are needed.

## Verification

```sh
npm test -- --watch=false
npm run build
```

The automated HTTP tests use mocks. There is no configured lint target. For a browser check, refresh a product detail URL, add it to the cart, and reload the cart. Visit `/compte` as a guest to check redirection. Use an existing customer account for manual sign-in and logout.

## Vercel

1. Import the storefront repository as its own project. Use the repository root, the Other preset, Node 22.x and npm. The checked-in `vercel.json` selects `npm run build` and `dist/Rosy/browser`.
2. Deploy a preview. The homepage, boutique and cart are prerendered. The product detail and account routes use rewrites to Angular's `index.csr.html`. This static configuration does not run the Express server.
3. Open and refresh `/ecommerce`, `/ecommerce/1` (or another current ID), `/panier`, `/connexion` and `/compte` in the preview. Check that the catalogue request returns JSON. An HTML challenge or redirect from the API needs review at the gateway.
4. After verification, attach `shop.douxtelecom.com` to this project and follow the DNS instructions Vercel displays. Keep the API hostname separate. If the backend later restricts origins, include the production storefront and any permitted development and preview origins.
