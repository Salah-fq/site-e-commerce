# E-Shop

A small online store front end in plain HTML, CSS and JavaScript, with no framework and no build step.

**[Try the live demo](https://salah-fq.github.io/site-e-commerce/)**

![E-Shop home page with the menu, the category list and the first products](docs/screenshot.png)

## What it does

- Loads 194 demo products in 24 categories from the [DummyJSON](https://dummyjson.com) API
- Browses products by category and searches titles and descriptions
- Keeps a cart with quantities, line totals and a total, saved in the browser with `localStorage`
- Gives each page its own address (`#/products`, `#/category/laptops`, `#/cart`), so the Back button works
- Adapts to phone screens

This is a demo: the catalogue is sample data and there is no checkout or payment.

## Run it

```bash
git clone https://github.com/Salah-fq/site-e-commerce.git
cd site-e-commerce
python -m http.server 8000
```

Then open <http://localhost:8000>. An internet connection is needed to load the products.

## Files

| File | Role |
|---|---|
| `index.html` | Page structure |
| `styles/style.css` | Layout, cards, cart and phone version |
| `scripts/script.js` | API calls, navigation, search and cart |

## En français

Interface de boutique en ligne en HTML, CSS et JavaScript, sans framework : catalogue par catégorie, recherche et panier conservé dans le navigateur. Le catalogue est un jeu de données de démonstration et il n'y a pas de paiement. [Essayer le site](https://salah-fq.github.io/site-e-commerce/).
