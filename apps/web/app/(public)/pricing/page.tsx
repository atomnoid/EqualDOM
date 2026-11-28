import { plans } from "@equaldom/shared";
import { Prices, Questions } from "@/components/marketing";
import { pageMeta } from "@/lib/pages";
export const metadata = pageMeta(
  "Pricing",
  "Compare monthly workspace limits and planned features.",
  "/pricing",
);
export default function Pricing() {
  return (
    <>
      <div className="wrap heading">
        <h1>Pricing</h1>
      </div>
      <Prices />
      <section className="wrap section" id="limits">
        <h2>Plan limits</h2>
        <div
          className="table-wrap"
          tabIndex={0}
          role="region"
          aria-label="Plan comparison"
        >
          <table>
            <caption>Monthly allowances and planned features</caption>
            <thead>
              <tr>
                <th scope="col">Entitlement</th>
                {Object.keys(plans).map((p) => (
                  <th scope="col" key={p}>
                    {p}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                [
                  "Journey runs",
                  ...Object.values(plans).map((p) => p.journeys),
                ],
                ["ACR exports", ...Object.values(plans).map((p) => p.acr)],
                [
                  "Monitoring, groups, regressions, GitHub and standard exports",
                  "No",
                  "Yes",
                  "Yes",
                  "Yes",
                ],
                [
                  "Authenticated journeys, manual tests and ACR",
                  "No",
                  "No",
                  "Yes",
                  "Yes",
                ],
                [
                  "Client portals and white-label reports",
                  "No",
                  "No",
                  "No",
                  "Yes",
                ],
              ].map(([label, ...values]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {values.map((v, i) => (
                    <td key={i}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <Questions />
    </>
  );
}
