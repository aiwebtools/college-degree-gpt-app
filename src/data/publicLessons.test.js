import { describe, expect, test } from 'bun:test';
import { publicLessons, searchPublicLessons } from './publicLessons';
import { driveDegreeFiles } from './driveDegrees';
import driveDegreeInventory from './driveDegreeInventory.json';
import { degreePdfs } from './degreePdfs';

const lessons = [
  { id: 'business', title: 'Business Administration', subject: 'Business', kind: 'Degree', description: 'AI-generated lessons for self-learning', tags: ['management', 'finance'], pdfPath: '/lessons/business.pdf' },
  { id: 'psychology', title: 'Introduction to Psychology', subject: 'Psychology', kind: 'Course', description: 'AI-generated lessons for self-learning', tags: ['behavior'], pdfPath: '/lessons/psychology.pdf' },
];

describe('public lesson search', () => {
  test('finds Business Administration by degree title, regardless of capitalization', () => {
    expect(searchPublicLessons(lessons, ' BUSINESS administration ').map((lesson) => lesson.id)).toEqual(['business']);
  });
  test('finds lessons by subject and tags', () => {
    expect(searchPublicLessons(lessons, 'finance').map((lesson) => lesson.id)).toEqual(['business']);
    expect(searchPublicLessons(lessons, 'psychology').map((lesson) => lesson.id)).toEqual(['psychology']);
  });
  test('returns all free lessons for an empty search and none for an unknown subject', () => {
    expect(searchPublicLessons(lessons, '')).toHaveLength(2);
    expect(searchPublicLessons(lessons, 'astrophysics')).toHaveLength(0);
  });
  test('includes Course 1 Introduction to Psychology in the live public catalog', () => {
    const matches = searchPublicLessons(publicLessons, 'psychology stanford');
    expect(matches.map((lesson) => lesson.id)).toContain('stanford-psych-1-intro-psychology');
    expect(matches[0].pdfPath).toBe('/downloads/psychology/stanford-psych-1-introduction-to-psychology.pdf');
  });
  test('finds the complete Oxford Roman Private Law course by institution, subject, and course number', () => {
    const matches = searchPublicLessons(publicLessons, 'oxford roman LAW-103');
    expect(matches).toHaveLength(1);
    expect(matches[0].id).toBe('oxford-law-103-roman-private-law');
    expect(matches[0].description).toContain('161-page');
    expect(matches[0].description).toContain('50 full lessons');
    expect(matches[0].pdfPath).toBe('/downloads/law/oxford-ba-law-course-3-roman-private-law.pdf');
  });
});
test('the original 47 uploaded simulations remain available', () => {
  for (const [, , , pdf] of degreePdfs) {
    expect(publicLessons.filter(item => item.pdfPath === pdf.url)).toHaveLength(1);
  }
});

test('every degree PDF in both owner-shared Drive folders appears exactly once by content', () => {
  const pdfSources = driveDegreeInventory.filter((file) => file.mimeType === 'application/pdf' && !file.name.includes('PB Cover Wrap'));
  expect(pdfSources).toHaveLength(1138);
  expect(driveDegreeFiles).toHaveLength(736);
  expect(new Set(driveDegreeFiles.map((file) => file.checksum)).size).toBe(736);
  for (const file of pdfSources) {
    const matches = driveDegreeFiles.filter((degree) => degree.checksum === file.md5Checksum);
    expect(matches).toHaveLength(1);
    expect(matches[0].sourceIds).toContain(file.id);
    expect(publicLessons.filter((lesson) => lesson.pdfPath === matches[0].pdf.url)).toHaveLength(1);
  }
});

test('all Word sources have a downloadable PDF counterpart', () => {
  const documents = driveDegreeInventory.filter((file) => file.mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  expect(documents).toHaveLength(54);
  for (const document of documents) {
    const pdfName = document.name.replace(/Kindle DOCX — Upload/, 'Print Interior — Upload').replace(/\.docx$/, '.pdf').replace('(DOCX)', '(PDF)');
    expect(driveDegreeInventory.some((file) => file.name === pdfName)).toBe(true);
  }
});

test('new degrees are searchable and publishing covers are not listed as lessons', () => {
  for (const query of ['customhouse', 'gemology BCU', 'cannabis LSSU', 'human computer interaction', 'screenwriting USC']) {
    expect(searchPublicLessons(publicLessons, query).length).toBeGreaterThan(0);
  }
  expect(driveDegreeFiles.some((file) => file.sourceName.includes('PB Cover Wrap'))).toBe(false);
  expect(publicLessons).toHaveLength(783);
});

test('December 17 additions are searchable by subject and original source number', () => {
  for (const query of ['601 auto repair', '425 ropehouse', 'total industrial hemp', 'agricultural mechanics', 'quantum holography', 'applied linguistics']) {
    const matches = searchPublicLessons(publicLessons, query);
    expect(matches.length).toBeGreaterThan(0);
    for (const lesson of matches) {
      expect(lesson.pdfPath).toStartWith('/__l5e/assets-v1/');
      expect(lesson.description).toContain('Non-accredited self-study simulation');
    }
  }
});

test('distinct editions, institution references, and new subjects are searchable', () => {
  expect(searchPublicLessons(publicLessons, 'actuarial science')).toHaveLength(2);
  expect(searchPublicLessons(publicLessons, 'actuarial fully taught')).toHaveLength(1);
  expect(searchPublicLessons(publicLessons, 'library science UIUC')).toHaveLength(1);
  expect(searchPublicLessons(publicLessons, 'accounting').map((lesson) => lesson.title).sort()).toEqual(['Accounting BBA — Fully taught self-study edition', 'Accounting — Final self-study edition', 'Applied Bookkeeping and Small Business Accounting — Final self-study edition']);
  expect(searchPublicLessons(publicLessons, 'business administration MBA')).toHaveLength(2);
  expect(searchPublicLessons(publicLessons, 'veterinary medicine')).toHaveLength(1);
  for (const file of driveDegreeFiles) {
    expect(searchPublicLessons(publicLessons, file.title).map((lesson) => lesson.id)).toContain(file.id);
    expect(file.pages).toBeGreaterThan(0);
  }
});
