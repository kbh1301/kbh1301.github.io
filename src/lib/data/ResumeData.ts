import { siteConfig } from "$lib/config/site";

export const resume = {
    name: "Kyle Hulvey",
    title: "Software Engineer",
    link: "kyle-hulvey.dev",
    link2: "linkedin.com/in/kylehulvey",
    email: "kyle.hulvey@gmail.com",
    phone: "(615) 796-0056",
    location: "Nashville, TN",
    summary:
        "Full-stack software engineer with 6+ years of experience designing, building, and supporting production applications. I specialize in TypeScript, React, Next.js, and SQL Server. My work spans application architecture, data integration, workflow automation, automated testing, and CI/CD.",
    visibility: {
        summary: true,
        employments: true,
        educations: true,
        skills: true,
        projects: true,
    },
    employments_archive: [
        {
            title: "IT Department Intern",
            location: "EnableComp",
            dates: "Jan 2019 – May 2019",
            summary: "Assisted the technology team in providing technology automation and support for processing of healthcare claims for hospitals and large physician groups.",
            bullets: [
                "Exposure to cyber security, software development, and help desk teams",
                "Provided hardware setup and technical support via ticketing system",
                "Shadowed in software development of a C# .NET, SQL Server, Angular-based healthcare claims processing system and associated applications",
            ],
        },
        {
            title: "Guidewire Developer",
            location: "Farm Bureau TN",
            dates: "Feb 2020 – Jan 2022",
            summary: "Member of software development team creating and supporting the Guidewire Insurance Suite to enable Farm Bureau's insurance processing needs.",
            bullets: [
                "Software development using Java-based Gosu",
                "Deployed code changes using Git",
                "Unit tested based on business analyst specifications and logged changes in accordance to company standards",
                "Participated in agile SDLC sprints using Rally and SharePoint",
            ],
        },
        {
            title: "Core Application Developer",
            location: "Farm Bureau TN",
            dates: "Feb 2022 – May 2022",
            summary: "Member of core application development team maintaining and improving Farm Bureau's in-house applications.",
            bullets: [
                "Software development for applications utilizing a Java EE, Maven, Spring Framework based tech stack",
                "Resolved tickets through various means including MySQL database and API call management",
                "Prevented future tickets by improving quality of code and user validation",
            ],
        },
        {
            title: "Guidewire Developer & Core Application Developer",
            location: "Farm Bureau TN",
            dates: "Feb 2020 – May 2022",
            summary: "Member of software development team supporting the Guidewire Insurance Suite to enable Farm Bureau's insurance processing needs. Pivoted to core application development for in-house applications.",
            bullets: [
                "Software development using Java-based Gosu for Guidewire",
                "Software development for applications utilizing a Java EE, Maven, Spring Framework based tech stack",
                "Resolved tickets through various means including MySQL database and API call management",
                "Prevented future tickets by improving quality of code and user validation",
            ],
        },
        {
            title: "Software QA Engineer",
            location: "EnableComp",
            dates: "May 2022 – Aug 2023",
            summary: "Established frontend automation testing suite for existing in-house software.",
            bullets: [
                "Stood up automation suite using Playwright framework",
                "Integrated tests into CI/CD pipeline through GitHub Actions Runner",
                "Designed and developed automated regression tests",
            ],
        },
        {
            title: "Software Developer",
            location: "EnableComp",
            dates: "Aug 2023 – Sep 2024",
            summary: "Member of web development team maintaining and improving EnableComp's in-house applications to support processing of healthcare claims.",
            bullets: [
                "Software development for multiple applications utilizing React, AngularJS, .NET, SQL Server",
                "Participated in agile scrum sprints using Jira and GitHub",
                "Maintained automated regression test suite",
            ],
        },
    ],
    employments: [
        {
            title: "Guidewire Developer & Core Application Developer",
            location: "Farm Bureau TN",
            dates: "Feb 2020 – May 2022",
            summary: "",
            bullets: [
                "Built insurance features in Guidewire (Gosu) and reduced repeat tickets through input validation in Java apps.",
            ],
        },
        {
            title: "Software Developer & Software QA Engineer",
            location: "EnableComp",
            dates: "May 2022 – Sep 2024",
            summary: "",
            bullets: [
                "Moved from QA into software development, building features and fixing bugs in claims processing applications using React, AngularJS, .NET, and SQL Server.",
                "Selected Playwright and built the platform’s first automated regression suite in TypeScript. Integrated it into GitHub Actions to test development and production environments.",
            ],
        },
        {
            title: "Software Developer II",
            location: "Archimedes Rx",
            dates: "Sep 2024 – Present",
            summary: "",
            bullets: [
                "Designed and built **Fulcrum** with Next.js, TypeScript, and SQL Server on Azure for **four teams**. Own technical direction, set UI standards, review code, and manage CI/CD.",
                "Built the company’s first automated claims QA system to handle new client volume. Translated manual checks into a nightly SQL Server and Oracle rules engine that clears **about 84% of flagged claims**, equivalent to roughly **1,100 manual reviews per week**.",
                "Built self-service tools so Operations can configure file feeds, generate CSV reports, and schedule client terminations **without routine IT tickets**.",
                "Implemented Microsoft Entra ID authentication, role-based access, and a Content Security Policy. Added SQL audit logs that record who changed each configuration and when.",
                "Built Fulcrum’s Azure DevOps pipeline and migrated it to GitHub Actions, configuring Azure permissions and deployment gates between staging and production.",
                "Three months after joining, served as the **sole developer** handling client data integrations, production support, and daily escalations for a month during peak implementation season.",
            ],
        },
    ],
    skills: [
        {
            title: "Languages",
            bullets: ["TypeScript", "JavaScript", "SQL", "Python", "C#", "Rust"],
        },
        {
            title: "Application Development",
            bullets: ["React", "Next.js", "SvelteKit", "Node.js", ".NET", "REST APIs", "OAuth", "Prisma", "Tailwind CSS"],
        },
        {
            title: "Data & Integration",
            bullets: ["SQL Server", "Oracle", "PostgreSQL", "Azure Data Factory", "SSIS", "ETL", "SFTP"],
        },
        {
            title: "Cloud, DevOps & Testing",
            bullets: ["Azure Functions", "Azure DevOps", "GitHub Actions", "Playwright", "Vercel"],
        },
    ],
    projects: [
        {
            title: "WithList (Next.js, TypeScript, Prisma, PostgreSQL)",
            url: siteConfig.links.withList,
            bullets: [
                "Built an app for tracking and rating shared experiences with tokenized invitations and optimistic UI updates in React Query. Added unit, integration, and Playwright end-to-end tests.",
            ],
        },
        {
            title: "Markdown Editor (Tauri, Rust, SvelteKit)",
            bullets: [
                "Built a scroll-synced preview, custom CodeMirror extensions, and a GitHub Actions release pipeline.",
            ],
        },
        {
            title: "Google Calendar Automation (Apps Script)",
            bullets: [
                "Automated scheduling and conflict checks for 110+ events a year for a group of 100+ members.",
            ],
        },
    ],
    educations: [
        {
            title: "AAS in Computer Information Technology, Programming Concentration",
            location: "Columbia State Community College",
            dates: "",
            bullets: [],
        },
    ],
};
