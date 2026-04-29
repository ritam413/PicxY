"use client"

import { useQuery } from "@tanstack/react-query"

import { fetchAssetById } from "../api/fetchAssetApi"
import { assetKeys } from "./useAssets"
import { Asset } from "../types/Asset.types"

export function useAsset(id:string){
    return useQuery<Asset,Error>({
        queryKey: assetKeys.detail(id),
        queryFn: () => fetchAssetById(id),
        enabled: Boolean(id),
        staleTime: 1000 * 60 * 3600, // 5 minutes
        gcTime: 1000 * 60 * 3500, // 10 minutes
    })
}