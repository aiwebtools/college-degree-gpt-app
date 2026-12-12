
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import GlassMorphism from './ui/GlassMorphism';
import { Button } from '@/components/ui/button';
import { X, ExternalLink, Home, BookOpen, Wrench, MessageCircle, MoreHorizontal, Download } from 'lucide-react';
import { createTimePortalEffect, createInternalPortalEffect } from '@/utils/timeEffects';
import PublicLessonLibrary from './PublicLessonLibrary';
import ChatGptRetirementNotice from './ChatGptRetirementNotice';

// Mortarboard silhouette used for the menu toggle.
const GradCapIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <polygon points="12,3.2 22.5,8.4 12,13.6 1.5,8.4" fill="currentColor" />
    <path d="M6.2 10.9v4.6c0 1.9 2.6 3.2 5.8 3.2s5.8-1.3 5.8-3.2v-4.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M19.6 9.6v5.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="19.6" cy="16.4" r="1.5" fill="currentColor" />
  </svg>
);

const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleInternalChat = (e: React.MouseEvent) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    createInternalPortalEffect(navigate, '/chat', 'Open College Degree GPT');
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleExternalLink = (url: string, buttonText: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    createTimePortalEffect(url, buttonText);
  };

  const AIWEBTOOLS_URL = 'https://aiwebtools.lovable.app/?via=aiwebtools';

  return (
    <div className={cn('fixed top-0 left-0 right-0 z-50 transition-all duration-300', isScrolled ? 'py-3' : 'py-5')}>
      <GlassMorphism intensity={isScrolled ? 'high' : 'low'} className={cn('mx-4 sm:mx-6 lg:mx-8 transition-all duration-300', isScrolled && 'shadow-lg')}>
        <div className="flex items-center justify-between px-4 sm:px-6 py-3">
          <div className="flex min-w-0 items-center space-x-2">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-primary">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div className="flex min-w-0 flex-col">
              <span className="font-bold text-lg tracking-tight text-gray-900 dark:text-white">College Degree GPT</span>
              <span className="italic text-[11px] text-primary/80 font-serif" style={{ fontFamily: '"Great Vibes","Pinyon Script","Dancing Script",cursive' }}>a product of imagination</span>
              <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">Non-Accredited · Self-Learning</span>
              <a href="#" onClick={handleExternalLink(AIWEBTOOLS_URL, 'Presented by AWT PRODUCTIONS')} className="text-xs text-gray-700 dark:text-gray-300 hover:underline">Presented by AWT PRODUCTIONS</a>
            </div>
          </div>
          
          {/* The menu is available at every screen size, including the PDF library. */}
          <div className="flex shrink-0 items-center space-x-2">
            <Button size="sm" variant="outline" className="rounded-full hidden xl:flex items-center gap-1.5 bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100" onClick={handleExternalLink(AIWEBTOOLS_URL, 'More AI Tools (External Site)')}>
              More AI Tools (EXTERNAL SITE) <ExternalLink className="h-3.5 w-3.5" />
            </Button>
            <div className="hidden lg:flex items-center gap-2">
              <Button size="sm" className="rounded-full px-6 bg-red-500 hover:bg-red-600 text-white" onClick={handleInternalChat}>
                USE COLLEGE DEGREE GPT (IN-SITE VERSION)
              </Button>
              <Button size="sm" variant="outline" className="rounded-full px-6" onClick={handleExternalLink('https://chatgpt.com/plugins/plugin_8043d1c491b88191b67a77745b01f02f', 'TRY THE CHATGPT PLUGIN FREE')}>
                TRY THE CHATGPT PLUGIN FREE
              </Button>
            </div>
            <Button
              variant="outline"
              className="menu-toggle h-14 shrink-0 gap-2 rounded-xl px-3 sm:px-5"
              onClick={toggleMobileMenu}
              aria-label={mobileMenuOpen ? 'Close MENU' : 'Open MENU'}
              aria-expanded={mobileMenuOpen}
              aria-controls="navigation-menu"
            >
              {mobileMenuOpen ? <X className="h-7 w-7" /> : <GradCapIcon className="h-8 w-8" />}
              <span className="text-sm font-extrabold tracking-widest">MENU</span>
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav id="navigation-menu" aria-label="Tools and free learning resources" className="premium-menu max-h-[calc(100dvh-10rem)] overflow-y-auto overscroll-contain rounded-b-xl border-t border-primary/40 px-4 pt-5 pb-6 space-y-4 text-foreground">
            <Button size="sm" className="w-full h-12 rounded-full text-xs sm:text-sm whitespace-normal leading-tight bg-red-500 hover:bg-red-600 text-white" onClick={handleInternalChat}>
              USE COLLEGE DEGREE GPT (IN-SITE VERSION)
            </Button>
            <p className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm leading-relaxed">
              <strong>Not accredited. For self-learning and self-empowerment only.</strong> The AI chat, lessons, and degree simulations do not award degrees, college credits, or official qualifications.
            </p>
            <Button size="sm" variant="outline" className="w-full h-12 rounded-full text-xs sm:text-sm whitespace-normal leading-tight" onClick={handleExternalLink('https://chatgpt.com/plugins/plugin_8043d1c491b88191b67a77745b01f02f', 'TRY THE CHATGPT PLUGIN FREE')}>
              TRY THE CHATGPT PLUGIN FREE
            </Button>
            <ChatGptRetirementNotice compact />
            <Button
              variant="outline"
              className="h-auto min-h-12 w-full justify-start gap-3 whitespace-normal py-3 text-left text-sm"
              onClick={handleExternalLink('https://docs.google.com/document/u/0/d/1TpVG9pncULpkHy9IhAjyXIgScyTW703Lf-IQKkXeJs4/pub?pli=1', 'Download College Degree GPT Prompt (External Document)')}
            >
              <Download className="h-5 w-5 shrink-0" />
              <span>Download College Degree GPT Prompt <span className="block text-xs text-muted-foreground">(EXTERNAL DOCUMENT)</span></span>
            </Button>
            <PublicLessonLibrary />
            <a href="#" onClick={handleExternalLink(AIWEBTOOLS_URL, 'AiWebTools Home (External Site)')}
              className="flex items-center gap-3 py-3 px-4 text-sm font-medium rounded-lg border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100 text-blue-800 hover:from-blue-100 hover:to-blue-200 hover:shadow-lg hover:shadow-blue-200/50 transition-all duration-300 transform hover:scale-105 glow-blue">
              <Home className="h-5 w-5" />
              AiWebTools Home (EXTERNAL SITE)
            </a>
            <a href="#" onClick={handleExternalLink('https://chatgpt.com/g/g-6730d59e8e648190be4221e319aad5cd-learn-any-course-gpt', 'TRY THE CHATGPT PLUGIN FREE')}
              className="flex items-center gap-3 py-3 px-4 text-sm font-medium rounded-lg border-2 border-green-200 bg-gradient-to-r from-green-50 to-green-100 text-green-800 hover:from-green-100 hover:to-green-200 hover:shadow-lg hover:shadow-green-200/50 transition-all duration-300 transform hover:scale-105 glow-green">
              <BookOpen className="h-5 w-5" />
              TRY THE CHATGPT PLUGIN FREE
            </a>
            <a href="#" onClick={handleExternalLink('https://learnanyskillgpt.lovable.app/', 'Learn Any Skill GPT (External Site)')}
              className="flex items-center gap-3 py-3 px-4 text-sm font-medium rounded-lg border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-purple-100 text-purple-800 hover:from-purple-100 hover:to-purple-200 hover:shadow-lg hover:shadow-purple-200/50 transition-all duration-300 transform hover:scale-105 glow-purple">
              <Wrench className="h-5 w-5" />
              Learn Any Skill GPT (EXTERNAL SITE)
            </a>
            <a href="#" onClick={handleExternalLink('https://talk-to-history-gpt.lovable.app/', 'Talk to History GPT (External Site)')}
              className="flex items-center gap-3 py-3 px-4 text-sm font-medium rounded-lg border-2 border-orange-200 bg-gradient-to-r from-orange-50 to-orange-100 text-orange-800 hover:from-orange-100 hover:to-orange-200 hover:shadow-lg hover:shadow-orange-200/50 transition-all duration-300 transform hover:scale-105 glow-orange">
              <MessageCircle className="h-5 w-5" />
              Talk to History GPT (EXTERNAL SITE)
            </a>
            <a href="#" onClick={handleExternalLink(AIWEBTOOLS_URL, 'More AI Tools (External Site)')}
              className="flex items-center gap-3 py-3 px-4 text-sm font-medium rounded-lg border-2 border-pink-200 bg-gradient-to-r from-pink-50 to-pink-100 text-pink-800 hover:from-pink-100 hover:to-pink-200 hover:shadow-lg hover:shadow-pink-200/50 transition-all duration-300 transform hover:scale-105 glow-pink">
              <MoreHorizontal className="h-5 w-5" />
              More AI Tools (EXTERNAL SITE)
            </a>
          </nav>
        )}
      </GlassMorphism>
    </div>
  );
};
export default Navbar;
