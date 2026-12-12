import React from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import AnimatedSection from './AnimatedSection';
import GlassMorphism from './ui/GlassMorphism';
import { Button } from '@/components/ui/button';
import { createTimePortalEffect, createInternalPortalEffect } from '@/utils/timeEffects';

interface StepProps {
  number: number;
  title: string;
  description: string;
  delay?: number;
}

const Step: React.FC<StepProps> = ({
  number,
  title,
  description,
  delay = 0
}) => {
  return <AnimatedSection animation="fade-in-right" delay={delay} className="relative">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary flex items-center justify-center text-white text-xl font-semibold z-10">
          {number}
        </div>
        
        <div className="pt-1.5">
          <h3 className="text-xl font-semibold mb-2 text-white cursor-pointer transition-all duration-300 hover:scale-105 relative group">
            <span 
              className="relative z-10 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent font-bold tracking-wide"
              style={{
                textShadow: '0 0 10px rgba(59, 130, 246, 0.8), 0 0 20px rgba(147, 51, 234, 0.6), 0 0 30px rgba(34, 211, 238, 0.4)',
                filter: 'drop-shadow(0 0 8px rgba(59, 130, 246, 0.9))'
              }}
            >
              {title}
            </span>
            <div 
              className="absolute inset-0 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 opacity-0 group-hover:opacity-30 blur-sm transition-opacity duration-300 rounded-lg"
              style={{
                boxShadow: '0 0 20px rgba(59, 130, 246, 0.8), 0 0 40px rgba(147, 51, 234, 0.6)'
              }}
            ></div>
          </h3>
          <p className="text-muted-foreground">{description}</p>
        </div>
      </div>
      
      {number < 5 && <div className="absolute left-6 top-12 w-0.5 h-16 bg-gradient-to-b from-primary to-primary/10 ml-0"></div>}
    </AnimatedSection>;
};

