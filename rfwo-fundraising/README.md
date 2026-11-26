# RFWO Fundraisers (prototype)

A GoFundMe-style fundraising site for the Raah-e-Falah Welfare Organization (rfwo.org), built to match RFWO's existing colors, logo and tone. It is a static, dependency-free prototype: open it in a browser, no build step.

## Run it

```sh
cd rfwo-fundraising
python3 -m http.server 8080     # or: npx serve .
```

Open http://localhost:8080. (Opening `index.html` directly also works.)

## What it does

| Page | Route | Purpose |
| --- | --- | --- |
| Home | `#/` | Hero, impact numbers, open fundraisers, how it works |
| Fundraisers | `#/campaigns` | Search and filter by category |
| Fundraiser page | `#/campaign/:id` | Story, progress, recent donors, updates, donate form, share |
| Donation | `#/pledge/:ref` | Reference code, Easypaisa details, WhatsApp/email receipt links |
| Start a fundraiser | `#/start` | Submit a fundraiser for RFWO review |
| Impact | `#/impact` | RFWO's seven completed initiatives with real figures |
| How it works | `#/how` | Donation, confirmation and reporting flow |
| Treasurer | `#/admin` | Confirm or reject receipts, approve fundraisers, post updates |

## How donations work (matches RFWO today)

RFWO takes donations by direct Easypaisa transfer, with no online payment. The prototype keeps that model and adds the accountability GoFundMe provides:

1. A donor chooses an amount and gets a reference code (`RFWO-XXXX00`).
2. They send the Easypaisa transfer and share the receipt on WhatsApp or email.
3. The treasurer confirms the receipt. **Only confirmed donations count toward the raised total.**
4. New fundraisers start as "In review" and cannot take donations until approved.

## Honest data

* The seven completed initiatives and their figures come from rfwo.org and are real.
* The four open fundraisers, their targets and their donors are **Sample** data, labelled as such on every card and page. RFWO has not published per-item costs or an active campaign, so no real targets were invented. Reset or replace them in the treasurer view or in `js/store.js`.
* Settings (payment number, WhatsApp, email, categories, completed initiatives) live in `js/config.js`.

## Prototype limits

* Data is stored in the browser (`localStorage`). Different visitors do not see each other's donations or fundraisers.
* No login. The treasurer page is open to anyone. Put real authentication in front of it before launch.
* No online payments, card details or personal data collection beyond a name and optional message.

## Path to production

Replace `js/store.js` with an API. A suggested minimum, following the research blueprint:

* Backend with Postgres tables for campaigns, pledges, updates, and an append-only ledger for confirmed donations.
* Treasurer and organiser authentication, plus audit logs of confirmations.
* Receipt image upload and storage, with a reference-matching workflow.
* Optional later: a local payment gateway or card processor, after confirming eligibility and charity/regulatory requirements in Pakistan.
