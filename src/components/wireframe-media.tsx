type WireframeMediaProps = { label: string; ratio?: 'landscape' | 'card' | 'portrait' };

export function WireframeMedia({ label, ratio = 'card' }: WireframeMediaProps) {
    return (
        <div className={`wireframe-media ratio-${ratio}`} aria-label={label} role="img">
            <span>{label}</span>
        </div>
    );
}
