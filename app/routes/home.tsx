import { ArrowDownRight, ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import type { Route } from "./+types/home";
import portraitDay from "~/assets/portrait-day.webp";
import portraitDusk from "~/assets/portrait-dusk.webp";
import { BlogPost } from "~/components/BlogPost";
import { DeskBell } from "~/components/DeskBell";
import ExperienceItem from "~/components/ExperienceItem";
import { PaperTrail } from "~/components/PaperTrail";
import { ProjectCard } from "~/components/ProjectCard";
import { SectionHeading } from "~/components/SectionHeading";
import { SectionLink } from "~/components/SectionLink";
import { StructuredData } from "~/components/StructuredData";
import { MY_DETAILS } from "~/lib/constants";
import { buildMeta, profileDescription, profileJsonLd, websiteJsonLd } from "~/lib/seo";
import { getBlogsMetadataList } from "~/lib/services.server";

export function meta() {
  return buildMeta({
    title: `${MY_DETAILS.name} | ${MY_DETAILS.designation} at ${MY_DETAILS.currentWork.company}`,
    description: profileDescription,
  });
}

export async function loader() {
  const blogs = await getBlogsMetadataList(3);
  return { blogs };
}

function goToPaperTrail() {
  const experiment = document.getElementById("experiment");
  experiment?.focus({ preventScroll: true });
  experiment?.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: no-preference)").matches ? "smooth" : "instant",
  });
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { hash } = useLocation();
  const [rings, setRings] = useState(0);
  const [openedFromLink, setOpenedFromLink] = useState(false);
  const openedByBell = rings >= 2;
  const paperTrailOpen = openedByBell || openedFromLink;
  const { name, currentWork, experience, projects, skills, summary, mailTo } = MY_DETAILS;
  const [firstName, lastName] = name.split(" ");
  const portraitDescription = `Illustrated portrait of ${name} leaning against his Suzuki Jimny on a forest road`;

  useEffect(() => {
    // The browser has the fragment during hydration, but the prerendered page does not.
    setOpenedFromLink(hash === "#experiment");
  }, [hash]);

  useEffect(() => {
    if (openedByBell) goToPaperTrail();
  }, [openedByBell]);

  function pressDeskBell() {
    if (paperTrailOpen) {
      goToPaperTrail();
      return;
    }

    setRings((count) => count + 1);
  }

  return (
    <>
      <StructuredData data={websiteJsonLd} />
      <StructuredData data={profileJsonLd} />

      <header className="site-width home-hero">
        <div className="hero-copy">
          <p className="hero-greeting">Hi, I’m</p>
          <h1>{firstName} <em>{lastName}</em></h1>
          <p className="hero-lead">
            I’m a full-stack developer at {currentWork.company}. I like figuring out
            why a click feels slow or how a dashboard can remember your filters when
            you hit Back.
          </p>
          <div className="link-group hero-links">
            <Link className="primary-link" to="/blogs" viewTransition prefetch="intent">
              Read my writing <ArrowRight aria-hidden="true" size={17} />
            </Link>
            <a className="text-link" href={mailTo}>
              Say hello <ArrowUpRight aria-hidden="true" size={16} />
            </a>
          </div>
        </div>
        <figure className="hero-illustration" aria-labelledby="desk-location">
          <img
            className="hero-portrait-light"
            src={portraitDay}
            alt={portraitDescription}
            width={1100}
            height={880}
            fetchPriority="high"
          />
          <img
            className="hero-portrait-dark"
            src={portraitDusk}
            alt={portraitDescription}
            width={1100}
            height={880}
            loading="lazy"
          />
          <figcaption>
            <span className="hero-location" id="desk-location">
              <MapPin aria-hidden="true" size={15} /> Based in Gurugram
            </span>
            <DeskBell rings={rings} open={paperTrailOpen} onPress={pressDeskBell} />
          </figcaption>
        </figure>
      </header>

      <PaperTrail revealed={paperTrailOpen} />

      <div className="home-notes">
        <div className="site-width home-notes-inner">
          {loaderData.blogs.length > 0 && (
            <section className="latest-writing" aria-labelledby="latest-writing">
              <div className="section-rail">
                <SectionHeading id="latest-writing">Latest writing</SectionHeading>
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

          <aside className="now-note" aria-labelledby="currently">
            <h2 id="currently">What I’m working on</h2>
            <p className="now-project">{currentWork.company} Open Canvas</p>
            <p>I build the services behind Canvas workflows and make reusable steps that people can run on their own or from chat.</p>
            <SectionLink className="text-link" hash="#experience">
              Work history <ArrowDownRight aria-hidden="true" size={16} />
            </SectionLink>
          </aside>
        </div>
      </div>

      <section className="site-width career-section" aria-labelledby="experience">
        <SectionHeading id="experience">Where I’ve worked</SectionHeading>
        <p className="section-intro">{summary}</p>
        <ol className="experience-list" role="list">
          {[...experience].reverse().map((entry) => (
            <ExperienceItem key={entry.company} {...entry} />
          ))}
        </ol>
      </section>

      {projects.length > 0 && (
        <section className="site-width index-section" aria-labelledby="work">
          <SectionHeading id="work">Side projects</SectionHeading>
          <div className="project-list">
            {projects.map((project) => (
              <ProjectCard key={project.title} project={project} />
            ))}
          </div>
        </section>
      )}

      <section className="site-width index-section" aria-labelledby="skills">
        <SectionHeading id="skills">Tools I use</SectionHeading>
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
