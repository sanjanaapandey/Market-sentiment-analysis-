# Trader Performance vs Bitcoin Market Sentiment

Analysis of Hyperliquid trade data merged with the daily Bitcoin Fear/Greed
index.

## Folder structure

```
project/
├── README.md
├── data/
│   ├── raw/
│   │   ├── historical_data.csv
│   │   └── fear_greed_index.csv
│   └── processed/
│       └── merged_trades.csv
├── notebooks/
│   ├── 01_clean_merge.py
│   └── 02_analysis.py
├── outputs/
│   ├── charts/        (11 PNGs)
│   └── tables/         (10 CSVs)
└── report/
    └── Trader_Sentiment_Analysis_Report.docx
```

## Run it

```
pip install pandas numpy matplotlib seaborn --break-system-packages

python3 notebooks/01_clean_merge.py
python3 notebooks/02_analysis.py
```

First script cleans and merges the data. Second script generates all charts
and tables in `outputs/`.

## Note on leverage

The raw data has no leverage column, despite the brief mentioning one.
Average trade size (USD) is used as a proxy instead, labeled clearly
wherever it appears.

## Key findings

- Fear days were more profitable per trade on average than Greed days.
  Extreme Greed and Fear had the best average PnL; Neutral and Extreme
  Fear were the weakest.
- Win rate: Extreme Greed 89%, Extreme Fear 76%, others in between.
- Traders sized up the most during Fear, not Greed.
- HYPE was the most traded symbol (32%), not BTC (12%).
- Losses scale with trade size in every sentiment, most sharply during
  Extreme Greed.

## Caveats

- No true leverage data, trade size used as a proxy.
- Single-exchange (Hyperliquid) data, may not generalize elsewhere.
- Top-trader ranking by total PnL favors high-volume accounts; a
  risk-adjusted ranking would be fairer.
