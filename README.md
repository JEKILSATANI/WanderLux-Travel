# WanderLux Travel Agency Website

## 1. Project Overview

**WanderLux** is an academic demonstration of a responsive, multi-page travel agency presence built with vanilla **HTML5**, **CSS3**, and **JavaScript (ES6+)**. Branding aligns with an **Australian** context (**Melbourne** HQ on Collins Street), **AEST** business-hours copy, AUD calculator output, and destination themes relevant to Aussie travellers (**Sydney, Melbourne, Gold Coast, Bali**, plus other domestic options). No build tools are required—the site opens locally or deploys statically to **Netlify** / **GitHub Pages**.

## 2. Features Implemented

- **Responsive layout** (Flexbox / Grid), sticky navigation & expanded **footer Contact** band on every page.
- **Hero carousel**, **trip calculator** with **AUD** formatting (`en-AU`), validated **appointment** and **contact** forms.
- **Google Map** embed centred on **456 Collins Street, Melbourne VIC 3000, Australia**.
- **EmailJS** integration for both **contact** and **appointment** forms (public key only in source — **never** a Gmail password).
- Travel photography via **Unsplash**; **`images/`** holds only **`favicon.svg`** (referenced site-wide).

## 3. Pages Description

| File | Purpose |
|------|---------|
| **index.html** | Hero carousel, Australia-based positioning, featured Sydney/Melbourne/Bali/Gold Coast-style cards, testimonials, CTAs. |
| **services.html** | Services grid pitched to Australians (domestic + Bali routing). |
| **calculator.html** | AUD trip estimator keyed to Aussie / Bali destinations. |
| **appointment.html** | Appointment request form with EmailJS wiring plus inline Melbourne HQ contact echoes. |
| **about.html** | Mission / vision with Melbourne-founded narrative. |
| **contact.html** | Full mandated address, phone, email, hours, map, EmailJS-ready form (**Name, Email, Phone, Message**). |

## 4. Technologies Used

Semantic HTML (`lang="en-AU"` on pages), **`css/styles.css`**, **`js/main.js`**, **`js/calculator.js`**, AOS CDN, EmailJS Browser SDK v4, Google Fonts, Unsplash image URLs.

## 5. Trip Cost Calculator Logic

Implementations lives in **`js/calculator.js`**; **`js/main.js`** exposes `WanderLux.currency` as **`Intl.NumberFormat("en-AU", { currency: "AUD" })`**.

1. Lookup **daily base AUD** per traveller for the selected destination bundle.
2. Multiply by **days × traveller count**.
3. Apply **Budget ×1**, **Standard ×1.38**, **Luxury ×1.88**.
4. Output human-readable totals and multiplier trace (`indicative AUD` caveat).

Illustrative example:

> Melbourne base **$235** / day / traveller × 2 travellers × 5 days × 1.38 (Standard) ≈ **$3,243** indicative AUD aggregate (rounded).

## 6. Form Functionality & Email Security

### Appointment form

Validates **name**, **email**, **AU-friendly phone**, **future date**, and **message length**; inline `.field-error` messaging.

### Appointment EmailJS integration

Fields: **`from_name`**, **`reply_to`**, **`phone`**, **`date`**, **`message`**, plus hidden **`to_name`**.

- **Validated** client-side before `emailjs.sendForm`.
- Populate `window.WanderLuxEmailJS` in **`appointment.html`** with **`publicKey`**, **`serviceId`**, **`templateId`** from the EmailJS dashboard.
- **Critically:** connect **Gmail (or SMTP) inside EmailJS** using the dashboard OAuth / service configuration. **Never** embed Gmail passwords anywhere in HTML, JavaScript, or Git — static sites cannot keep secrets anyway. If credentials were pasted into a chatbot or commit by mistake, **rotate the Gmail password** and regenerate keys.

EmailJS template body should reference placeholders such as **`{{from_name}}`**, **`{{reply_to}}`**, **`{{phone}}`**, **`{{date}}`**, **`{{message}}`**, routing delivery to **`satanijekil2002@gmail.com`** as configured in EmailJS (**not** by hardcoding the password).

### Contact form (EmailJS)

Fields: **`from_name`**, **`reply_to`** (visitor email), **`phone`**, **`message`**.

- **Validated** client-side before `emailjs.sendForm`.
- Populate `window.WanderLuxEmailJS` in **`contact.html`** with **`publicKey`**, **`serviceId`**, **`templateId`** from the EmailJS dashboard.
- **Critically:** connect **Gmail (or SMTP) inside EmailJS** using the dashboard OAuth / service configuration. **Never** embed Gmail passwords anywhere in HTML, JavaScript, or Git — static sites cannot keep secrets anyway. If credentials were pasted into a chatbot or commit by mistake, **rotate the Gmail password** and regenerate keys.

EmailJS template body should reference placeholders such as **`{{from_name}}`**, **`{{reply_to}}`**, **`{{phone}}`**, **`{{message}}`**, routing delivery to **`satanijekil2002@gmail.com`** as configured in EmailJS (**not** by hardcoding the password).

## 7. Responsive Design Approach

Fluid centred container (`min(1180px, 92vw)`), responsive card grids & nav toggle ≤960px, touch-friendly carousel controls.

## 8. Accessibility Features

Skip link, labelled forms, hero `alt`, focus-visible outlines, polite `aria-live` on transactional messages, prefers-reduced-motion respected for animation duration.

## 9. SEO Implementation

Distinct titles & descriptions per route, heading hierarchy preserved, **`en-AU`** language attribute sitewide.

## 10. Challenges & Solutions (Realistic Narrative)

| Challenge | Mitigation |
|-----------|------------|
| Multi-page shared footer/contact drift | One canonical footer markup pattern copied across templates; Contact column mandates identical copy. |
| Email without backend | EmailJS client send with config flags; degrade to validation-only guidance when IDs unset. |
| Privacy & secrets literacy | Explicit README + HTML comments forbidding plaintext passwords—public keys only. |

## 11. Future Improvements

Optional SSR/static includes for footer partials; optional persisted appointment queue backend; richer `srcset` photography.

## 12. Deployment Instructions

### Structure

```
/css/styles.css
/js/main.js
/js/calculator.js
/images/favicon.svg
*.html
```

### EmailJS Activation

1. Create EmailJS templates + Gmail service linkage in dashboard.
2. Insert IDs into **`contact.html`** and **`appointment.html`** `window.WanderLuxEmailJS` objects.
3. Test send → confirm **`satanijekil2002@gmail.com`** receives mail (check spam initially).

---

**Portfolio note:** WanderLux coursework scenario — pricing remains illustrative education content; fulfil real travel via licensed consultants where required.
