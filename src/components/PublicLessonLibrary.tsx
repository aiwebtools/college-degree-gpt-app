import { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import CourseDownloadButton from '@/components/CourseDownloadButton';
import { publicLessons, searchPublicLessons } from '@/data/publicLessons';

export default function PublicLessonLibrary() {
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchPublicLessons(publicLessons, query), [query]);

  return (
    <Accordion type="single" collapsible className="min-w-0 text-foreground">
      <AccordionItem value="free-lessons" className="border-border">
        <AccordionTrigger className="gap-3 text-left text-sm hover:no-underline">
          <span className="flex min-w-0 items-center gap-3">
            <BookOpen className="h-5 w-5 shrink-0 text-primary" />
            <span>Free Degree &amp; Course PDFs ({publicLessons.length})</span>
          </span>
        </AccordionTrigger>
        <AccordionContent className="space-y-4">
          <div className="space-y-2 text-sm text-muted-foreground">
            <p><strong>NOT ACCREDITED — SELF-LEARNING ONLY.</strong> Free AI-generated degree simulations and course lessons for self-mastery and self-empowerment. No official degrees, diplomas, college credits, or professional qualifications are awarded. We are not affiliated with the institutions referenced; these are not their exact teaching or official courseware.</p>
            <p className="text-xs">Course PDFs are limited to 3 downloads in any rolling 24 hours per device. Your first download includes a one-time agreement; learning in the in-site AI is always available.</p>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input type="search" aria-label="Search free degree and course PDFs" placeholder="Search degrees, courses, subjects…" value={query} onChange={(event) => setQuery(event.target.value)} className="h-11 pl-9 text-base" />
          </div>
          <p role="status" aria-live="polite" className="text-xs text-muted-foreground">
            {results.length} {results.length === 1 ? 'PDF' : 'PDFs'} available
          </p>
          {results.length > 0 ? (
            <ul className="space-y-3">
              {results.map((lesson) => (
                <li key={lesson.id} className="space-y-2 border-b border-border pb-3">
                  <p className="text-xs text-primary">{lesson.kind} · Free PDF · Non-accredited self-study</p>
                  <h3 className="break-words font-semibold">{lesson.title}</h3>
                  <p className="break-words text-sm text-muted-foreground">{lesson.description}</p>
                  <CourseDownloadButton lesson={lesson} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-2 text-sm text-muted-foreground">
              {publicLessons.length === 0 ? 'No public lesson PDFs have been added yet.' : 'No matching lessons. Try another subject or course name.'}
            </p>
          )}
          <p className="text-xs text-muted-foreground">For educational and research purposes only. Not a substitute for formal education, professional licensing, or graduate admissions.</p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}