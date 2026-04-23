"use client";

import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Asset } from "@/features/AssetCard/types/Asset.types";


const fetchMedia = async (): Promise<Asset[]> => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/image/Images`,
    { credentials: "include",
      method: "GET",
     },
    
  );

  if (!res.ok) throw new Error("Fetch failed");

  return res.json();
};

export const useMedia = () => {
  const queryClient = useQueryClient();

  const query = useQuery<Asset[]>({
    queryKey: ["media"],
    queryFn: fetchMedia,

    placeholderData: (prev) => prev,
  });

  // 🔥 REPLACES onSuccess
  useEffect(() => {
    if (!query.data) return;

    queryClient.setQueryData<Asset[]>(["media"], (oldData) => {
      if (!oldData) return query.data;

      const oldMap = new Map<string, Asset>(
        oldData.map((item) => [item._id, item])
      );

      return query.data.map((item) => {
        const existing = oldMap.get(item._id);

        // preserve reference if unchanged
        if (
          existing &&
          existing.url === item.url &&
          existing.type === item.type
        ) {
          return existing;
        }

        return item;
      });
    });
  }, [query.data, queryClient]);

  return query;
};