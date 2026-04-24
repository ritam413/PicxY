import { useState } from "react";
import toast from "react-hot-toast";

import { updateAssetVisibility } from "../api/fetchAssetApi";
import { UseAssetActionsOptions,useAssetActionsReturn } from "../types/Asset.types";

export function useAssetactions({
    asset,
    onDeleteSuccess,
    onVisibilityUpdate
}: UseAssetActionsOptions): useAssetActionsReturn {
    
    const [isPublic, setIsPublic] = useState<boolean>(asset.isPublic);
    const [isUpdating, setIsUpdating] = useState<boolean>(false)
    const mediaUrl = asset.originalUrl ?? asset.url ?? "";

    const handleDownloadMedia = async () => {
        const response = await fetch(mediaUrl)
        const blob = await response.blob()
        const objectUrl = URL.createObjectURL(blob)

        const link = document.createElement("a")
        link.href = objectUrl
        link.download = asset.title ?? "download";
        document.body.appendChild(link)
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(objectUrl);
    }

    const handleUpdateVisiblity = async (e:React.ChangeEvent<HTMLSelectElement>) => {

        if (isUpdating) return;

        const newValue = e.target.value === "Public" //see here Caps Public
        if(newValue === isPublic) return;
        
        setIsUpdating(true)
        const oldStatus = isPublic
        setIsPublic((prev: boolean) => !prev)

        try {
            const data = await updateAssetVisibility(asset._id)
            toast.success(data.message) 
            onVisibilityUpdate?.(asset._id, newValue)
        } catch (err: any) {
            setIsPublic(oldStatus)
            const message = err instanceof Error ? err.message : "Failed to update visibility"
            toast.error(message)
        }finally {
            setIsUpdating(false)
        }
    }

    return {
        isPublic,
        mediaUrl,
        handleDownloadMedia,
        handleUpdateVisiblity,
        handleDelete: onDeleteSuccess ? () => onDeleteSuccess(asset._id) : undefined
    }
}

