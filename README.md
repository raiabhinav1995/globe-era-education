# Globe Era Education

Static website. The pages in the root folder are generated from `src/`, so edit `src/` and rebuild.

## Change something

| What | Where |
| --- | --- |
| Email, WhatsApp, phone, form address, programmes | `site.config.json` |
| Page text, titles and descriptions | `src/pages/` |
| Header and footer | `src/layout.html` |
| Navigation, subject list | top of `build.mjs` |
| Colours and layout | `css/site.css` |

Then run `node build.mjs` (Node 18 or later, nothing to install) and commit everything, including the generated `.html` files.

WhatsApp and phone appear across the site only when they are filled in. Write numbers with the country code.

## Deploy

GitHub Pages serves the root of the `main` branch. Push to `main` and the site updates in one to two minutes.

If the site moves to its own domain, change `url` in `site.config.json` and rebuild.

## Enquiry form

Recommended: Web3Forms (free for 250 enquiries a month).

1. Create a form at https://app.web3forms.com/onboarding/create using the business email.
2. Put the access key from that email in `web3formsKey` in `site.config.json`. The key is meant to be public.
3. Run `node build.mjs`, commit, push, and send a test enquiry from the live site.

With no key set, the form uses FormSubmit, which needs a one-time activation from the inbox and did not respond reliably in testing on 22 December 2026.

If delivery fails, the visitor is told so and offered an email link with their details filled in.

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

## Photographs

From Unsplash, free for commercial use under the Unsplash License.
Photo IDs: HA-0i0E7sq4, M5k978V3qBc, M9gGJqvAMGE, s2uH89aClpE, 8iVmzGhGn5U, klbApl9mxr0, 4ajut4dkbk8, 5EQkyNai6L0.
