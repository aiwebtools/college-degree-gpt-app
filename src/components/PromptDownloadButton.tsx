import type { ComponentProps, ReactNode } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PromptDownloadButtonProps extends Pick<ComponentProps<typeof Button>, 'variant' | 'size' | 'className'> {
  children?: ReactNode;
}

export const PROMPT_DOWNLOAD_PATH = '/downloads/college-degree-gpt-prompt.txt';

export default function PromptDownloadButton({
  children = 'Download the Free Open-Source Prompt',
  variant = 'outline',
  size = 'lg',
  className = '',
}: PromptDownloadButtonProps) {
  return (
    <Button asChild variant={variant} size={size} className={className}>
      <a href={PROMPT_DOWNLOAD_PATH} download="college-degree-gpt-prompt.txt">
        <Download className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{children}</span>
      </a>
    </Button>
  );
}
