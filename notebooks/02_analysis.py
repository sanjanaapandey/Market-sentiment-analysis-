"""
Step 2: Explore the merged trade + sentiment data and answer the eight
questions from the assignment brief. Saves every table as CSV and every
chart as PNG under outputs/.
"""

import pandas as pd
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "processed" / "merged_trades.csv"
CHARTS = ROOT / "outputs" / "charts"
TABLES = ROOT / "outputs" / "tables"
CHARTS.mkdir(parents=True, exist_ok=True)
TABLES.mkdir(parents=True, exist_ok=True)

ORDER = ["Extreme Fear", "Fear", "Neutral", "Greed", "Extreme Greed"]

sns.set_theme(style="whitegrid")
PALETTE = {
    "Extreme Fear": "#8B0000",
    "Fear": "#E07B39",
    "Neutral": "#B0A8A0",
    "Greed": "#5C9EAD",
    "Extreme Greed": "#2E6E4E",
}


def load():
    df = pd.read_csv(DATA, parse_dates=["date", "timestamp"])
    df["sentiment"] = pd.Categorical(df["sentiment"], categories=ORDER, ordered=True)
    return df


def q1_avg_pnl(df):
    tbl = df.groupby("sentiment", observed=True)["closed_pnl"].agg(["mean", "median", "sum", "count"])
    tbl = tbl.reindex(ORDER)
    tbl.to_csv(TABLES / "q1_avg_pnl_by_sentiment.csv")

    fig, ax = plt.subplots(figsize=(8, 5))
    colors = [PALETTE[s] for s in tbl.index]
    ax.bar(tbl.index, tbl["mean"], color=colors)
    ax.set_ylabel("Average Closed PnL (USD)")
    ax.set_title("Average Closed PnL by Market Sentiment")
    ax.axhline(0, color="black", linewidth=0.8)
    plt.xticks(rotation=20)
    plt.tight_layout()
    plt.savefig(CHARTS / "q1_avg_pnl_by_sentiment.png", dpi=150)
    plt.close()
    return tbl


def q2_win_rate(df):
    # Only trades that actually closed with a non-zero PnL count as a decided trade
    decided = df[df["closed_pnl"] != 0]
    tbl = decided.groupby("sentiment", observed=True)["is_win"].mean().reindex(ORDER) * 100
    tbl = tbl.rename("win_rate_pct").to_frame()
    tbl["decided_trades"] = decided.groupby("sentiment", observed=True).size().reindex(ORDER)
    tbl.to_csv(TABLES / "q2_win_rate_by_sentiment.csv")

    fig, ax = plt.subplots(figsize=(8, 5))
    colors = [PALETTE[s] for s in tbl.index]
    ax.bar(tbl.index, tbl["win_rate_pct"], color=colors)
    ax.set_ylabel("Win Rate (%)")
    ax.set_title("Win Rate by Market Sentiment (trades with non-zero PnL)")
    plt.xticks(rotation=20)
    plt.tight_layout()
    plt.savefig(CHARTS / "q2_win_rate_by_sentiment.png", dpi=150)
    plt.close()
    return tbl

def q3_aggressiveness(df):
    tbl = df.groupby("sentiment", observed=True)["size_usd"].mean().reindex(ORDER)
    tbl = tbl.rename("avg_trade_size_usd").to_frame()
    tbl.to_csv(TABLES / "q3_avg_trade_size_by_sentiment.csv")

    fig, ax = plt.subplots(figsize=(8, 5))
    colors = [PALETTE[s] for s in tbl.index]
    ax.bar(tbl.index, tbl["avg_trade_size_usd"], color=colors)
    ax.set_ylabel("Average Trade Size (USD)")
    ax.set_title("Average Trade Size by Market Sentiment\n(proxy for position aggressiveness — no leverage field in source data)")
    plt.xticks(rotation=20)
    plt.tight_layout()
    plt.savefig(CHARTS / "q3_avg_trade_size_by_sentiment.png", dpi=150)
    plt.close()
    return tbl



