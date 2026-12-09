import { ChevronDown } from "lucide-react";

interface ExperienceItemProps {
  id?: string;
  title: string;
  company: string;
  period: string;
  years: string;
  description: string[];
}

export default function ExperienceItem({
  id,
  title,
  company,
  period,
  years,
  description,
}: ExperienceItemProps) {
  const [dates, location] = period.split("|").map((part) => part.trim());
  const [highlight, ...details] = description;

  return (
    <li className="experience-row" id={id}>
      <div className="experience-period">
        <p>{years}</p>
      </div>
      <div>
        <h3>{company}</h3>
        <p className="experience-role">{title}</p>
      </div>
      <div>
        {highlight && <p className="experience-description">{highlight}</p>}
        {details.length > 0 ? (
          <details className="experience-details">
            <summary>
              <span>More at {company}</span>
              <ChevronDown aria-hidden="true" size={15} />
            </summary>
            <p className="experience-dates">{dates}{location && ` · ${location}`}</p>
            <ul>
              {details.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </details>
        ) : (
          <p className="experience-dates">{dates}{location && ` · ${location}`}</p>
        )}
      </div>
    </li>
  );
}
