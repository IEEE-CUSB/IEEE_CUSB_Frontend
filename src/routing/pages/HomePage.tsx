import { useEffect, useState } from 'react';
import { initSmoothScroll } from '@/shared/utils/smoothScroll';
import { HeroSection } from '@/features/home/components/HeroSection';
import { StatsSection } from '@/features/home/components/StatsSection';
import { UpcomingEventsSection } from '@/features/home/components/UpcomingEventsSection';
import { AboutIEEESection } from '@/features/home/components/AboutIEEESection';
import { EmpoweringSection } from '@/features/home/components/EmpoweringSection';
import { TeamSection } from '@/features/home/components/TeamSection';
import { SEO } from '@/SEO';

export const HomePage = () => {
    // Initialize smooth scroll
    useEffect(() => {
        const cleanup = initSmoothScroll();
        return cleanup;
    }, []);

    // Auto-expanding cards state
    const [activeCardIndex, setActiveCardIndex] = useState(0);

    // Auto-rotate cards every 4 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            setActiveCardIndex(prev => (prev + 1) % 3);
        }, 4000);

        return () => clearInterval(interval);
    }, []);

    return (
        <>
            <SEO
                title="IEEE CUSB"
                description="Official website of IEEE Cairo University Student Branch — empowering students through technical workshops, events, and innovation."
            />
            <div className="bg-background">
                <HeroSection
                    activeCardIndex={activeCardIndex}
                    onCardExpand={setActiveCardIndex}
                />
                <StatsSection />
                <AboutIEEESection />
                <UpcomingEventsSection />
                <EmpoweringSection />
                <TeamSection />
            </div>
        </>
    );
};
