import { useNavigate } from 'react-router-dom';
import { ErrorScreen } from '@ieee-ui/ui';
import { ROUTES } from '@/constants';
import { SEO } from '@/SEO';

/**
 * Not Found Page (404)
 */
export const NotFoundPage = () => {
    const navigate = useNavigate();

    return (
        <>
            <SEO
                title="Page Not Found"
                description="The page you are looking for does not exist."
                noIndex={true}
            />
            <div className="flex items-center justify-center min-h-[60vh] p-4 md:pt-28">
                <div className="w-full max-w-md">
                    <ErrorScreen
                        title="Page Not Found"
                        message="The page you are looking for does not exist."
                        actionText="Go back to Home"
                        onAction={() => navigate(ROUTES.HOME)}
                    />
                </div>
            </div>
        </>
    );
};
