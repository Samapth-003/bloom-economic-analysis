# Bloom Economic Analysis

India's inflation, growth, industrial output and policy rate, with history and sources.

It is one of the independent Bloom functions. It works alone, has no dependencies, and runs in any current browser and in Node 22.13 or newer.

## Use it

**In a browser.** Open `index.html` from any web host, including GitHub Pages. It starts with sample or bundled data. Records you add stay in that browser. On a phone, choose "Add to Home Screen" to keep it as an app. After the first visit it also opens without a connection.

**As a service**, when several devices should share the same data:

```sh
npm start
```

This starts a sample workspace at http://127.0.0.1:8309/ and prints a key for this run. For real data, choose a long random key and keep it private:

```sh
MODE=live SERVICE_KEY="paste-32-or-more-characters" npm start
```

Add `BIND=0.0.0.0` to reach it from a phone on the same network, then open `http://<this computer's address>:8309/`. Everyone with the key can read and change the data. Outside your own network, put it behind HTTPS.

**In your own code:**

```js
import { parseBatch } from "./shared/bloom-core.js";
import { record, summarize } from "./src/index.js";

const records = parseBatch(record, rows);
console.log(summarize(records));
```

## What it does

- Keeps one series for each country, indicator, unit and index base. Different bases are never compared.
- Uses the latest revision of each figure and shows the value it replaced.
- Reports a change in a rate in percentage points, and a change in an index in percent.

## Real data

`collect.mjs` reads retail prices (`cpi`), industrial production (`iip`) and GDP growth (`gdp`) from the statistics ministry's free data service, without an account. It saves new figures and revisions. The service gives no release dates, so those figures show when they were first seen. The policy rate and wholesale prices are not covered there and have to be added by hand.

`src/official.json` holds figures read from official releases on 1 January 2027. Each names its release. Some Reserve Bank decisions come from a public list, and the wholesale index from a news report of the official release; both are named too. The page opens with these figures. The service starts with invented sample data, so import `src/official.json` into a live service if you want them there.

Fetch from a public source into a running live service:

```sh
SERVICE_KEY="the same key" node collect.mjs            # lists the sources and their terms
SERVICE_KEY="the same key" node collect.mjs <source> --every 30
```

You can import CSV or JSON on the page. Dates are read day first, a time without a zone is Indian time, and a column such as `revenue (crore)` is converted to rupees.

## Files

| File | Purpose |
|---|---|
| `src/index.js` | The rules. No network, storage or clock |
| `src/page.js` | The page |
| `src/import.js`, `src/kit.js` | File import, saving and forms |
| `src/sample.json` | Invented sample records |
| `shared/` | Common Bloom files. Change them in bloom-infrastructure, not here |
| `server.js` | The optional service |

The service speaks Bloom contract v2: `GET /healthz`, `GET /v2/schema`, `GET /v2/view`, `GET /v2/stream` and `POST /v2/ingest`. Run the tests with `npm test`.

Bloom gives information, not investment advice.
