"""
Step 1: Load, clean and merge the two raw datasets.

Inputs
------
data/raw/historical_data.csv       Hyperliquid trade-level data
data/raw/fear_greed_index.csv      Daily Bitcoin Fear/Greed classification

Output
------
data/processed/merged_trades.csv   One row per trade, tagged with that day's
                                    market sentiment.
"""

import pandas as pd
import numpy as np
from pathlib import Path

RAW = Path(__file__).resolve().parents[1] / "data" / "raw"
PROCESSED = Path(__file__).resolve().parents[1] / "data" / "processed"
PROCESSED.mkdir(parents=True, exist_ok=True)


def load_sentiment():
    fg = pd.read_csv(RAW / "fear_greed_index.csv")
    fg["date"] = pd.to_datetime(fg["date"]).dt.normalize()
    fg = fg[["date", "classification"]].rename(columns={"classification": "sentiment"})
    fg = fg.drop_duplicates(subset="date")
    return fg


def load_trades():
    df = pd.read_csv(RAW / "historical_data.csv")

   
    df["timestamp"] = pd.to_datetime(df["Timestamp IST"], format="%d-%m-%Y %H:%M", errors="coerce")
    before = len(df)
    df = df.dropna(subset=["timestamp"])
    dropped = before - len(df)
    if dropped:
        print(f"Dropped {dropped} rows with unparseable timestamps")

    df["date"] = df["timestamp"].dt.normalize()

   
    df = df.rename(columns={
        "Account": "account",
        "Coin": "symbol",
        "Execution Price": "execution_price",
        "Size Tokens": "size_tokens",
        "Size USD": "size_usd",
        "Side": "side",
        "Start Position": "start_position",
        "Direction": "direction",
        "Closed PnL": "closed_pnl",
        "Fee": "fee",
    })

    keep_cols = [
        "account", "symbol", "execution_price", "size_tokens", "size_usd",
        "side", "start_position", "direction", "closed_pnl", "fee",
        "timestamp", "date",
    ]
    df = df[keep_cols]


    df = df[(df["execution_price"] > 0) & (df["size_usd"] >= 0)]

 
    df["is_buy"] = df["side"].str.upper().eq("BUY")
    df["is_win"] = df["closed_pnl"] > 0
    df["is_loss"] = df["closed_pnl"] < 0

    return df


def merge(trades, sentiment):
    merged = trades.merge(sentiment, on="date", how="left")
    missing = merged["sentiment"].isna().sum()
    if missing:
        print(f"{missing} trades ({missing/len(merged):.2%}) had no matching sentiment date and were dropped")
    merged = merged.dropna(subset=["sentiment"])

    order = ["Extreme Fear", "Fear", "Neutral", "Greed", "Extreme Greed"]
    merged["sentiment"] = pd.Categorical(merged["sentiment"], categories=order, ordered=True)
    return merged


if __name__ == "__main__":
    sentiment = load_sentiment()
    trades = load_trades()
    merged = merge(trades, sentiment)

    print(f"Sentiment days: {len(sentiment)}")
    print(f"Clean trades: {len(trades)}")
    print(f"Merged trades: {len(merged)}")
    print(merged["sentiment"].value_counts())

    out_path = PROCESSED / "merged_trades.csv"
    merged.to_csv(out_path, index=False)
    print(f"Saved -> {out_path}")
