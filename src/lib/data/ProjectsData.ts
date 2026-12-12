import { siteConfig } from "$lib/config/site";
import withlist1 from '$lib/assets/withlist-mrkt-mb-1.png';
import withlist2 from '$lib/assets/withlist-mrkt-dt-1.png';
import withlist3 from '$lib/assets/withlist-mrkt-dt-2.png';
import mdeditor1 from '$lib/assets/mdeditor1.jpg';
import mdeditor2 from '$lib/assets/mdeditor2.jpg';
import mdeditor3 from '$lib/assets/mdeditor3.jpg';
import bbcalc1 from '$lib/assets/bbcalc1.jpg';
import bbcalc2 from '$lib/assets/bbcalc2.jpg';
import gcalautomation1 from "$lib/assets/gcalautomation1.jpg";
import gcalautomation2 from "$lib/assets/gcalautomation2.jpg";

import withlistPreview from '$lib/assets/withlist-preview.webp';
import markdownPreview from '$lib/assets/markdown-preview.webp';
import calendarPreview from '$lib/assets/calendar-preview.webp';
import barbellPreview from '$lib/assets/barbell-preview.webp';

import withlist2Preview from '$lib/assets/withlist-2-preview.webp';
import withlist3Preview from '$lib/assets/withlist-3-preview.webp';
import markdown1Preview from '$lib/assets/markdown-1-preview.webp';
import markdown3Preview from '$lib/assets/markdown-3-preview.webp';
import calendar2Preview from '$lib/assets/calendar-2-preview.webp';
import barbell2Preview from '$lib/assets/barbell-2-preview.webp';

export const projects = [
    {
        title: "WithList",
        featured: true,
        preview: withlistPreview,
        images: [
            { src: withlist1, preview: withlistPreview, width: 1920, height: 1280 },
            { src: withlist2, preview: withlist2Preview, width: 1920, height: 1280 },
            { src: withlist3, preview: withlist3Preview, width: 1920, height: 1280 },
        ],
        overview: "Track and rate shared experiences with friends, or keep a personal list of things to try.",
        features: [
            "Invite friends to shared lists with a unique link",
            "Rate, tag, and comment on items as a group",
            "See changes immediately while React Query syncs in the background",
            "Track activity and undo dismissals",
            "Save sort and filter preferences between visits",
            "Test key flows with unit, integration, and Playwright tests",
        ],
        skills: [
            "Next.js",
            "TypeScript",
            "React",
            "Prisma",
            "PostgreSQL",
            "SQLite",
            "Better Auth",
            "OAuth",
            "React Query",
            "Tailwind CSS",
            "Playwright",
            "Vercel",
        ],
        site: siteConfig.links.withList,
    },
    {
        title: "Markdown Editor",
        preview: markdownPreview,
        images: [
            { src: mdeditor1, preview: markdown1Preview, width: 1282, height: 962 },
            { src: mdeditor2, preview: markdownPreview, width: 1282, height: 962 },
            { src: mdeditor3, preview: markdown3Preview, width: 1282, height: 962 },
        ],
        overview: "A lightweight, cross-platform desktop editor that brings the simplicity of a word processor to Markdown. Write visually, edit the raw source, or work with both side by side — all while keeping your files local.",
        features: [
            "Switch between reading, visual editing, and raw Markdown",
            "Edit side by side with real-time synchronization and linked scrolling",
            "Format tables, code blocks, images, and task lists visually",
            "Manage multiple documents with draggable tabs and detachable windows",
            "View and edit YAML frontmatter",
            "Available on Windows, macOS, and Linux",
        ],
        skills: [
            "Tauri",
            "Rust",
            "SvelteKit",
            "TypeScript",
            "Tailwind CSS",
            "GitHub Actions",
        ],
        repo: siteConfig.links.repo1
    },
    {
        title: "Google Calendar Automation",
        preview: calendarPreview,
        images: [
            { src: gcalautomation1, preview: calendarPreview, width: 1362, height: 852 },
            { src: gcalautomation2, preview: calendar2Preview, width: 1918, height: 821 },
        ],
        overview: "Schedules over 110 events a year from Google Sheets and flags conflicts for a local board game group.",
        features: [
            "Set the month and year in Google Sheets",
            "Configure hosts, locations, and descriptions in separate tabs",
            "Flag scheduling conflicts between events",
            "Create and update events through the Google Calendar API",
        ],
        skills: [
            "JavaScript",
            "Google Apps Script",
            "Google Calendar API",
            "Google Sheets",
        ],
    },
    {
        title: "Barbell Calculator",
        preview: barbellPreview,
        images: [
            { src: bbcalc1, preview: barbellPreview, width: 1087, height: 752 },
            { src: bbcalc2, preview: barbell2Preview, width: 1086, height: 752 },
        ],
        overview: "Enter a target weight in pounds or kilograms to see which plates to load on each side of the bar.",
        features: [
            "See a diagram of the loaded bar and a plate list for each side",
            "Switch between pounds and kilograms",
            "Round down to the nearest weight the available plates can make",
            "Check input before calculating the load",
        ],
        skills: [
            "HTML",
            "CSS",
            "JavaScript",
        ],
        repo: siteConfig.links.repo2
    }
];

export type Project = (typeof projects)[number];
