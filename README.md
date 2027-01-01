# Ican website

Astro, GSAP and Lenis. Built from the Figma page "Front-end Design".

    npm install
    npm run dev      # local site
    npm run check    # types
    npm run build    # static files in dist/

## Where things are

- `src/data/products.ts`: products and displays. Set `specSheet` to a file in `public/documents/` and the "Spec sheet" links become downloads. The two `FEATURED_` ids at the end choose the products shown in the menu panels.
- `src/data/site.ts`: menu, contact details and the service options in the form.
- `src/data/projects.ts`, `src/data/faq.ts`: projects and questions.
- `src/scripts/`: one file for each interaction (preloader, header, footer, scroll, filters, faq, contact).
- `src/assets/svg/`: line drawings, placed inline so that they can be animated.

## Before launch

- The contact form has no mail service yet: it opens the visitor's email app. See the end of `src/scripts/contact.ts`.
- Search engines are kept out by the `noindex` tag in `src/layouts/Base.astro`. Remove it at launch.
