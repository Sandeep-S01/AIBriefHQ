const forUsers = [
  "founders tracking AI product shifts",
  "marketers looking for prompt and tool advantages",
  "builders deciding what to test next",
  "teams tired of noisy AI newsletters",
];

const notForUsers = [
  "generic tech news readers",
  "people looking for viral AI drama",
  "anyone who wants 100 links and no opinion",
];

export default function WhoItsFor() {
  return (
    <section className="bg-white">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-950">Built for</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
            {forUsers.map((item) => (
              <li key={item}>- {item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-950">Not for</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
            {notForUsers.map((item) => (
              <li key={item}>- {item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
