import { useEffect, useRef } from 'react';
import type Lenis from 'lenis';
import { initSmoothScroll } from '@/shared/utils/smoothScroll';
import { MembershipHeroSection } from '@/features/membership/components/MembershipHeroSection';
import { WhyJoinSection } from '@/features/membership/components/WhyJoinSection';
import { MembershipBenefitsSection } from '@/features/membership/components/MembershipBenefitsSection';
import { RecruitmentSection } from '@/features/membership/components/RecruitmentSection';
import { SEO } from '@/SEO';

export const MembershipPage = () => {
    const lenisRef = useRef<Lenis | null>(null);

    useEffect(() => {
        const cleanup = initSmoothScroll(lenisRef);
        return cleanup;
    }, []);

    const handleScrollToPositions = () => {
        const element = document.getElementById('positions');
        if (lenisRef.current && element) {
            lenisRef.current.scrollTo(element, { offset: -40 });
        } else if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <>
            <SEO
                title="Join IEEE CUSB"
                description="Become a member of IEEE Cairo University Student Branch and kickstart your technical journey."
            />
            <div className="bg-background">
                <MembershipHeroSection onJoinClick={handleScrollToPositions} />
                <WhyJoinSection />
                <MembershipBenefitsSection />
                <RecruitmentSection />
            </div>
        </>
    );
};

export default MembershipPage;
