import './Skeleton.css';

const Skeleton = ({ width, height, borderRadius, className = '' }) => {
    const style = {
        width: width || '100%',
        height: height || '1rem',
        borderRadius: borderRadius || 'var(--radius-sm)'
    };

    return <div className={`skeleton ${className}`} style={style} />;
};

export const PhotoCardSkeleton = () => {
    return (
        <div className="skeleton-card">
            <Skeleton height="200px" borderRadius="var(--radius-lg)" className="skeleton-card__image" />
            <div className="skeleton-card__content">
                <Skeleton width="40%" height="0.8rem" className="skeleton-card__category" />
                <Skeleton width="80%" height="1.5rem" className="skeleton-card__title" />
                <Skeleton width="100%" height="0.9rem" />
                <Skeleton width="90%" height="0.9rem" />
                <div className="skeleton-card__meta">
                    <Skeleton width="30px" height="30px" borderRadius="50%" />
                    <Skeleton width="50%" height="0.8rem" />
                </div>
            </div>
        </div>
    );
};

export default Skeleton;
