# Trader Performance vs Bitcoin Market Sentiment

Analysis of 211,224 Hyperliquid trades matched against the daily Bitcoin
Fear/Greed index, built as a data science assignment.

## What's in this folder

```
project/
├── data/
│   ├── raw/                      original CSV files, untouched
│   │   ├── historical_data.csv
│   │   └── fear_greed_index.csv
│   └── processed/
│       └── merged_trades.csv     cleaned trades joined to daily sentiment
├── notebooks/
│   ├── 01_clean_merge.py         loads, cleans, and merges the two datasets
│   └── 02_analysis.py            answers all 8 exploration questions, saves
│                                  every chart and table
├── outputs/
│   ├── charts/                   11 PNG charts (bar, box, pie, heatmap, line)
│   └── tables/                   10 CSV summary tables, one per question
├── report/
│   └── Trader_Sentiment_Analysis_Report.docx   full written report
└── README.md
```

## How to reproduce this end to end

```bash
pip install pandas numpy matplotlib seaborn --break-system-packages

cd project
python3 notebooks/01_clean_merge.py     # writes data/processed/merged_trades.csv
python3 notebooks/02_analysis.py        # writes outputs/charts/*.png, outputs/tables/*.csv
```

Both scripts print their key numbers to the terminal as they run, so you can
sanity-check them against the report without opening the CSVs.

## Approach

1. **Clean** — parsed the Hyperliquid timestamp string into a real datetime,
   dropped unparseable rows, and reduced each trade to a calendar date.
   Parsed the sentiment file's date column the same way.
2. **Merge** — left-joined trades to sentiment on date. Only 6 of 211,224
   trades (0.003%) had no matching sentiment day and were dropped.
3. **Explore** — answered all eight questions from the brief: average PnL by
   sentiment, win rate by sentiment, position sizing, buy/sell mix, trade
   size distribution, top symbols, top accounts, and loss analysis by
   sentiment and trade size.
4. **Visualize** — bar charts, a stacked bar, a box plot, a heat map, a pie
   chart, and a rolling line chart, all saved as standalone PNGs.
5. **Report** — a plain-language write-up in `report/`, with every chart
   embedded and every figure traceable to a saved table.

## One thing worth flagging up front

The Hyperliquid data extract provided does **not** include an explicit
leverage column, even though the assignment brief refers to one. Rather
than fabricate leverage numbers, this analysis uses average trade size in
USD as a transparent proxy for position aggressiveness, and says so clearly
in the report wherever it's used. If you have access to a version of the
export that includes true leverage/margin data, re-running Section 6 of the
report with that column would sharpen that particular finding.

## Headline findings

- Profitability doesn't split cleanly along Fear vs Greed. Extreme Greed
  and ordinary Fear were the two most profitable sentiments per trade;
  Neutral and Extreme Fear were the weakest.
- Win rate is highest on Extreme Greed (89%) and Fear (87%) days, lowest on
  Extreme Fear (76%).
- Average trade size was largest during Fear ($7,816) and smallest during
  Extreme Greed ($3,112) — the opposite of the usual "greed makes traders
  reckless" assumption, on this dataset.
- HYPE, not BTC, is the most traded symbol (32% vs 12% of trades), which
  makes sense given this is Hyperliquid-native trade flow.
- Losses scale with position size in every sentiment, and that effect is
  steepest for the largest trades placed during Extreme Greed.

Full detail, all charts, and all caveats are in
`report/Trader_Sentiment_Analysis_Report.docx`.
