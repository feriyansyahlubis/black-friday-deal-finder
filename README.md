# DealHound — Black Friday 2026 Deal Finder

[![Rank](https://make.fun/badge/black-friday-deal-finder-01/feriyansyahlubis/black-friday-deal-finder/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/feriyansyahlubis/black-friday-deal-finder/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)

A static deal finder for Black Friday and Cyber Monday 2026: **54 real deals** from 5 stores (Amazon, Best Buy, Walmart, Target, Dell), each with its product, store, link to the product at its store, sale price, usual price, discount, and when the price was checked — plus an honest verdict on whether it is really a deal.

Every price was found and checked in-session on **27 Nov 2026** from the named store or a deals roundup naming the store and the price (see `research.md` in the build folder for the full source list). Verdicts are applied uniformly: **REAL DEAL** (50%+ off or a documented new low), **Strong** (25–49%), **Modest** (15–24%), **Routine sale** (under 15% — listed, not hyped).

## Features

- Search across all 54 deals; filter by category, store, verdict, and minimum discount
- Sort by biggest discount, biggest saving ($), lowest/highest price, or name
- Top 5 real deals strip, live stats (deal count, real-deal count, total savings, biggest and median discount)
- Detail page per deal with the full verdict, check time, source, and a same-product price comparison across stores
- Cross-store catches, e.g. Beats Studio Pro is $149 at Amazon but **$99 at Walmart**
- Works from static files with no network request, on desktop and on a phone

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library (`vendor/makefun-frontend.ts`).

## License

MIT — see [LICENSE](LICENSE).
