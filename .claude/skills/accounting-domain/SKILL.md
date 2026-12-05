---
name: accounting-domain
description: Moroccan invoicing and VAT domain knowledge for Comptaty V0 — document lifecycle, numbering, VAT rates and regimes, withholding tax, credit notes, payment allocation, expenses, the VAT return and the Simpl-TVA file. Use this whenever working on invoices, quotes, credit notes, expenses, payments, VAT, the bank, or any feature that creates or reads accounting data, even if the user doesn't say "accounting".
---

# Comptaty V0 domain

**V0 is a compliant invoicing product, not a general ledger.** There are no journal entries, no
chart of accounts, no trial balance and no balance sheet in V0 — that engine is V1 (`V1-01`).
If a task seems to need a journal entry, it is out of scope: say so.

The one anchor V0 leaves for V1 is a nullable `cgnc_account` column on `document_line`,
`expense_line`, `party`, `product` and `bank_account`. Populate nothing, just keep the column.

## Core model

- `entity` — one client company file (the *dossier*). Everything below hangs off `entity_id`.
- `party` — a customer or a supplier, identified by **ICE** (15 digits).
- `document` — every sales document: invoice, credit note, quote, purchase order, delivery note,
  pro forma, deposit invoice, balance invoice. One table, a `document_type` enum.
- `document_line` — quantity and unit price at `NUMERIC(15,3)`, amounts at `NUMERIC(15,2)`.
- `expense` / `expense_line` — purchases, with a per-line VAT recovery rate set by the accountant.
- `payment` + allocations — incoming and outgoing money, matched against documents.
- `vat_declaration` — one per period, with every line stored twice (computed and final).

## Document lifecycle

```
draft → validated → sent → partially_paid → paid
                 ↘ overdue          ↘ cancelled (total credit note only)
```

`draft` is the only mutable state. **Validation is the point of no return**: inside one
transaction it assigns the number, freezes `structured_json`, computes the chained hash, and runs
the blocking controls. After that the `document_immutable` trigger rejects every change except
tracking columns.

Quotes, purchase orders, delivery notes and pro forma get their number at creation, may have
legal gaps in the series, and their JSON is regenerable without a hash.

## Numbering

Per `(entity_id, document_type, fiscal_year_id)`, taken under `SELECT … FOR UPDATE` inside the
validation transaction. Format locks at the first validation — `FAC-2026-0148` stays that shape
forever. Invoices, deposit invoices and balance invoices share the `FAC` series; credit notes have
their own `AV` series. The counter resets each fiscal year; a start counter is settable only while
no document has been issued for that year, and only forwards.

## VAT

**Rates are resolved by document date.** Current: **20, 10, 0**. The rates **7 and 14 are
abrogated** — they must stay readable on old documents and on credit notes correcting them, but
must never be selectable on a new one.

**Two regimes**, set per entity, locked once used:
- *Débits* (accrual) — VAT is due on the invoice date.
- *Encaissements* (cash) — VAT is due when the money arrives, which is why a partial payment
  produces a **VAT share per rate**, and why payment allocation feeds the VAT return.

**Prorata** — an entity that cannot deduct all its input VAT carries a percentage, frozen onto
each declaration when it is validated, never read live.

**Calculation order is canonical and non-negotiable**: line amount → line discount → global
discount spread across lines *before* VAT → group by rate → round half-up **once per rate** →
totals. The balance rule must hold at every step: the parts sum to the whole after rounding.

## Other Moroccan specifics

- **Withholding tax (RAS)** — on some services, base HT, proposed from the party record.
- **Stamp duty (droit de timbre)** — informational only in V0. Nothing is calculated.
- **Exemptions** — an exempt line must carry its legal article reference; free text is accepted.
- **Cash payment ceilings** — dated legal constants, never literals in code.
- **Late-payment penalties are out of V0** (Q-17). No screen, no calculation, no column beyond
  `payment.origin` keeping the value `penalty` for later.

## Corrections

A validated document is never edited or deleted. The only correction is a **credit note**:

- Partial (by line, at the original rates) or total. A total credit note on an unpaid invoice
  cancels it — there is no "cancel" button anywhere.
- It may never exceed the remaining creditable amount; the maximum is shown on refusal.
- A credit note on a credit note is refused — the answer is a regularisation invoice.
- On a paid invoice it produces a credit balance, which is either refunded (an outgoing payment)
  or applied to another invoice.
- Same immutability, own `AV` series, own chained hash, original reference printed on the PDF.

## Payments and allocation

Allocation is **oldest invoice first** by default, and always editable by hand. Under the cash
regime each allocation produces a VAT share per rate. On an invoice with withholding tax,
allocating the gross amount is a business error (422) — the net payable settles it. Over-payment
is visible and can be refunded or applied. Dunning is the owner's alone — accountants get 403.

## Expenses

The owner or an employee captures, categorises, attaches the receipt and **transmits**. Only the
**accountant** sets the per-line VAT recovery rate and validates the expense. That split is a
product decision from 10/09/2026, not an accident — never give the owner
`depense.qualifier_tva` by default.

## The VAT return

Computed from documents: output VAT by regime, input VAT aggregated then reduced by the frozen
prorata, plus "non-deductible" and "awaiting payment" blocks, then the settlement chained to the
previous period's carried credit. **Every line is stored twice** — `*_computed` and `*_final`.

The accountant can override any line: the computed value stays visible, a reason is mandatory, the
row is marked `corrected`, and it is logged at high severity. The owner sees the result and the
words "corrected by the accountant", never the boxes.

Cycle: `draft → validated → file_generated → filed → paid`. Validation locks the period's
documents via `locked_by_declaration_id`; reopening cascades to later periods after a confirmation
that names them; `filed` and `paid` never reopen.

## Simpl-TVA

The EDI file lives behind `TaxFileSerializer` in an isolated `simpl` module. **No DGI code appears
anywhere else in the codebase**, ever. UTF-8 with BOM and no prologue, dates `YYYY-MM-DD`, zero-rate
lines excluded, `<prorata>` an integer omitted at 100, ZIP ≤ 1 MB, validated locally against the
XSD plus 12 controls reported all at once. No connection to the DGI, no credentials stored.

## Where the truth lives

This file is a summary. The authority is `spec/` (with `spec/DECISIONS.md` on top): the 22 module sheets for
rules, `32-qui-voit-quoi.md` for who sees what, and `Comptaty_V0.html` for every screen. When they
disagree with this file, they win — and fix this file.
