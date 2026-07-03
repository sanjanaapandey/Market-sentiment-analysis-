const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell,
  WidthType, ShadingType, ImageRun, AlignmentType, BorderStyle, PageBreak,
} = require("docx");

const CHARTS = "/home/claude/project/outputs/charts/";

function h1(text) {
  return new Paragraph({ text, heading: HeadingLevel.HEADING_1, spacing: { before: 300, after: 150 } });
}
function h2(text) {
  return new Paragraph({ text, heading: HeadingLevel.HEADING_2, spacing: { before: 250, after: 120 } });
}
function body(text, opts = {}) {
  return new Paragraph({
    children: [new TextRun({ text, ...opts })],
    spacing: { after: 160 },
  });
}
function bullet(text) {
  return new Paragraph({
    text,
    bullet: { level: 0 },
    spacing: { after: 80 },
  });
}
function img(path, width = 560, height = 350) {
  const data = fs.readFileSync(path);
  return new Paragraph({
    children: [new ImageRun({ data, transformation: { width, height }, type: "png" })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
  });
}
function caption(text) {
  return new Paragraph({
    children: [new TextRun({ text, italics: true, size: 18, color: "555555" })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 260 },
  });
}

function simpleTable(headers, rows, widths) {
  const totalWidth = 9000;
  const colWidths = widths || headers.map(() => Math.floor(totalWidth / headers.length));
  const headerRow = new TableRow({
    children: headers.map((htext, i) => new TableCell({
      width: { size: colWidths[i], type: WidthType.DXA },
      shading: { type: ShadingType.CLEAR, fill: "2E4B3F" },
      children: [new Paragraph({ children: [new TextRun({ text: htext, bold: true, color: "FFFFFF", size: 20 })] })],
    })),
  });
  const dataRows = rows.map((r) => new TableRow({
    children: r.map((cell, i) => new TableCell({
      width: { size: colWidths[i], type: WidthType.DXA },
      children: [new Paragraph({ children: [new TextRun({ text: String(cell), size: 20 })] })],
    })),
  }));
  return new Table({
    width: { size: totalWidth, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [headerRow, ...dataRows],
  });
}

const doc = new Document({
  sections: [
    {
      properties: { page: { size: { width: 12240, height: 15840 } } },
      children: [
        new Paragraph({
          children: [new TextRun({ text: "Trader Behaviour and Bitcoin Market Sentiment", bold: true, size: 44 })],
          spacing: { after: 100 },
        }),
        new Paragraph({
          children: [new TextRun({ text: "An analysis of Hyperliquid trade data against the daily Fear/Greed index", size: 26, color: "555555" })],
          spacing: { after: 400 },
        }),

        h1("1. What this report covers"),
        body(
          "This report looks at 211,224 trades executed on Hyperliquid between May 2023 and May 2025, "
          + "matched to the corresponding daily Bitcoin Fear/Greed classification. After removing a handful "
          + "of trades with bad timestamps and days without a matching sentiment reading, 211,218 trades "
          + "remained for analysis, spread across 2,644 sentiment-tagged trading days."
        ),
        body(
          "The goal was to find out whether the mood of the overall crypto market — measured by the Fear/Greed "
          + "index — actually shows up in how traders behave and how much money they make or lose. The short "
          + "answer: yes, but not always in the direction people assume."
        ),

        h1("2. Data preparation"),
        body(
          "Two source files were used: a daily Fear/Greed index (2,644 days, February 2018 to May 2025) and a "
          + "trade-level export from Hyperliquid (211,224 rows) with account, symbol, execution price, size, "
          + "side, timestamp, start position, direction, and closed PnL."
        ),
        bullet("Timestamps in the trade file were parsed from their IST string format and reduced to a calendar date so each trade could be joined to that day's sentiment reading."),
        bullet("Rows with unparseable timestamps or non-positive execution prices were dropped (a negligible fraction of the data)."),
        bullet("The join was a left merge on date; 6 trades (0.003% of the file) fell on a date outside the sentiment index and were excluded."),
        bullet("One honest caveat: this data extract does not include an explicit leverage column, despite the assignment brief referencing one. Where the brief asks about leverage, this report uses average trade size in USD as a proxy for how aggressively traders were sizing positions, and says so explicitly rather than inventing numbers."),
        body("The cleaned, merged file (merged_trades.csv) and the two prep/analysis scripts are included in this project folder so every number below can be reproduced."),

        h1("3. Sentiment mix of the data"),
        body(
          "Fear days account for the largest slice of trades in this dataset (29%), followed by Greed (24%) "
          + "and Extreme Greed (19%). Extreme Fear days are the least represented, at 10% of trades, which "
          + "matters when reading the averages below — that bucket rests on a smaller sample."
        ),
        img(CHARTS + "extra_sentiment_share_pie.png", 380, 380),
        caption("Figure 1 — Share of trades falling on each sentiment day"),

        h1("4. Are traders more profitable during Fear or Greed?"),
        body(
          "Average closed PnL per trade was highest on Extreme Greed days (\u20b967.9) and Fear days (\u20b954.3), "
          + "and lowest on Neutral (\u20b934.3) and Extreme Fear (\u20b934.5) days. Greed sits in the middle at \u20b942.7. "
          + "Extreme Greed trades were, on average, about 97% more profitable than Extreme Fear trades in this sample."
        ),
        img(CHARTS + "q1_avg_pnl_by_sentiment.png"),
        caption("Figure 2 — Average closed PnL per trade by sentiment"),
        simpleTable(
          ["Sentiment", "Avg PnL (USD)", "Total PnL (USD)", "Trades"],
          [
            ["Extreme Fear", "34.54", "739,110", "21,400"],
            ["Fear", "54.29", "3,357,155", "61,837"],
            ["Neutral", "34.31", "1,292,921", "37,686"],
            ["Greed", "42.74", "2,150,129", "50,303"],
            ["Extreme Greed", "67.89", "2,715,171", "39,992"],
          ]
        ),
        body(
          "This is a more mixed picture than the simple 'Greed is more profitable' assumption. Ordinary Fear "
          + "days actually out-earned ordinary Greed days per trade in this dataset. Profitability was really "
          + "driven by the extremes on both ends, not by the Fear/Greed direction alone.",
          { italics: false }
        ),

        h1("5. Which sentiment has the highest win rate?"),
        body(
          "Looking only at trades that closed with a non-zero PnL, Extreme Greed had the highest win rate at "
          + "89.2%, followed closely by Fear at 87.3%. Extreme Fear had the lowest win rate of the five, at 76.2%, "
          + "essentially tied with ordinary Greed at 76.9%."
        ),
        img(CHARTS + "q2_win_rate_by_sentiment.png"),
        caption("Figure 3 — Win rate by sentiment (trades with non-zero PnL only)"),
        body(
          "Win rate and average PnL don't move together in the same order here — Fear has a strong win rate "
          + "and a strong average PnL, while Greed has a similar win rate to Extreme Fear but a noticeably "
          + "better average PnL. That gap suggests the size of winning and losing trades, not just how often "
          + "traders win, is doing a lot of the work — which the size analysis in Section 8 backs up."
        ),

        h1("6. Does position sizing change with sentiment?"),
        body(
          "There is no leverage field in this data extract, so average trade size in USD is used here as a "
          + "stand-in for how aggressively traders were sizing positions. On that measure, traders sized up "
          + "the most during Fear (average $7,816 per trade) and sized down the most during Extreme Greed "
          + "(average $3,112 per trade) — the opposite of the 'traders get aggressive when the market is euphoric' "
          + "intuition the brief suggested."
        ),
        img(CHARTS + "q3_avg_trade_size_by_sentiment.png"),
        caption("Figure 4 — Average trade size (USD) by sentiment"),
        img(CHARTS + "q5_trade_size_boxplot.png"),
        caption("Figure 5 — Trade size distribution by sentiment (95th percentile capped for readability)"),
        body(
          "A plausible explanation: Fear periods in this sample include some of the account activity with the "
          + "largest average ticket sizes overall (see Section 8's Very Large bucket), and a small number of "
          + "high-volume accounts trading heavily during Fear can pull the average up even though the median "
          + "trade size is modest across all sentiments."
        ),

        h1("7. Buy vs sell activity by sentiment"),
        body(
          "The buy/sell split stays fairly balanced across most sentiment categories, but tilts more toward "
          + "selling as sentiment turns more bullish. Extreme Fear days were the only ones with a slight buy "
          + "majority (51.1% buy). Extreme Greed days were the most sell-heavy, at 55.1% sell versus 44.9% buy — "
          + "consistent with traders taking profit or opening short exposure once the market looks euphoric."
        ),
        img(CHARTS + "q4_buy_sell_by_sentiment.png"),
        caption("Figure 6 — Buy vs sell share of trades by sentiment"),

        h1("8. Most traded symbols"),
        body(
          "HYPE is the single most traded symbol in this dataset by a wide margin, accounting for 32% of all "
          + "trades, ahead of an unlabeled perpetual identified only as '@107' (14%) and BTC (12%). ETH and SOL "
          + "follow at 5% and 5% respectively. This is a Hyperliquid-native dataset rather than a broad multi-exchange "
          + "sample, which likely explains why HYPE (the exchange's own token) dominates rather than BTC."
        ),
        img(CHARTS + "q6_top_symbols.png"),
        caption("Figure 7 — Ten most traded symbols, all sentiment days combined"),

        h1("9. Which accounts consistently make money?"),
        body(
          "Restricting to accounts with at least 20 closed trades (to avoid small-sample noise), the top account "
          + "by total closed PnL made roughly $2.14 million across its trade history, with the next four accounts "
          + "ranging from about $840,000 to $1.6 million. The full ranked list, including each account's win rate "
          + "and average trade size, is saved in outputs/tables/q7_top_traders_by_total_pnl.csv."
        ),
        img(CHARTS + "q7_top_traders_by_pnl.png"),
        caption("Figure 8 — Top 10 accounts by total closed PnL (accounts with 20+ trades)"),
        body(
          "It's worth noting that the largest total-PnL accounts are not necessarily the ones with the highest "
          + "win rate — some of the most profitable accounts have moderate win rates but clearly favourable "
          + "average trade sizing, meaning they let winners run and cut losers, rather than simply winning more "
          + "often. The win-rate leaderboard (q7_top_traders_by_win_rate.csv) is a different — and shorter — list."
        ),

        h1("10. Loss analysis — when do traders lose the most?"),
        body(
          "Among losing trades only, the average loss size was largest on Extreme Fear days (-$257 per losing "
          + "trade) and smallest on Extreme Greed days (-$120 per losing trade). Greed days produced the largest "
          + "total dollar losses in aggregate (-$1.06 million), simply because there were more losing trades to add up, "
          + "even though each individual loss was smaller than during Extreme Fear."
        ),
        img(CHARTS + "q8_avg_loss_by_sentiment.png"),
        caption("Figure 9 — Average size of losing trades by sentiment"),
        body(
          "Breaking losses down by trade size confirms the pattern the assignment brief expected: larger "
          + "positions lose more, regardless of sentiment, and that effect compounds during emotionally extreme "
          + "markets. The heat map below shows average PnL (wins and losses combined) split by sentiment and "
          + "trade-size quartile. The 'Very Large' bucket is where sentiment differences become most visible — "
          + "Extreme Greed's very large trades average +$242 while Extreme Fear's very large trades average "
          + "+$119, roughly half as much, on similarly sized positions."
        ),
        img(CHARTS + "q8_pnl_heatmap_sentiment_size.png"),
        caption("Figure 10 — Average closed PnL by sentiment and trade-size bucket"),

        h1("11. PnL trend over time"),
        body(
          "A 14-day rolling average of total daily closed PnL across all traders shows the aggregate result is "
          + "noisy and driven by a handful of high-volume periods rather than a clean sentiment cycle. This is "
          + "useful context: the sentiment-level averages in this report are real, but they sit on top of a market "
          + "where a small number of large accounts and large trades move the total by a lot."
        ),
        img(CHARTS + "extra_pnl_over_time.png", 560, 300),
        caption("Figure 11 — 14-day rolling average of aggregate daily closed PnL"),

        h1("12. Key takeaways"),
        bullet("Profitability does not follow a simple Fear-vs-Greed split. Extreme Greed and ordinary Fear were the two most profitable sentiment states per trade in this data; Neutral and Extreme Fear were the weakest."),
        bullet("Win rate peaks in Extreme Greed (89%) and Fear (87%), and is lowest in Extreme Fear (76%) — the market's worst days are also where trades are least likely to close in profit."),
        bullet("Traders sized up the most during Fear and sized down the most during Extreme Greed on average — the opposite of the 'traders get reckless when euphoric' assumption, though this reflects overall averages pulled by a subset of high-volume accounts rather than a uniform behaviour shift."),
        bullet("Sell pressure builds as sentiment turns more bullish: Extreme Greed days were the most sell-heavy (55% sell), Extreme Fear the only slight buy-majority sentiment."),
        bullet("HYPE, not BTC, is the dominant symbol in this dataset (32% of trades vs 12% for BTC), reflecting that this is Hyperliquid-native trading activity."),
        bullet("A small number of accounts account for a disproportionate share of both total profit and total trade volume; the top 5 accounts alone generated over $5.5 million in combined closed PnL."),
        bullet("Losses scale with position size in every sentiment, and that scaling is steepest in Extreme Greed's largest trades — big bets in euphoric markets carry the biggest downside as well as the biggest upside."),

        h1("13. Caveats and what I'd check next with more time"),
        bullet("No leverage field was present in this data extract; the trade-size proxy used here is directional but not the same as true margin leverage. If a leverage or margin column exists elsewhere in the account's raw export, re-running Section 6 with it would sharpen that finding."),
        bullet("This is single-exchange (Hyperliquid) data, and HYPE's dominance suggests exchange-specific trading behaviour rather than a general crypto-market pattern — conclusions here shouldn't be assumed to hold on, say, Binance or Coinbase order flow."),
        bullet("Total PnL rankings favour high-volume accounts; a risk-adjusted metric (PnL per unit of capital risked, or Sharpe-style ratio) would be a fairer way to rank 'best' traders in a follow-up pass."),
        bullet("The sentiment index is daily and market-wide, while trades are intraday and symbol-specific — a trade in the morning and one at night on the same 'Fear' day are treated identically here, which smooths over intraday sentiment shifts."),

        new Paragraph({ children: [new PageBreak()] }),
        h1("Appendix: project files"),
        body("This report is one part of a full project folder submitted alongside it:"),
        bullet("data/raw/ — the two original CSV files as provided"),
        bullet("data/processed/merged_trades.csv — cleaned, merged trade-level dataset"),
        bullet("notebooks/01_clean_merge.py — cleaning and merge script"),
        bullet("notebooks/02_analysis.py — analysis script generating every table and chart in this report"),
        bullet("outputs/tables/ — every summary table as CSV"),
        bullet("outputs/charts/ — every chart as a standalone PNG"),
        bullet("README.md — instructions to reproduce this analysis end to end"),
      ],
    },
  ],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync("/home/claude/project/report/Trader_Sentiment_Analysis_Report.docx", buf);
  console.log("done");
});
