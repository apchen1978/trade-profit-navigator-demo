// First-visit guide copy. Kept apart from the page so it can be checked by a test without a browser.
export const GUIDE = {
  zh: {
    title: "30 秒看懂這頁",
    lead: "這頁回答一個問題：報價上看起來有賺，扣掉付款條件、資金成本和關稅之後，真正落袋多少？客戶要求降價，最多能讓多少？",
    stepsTitle: "怎麼看",
    steps: [
      "先看最上面的結論：調整後邊際貢獻有沒有守住你的底線，以及售價最多能讓多少。",
      "點「買方要求折價 5%」這類按鈕，看調整後邊際貢獻和要先墊的現金怎麼變。",
      "想知道原因，往下看「04」：每一塊錢花到哪、哪個變動最先碰到底線。",
      "最後在「05」記下你願意先試哪一步。決定由你做，工具只負責把數字算清楚。",
    ],
    termsTitle: "幾個詞",
    terms: [
      ["邊際貢獻", "售價扣掉貨款、運費和交易成本後剩下的錢，還沒算付款條件和風險。"],
      ["調整後邊際貢獻", "邊際貢獻再扣掉資金成本、關稅和手續費，真正留下來的錢。"],
      ["底線", "你自己設的最低邊際貢獻，跟調整後邊際貢獻比，低於它就不值得做。可以在「04」下方自己改。"],
      ["未知", "還沒人確認的成本或條件。會標成「未知」，不會當成零。"],
    ],
    demo: "示範資料：案例和數字都是示範，不是真實客戶，也不是報價。",
    start: "從結論開始看",
    close: "關閉",
    reopen: "第一次來？30 秒看懂這頁",
  },
  en: {
    title: "This page in 30 seconds",
    lead: "This page answers one question: the quote looks profitable, but after payment terms, funding cost and duty, how much do you actually keep? And if the buyer asks for a lower price, how much can you give?",
    stepsTitle: "How to read it",
    steps: [
      "Start with the summary at the top: does the adjusted contribution margin stay above your minimum, and how far can the price drop?",
      "Press a button such as \"Buyer asks 5% off\" and watch the adjusted contribution margin and the cash you must put up change.",
      "For the reasons, scroll to \"04\": where each dollar goes, and which change hits your minimum first.",
      "Finally, in \"05\", note which step you would try first. You make the call; the tool only does the math.",
    ],
    termsTitle: "A few terms",
    terms: [
      ["Contribution margin", "The price minus goods, freight and deal costs, before payment terms and risk."],
      ["Adjusted contribution margin", "The contribution margin after funding cost, duty and fees: what is really left."],
      ["Minimum", "The lowest adjusted contribution margin that makes the deal worth doing. You can change it at the bottom of \"04\"."],
      ["Unknown", "A cost or term nobody has confirmed yet. It is marked unknown, never counted as zero."],
    ],
    demo: "Demo data: the case and its figures are examples, not a real client and not a quote.",
    start: "Start with the summary",
    close: "Close",
    reopen: "First time here? This page in 30 seconds",
  },
};
