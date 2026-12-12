import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, GraduationCap } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import type { PublicLesson } from '@/data/publicLessons';
import {
  acceptCourseAgreement,
  getCourseDownloadStatus,
  hasAcceptedCourseAgreement,
  readCourseDownloadTimes,
  recordCourseDownload,
} from '@/lib/courseDownloads';
import { createInternalPortalEffect } from '@/utils/timeEffects';

type DialogMode = 'agreement' | 'limit' | null;

export default function CourseDownloadButton({ lesson }: { lesson: PublicLesson }) {
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [nextAvailableAt, setNextAvailableAt] = useState<number | null>(null);
  const navigate = useNavigate();

  const startDownload = () => {
    const now = Date.now();
    const status = getCourseDownloadStatus(readCourseDownloadTimes(now), now);
    if (!status.canDownload) {
      setNextAvailableAt(status.nextAvailableAt);
      setDialogMode('limit');
      return;
    }

    recordCourseDownload(now);
    const anchor = document.createElement('a');
    anchor.href = lesson.pdfPath;
    anchor.download = lesson.pdfPath.split('/').pop() || `${lesson.id}.pdf`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const handleDownloadClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (!hasAcceptedCourseAgreement()) {
      setDialogMode('agreement');
      return;
    }
    startDownload();
  };

  const agreeAndDownload = () => {
    acceptCourseAgreement();
    startDownload();
  };

  const openInSiteClass = () => {
    setDialogMode(null);
    createInternalPortalEffect(navigate, '/chat', 'Start learning now');
  };

  return (
    <>
      <Button asChild variant="outline" size="sm" className="h-auto min-h-11 max-w-full whitespace-normal text-left">
        <a href={lesson.pdfPath} download onClick={handleDownloadClick} aria-label={`Download ${lesson.title} PDF`}>
          <Download className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />
          Download PDF
        </a>
      </Button>

      <AlertDialog open={dialogMode !== null} onOpenChange={(open) => !open && setDialogMode(null)}>
        <AlertDialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto p-5 sm:p-6">
          {dialogMode === 'agreement' ? (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>Before you download: self-mastery, not a degree</AlertDialogTitle>
                <AlertDialogDescription asChild>
                  <div className="space-y-3 text-left text-sm leading-relaxed text-muted-foreground">
                    <p>
                      These are <strong className="text-foreground">free, debt-free, no-strings educational materials</strong> for self-mastery and self-taught learning.
                    </p>
                    <p>
                      This is <strong className="text-foreground">not an accredited degree or degree program</strong>, and no college credit or official qualification is awarded.
                    </p>
                    <p>
                      This AI-generated course emulates the named institution’s course load and instruction style, but it is <strong className="text-foreground">not the institution’s exact teaching content or official courseware</strong>. College Degree GPT and AI Web Tools are not affiliated with, endorsed by, or sponsored by that institution.
                    </p>
                    <p>You only need to accept this once on this device. Course PDFs are limited to 3 downloads in any rolling 24-hour period.</p>
                  </div>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="gap-2 sm:space-x-0">
                <AlertDialogCancel>Not now</AlertDialogCancel>
                <AlertDialogAction onClick={agreeAndDownload}>I understand and agree — download</AlertDialogAction>
              </AlertDialogFooter>
            </>
          ) : (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>You’ve reached 3 course downloads</AlertDialogTitle>
                <AlertDialogDescription asChild>
                  <div className="space-y-3 text-left text-sm leading-relaxed text-muted-foreground">
                    <p>Your next course PDF unlocks {nextAvailableAt ? new Date(nextAvailableAt).toLocaleString() : 'after the 24-hour window'}.</p>
                    <p>You do not have to wait to learn. Start a free in-site class now and keep studying any subject.</p>
                  </div>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="gap-2 sm:space-x-0">
                <AlertDialogCancel>Close</AlertDialogCancel>
                <AlertDialogAction onClick={openInSiteClass}>
                  <GraduationCap className="mr-2 h-4 w-4" aria-hidden="true" />
                  Start Learning Now (IN-SITE VERSION)
                </AlertDialogAction>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
