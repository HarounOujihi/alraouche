# Delivery article: why the price shows 0 or 8

Article `art-J-Qk_1GvQ5` ("Livraison", `isBillingExtra = true`), tenant `org-al-raouche` / `al-raouche`.

Studio and the gateway read the same database and the same pricing row (`price-ozEheGCuIZ`). They calculate the price differently.

## The pricing row

| Field | Value |
|---|---|
| `salePrice` | 8 |
| `purchasePrice` | 0 |
| `fees` | 0 |
| `profitMargin` | 0 |
| `profitType` | VALUE |

## How each place calculates the price

The SQL function `taxed_price()` (`sawi/studio/sql/pricing.sql`) does not read `salePrice`:

```
(purchasePrice + fees + margin) − active discount, then × (1 + tax)
```

For this row: 0 + 0 + 0 = **0**.

| Where | Price shown before the fix | Why |
|---|---|---|
| Studio, article list (`studio/src/app/api/articles/route.ts`, lines 149–187) | **8** | When the SQL result is 0, it falls back to `salePrice` |
| Gateway field `taxedPrice` (GraphQL) | **0** | SQL result only, no fallback |
| `placeOrder` (`gateway/api/plugins/order.ts`, lines 388–400) | **0** | Charges the SQL result: the order is saved with delivery at 0 |
| Website | **0** | Shows what `placeOrder` will charge |
| Vea Cerrera site | 8 | Its "Delivery fees" article has `profitMargin` 8 (checked on 28 December 2026) |

The dishes don't have this problem because each margin equals the sale price (e.g. Sandwich Raoucha: `profitMargin` 17.5, `salePrice` 17.5). The SQL already gives the right price, so Studio never needs its fallback.

## Fix

In Studio, on the delivery article's pricing, set the margin (`profitMargin`) to **8** with type **VALUE**. Or create a new pricing row the same way the dishes were entered.

After that, every view shows 8: Studio, the gateway, `placeOrder` and the website (within 5 minutes, the site's cache delay).

## Check on production

Send this to `https://sawi-gateway.soldx.tn/graphql` with the header `scope: org-al-raouche:al-raouche`:

```graphql
{
  articles(filter: { id: { equalTo: "art-J-Qk_1GvQ5" } }) {
    nodes {
      designation
      taxedPrice
      pricingsByIdArticle {
        nodes { salePrice purchasePrice fees profitMargin profitType }
      }
    }
  }
}
```

- **Before the fix (28 December 2026):** `taxedPrice: "0.000"`, with `salePrice: 8, profitMargin: 0`.
- **After the fix:** `taxedPrice: "8.000"`.

**Status:** fixed on 28 December 2026 at 13:07 UTC (`profitMargin` set to 8). The gateway now returns `taxedPrice: "8.000"`.
