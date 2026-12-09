import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import type { Route } from "./+types/home";
import { BlogPost } from "~/components/BlogPost";
import { DeskBell } from "~/components/DeskBell";
import ExperienceItem from "~/components/ExperienceItem";
import { PaperTrail } from "~/components/PaperTrail";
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
      "Vaibhav Verma is a full-stack software engineer at WPP working on serverless microservices and AI workflows. He writes about building for the web.",
  });
}

export async function loader() {
  const blogs = await getBlogsMetadataList(3);
  return { blogs };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { name, experience, projects, skills, summary } = MY_DETAILS;

  return (
    <>
      <StructuredData data={websiteJsonLd} />
      <StructuredData data={profileJsonLd} />

      <header className="site-width home-hero">
        <div className="hero-copy">
          <p className="hero-role">Full-stack developer / Gurugram, India</p>
          <h1>I like the parts<br />you can touch.</h1>
          <p className="hero-note">and the state behind them.</p>
          <p className="hero-lead">
            I’m {name.split(" ")[0]}. I build tools for complex work, from analytics dashboards
            to the serverless services that power AI workflows.
          </p>
        </div>
        <DeskBell />
      </header>

      <section className="site-width career-section" aria-labelledby="experience">
        <SectionHeading id="experience">Career notes</SectionHeading>
        <p className="section-intro">{summary}</p>
        <ol className="experience-list" role="list">
          {experience.map((entry) => (
            <ExperienceItem key={entry.company} {...entry} />
          ))}
        </ol>
      </section>

      <PaperTrail />

      {loaderData.blogs.length > 0 && (
        <section className="site-width index-section" aria-labelledby="latest-writing">
          <div className="section-rail">
            <SectionHeading id="latest-writing">Latest notes</SectionHeading>
            <Link className="text-link" to="/blogs" viewTransition prefetch="intent">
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

      {projects.length > 0 && (
        <section className="site-width index-section" aria-labelledby="work">
          <SectionHeading id="work">Selected work</SectionHeading>
          <div className="project-list">
            {projects.map((project) => (
              <ProjectCard key={project.title} project={project} />
            ))}
          </div>
        </section>
      )}

      <section className="site-width index-section" aria-labelledby="skills">
        <SectionHeading id="skills">Skills</SectionHeading>
        <dl className="skills-list">
          {skills.map(({ category, items }) => (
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
