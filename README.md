# Trader Performance vs Bitcoin Market Sentiment

This project looks at whether Bitcoin market sentiment (Fear/Greed) has any real
relationship with how traders perform on Hyperliquid. I merged trade-level data
with the daily Fear/Greed index and worked through the questions laid out in the
assignment brief.

## Files

- `data/raw/historical_data.csv` - original Hyperliquid trade data, untouched
- `data/raw/fear_greed_index.csv` - original daily sentiment index, untouched
- `data/processed/merged_trades.csv` - cleaned trades joined with sentiment
- `notebooks/01_clean_merge.py` - cleans both datasets and merges them
- `notebooks/02_analysis.py` - runs the full analysis, saves every chart and table
- `outputs/charts/` - 11 PNG charts
- `outputs/tables/` - 10 CSV tables, one per question
- `report/Trader_Sentiment_Analysis_Report.docx` - the written report

## Running it

```
pip install pandas numpy matplotlib seaborn --break-system-packages

python3 notebooks/01_clean_merge.py
python3 notebooks/02_analysis.py
```

The first script writes `data/processed/merged_trades.csv`. The second reads
that file and generates everything in `outputs/`. Both print their numbers to
the terminal as they go, so you can check the output against the report
without opening any CSVs.

## What I did

Started with 211,224 trades and a Fear/Greed index going back to 2018. The
trade timestamps were in a string format (`Timestamp IST`), so I parsed them
into proper datetimes and reduced each one to a calendar date. That date is
what I joined against the sentiment file. Only 6 trades out of the full set
didn't have a matching sentiment date and got dropped - basically nothing.

One thing I want to flag directly: the brief mentions a leverage column, but
the actual data I was given doesn't have one. I didn't want to fake numbers
for something that isn't there, so wherever leverage comes up I used average
trade size in USD instead, and labeled it clearly as a proxy rather than
pretending it's the same thing. If a version of this export with real
leverage data exists, that section is the one worth rerunning.

## What came out of it

A few things surprised me and didn't match what I expected going in:

Fear days were actually more profitable per trade on average than plain
Greed days. It's really the extremes on both ends - Extreme Greed and Fear -
that had the best average PnL, not a clean "Greed is good" pattern. Neutral
and Extreme Fear were the weakest.

Win rate followed a slightly different order than profit did. Extreme Greed
had the highest win rate at around 89%, Extreme Fear the lowest at around
76%. But Fear and Greed had similar win rates to each other despite very
different average PnL, which tells me trade size and outcome size matter
more here than how often people were right.

Position sizing went the opposite way from what I assumed. Traders were
sizing up the most during Fear, not Greed. Average trade size during
Extreme Greed was actually the smallest of any sentiment. I'd guess this is
partly a handful of high-volume accounts skewing the Fear-day average
upward, which is the kind of thing worth digging into further with more
time.

HYPE was the most traded symbol by a wide margin, not BTC. Makes sense once
you remember this is Hyperliquid's own trade data - people are trading the
platform's native token a lot. BTC still came in third behind an unlabeled
symbol in the data.

Losses scale with trade size no matter what the sentiment is, and that
effect gets more extreme during Extreme Greed specifically - the biggest
positions placed during euphoric markets carry the biggest downside as well
as the biggest upside.

## Caveats

No leverage/margin field in the raw data, so the trade-size proxy used in
place of it is directional, not exact.

This is single-exchange data. HYPE's dominance in the trade counts is a
sign this reflects Hyperliquid-specific behavior, not the broader crypto
market, so I'd be careful generalizing these findings elsewhere.

Ranking accounts by total PnL favors accounts that simply traded a lot. A
risk-adjusted ranking (PnL relative to position size or capital used) would
be a fairer way to identify who's actually good at this versus who just
traded the most, and is the first thing I'd add with more time.
