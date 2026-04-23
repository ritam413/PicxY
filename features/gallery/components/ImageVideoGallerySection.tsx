import React, {
    useState, useEffect, useMemo, useRef, useCallback,
} from 'react';
import gsap from 'gsap'


import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

import { AssetCard } from '@/features/AssetCard/Components/AssetCard';
import { useMedia } from '../hooks/useMedia';
import { Asset } from '@/features/AssetCard/types/Asset.types';
import SkeletonGrid from '@/features/Skeleton/SkeletonGrid';

const NEXT_PUBLIC_ITEMS_IN_PAGE = Number(process.env.NEXT_PUBLIC_ITEMS_IN_PAGE || 15);

const FILTERS: { value: string; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'image', label: 'Images' },
    { value: 'design', label: 'Designs' },
    { value: 'video', label: 'Videos' },
];

export const ImageVideoGridSelection = () => {
    const [displayAssets, setDisplayAssets] = useState<Asset[]>([]);;
    const [hasMore, setHasMore] = useState(true);
    const [filter, setFilter] = useState("all");



    // Ref to the invisible sentinel div at the bottom of the grid.
    // IntersectionObserver watches this; when it enters the viewport we load more.
    const sentinelRef = useRef<HTMLDivElement | null>(null)

    // Ref to the masonry grid wrapper — GSAP targets children inside here.
    const gridRef = useRef<HTMLDivElement | null>(null);

    // Track how many items were displayed *before* the last batch was added,
    // so we can tell GSAP to animate only the *new* cards.
    const prevCountRef = useRef(0);

    const { data: allAssets = [], isLoading } = useMedia();


    // --- Filtering (memoised) --------------------------------------------------
    const filteredAssets = useMemo(() => {
        if (filter === 'all') return allAssets;
        return allAssets.filter((a: Asset) => a.type === filter);
    }, [allAssets, filter]);//here typecast the (a:any) to the actual type of asset you have, this is just a placeholder

    // When the filter changes, reset the displayed slice to the first page.
    useEffect(() => {
        prevCountRef.current = 0; // reset animation bookmark
        const slice = filteredAssets.slice(0, NEXT_PUBLIC_ITEMS_IN_PAGE);
        setDisplayAssets(slice);
        setHasMore(filteredAssets.length > NEXT_PUBLIC_ITEMS_IN_PAGE);
    }, [filteredAssets]);


    const loadMore = useCallback(() => {
        if (!hasMore) return;
        if (displayAssets.length >= filteredAssets.length) {
            setHasMore(false);
            return;
        }

        prevCountRef.current = displayAssets.length

        const nextSlice = filteredAssets.slice(
            displayAssets.length,
            displayAssets.length + NEXT_PUBLIC_ITEMS_IN_PAGE
        );
        setDisplayAssets((prev) => [...prev, ...nextSlice]);
    }, [displayAssets.length, filteredAssets, hasMore])

    // --- IntersectionObserver — sentinel-based infinite scroll -----------------
    // Fires loadMore() when the sentinel div scrolls into view.
    useEffect(() => {
        if (!sentinelRef.current) return;

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) loadMore();
        }, { rootMargin: '200px' });

        observer.observe(sentinelRef.current);

        return () => observer.disconnect();
    }, [loadMore, hasMore])


    // --- GSAP stagger — animate only newly added cards --------
    // Runs after every displayAssets change.
    // We skip index 0..prevCountRef.current-1 (already animated) and only
    // target the freshly appended cards via nth-child selector slice.
    useEffect(() => {
        if (!gridRef.current) return;

        const allCards = gridRef.current.querySelectorAll('.asset-card-wrapper')
        const newCards = Array.from(allCards).slice(prevCountRef.current)

        if (newCards.length === 0) return;

        gsap.set(newCards, { opacity: 0, y: 24 })

        gsap.to(newCards, {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: "power2.out",
            stagger: 0.06
        })
    }, [displayAssets])


    return (
        <section className="py-12 md:py-20 px-4 md:px-8 relative z-20 bg-black min-h-screen">
            <div className="max-w-7xl mx-auto">

                {/*
                    FILTER BAR
                    Using ShadCN ToggleGroup instead of raw <button>s.
                    Reason: ToggleGroup handles single-select aria semantics (role="radiogroup")
                    automatically, which raw buttons don't. It also gives us a consistent
                    controlled value prop that maps 1:1 to our filter state.
                */}
                <div className="flex justify-center mb-10">
                    <ToggleGroup
                        type="single"
                        value={filter}
                        onValueChange={(val) => {
                            // ToggleGroup fires "" if you click the active item (deselect).
                            // Guard: if val is empty keep the current filter.
                            if (val) setFilter(val);
                        }}
                        className="flex flex-wrap gap-3"
                    >
                        {FILTERS.map(({ value, label }: { value: string; label: string }) => (
                            <ToggleGroupItem
                                key={value}
                                value={value}
                                /*
                                  data-[state=on] targets the active toggle.
                                  We replicate your yellow gradient for the active state
                                  and an outlined style for inactive — same visual language,
                                  but now semantically correct.
                                */
                                className={`
                                    btn px-5 py-2 rounded-lg text-sm font-medium border transition-all duration-200
                                    hover:scale-105
                                    data-[state=off]:border-yellow-500 data-[state=off]:text-yellow-300
                                    data-[state=off]:hover:bg-yellow-500/20 data-[state=off]:hover:border-yellow-400
                                    data-[state=on]:bg-gradient-to-r data-[state=on]:from-yellow-400
                                    data-[state=on]:to-yellow-600 data-[state=on]:text-black data-[state=on]:border-transparent`
                                }
                            >
                                {label}
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                </div>

                {/* LOADING STATE — ShadCN Skeleton */}
                {isLoading ? (
                    <SkeletonGrid ITEMS_PER_PAGE={NEXT_PUBLIC_ITEMS_IN_PAGE} />
                ) : displayAssets.length > 0 ? (
                    <>
                        {/*
                            MASONRY GRID
                            CSS columns — same approach as your original.
                            We attach gridRef here so GSAP can querySelector inside it.
                            */
                        }
                        <div
                            ref={gridRef}
                            className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 2xl:columns-5 gap-6"
                        >
                            {displayAssets.map((asset) => (
                                /*
                                  .asset-card-wrapper is the GSAP selector handle.
                                  Using a class (not a ref array) keeps things clean —
                                  GSAP's querySelectorAll is plenty fast for this count.
                                */
                                <div
                                    key={asset._id ?? `initial-${asset.id}`}
                                    className="asset-card-wrapper break-inside-avoid mb-6"
                                    // Start invisible; GSAP will reveal it in the effect above.
                                    // This prevents a 1-frame flash before GSAP runs.
                                    style={{ opacity: 0 }}
                                >
                                    <AssetCard isCommunity={true} asset={asset} />
                                </div>
                            ))}
                        </div>

                        {/*
              SENTINEL + STATUS MESSAGES
              The sentinel is a zero-height div at the bottom.
              IntersectionObserver fires when it enters the viewport.
            */}
                        {hasMore ? (
                            <div ref={sentinelRef} className="h-1 w-full" aria-hidden="true" />
                        ) : (
                            <p className="text-center text-zinc-500 py-10 text-sm tracking-wide">
                                — All assets loaded —
                            </p>
                        )}
                    </>
                ) : (
                    <p className="text-center text-zinc-500 py-20 text-sm tracking-wide">
                        No {filter === 'all' ? 'assets' : `${filter}s`} found.
                    </p>
                )}
            </div>
        </section>
    )
}