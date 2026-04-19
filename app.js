const accentColors = ["#ef476f", "#118ab2", "#06d6a0", "#ffd166", "#8338ec"];
const accent = accentColors[Math.floor(Math.random() * accentColors.length)];
document.documentElement.style.setProperty("--accent", accent);

const form = document.getElementById("trade-form");
const chartFile = document.getElementById("chart-file");
const previewBox = document.getElementById("preview-box");
const sentimentPill = document.getElementById("sentiment-pill");
const newsScore = document.getElementById("news-score");
const summaryText = document.getElementById("summary-text");
const strategyList = document.getElementById("strategy-list");
const scenarioList = document.getElementById("scenario-list");
const analyzeBtn = document.getElementById("analyze-btn");

chartFile.addEventListener("change", handlePreview);
analyzeBtn.addEventListener("click", runAnalysis);

function handlePreview() {
  const file = chartFile.files[0];

  previewBox.innerHTML = "";
  if (!file) {
    previewBox.innerHTML = '<span class="preview-label">No image uploaded yet</span>';
    return;
  }

  const img = document.createElement("img");
  img.src = URL.createObjectURL(file);
  img.onload = () => URL.revokeObjectURL(img.src);
  previewBox.appendChild(img);
}

function runAnalysis() {
  const symbol = document.getElementById("symbol").value.trim().toUpperCase();
  const news = document.getElementById("news-text").value.trim();
  const profile = document.getElementById("risk-profile").value;
  const uploaded = chartFile.files.length > 0;

  if (!symbol && !news) {
    summaryText.textContent = "Please enter a stock symbol or paste latest news to analyze.";
    return;
  }

  const sentiment = analyzeNewsSentiment(news);
  updateSentimentDisplay(sentiment);

  const trendTone = uploaded ? "based on the uploaded chart and news tone" : "based on news tone";
  const title = symbol ? `${symbol}` : "This ticker";

  summaryText.textContent = `${title} looks ${sentiment.overall}. ${trendTone}. The strongest signal is ${sentiment.strength}.`;

  const strategies = createStrategyRecommendations(symbol, sentiment, profile, uploaded);
  const scenarios = createOutcomeScenarios(symbol, sentiment, uploaded);

  renderList(strategyList, strategies);
  renderList(scenarioList, scenarios);
}

function analyzeNewsSentiment(text) {
  const normalized = text.toLowerCase();
  const positiveWords = ["upgrade", "beat", "strong", "growth", "record", "outperform", "bullish", "expansion", "surge", "buyback"];
  const negativeWords = ["miss", "downgrade", "weak", "decline", "cut", "warning", "sell", "loss", "slowdown", "risk"];
  const neutralWords = ["announces", "reports", "guidance", "quarter", "revenue", "contract", "partnership", "launch"];

  const score = positiveWords.reduce((acc, word) => acc + (normalized.includes(word) ? 1 : 0), 0)
    - negativeWords.reduce((acc, word) => acc + (normalized.includes(word) ? 1 : 0), 0);
  const positiveCount = positiveWords.reduce((acc, word) => acc + (normalized.includes(word) ? 1 : 0), 0);
  const negativeCount = negativeWords.reduce((acc, word) => acc + (normalized.includes(word) ? 1 : 0), 0);
  const neutralCount = neutralWords.reduce((acc, word) => acc + (normalized.includes(word) ? 1 : 0), 0);

  const overall = score >= 2 ? "bullish" : score <= -2 ? "bearish" : "mixed";
  const strength = Math.abs(score) >= 3 ? "high conviction" : Math.abs(score) === 2 ? "moderate conviction" : "cautious";

  return { score, overall, strength, positiveCount, negativeCount, neutralCount };
}

function updateSentimentDisplay(sentiment) {
  sentimentPill.textContent = sentiment.overall.toUpperCase();
  const hue = sentiment.overall === "bullish" ? 150 : sentiment.overall === "bearish" ? 10 : 55;
  sentimentPill.style.background = `rgba(${hue === 10 ? "255, 82, 82" : hue === 150 ? "6, 214, 160" : "255, 189, 72"}, 0.16)`;
  sentimentPill.style.color = hue === 10 ? "#ffb4b4" : hue === 150 ? "#b8ffeb" : "#fff1be";
  newsScore.textContent = `Positive signals: ${sentiment.positiveCount}, Negative signals: ${sentiment.negativeCount}, Neutral indicators: ${sentiment.neutralCount}.`;
}

function createStrategyRecommendations(symbol, sentiment, profile, uploaded) {
  const strategies = [];

  if (sentiment.overall === "bullish") {
    strategies.push(`Consider a buy strategy with a tight initial stop-loss if the next pullback holds support.`);
    strategies.push(`Use trailing targets to lock in gains while letting momentum run.`);
  } else if (sentiment.overall === "bearish") {
    strategies.push(`Look for short or hedge opportunities if the stock fails to reclaim key resistance.`);
    strategies.push(`Wait for a clear breakdown before committing, and size positions smaller on high risk.`);
  } else {
    strategies.push(`Maintain discipline: define entry, stop-loss, and profit targets before trading.`);
    strategies.push(`Watch for confirmation from volume, news follow-up, and sector direction.`);
  }

  if (profile === "conservative") {
    strategies.push(`Favor defined-risk setups and avoid large position sizing until the trend is confirmed.`);
  } else if (profile === "aggressive") {
    strategies.push(`Use tighter time frames or options to capitalize on directional movement, but adjust stops aggressively.`);
  } else {
    strategies.push(`Blend momentum with news catalysts and keep risk per trade moderate at 1-2% of portfolio value.`);
  }

  if (uploaded) {
    strategies.push(`Use the uploaded chart to validate support, resistance, and recent trend structure before entering.`);
  } else {
    strategies.push(`Add the chart upload to reinforce technical signals and reduce reliance on news alone.`);
  }

  strategies.push(`Build scenario checkpoints: best case, base case, and failure case, then choose the path with the highest reward-to-risk ratio.`);

  return strategies;
}

function createOutcomeScenarios(symbol, sentiment, uploaded) {
  const scenarios = [];
  const base = symbol ? `${symbol}` : "The stock";

  if (sentiment.overall === "bullish") {
    scenarios.push(`${base} rallies if catalysts hold and earnings/volume support the narrative.`);
    scenarios.push(`A pullback to a key support zone could provide a lower-risk entry point.`);
    scenarios.push(`If the company misses follow-up expectations, a stop-loss near recent lows protects capital.`);
  } else if (sentiment.overall === "bearish") {
    scenarios.push(`${base} may drop further on a negative news cycle or weakening demand.`);
    scenarios.push(`A failed relief rally would be a bearish signal and suggest preserving cash or hedging.`);
    scenarios.push(`If sentiment turns neutral, wait for a confirmed breakout before committing.`);
  } else {
    scenarios.push(`${base} could trade sideways while the market digests the news.`);
    scenarios.push(`A breakout in either direction should be met with a clear entry trigger and risk control.`);
    scenarios.push(`Use a range-bound plan until a decisive signal emerges from price action or follow-up news.`);
  }

  scenarios.push(`Keep a watchlist of correlated companies and sector momentum to reinforce your bias.`);
  if (uploaded) {
    scenarios.push(`Confirm the chart's structure against the news flow: price action should align with the story.`);
  }

  return scenarios;
}

function renderList(container, items) {
  container.innerHTML = "";
  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    container.appendChild(li);
  });
}
