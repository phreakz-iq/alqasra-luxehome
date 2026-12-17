# Al Qasra

Build a showcase website (no prices, no cart) for "Al Qasra Luxe Home Curtains", a furniture and curtain shop in Dubai China Mart.

Style: warm, classic, minimal luxury. Lots of space, large photos, subtle fade-ins.

Colours: background #FAF6F0, sections #E8DCCB, accent #B7875A, buttons #8A5F3A with white text, text #2B211B.

Fonts: Cormorant Garamond headings, Jost body. Arabic: El Messiri headings, Tajawal body.

Logo for now: text wordmark "AL QASRA" with "Luxe Home & Curtains" below.

Pages: Home, Products, Product detail, About, Gallery, Contact. Mobile first.

Home: hero, category cards, new arrivals, a prominent "Free visit, measurements and fabric samples anywhere in the UAE" section, gallery preview, visit-us section.

Header: navigation, search icon, language switch. Floating WhatsApp button to +971556099314.

Put all products in one file, src/data/products.ts, with: id, name, category, subtype, material, size, images, tags, isNew (names, materials and sizes in English and Arabic).

Categories: Sofa Sets (Indoor, Outdoor), Beds (King, Queen, Single), Curtains, Outdoor Cushions, Sofa Covers. Add 3 demo products each with placeholder photos.

The search icon opens a search bar that matches names and tags in both languages. Add quick buttons: New Arrivals, Sofas, Beds, Curtains, Cushions, Sofa Covers.

Each product page has its own URL, shows photos, name, material and size, says "No delivery service", and has a WhatsApp button with this prefilled message:

"Hi Al Qasra, I really like the [name] ([size]) and want to know more: [page URL]"




About: a shop specialising in curtains, also offering ready-made sofas and beds, with free visits, measurements and fabric samples anywhere in the UAE. Do not invent history or awards.
Gallery: album grid with a lightbox.
Contact: WhatsApp (main), email hmyeahyea258@gmail.com, hours 10am to 10pm, address "Shop 00 (demo), Dubai China Mart", Instagram @alqasraluxe, and a Google map of Dubai China Mart beside a form. The form opens WhatsApp with the details filled in; no backend.
State "No delivery service" here too.
Add a reviews section with entries labelled "Sample review", controlled by a SHOW_REVIEWS flag.





Add full Arabic with right-to-left layout. Keep all interface text in one translations file. Default to English and remember the visitor's choice. Use "القصرة" as the Arabic brand name. Translate the WhatsApp message too. Check every page on mobile in both languages.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://al-qasra.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/2f4f7e08-6510-47e7-a36d-bab3b6d97abf).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
