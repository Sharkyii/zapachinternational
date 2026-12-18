# Zapach International: website

Corporate website of **Zapach International** (Kadi, Gujarat, India): essential oils, spice oleoresins, flavours, fragrances, carrier oils and natural powders.

Live at **https://zapachinternational.com**. It is hosted on Cloudflare Workers (free plan).

Built with Next.js 15 (pages router), Tailwind CSS and [OpenNext for Cloudflare](https://opennext.js.org/cloudflare). No animation library is used: all motion is CSS plus small React components.

## Commands

```bash
npm install
npm run dev        # local development at http://localhost:3000
npm run preview    # build and run the Cloudflare Worker locally
npm run deploy     # build and deploy to Cloudflare (needs `npx wrangler login` once)
```

## Where to change things

| What | File |
| --- | --- |
| Company facts: phones, email, address, hours, certifications, GSTIN/IEC, documents | `src/config/site.ts` |
| Product categories: titles, descriptions, applications, photos | `src/config/categories.ts` |
| **Product catalogue**: names, botanical names, specifications (no prices) | `src/data/catalogue/*.json` |
| Photographs (licence and source of each) | `src/config/photos.ts` and `public/images/photos/` |
| Colours and fonts | `tailwind.config.js` and `src/styles/globals.css` |
| Chat assistant instructions | `src/pages/api/chatbot.ts` (product look-up, incl. Hindi/Gujarati names: `src/lib/productMatch.ts`) |
| Enquiry e-mails | `src/lib/inquiry.ts` |

### Product catalogue

Each category has a JSON file in `src/data/catalogue/`. Each product is one entry:

```json
{ "name": "Peppermint Oil", "botanicalName": "Mentha × piperita", "plantPart": "Leaves",
  "extractionMethod": "Steam distillation", "group": "Mint oils", "popular": true }
```

- `group` sorts products into sections on the category page.
- `popular: true` lists the product under "Most requested".
- Optional fields: `origin`, `casNo`, `appearance`, `standardisation`, `solubility`, `mesh`, `type`, `forms`, `olfactiveFamily`, `applications`.

**Google Sheet (optional).** When `GOOGLE_SHEET_ID` is set in `wrangler.jsonc`, a category whose sheet tab has rows is shown from the sheet instead. Use one tab per category: `Essential_Oils`, `Oleoresins`, `Flavours`, `Fragrances`, `Carrier_Oils`, `Natural_Powders`. Column headers are matched by name, for example Product Name, Botanical Name, CAS No, Group or Popular.

### Photographs

All photographs are free-licence stock images (see `src/config/photos.ts` for the source of each). They are stored in `public/images/photos/` in several widths (`<name>-<width>.webp`), so phones download small files and large screens get sharp ones.

To replace a stock photo with your own, save it under the same name in the same widths, or add a new entry in `photos.ts`.

## Configuration (Cloudflare)

Plain settings live in `wrangler.jsonc` under `vars`:

| Variable | Purpose |
| --- | --- |
| `COMPANY_EMAIL` | Sender address of enquiry e-mails. The domain must be verified in Brevo. |
| `NOTIFY_EMAIL` | Inbox that receives new enquiries |
| `GOOGLE_SHEET_ID` | Optional product sheet |
| `GOOGLE_APPS_SCRIPT_URL` | Optional: saves every enquiry to a "Leads" tab (see `google-apps-script.js`) |
| `GROQ_MODEL` | Optional: overrides the chat assistant's model |

Secrets are never stored in the code. Set them with Wrangler:

```bash
npx wrangler secret put GROQ_API_KEY    # chat assistant (console.groq.com)
npx wrangler secret put BREVO_API_KEY   # enquiry e-mails (app.brevo.com → SMTP & API → API keys)
```

### Enquiry e-mail (Brevo)

1. In Brevo, go to **Senders, Domains & Dedicated IPs → Domains** and add `zapachinternational.com`.
2. Add the DNS records Brevo shows to **Cloudflare → DNS** for the domain:
   - the TXT verification record;
   - the DKIM record;
   - a DMARC record.
3. When the domain shows as authenticated, enquiry e-mails are sent from `COMPANY_EMAIL`.

Every enquiry gets a reference number such as `ZI-261216-A0539D`.

- **To the company:** the full details go to `NOTIFY_EMAIL`. Pressing Reply answers the buyer directly.
- **To the buyer:** a formal confirmation is sent to them.

**Before Brevo is set up.** If neither `BREVO_API_KEY` nor the Google Sheet (`GOOGLE_SHEET_ID` + `GOOGLE_APPS_SCRIPT_URL`) is configured, enquiries cannot be delivered: the form tells the visitor to call, e-mail or WhatsApp instead, and the full enquiry is written to the Worker logs (Cloudflare → Workers → zapachinternational → Logs, search for `LEAD NOT DELIVERED`). With only the sheet configured, enquiries are saved there and the buyer is not told that a confirmation e-mail was sent.