const HowItWorks: React.FC = () => {
  const navigate = useNavigate();
  const handleExternalLink = (url: string, buttonText: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    createTimePortalEffect(url, buttonText);
  };
  const handleInternalChat = (e: React.MouseEvent) => {
    e.preventDefault();
    createInternalPortalEffect(navigate, '/chat', 'Open College Degree GPT');
  };

  return <section id="how-it-works" className="py-24 relative overflow-hidden bg-gray-800">
      <div className="absolute inset-0 bg-hero-pattern opacity-5"></div>
      
      <div className="section-container relative z-10">
        <AnimatedSection animation="fade-in" className="mb-16">
          <div className="max-w-4xl mx-auto">
            <div className="bg-yellow-100/20 border border-yellow-300/30 rounded-lg p-5 backdrop-blur-sm">
              <h3 className="text-lg font-semibold mb-2 text-yellow-300">Non-Accredited Self-Learning — Not a Degree Program</h3>
              <p className="text-white/90 mb-3">
                College Degree GPT offers AI-generated learning for self-mastery and self-empowerment. All classes and degree simulations are non-accredited self-study materials, not enrollment at a college or an official degree program. No degrees, college credits, or official qualifications are awarded. We are not affiliated with the institutions referenced; simulations are not their exact teaching or official courseware.
              </p>
              <p className="text-white/90">
                This service cannot be used as a substitute for formal education requirements on job applications, professional licensing, or graduate school admissions.
              </p>
            </div>
          </div>
        </AnimatedSection>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <AnimatedSection className="mb-8">
              <span className="chip mb-3">How Self-Learning Works · Non-Accredited</span>
              <h2 className="heading text-3xl md:text-4xl mb-4 text-white">Your Self-Paced Debt Free Educational Journey, Begins...</h2>
              <p className="subheading text-gray-200">College Degree GPT offers a complete self-paced learning experience, guiding you through everything from curriculum planning to step-by-step instructions and 24/7 personalized answers to your questions. Study on your own schedule, in your own way, at your own pace—without the risk of defaulting on student loans.</p>
            </AnimatedSection>
            
            <div className="space-y-12 mt-10">
              <Step number={1} title="Choose Your Self-Study Path" description="Choose a subject or degree-inspired simulation. A college can be a reference—not an affiliation, enrollment, or accredited qualification." delay={0.1} />
              
              <Step number={2} title="Review Course List" description="Receive a comprehensive list of all required and elective courses organized by year and semester." delay={0.2} />
              
              <Step number={3} title="Explore Course Outlines" description="Each course begins with a detailed outline covering learning objectives and module structure." delay={0.3} />
              
              <Step number={4} title="Complete Individual Lessons" description="Move through each lesson sequentially, with clear explanations, examples, and visual aids." delay={0.4} />
              
              <Step number={5} title="Build Your Knowledge & Self-Mastery" description="Advance from lesson to lesson on your schedule. Your reward is personal growth and understanding—not an official degree or college credit." delay={0.5} />
            </div>
          </div>
          
          <AnimatedSection animation="fade-in-left" delay={0.3} className="relative">
            <GlassMorphism className="p-4 md:p-6 overflow-hidden">
              <div className="rounded-xl overflow-hidden bg-white border border-border">
                <div className="p-4 border-b border-border bg-gray-100">
                  <div className="flex space-x-2 mb-3">
                    <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900">Psychology 101: Introduction to Psychology</h3>
                </div>
                
                <div className="p-5 space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-primary mb-2">COURSE OUTLINE</h4>
                    <div className="pl-4 border-l-2 border-primary/30 space-y-3">
                      <div>
                        <h5 className="font-medium text-gray-900">Module 1: Foundation of Psychology</h5>
                        <p className="text-sm text-gray-700">History, perspectives, and research methods</p>
                      </div>
                      <div>
                        <h5 className="font-medium text-gray-900">Module 2: Biological Basis of Behavior</h5>
                        <p className="text-sm text-gray-700">Neuroscience, genetics, and evolutionary psychology</p>
                      </div>
                      <div>
                        <h5 className="font-medium text-gray-900">Module 3: Cognitive Processes</h5>
                        <p className="text-sm text-gray-700">Perception, attention, memory, and language</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="pt-2">
                    <h4 className="text-sm font-semibold text-primary mb-2">CURRENT LESSON</h4>
                    <div className="bg-secondary/50 rounded-lg p-4">
                      <h5 className="font-medium mb-1 text-gray-900">1.2: Major Psychological Perspectives</h5>
                      <p className="text-sm text-gray-700 mb-3">
                        Today we'll explore the major theoretical frameworks that guide psychological inquiry, including behaviorism, psychoanalysis, cognitivism, humanism, and the biopsychosocial model.
                      </p>
                      <div className="flex justify-end">
                        <span className="chip bg-green-100 text-green-800">In Progress</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-secondary/30 p-4 flex flex-col sm:flex-row sm:flex-wrap justify-between items-stretch sm:items-center gap-2 border-t border-border">
                  <Button onClick={handleInternalChat} className="h-auto min-h-10 w-full sm:w-auto whitespace-normal break-words bg-red-500 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-600 transition-colors">
                    Use College Degree GPT (IN-SITE VERSION)
                  </Button>
                  <Button variant="outline" className="h-auto min-h-10 w-full sm:w-auto whitespace-normal break-words border border-primary text-primary px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/10 transition-colors" onClick={handleExternalLink('https://chatgpt.com/g/g-zF3j9G3Wd-college-degree-gpt', 'College Degree GPT ChatGPT Version (External)')}>
                    CHATGPT VERSION / EXTERNAL
                  </Button>
                </div>
              </div>
            </GlassMorphism>
            
            <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-primary/10 rounded-full filter blur-xl"></div>
            <div className="absolute -top-6 -left-6 w-32 h-32 bg-primary/5 rounded-full filter blur-xl"></div>
          </AnimatedSection>
        </div>
      </div>
    </section>;
};
export default HowItWorks;
