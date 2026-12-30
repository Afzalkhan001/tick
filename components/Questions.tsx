const QUESTIONS = [
  {
    ask: "Can I apply?",
    answer: "No. Members nominate creators, and we choose who gets an invitation.",
  },
  {
    ask: "Does my channel have to be in Tamada's network?",
    answer:
      "Yes. If it isn't there yet, it joins after a member nominates you and before your invite code arrives.",
  },
  {
    ask: "What do you need from me?",
    answer:
      "Your PAN, a bank account in your own name, and an agreement signed with Aadhaar. You enter your Aadhaar number on the e-sign provider's page, not on Tick.",
  },
  {
    ask: "What does Tick cost?",
    answer:
      "5% of what your channel earns. You see it on every deposit, and an invoice comes with your monthly statement.",
  },
  {
    ask: "Why do you hold 5%?",
    answer:
      "YouTube's daily figures are estimates, and Google's final amount can be different. We keep 5% aside until Google pays for the month, then return it to your bank.",
  },
  {
    ask: "When does the first deposit come?",
    answer:
      "On the second morning. YouTube takes about two days to report what you earned, and your deposit follows that morning.",
  },
  {
    ask: "What happens if a deposit fails?",
    answer: "We message you on WhatsApp, and your dashboard shows which deposit it was.",
  },
  {
    ask: "Can I leave?",
    answer: "Yes. Your daily payouts pause when you ask to leave.",
  },
];

export function Questions() {
  return (
    <section className="questions" id="questions" aria-labelledby="questions-title">
      <h2 id="questions-title">Questions</h2>
      <div>
        {QUESTIONS.map((question) => (
          <details key={question.ask}>
            <summary>{question.ask}</summary>
            <p>{question.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