def q4_buy_sell(df):
    tbl = df.groupby(["sentiment", "side"], observed=True).size().unstack(fill_value=0).reindex(ORDER)
    tbl.to_csv(TABLES / "q4_buy_sell_by_sentiment.csv")

    tbl_pct = tbl.div(tbl.sum(axis=1), axis=0) * 100
    fig, ax = plt.subplots(figsize=(8, 5))
    tbl_pct.plot(kind="bar", stacked=True, ax=ax, color=["#5C9EAD", "#E07B39"])
    ax.set_ylabel("Share of Trades (%)")
    ax.set_title("Buy vs Sell Share by Market Sentiment")
    plt.xticks(rotation=20)
    plt.legend(title="Side")
    plt.tight_layout()
    plt.savefig(CHARTS / "q4_buy_sell_by_sentiment.png", dpi=150)
    plt.close()
    return tbl


def q5_trade_size_distribution(df):

    capped = df.copy()
    cap = capped["size_usd"].quantile(0.95)
    capped["size_usd_capped"] = capped["size_usd"].clip(upper=cap)

    fig, ax = plt.subplots(figsize=(9, 5))
    sns.boxplot(
        data=capped, x="sentiment", y="size_usd_capped", order=ORDER,
        palette=PALETTE, ax=ax, showfliers=False,
    )
    ax.set_ylabel(f"Trade Size in USD (capped at 95th pct = ${cap:,.0f})")
    ax.set_xlabel("")
    ax.set_title("Trade Size Distribution by Market Sentiment")
    plt.xticks(rotation=20)
    plt.tight_layout()
    plt.savefig(CHARTS / "q5_trade_size_boxplot.png", dpi=150)
    plt.close()

    tbl = df.groupby("sentiment", observed=True)["size_usd"].describe().reindex(ORDER)
    tbl.to_csv(TABLES / "q5_trade_size_distribution.csv")
    return tbl



def q6_top_symbols(df):
    tbl = df["symbol"].value_counts().head(10)
    tbl.to_csv(TABLES / "q6_top_symbols.csv", header=["trade_count"])

    fig, ax = plt.subplots(figsize=(8, 5))
    ax.barh(tbl.index[::-1], tbl.values[::-1], color="#5C9EAD")
    ax.set_xlabel("Number of Trades")
    ax.set_title("Top 10 Most Traded Symbols (overall)")
    plt.tight_layout()
    plt.savefig(CHARTS / "q6_top_symbols.png", dpi=150)
    plt.close()

    top5 = tbl.head(5).index.tolist()
    cross = df[df["symbol"].isin(top5)].groupby(["sentiment", "symbol"], observed=True).size().unstack(fill_value=0).reindex(ORDER)
    cross.to_csv(TABLES / "q6_top_symbols_by_sentiment.csv")
    return tbl


def q7_top_traders(df):
    decided = df[df["closed_pnl"] != 0]
    grouped = decided.groupby("account")
    tbl = grouped["closed_pnl"].agg(total_pnl="sum", trades="count")
    tbl["win_rate_pct"] = grouped["is_win"].mean() * 100
    tbl["avg_trade_size_usd"] = df.groupby("account")["size_usd"].mean()

   
    tbl = tbl[tbl["trades"] >= 20].sort_values("total_pnl", ascending=False)
    tbl.head(20).to_csv(TABLES / "q7_top_traders_by_total_pnl.csv")

    top10 = tbl.head(10)
    fig, ax = plt.subplots(figsize=(9, 5))
    ax.barh([a[:10] + "…" for a in top10.index[::-1]], top10["total_pnl"][::-1], color="#2E6E4E")
    ax.set_xlabel("Total Closed PnL (USD)")
    ax.set_title("Top 10 Accounts by Total Closed PnL (min. 20 trades)")
    plt.tight_layout()
    plt.savefig(CHARTS / "q7_top_traders_by_pnl.png", dpi=150)
    plt.close()

    by_winrate = tbl.sort_values("win_rate_pct", ascending=False)
    by_winrate.head(20).to_csv(TABLES / "q7_top_traders_by_win_rate.csv")
    return tbl


