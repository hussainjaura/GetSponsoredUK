const STEPS = [
  {
    title: "Is the company a licensed sponsor?",
    text: "Only employers on the Home Office register can sponsor a Skilled Worker visa. We search the latest copy of it, even if you only know the short name.",
  },
  {
    title: "Is the job eligible?",
    text: "Every sponsored job needs an official occupation code. We suggest the codes that match the job title and tell you if they can still be sponsored.",
  },
  {
    title: "Is the salary high enough?",
    text: "We compare the pay with the general minimum and the going rate for that code, including the lower new entrant rates for students and graduates.",
  },
];

export default function HowItWorks() {
  return (
    <section className="how-it-works" aria-labelledby="how-it-works-heading">
      <h2 id="how-it-works-heading">What we check</h2>
      <ol>
        {STEPS.map((step) => (
          <li key={step.title}>
            <strong>{step.title}</strong>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
