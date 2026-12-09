// TODO: Update siteConfig
import { resolve } from '$app/paths';

// Bump this whenever avi.jpg (in /static) changes so search engines and
// social platforms re-fetch the image instead of serving a stale cached copy.
export const AVI_VERSION = "20260428";

const SITE_URL = "https://kyle-hulvey.dev";

export const siteConfig = {
    name: "Kyle Hulvey",
    author: "Kyle Hulvey",
    authorEmail: "kyle.hulvey@gmail.com",
    authorPhone: "(615) 796-0056",
    authorLinkedIn: "https://www.linkedin.com/in/kylehulvey/",
    authorGitHub: "https://github.com/kbh1301",
    url: SITE_URL,
    portraitUrl: `${SITE_URL}/avi.jpg?v=${AVI_VERSION}`,
    ogImage: `${SITE_URL}/social-card.png`,
    ogImageAlt: "Kyle Hulvey, Full Stack Software Developer — kyle-hulvey.dev",
    description:
        `Kyle Hulvey Portfolio - Full Stack Software Developer specializing in TypeScript, React, and Next.js. Explore projects, skills, and experience in web development, automation, and modern software engineering.`,
    routes: [
        {
            title: "Intro",
            href: resolve('#intro'),
            external: false
        },
        {
            title: "Projects",
            href: resolve('#projects'),
            external: false
        },
        {
            title: "About",
            href: resolve('#about'),
            external: false
        },
        {
            title: "Experience",
            href: resolve('#experience'),
            external: false
        },
        {
            title: "Contact",
            href: resolve('#contact'),
            external: false
        },
    ],
    links: {
        github: "https://github.com/kbh1301",
        linkedin: "https://www.linkedin.com/in/kylehulvey/",
        withList: "https://with-list.app",
        repo1: "https://github.com/kbh1301/md-editor-releases",
        repo2: "https://github.com/kbh1301/barbell-calc",
    },
    keywords: `Kyle Hulvey portfolio, Kyle Hulvey, portfolio, web developer, software engineer, full stack developer, TypeScript developer, React developer, Next.js developer`,
    ogType: "website",
};

export type SiteConfig = typeof siteConfig;