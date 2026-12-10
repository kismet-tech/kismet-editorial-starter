import { useEffect, useRef, useState } from 'react';

export function useCalendarMonths() {
    const container = useRef<HTMLDivElement>(null);
    const [months, setMonths] = useState(1);
    useEffect(() => {
        const el = container.current;
        if (!el) return;
        const observer = new ResizeObserver(([entry]) =>
            setMonths(entry.contentRect.width >= 704 ? 2 : 1)
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);
    return { container, months };
}
