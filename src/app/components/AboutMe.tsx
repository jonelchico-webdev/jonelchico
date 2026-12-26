import avatar from "../../../public/avatar.jpg";
import { Picture } from "./Picture";

export const AboutMeSection = () => {
  return (
    <section id="about" className="wrap section">
      <div className="grid gap-x-16 gap-y-8 xl:grid-cols-[auto_minmax(0,1fr)]">
        <h2 className="title">
          Production&#8209;minded.
          <br />
          Product&#8209;focused.
        </h2>
        <div className="grid gap-6 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-8">
          <Picture src={avatar} alt="Illustrated portrait of Jonel Chico" sizes="136px" className="size-[8.5rem] rounded-md" />
          <div className="max-w-[62ch]">
            <p className="text-lg leading-relaxed sm:text-xl sm:leading-relaxed">
              I’ve shipped and maintained production apps for distributed teams at Casting.com and Berlitz.
            </p>
            <p className="mt-4 text-soft">
              I bring a production-engineering mindset: OpenTelemetry and Sentry for visibility, safe legacy
              migrations, and test coverage across unit, integration, and E2E. I build shared component
              libraries and work closely with backend teams on API contracts. I’ve also owned the backend of a
              multi-service EMR platform, so I understand both sides of the API.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
