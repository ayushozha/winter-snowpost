# Snowpost

A friend receiving cancer care or a caregiver might appreciate a very particular offer, such as someone clearing the front walk or returning library books in winter. Snowpost lets you put that offer on a quiet card without asking the recipient to organize a response.

[Make a card](https://winterlabs.srv1165436.hstgr.cloud/snowpost/) · [Watch the demo](https://winterlabs.srv1165436.hstgr.cloud/snowpost/watch.html) · [Read the film description](TRANSCRIPT.md) · [CodeTheCure Winter Hackathon](https://codethecure-winter-hackathon.devpost.com/)

## A first card

Choose the red cardinal and **Clear a path**. Try “Should I clear your front walk on Friday?” alongside the extra no-reply line. A small writing prompt notices that a question might ask for a response. You can turn off the line or write your own offer. Every word remains your choice.

Try another offer and switch back. Your draft is still here. Choose the cabin, add a first name, then open **Larger view** to inspect the final card and save a separate reading-friendly text description. Save as image produces an 1800 by 1200 pixel PNG. Print card sets a six by four inch area on the printed sheet. Select actual size or 100% and use paper wide enough for the card plus printer margins. Results can vary by browser and printer.

## How it works

The editor holds separate drafts for four offers and one blank card. All state lives in this tab's memory. It does not store user data, request a recipient address, upload a card or send a message. A reload drops all drafts. Keep personal information out of the card unless you intend its recipient to see it. The tool provides no clinical guidance.

- [card.mjs](card.mjs) builds both versions from one message. A short rule checks questions and a few common reply phrases. It is an optional cue and can miss or misunderstand intent.
- [print.mjs](print.mjs) measures glyphs in the browser. A dynamic program balances line widths while keeping ordinary words together. It splits a long token at grapheme boundaries where supported, tries progressively smaller type and blocks export if text still does not fit. The note can hold up to 180 UTF-16 units and the signature up to 32.
- [app.mjs](app.mjs) loads an original three-panel illustration atlas, handles local editing and sends the same canvas to preview, print or export. The separate UTF-8 download includes an illustration description. Fonts and glyph coverage depend on the device. Review both versions before sharing.

## Run and test

Run these commands from the repository root. The app needs only a modern browser and a static HTTP server.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory projects/snowpost
```

Open http://127.0.0.1:8080/. To run the tests, use Node 22 or later and a Python environment with Chromium available to Playwright.

```sh
node --test projects/snowpost/card.test.mjs
npm run build
python -m pip install playwright
python -m playwright install chromium
python test/flows.py snowpost
```

The ten model tests cover draft separation, Unicode, reply consistency, invalid inputs, illustration descriptions and printable line bounds. Desktop and phone-sized browser checks exercise keyboard selection, scene pixels, note edits, both downloaded files, print media dimensions and reset. They do not invoke a physical printer or establish the effect of these cards on recipients.

## Production disclosure

OpenAI Codex developed the concept, implementation, tests, writing and film composition for Ayush Ojha. OpenAI ImageGen produced an editor study, fox mark and original winter illustrations. Motion Studio rendered the film from the working app with original procedural sound effects. See [ASSETS.md](ASSETS.md).
