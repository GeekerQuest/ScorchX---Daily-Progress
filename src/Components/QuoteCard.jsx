
import { useEffect, useState } from "react";

const fallbackQuote = {
  text: "Choose one measurable action that fits the time you have today.",
};

const QuoteCard = ({ dateKey }) => {
  const [quote, setQuote] = useState(fallbackQuote);

  useEffect(() => {
    const controller = new AbortController();
    const cacheKey = `scorchxDailyQuote:v2:${dateKey}`;

    const loadQuote = async () => {
      try {
        const savedQuote = JSON.parse(localStorage.getItem(cacheKey));
        if (savedQuote?.text) {
          setQuote(savedQuote);
          return;
        }
      } catch {
        // Continue with a fresh random quote if the local cache is unreadable.
      }

      try {
        const response = await fetch(`/api/quote?date=${encodeURIComponent(dateKey)}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Quote request failed.");
        const data = await response.json();
        if (data.quote?.text) {
          setQuote(data.quote);
          try { localStorage.setItem(cacheKey, JSON.stringify(data.quote)); } catch { /* The quote still works without caching. */ }
        }
      } catch (error) {
        if (error.name !== "AbortError") setQuote(fallbackQuote);
      }
    };

    loadQuote();
    return () => controller.abort();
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
