"use client"
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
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
    const [displayAssets, setDisplayAssets] = useState<Asset[]>([]);
    const [hasMore, setHasMore] = useState(false);
    const [filter, setFilter] = useState("all");
    const [mounted, setMounted] = useState(false); // ✅ ADD

    const sentinelRef = useRef<HTMLDivElement | null>(null);
    const gridRef = useRef<HTMLDivElement | null>(null);
    const prevCountRef = useRef(0);
    const filteredAssetsRef = useRef<Asset[]>([]);
    const displayLengthRef = useRef(0);

    // ✅ No default [] here — avoids new reference on every render
    const { data: allAssets, isLoading } = useMedia();

    // ✅ Compute filtered list and sync the ref in one memo
    filteredAssetsRef.current = useMemo(() => {
        const assets = allAssets ?? []; // stable: only runs when allAssets changes
        if (filter === 'all') return assets;
        return assets.filter((a: Asset) => a.type === filter);
    }, [allAssets, filter]);

    // ✅ Use a primitive (number) as dep — arrays are never stable refs
    const allAssetsCount = allAssets?.length ?? 0;

    useEffect(() => {
        prevCountRef.current = 0;
        const assets = filteredAssetsRef.current;
        const slice = assets.slice(0, NEXT_PUBLIC_ITEMS_IN_PAGE);
        setDisplayAssets(slice);
        setHasMore(assets.length > NEXT_PUBLIC_ITEMS_IN_PAGE);
    }, [filter, allAssetsCount]); // ← primitives only, never an array

    displayLengthRef.current = displayAssets.length;

    const loadMore = useCallback(() => {
        const filtered = filteredAssetsRef.current;
        const currentLen = displayLengthRef.current;

        if (currentLen >= filtered.length) {
            setHasMore(false);
            return;
        }

        prevCountRef.current = currentLen;

        const nextSlice = filtered.slice(currentLen, currentLen + NEXT_PUBLIC_ITEMS_IN_PAGE);
        setDisplayAssets((prev) => [...prev, ...nextSlice]);
        setHasMore(currentLen + nextSlice.length < filtered.length);
    }, []); // stable forever

    useEffect(() => {
        if (!sentinelRef.current || !hasMore) return;
        const observer = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) loadMore(); },
            { rootMargin: '200px' }
        );
        observer.observe(sentinelRef.current);
        return () => observer.disconnect();
    }, [loadMore, hasMore]);

    useEffect(() => {
        if (!gridRef.current) return;
        const allCards = gridRef.current.querySelectorAll('.asset-card-wrapper');
        const newCards = Array.from(allCards).slice(prevCountRef.current);
        if (newCards.length === 0) return;
        gsap.set(newCards, { opacity: 0, y: 24 });
        gsap.to(newCards, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out", stagger: 0.06 });
    }, [displayAssets]);


    useEffect(() => {
        setMounted(true); // ✅ ADD — fires only on client, after hydration
    }, []);

    if (!mounted) return <SkeletonGrid ITEMS_PER_PAGE={NEXT_PUBLIC_ITEMS_IN_PAGE} />;
    return (
        <section className="py-12 md:py-20 px-4 md:px-8 relative z-20 bg-black min-h-screen">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-center mb-10">
                    <ToggleGroup
                        type="single"
                        value={filter}
                        onValueChange={(val) => { if (val) setFilter(val); }}
                        className="flex flex-wrap gap-3"
                    >
                        {FILTERS.map(({ value, label }) => (
                            <ToggleGroupItem key={value} value={value}
                                className={`
                                    btn px-5 py-2 rounded-lg text-sm font-medium border transition-all duration-200
                                    hover:scale-105
                                    data-[state=off]:border-yellow-500 data-[state=off]:text-yellow-300
                                    data-[state=off]:hover:bg-yellow-500/20 data-[state=off]:hover:border-yellow-400
                                    data-[state=on]:bg-gradient-to-r data-[state=on]:from-yellow-400
                                    data-[state=on]:to-yellow-600 data-[state=on]:text-black data-[state=on]:border-transparent`}
                            >
                                {label}
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                </div>

                {isLoading ? (
                    <SkeletonGrid ITEMS_PER_PAGE={NEXT_PUBLIC_ITEMS_IN_PAGE} />
                ) : displayAssets.length > 0 ? (
                    <>
                        <div ref={gridRef} className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 2xl:columns-5 gap-6">
                            {displayAssets.map((asset) => (
                                <div
                                    key={asset._id ?? `initial-${asset.id}`}
                                    className="asset-card-wrapper break-inside-avoid mb-6"
                                    style={{ opacity: 0 }}
                                >
                                    <AssetCard isCommunity={true} asset={asset} />
                                </div>
                            ))}
                        </div>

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
    );
};