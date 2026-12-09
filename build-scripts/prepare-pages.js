import { accessSync, rmSync } from 'node:fs';

// The PDF generator needs the prerendered HTML until it has finished printing.
accessSync('build/generated-pdf/khulvey_resume.pdf');
for (const name of ['resume_preview', 'resume_preview_legacy']) {
    rmSync(`build/${name}.html`, { force: true });
}
