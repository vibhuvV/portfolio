import { ArrowDown, ArrowRight } from "lucide-react";
import { Link } from "react-router";
import type { Route } from "./+types/home";
import { BlogPost } from "~/components/BlogPost";
import ExperienceItem from "~/components/ExperienceItem";
import { ProjectCard } from "~/components/ProjectCard";
import { SectionHeading } from "~/components/SectionHeading";
import { StructuredData } from "~/components/StructuredData";
import { MY_DETAILS } from "~/lib/constants";
import { buildMeta, profileJsonLd, websiteJsonLd } from "~/lib/seo";
import { getBlogsMetadataList } from "~/lib/services.server";

export function meta() {
  return buildMeta({
    title: `${MY_DETAILS.name} | ${MY_DETAILS.designation}`,
    description:
      "Vaibhav Verma is a senior software engineer at WPP. Explore his web engineering work and articles on React, TypeScript, accessibility, and performance.",
  });
}

export async function loader() {
  const blogs = await getBlogsMetadataList(3);
  return { blogs };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { name, designation, tagline, currentWork, projects } = MY_DETAILS;
  const [firstName, ...lastName] = name.split(" ");

  return (
    <>
      <StructuredData data={websiteJsonLd} />
      <StructuredData data={profileJsonLd} />

      <header className="home-hero">
        <p className="hero-role">{designation}</p>
        <h1 className="hero-name">
          {firstName} <span>{lastName.join(" ")}</span>
        </h1>
        <p className="hero-lead">{tagline}</p>
        <div className="link-group hero-actions">
          <a className="solid-link" href="#experience">
            View experience <ArrowDown aria-hidden="true" size={16} />
          </a>
          <a className="text-link" href="#contact">
            Get in touch <ArrowDown aria-hidden="true" size={15} />
          </a>
        </div>
      </header>

      <aside className="hero-current" aria-label="Current work">
        <p className="current-label">Currently at {currentWork.company}</p>
        <p className="current-title">{currentWork.name}</p>
        <p className="current-description">{currentWork.description}</p>
      </aside>

      <section className="index-section" aria-labelledby="experience">
        <div>
          <SectionHeading id="experience">Experience</SectionHeading>
          <p className="section-intro">{MY_DETAILS.summary}</p>
        </div>
        <ol className="experience-list" role="list">
          {MY_DETAILS.experience.map((experience) => (
            <ExperienceItem key={experience.period} {...experience} />
          ))}
        </ol>
      </section>

      {projects.length > 0 && (
        <section className="index-section" aria-labelledby="work">
          <SectionHeading id="work">Selected work</SectionHeading>
          <div className="project-list">
            {projects.map((project) => (
              <ProjectCard key={project.title} project={project} />
            ))}
          </div>
        </section>
      )}

      {loaderData.blogs.length > 0 && (
        <section className="index-section" aria-labelledby="latest-writing">
          <div className="section-rail">
            <SectionHeading id="latest-writing">Latest writing</SectionHeading>
            <Link className="text-link" to="/blogs" viewTransition>
              All articles <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </div>
          <div className="post-list">
            {loaderData.blogs.map((blog) => (
              <BlogPost
                key={blog.name}
                title={blog.attributes.title}
                date={blog.attributes.datetime}
                excerpt={blog.attributes.description}
                link={`/blogs/${blog.name}`}
                heading="h3"
              />
            ))}
          </div>
        </section>
      )}

      <section className="index-section" aria-labelledby="skills">
        <SectionHeading id="skills">Skills</SectionHeading>
        <dl className="skills-list">
          {MY_DETAILS.skills.map(({ category, items }) => (
            <div key={category}>
              <dt>{category}</dt>
              <dd>{items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
