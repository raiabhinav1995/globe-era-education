# Globe Era Education

Static website. The pages in the root folder are generated from `src/`, so edit `src/` and rebuild.

## Change something

| What | Where |
| --- | --- |
| Email, WhatsApp, phone, programmes | `site.config.json` |
| Page text, titles and descriptions | `src/pages/` |
| Header and footer | `src/layout.html` |
| Navigation, subject list | top of `build.mjs` |
| Colours and layout | `css/site.css` |

Then run `node build.mjs` (Node 18 or later, nothing to install) and commit everything, including the generated `.html` files.

WhatsApp and phone appear across the site only when they are filled in. Write numbers with the country code.

## Deploy

GitHub Pages serves the root of the `main` branch. Push to `main` and the site updates in one to two minutes.

The site uses the domain globeeraeducation.com. The `CNAME` file tells GitHub Pages this, so do not delete it. To change the domain, edit `CNAME` and `url` in `site.config.json`, then rebuild.

## Enquiry form

No service or account is needed. The form opens the visitor's email app, or WhatsApp, with their details filled in, and the visitor presses send.

Email goes to `email` in `site.config.json`. Fill in `whatsapp` there (with the country code) and "Send on WhatsApp" becomes the main button.

## Add a programme

Add entries to `programmes` in `site.config.json`. A list appears on the Online Programmes page once there is at least one.

    {
      "name": "",
      "level": "Bachelor's Degree | Master's Degree | Doctoral Programme",
      "institution": "",
      "mode": "Fully online | Blended",
      "duration": "",
      "eligibility": "",
      "fees": ""
    }

Everything except `fees` is required.

## Search engines

`node build.mjs` writes `sitemap.xml`, `robots.txt`, canonical addresses and structured data. Each page's search title and description are the first lines of its file in `src/pages/`. Keep titles under about 65 characters and descriptions under about 160.

The site is verified in Google Search Console under globeeraeducation@gmail.com. Do not remove `googleVerification` from `site.config.json`, or access is lost.

## Photographs

From Unsplash, free for commercial use under the Unsplash License.
Photo IDs: HA-0i0E7sq4, M5k978V3qBc, M9gGJqvAMGE, s2uH89aClpE, 8iVmzGhGn5U, klbApl9mxr0, 4ajut4dkbk8, 5EQkyNai6L0.
