"use client"

import { useQuery } from "@tanstack/react-query";

import { fetchAssets } from "../api/fetchAssetApi";
import { Asset } from "../types/Asset.types";

export const assetKeys = {
  /** All assets list — used by dashboard. */
  all: ["assets"] as const,
 
  /** Single asset detail — used by edit page. */
  detail: (id: string) => ["assets", id] as const,
};

export function useAssets(){
  return useQuery<Asset[],Error>({
    queryKey:assetKeys.all,
    queryFn:fetchAssets,
    staleTime: 1000 * 60 * 3600, // 5 minutes
    gcTime: 1000 * 60 * 3600, // 10 minutes
  })
}