import { ChevronDown } from "lucide-react";

interface ExperienceItemProps {
  id?: string;
  title: string;
  company: string;
  period: string;
  description: string[];
}

export default function ExperienceItem({
  id,
  title,
  company,
  period,
  description,
}: ExperienceItemProps) {
  const [dates, location] = period.split("|").map((part) => part.trim());
  const [highlight, ...details] = description;

  return (
    <li className="experience-row" id={id}>
      <div className="experience-period">
        <p>{dates}</p>
        {location && <p>{location}</p>}
      </div>
      <div>
        <h3>{company}</h3>
        <p className="experience-role">{title}</p>
        {highlight && <p className="experience-description">{highlight}</p>}
        {details.length > 0 && (
          <details className="experience-details">
            <summary>
              <span>More at {company}</span>
              <ChevronDown aria-hidden="true" size={15} />
            </summary>
            <ul>
              {details.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </details>
        )}
      </div>
    </li>
  );
}
