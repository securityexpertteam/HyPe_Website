const questions = [
  {
    question: "What is HyPe Genie AI?",
    answer:
      "HyPe Genie AI is a Privacy-First Life Companion OS with personal and business tools for health and wellness, finances, social connection, personal growth, and business operations.",
  },
  {
    question: "What makes HyPe Genie AI privacy-first?",
    answer:
      "HyPe Genie AI's published Privacy Policy says it does not sell personal information. You choose whether to grant optional device permissions, and the policy explains data use, sharing, and privacy requests.",
  },
  {
    question: "What can I do in Personal mode?",
    answer:
      "Personal mode includes tools for tracking health metrics and wellness routines, budgeting and income planning, managing social commitments and reminders, and building personal habits.",
  },
  {
    question: "What does Business mode include?",
    answer:
      "Business mode includes order and inventory tracking, business performance insights, customer analysis, customer-service automation, and financial scaling tools.",
  },
  {
    question: "Is HyPe Genie AI available to download?",
    answer:
      "A direct app download is currently available. The Google Play Store listing is being prepared. Use the Download App link on this website for the current access method.",
  },
  {
    question: "Does HyPe Genie AI provide medical advice or emergency care?",
    answer:
      "No. HyPe Genie AI is not a medical device and does not provide medical diagnosis, treatment, or emergency medical services. AI suggestions are informational and should be reviewed with a qualified professional.",
  },
  {
    question: "How can I request early access?",
    answer:
      "Use the Join Waitlist form on this website to register your interest in an upcoming access window.",
  },
];

export default function FAQSection() {
  return (
    <section id="faq" aria-labelledby="faq-heading" className="relative py-20 md:py-28">
      <div className="container mx-auto max-w-5xl px-6">
        <div className="mb-12 text-center">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-primary">HyPe Genie AI FAQ</p>
          <h2 id="faq-heading" className="font-display text-3xl font-black tracking-tight md:text-5xl">
            Frequently asked questions
          </h2>
        </div>
        <dl className="grid gap-4 md:grid-cols-2">
          {questions.map(({ question, answer }) => (
            <div key={question} className="glass-card rounded-2xl p-6">
              <dt className="font-display text-lg font-bold text-white">{question}</dt>
              <dd className="mt-3 text-sm leading-6 text-white/65">{answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
