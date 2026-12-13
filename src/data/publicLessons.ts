import { degreePdfs } from "./degreePdfs";
import { driveDegreeLessons } from "./driveDegrees";

export interface PublicLesson {
  id: string;
  title: string;
  subject: string;
  kind: 'Degree' | 'Course';
  description: string;
  tags: string[];
  pdfPath: string;
}

// Add only owner-approved, public PDF files. Student chat histories stay private.
export const publicLessons: PublicLesson[] = [
  ...degreePdfs.map(([subject, degree, keywords, pdf]): PublicLesson => ({
    id: pdf.original_filename.slice(0, -4).toLowerCase(),
    subject,
    kind: 'Degree',
    title: `${subject} (${degree})`,
    description: `Non-accredited self-study simulation · ${(pdf.size / 1e6).toFixed(1)} MB`,
    tags: ['free college', 'AWT', 'self learning', keywords],
    pdfPath: pdf.url,
  })).filter((lesson) => !driveDegreeLessons.some((drive) => drive.pdfPath === lesson.pdfPath)),
  ...driveDegreeLessons,
  {
    id: 'oxford-law-103-roman-private-law',
    title: 'Course 3: A Roman Introduction to Private Law (LAW-103 Equivalent)',
    subject: 'Law',
    kind: 'Course',
    description:
      'A complete 161-page Oxford BA Law (Jurisprudence) self-study emulation: 10 modules and 50 full lessons using tutorial questions, primary sources, worked legal problems, essays, readings, and mastery checks.',
    tags: [
      'law',
      'oxford',
      'jurisprudence',
      'roman law',
      'private law',
      'law 103',
      'contract',
      'property',
      'succession',
      'unjust enrichment',
      'free college',
      'course 3',
    ],
    pdfPath: '/downloads/law/oxford-ba-law-course-3-roman-private-law.pdf',
  },
  {
    id: 'stanford-psych-1-intro-psychology',
    title: 'Course 1: Introduction to Psychology (PSYCH 1 Equivalent)',
    subject: 'Psychology',
    kind: 'Course',
    description:
      'Free non-accredited self-study course modeled on Stanford University BA Psychology (PSYCH 1). 6 full modules with worked examples, illustrations, and verified YouTube lectures.',
    tags: [
      'psychology',
      'stanford',
      'psych 1',
      'intro to psychology',
      'neuroscience',
      'memory',
      'social psychology',
      'clinical psychology',
      'free college',
    ],
    pdfPath: '/downloads/psychology/stanford-psych-1-introduction-to-psychology.pdf',
  },
];

export function searchPublicLessons(lessons: PublicLesson[], query: string): PublicLesson[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return lessons.filter((lesson) => {
    const searchable = [lesson.title, lesson.subject, lesson.kind, lesson.description, ...lesson.tags]
      .join(' ').toLowerCase();
    return terms.every((term) => searchable.includes(term));
  });
}