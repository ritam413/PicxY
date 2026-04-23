import SkeletonCard from "./SkeletonCard.jsx";
import { Skeleton } from '@/components/ui/skeleton';
export default function SkeletonGrid({ITEMS_PER_PAGE}: {ITEMS_PER_PAGE: number}) {
    return (
        // Mirror the exact masonry column classes from the real grid
        <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 2xl:columns-5 gap-6">
            {Array.from({ length: ITEMS_PER_PAGE }).map((_, i) => (
                <div key={i} className="break-inside-avoid mb-6">
                    {/*
            Random height via a lookup so the masonry shape looks realistic,
            not a boring uniform grid. Heights cycle through 5 values.
          */}
                    <Skeleton
                        className="w-full rounded-xl bg-zinc-800"
                        style={{ height: [180, 240, 160, 300, 210][i % 5] }}
                    />
                </div>
            ))}
        </div>
    );
}

