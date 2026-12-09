import { useEffect } from 'react';
import { initSmoothScroll } from '@/shared/utils/smoothScroll';
import { PageHeroSection } from '@/shared/components/PageHeroSection';
import { WorkshopsListSection } from '@/features/workshops/components/WorkshopsListSection';
import { SEO } from '@/SEO';

export const WorkshopsPage = () => {
    // Initialize smooth scroll
    useEffect(() => {
        const cleanup = initSmoothScroll();
        return cleanup;
    }, []);

    return (
        <>
            <SEO
                title="Workshops"
                description="Hands-on technical workshops and training tracks organized by IEEE CUSB."
            />
            <div className="bg-background">
                <PageHeroSection
                    eyebrow="Events • Workshops • Networking"
                    title="Workshops"
                    description="Discover our latest technical, social,  and hands-on workshops designed to empower future engineers. Join us for unforgettable experiences that shape your career."
                />
                <WorkshopsListSection />
            </div>
        </>
    );
};

export default WorkshopsPage;
