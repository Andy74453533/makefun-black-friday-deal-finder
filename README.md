# Deal Lantern — Black Friday Deal Finder

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Andy74453533/makefun-black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Andy74453533/makefun-black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A static deal-finder site for Black Friday and Cyber Monday 2026, built for the
[make.fun Black Friday deal finder bounty](https://make.fun/bounty/black-friday-deal-finder-01).

**Deal Lantern** lists 30 real deals the maker found and checked on the morning
of Sat 28 Nov 2026 (the day after Black Friday), across 4 stores — Amazon,
Best Buy, Target and Walmart — and 9 categories. Every deal shows its product,
store, a link to the product at that store, sale price, usual price, discount,
and when and where the price was checked. Each deal also carries an honest
verdict — New low, Strong deal, Good deal or Routine sale — with the evidence
for it, so a shopper can tell a true low from a routine or inflated sale.

## The site

- `app/index.html` — the page shell
- `app/deals.js` — the 30 verified deals (product, store, prices, store link, source, verdict)
- `app/finder.js` — search, filters (category, store, discount), sorting and the deal detail view
- `app/style.css` — the site's own look (dark charcoal, amber highlights)

Search and filters work, in the browser, with no network request: everything
the site shows is in its own files. It works on desktop and on a phone.

## How the deals were checked

Each price was read on 28 Nov 2026, 07:45 WIB, from a deals roundup that
names the store (The Shortcut's Black Friday list, checked Friday afternoon,
and Popular Science's Amazon Black Friday list, updated 24 Nov 2026). The
source is named on every deal, and every card links straight to the product
at its store so the price can be confirmed before buying. Prices change fast
on Black Friday weekend — if a link shows a different price, the deal has
moved on.

## Hand-in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
into the output directory and writes `dossier.json` with the vendored
`vendor/makefun-frontend.ts` library. Run it with:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots in `screenshots/` are real renders of this site in headless
Chromium: the full grid, the TV filter working, a deal detail page, and a
phone-size search.
