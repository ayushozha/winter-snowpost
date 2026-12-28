# Snowpost

Make a winter card offering a friend in cancer care or a caregiver practical help. Export a printable image or an accessible text note entirely in the browser.

[Open Snowpost](https://winterlabs.srv1165436.hstgr.cloud/snowpost/) · [Watch the 64-second film](https://winterlabs.srv1165436.hstgr.cloud/snowpost/watch.html) · [Read the project notes](projects/snowpost/README.md)

[![Snowpost film poster](projects/snowpost/poster.jpg)](https://winterlabs.srv1165436.hstgr.cloud/snowpost/watch.html)

Built for [CodeTheCure Winter Hackathon](https://codethecure-winter-hackathon.devpost.com/). OpenAI Codex developed the project and tests at Ayush Ojha’s request. See the [full credits and limitations](projects/snowpost/README.md) for the methods, data and tools used.

## Run locally

Use Node.js 22 or newer and Python 3.12 from the repository root. The browser build uses Node's built-in modules.

```sh
npm test
npm run build
npm start
```

Open [the local app](http://127.0.0.1:8090/snowpost/). The server binds to loopback. The film streams from Winter Labs.

## Browser checks

In a Python virtual environment, run these commands after the build. The test starts its own server for desktop and mobile checks.

```sh
python -m pip install -r test/requirements.txt
python -m playwright install chromium
python test/flows.py snowpost
```

To test the hosted app and film playback, run `python test/flows.py snowpost --url https://winterlabs.srv1165436.hstgr.cloud --video`.

## Source and film

The [application source](projects/snowpost/) matches the [deployed project snapshot](https://github.com/ayushozha/winter-labs-2026/tree/316669e112c658cf459fb9ca6b36b2ff7d0d93c1/projects/snowpost/) byte for byte. The per-project build and test runner are adapted for this repository.

The [Motion Studio composition](https://github.com/ayushozha/winter-labs-2026/tree/316669e112c658cf459fb9ca6b36b2ff7d0d93c1/motion/snowpost) includes the creative brief and render checks. [Download the MP4](https://winterlabs.srv1165436.hstgr.cloud/films/snowpost.mp4). The film’s SHA-256 digest is `03b41ade8d424b4cb26af0537c389e3b34a0e5e92461c449273aa943016cd94e`.