def q8_loss_analysis(df):
    losses = df[df["closed_pnl"] < 0]

    by_sentiment = losses.groupby("sentiment", observed=True)["closed_pnl"].agg(["mean", "sum", "count"]).reindex(ORDER)
    by_sentiment.to_csv(TABLES / "q8_losses_by_sentiment.csv")


    df2 = df.copy()
    df2["size_bucket"] = pd.qcut(df2["size_usd"], 4, labels=["Small", "Medium", "Large", "Very Large"], duplicates="drop")
    heat = df2.groupby(["sentiment", "size_bucket"], observed=True)["closed_pnl"].mean().unstack()
    heat = heat.reindex(ORDER)
    heat.to_csv(TABLES / "q8_avg_pnl_sentiment_x_size.csv")

    fig, ax = plt.subplots(figsize=(8, 5))
    sns.heatmap(heat, annot=True, fmt=".1f", cmap="RdYlGn", center=0, ax=ax, cbar_kws={"label": "Avg Closed PnL (USD)"})
    ax.set_title("Average Closed PnL by Sentiment x Trade-Size Bucket")
    ax.set_ylabel("")
    plt.tight_layout()
    plt.savefig(CHARTS / "q8_pnl_heatmap_sentiment_size.png", dpi=150)
    plt.close()

    fig, ax = plt.subplots(figsize=(8, 5))
    colors = [PALETTE[s] for s in by_sentiment.index]
    ax.bar(by_sentiment.index, by_sentiment["mean"], color=colors)
    ax.set_ylabel("Average Loss on Losing Trades (USD)")
    ax.set_title("Average Size of Losing Trades by Sentiment")
    plt.xticks(rotation=20)
    plt.tight_layout()
    plt.savefig(CHARTS / "q8_avg_loss_by_sentiment.png", dpi=150)
    plt.close()

    return by_sentiment, heat


def extra_charts(df):
    counts = df["sentiment"].value_counts().reindex(ORDER)
    fig, ax = plt.subplots(figsize=(6, 6))
    ax.pie(counts, labels=counts.index, autopct="%1.0f%%", colors=[PALETTE[s] for s in counts.index])
    ax.set_title("Share of Trades by Market Sentiment")
    plt.tight_layout()
    plt.savefig(CHARTS / "extra_sentiment_share_pie.png", dpi=150)
    plt.close()

    daily = df.groupby("date")["closed_pnl"].sum().sort_index()
    daily_roll = daily.rolling(14).mean()
    fig, ax = plt.subplots(figsize=(11, 5))
    ax.plot(daily_roll.index, daily_roll.values, color="#2E6E4E")
    ax.axhline(0, color="black", linewidth=0.8)
    ax.set_ylabel("14-day Rolling Avg Daily Closed PnL (USD)")
    ax.set_title("Aggregate Trader PnL Over Time (14-day rolling average)")
    plt.tight_layout()
    plt.savefig(CHARTS / "extra_pnl_over_time.png", dpi=150)
    plt.close()


if __name__ == "__main__":
    df = load()
    print(f"Loaded {len(df)} merged trades")

    print("\nQ1: Average PnL by sentiment")
    print(q1_avg_pnl(df))

    print("\nQ2: Win rate by sentiment")
    print(q2_win_rate(df))

    print("\nQ3: Trade size (leverage proxy) by sentiment")
    print(q3_aggressiveness(df))

    print("\nQ4: Buy vs Sell by sentiment")
    print(q4_buy_sell(df))

    print("\nQ5: Trade size distribution")
    print(q5_trade_size_distribution(df))

    print("\nQ6: Top symbols")
    print(q6_top_symbols(df))

    print("\nQ7: Top traders")
    print(q7_top_traders(df).head(10))

    print("\nQ8: Loss analysis")
    by_sent, heat = q8_loss_analysis(df)
    print(by_sent)
    print(heat)

    extra_charts(df)
    print("\nAll tables saved to outputs/tables, all charts saved to outputs/charts")
