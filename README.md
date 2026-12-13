# NKC — New Kachchh Carrier website

Transport business at Narol, Ahmedabad: full-load goods delivery and trucks on lease across Gujarat and Kachchh.
Sister concern: Jadhani Roadlines.

Two versions of the site, both static HTML/CSS/JS with no build step:

| Folder | Version |
|---|---|
| [`site/`](site/) | Classic site: black and highway-yellow, home page plus contact page |
| [`site-future/`](site-future/) | Futuristic site: animated highway hero, 3D route map, dark and light themes |

## Run locally

```
cd site            # or: cd site-future
python -m http.server 5500
```

Then open http://localhost:5500.

## Still to add from the client

- Certificate scans, GSTIN and Udyam numbers
- Photos, and the pioneer's name and story
- Absolute `og:image` URL once a domain is live
