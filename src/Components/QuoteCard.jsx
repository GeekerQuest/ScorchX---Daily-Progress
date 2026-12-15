
import { useEffect, useState } from "react";
import quotes from "../data/quotes.json";

const fallbackQuote = {
  text: "Choose one measurable action that fits the time you have today.",
};

const QuoteCard = ({ dateKey }) => {
  const [quote, setQuote] = useState(fallbackQuote);

  useEffect(() => {
    const cacheKey = `scorchxDailyQuote:v2:${dateKey}`;
    let savedQuote;
    try { savedQuote = JSON.parse(localStorage.getItem(cacheKey)); } catch { /* Select a fresh quote below. */ }
    if (savedQuote?.text) {
      setQuote(savedQuote);
      return;
    }
    const selectedQuote = quotes[Math.floor(Math.random() * quotes.length)] || fallbackQuote;
    setQuote(selectedQuote);
    try { localStorage.setItem(cacheKey, JSON.stringify(selectedQuote)); } catch { /* The quote still works without caching. */ }
  }, [dateKey]);

  return (
    <section className="quote-card">
      <p className="quote-label">A PRACTICAL PROMPT</p>
      <p className="quote-text">
        {quote.text}
      </p>
      {quote.author && <p className="quote-author">— {quote.author}</p>}
    </section>
  )
}

export default QuoteCard
