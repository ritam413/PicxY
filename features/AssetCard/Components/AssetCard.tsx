"use client"

import { memo, useState } from 'react'
import { useRouter } from 'next/navigation'

import { FaGripVertical } from 'react-icons/fa'

import { AssetCardProps } from '../types/Asset.types'
import { useAssetactions } from '../hooks/useAssetActions'
import ActionDropdown from './ActionDropdown'

// here use the share component import


export const AssetCard = memo(function AssetCard({
  asset,
  isCommunity,
  onDeleteSuccess,
  onVisibilityUpdate,
}: AssetCardProps) {
  const router = useRouter()
  const [isActionOpen, setIsActionOpen] = useState(false);

  const { isPublic, mediaUrl, handleDownloadMedia, handleUpdateVisiblity, handleDelete } = useAssetactions({
    asset,
    onDeleteSuccess,
    onVisibilityUpdate
  })

  return (
    <div className="card bg-base-100 shadow-xl image-full group transform-gpu transition-all duration-300 hover:scale-105">
      <img
        src={mediaUrl}
        alt={asset.title}
        className={`w-full h-full object-cover transition duration-300
          ${isActionOpen ? "blur-sm z-50" : "blur-none"}`} 
      />

      <div className="card-body p-4 justify-between">
        {/* Visibility badge */}
        {!isCommunity && (
          <div className="absolute top-4 left-4">
            <span
              className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-white drop-shadow-2xl shadow-lg ${isPublic ? "bg-green-500/50" : "bg-red-600/50"
                }`}
            >
              {isPublic ? "P" : "R"}
            </span>
          </div>
        )}

        <ActionDropdown onOpenChange={setIsActionOpen}
 asset={asset} isPublic={isPublic} isCommunity={isCommunity} handleDownloadMedia={handleDownloadMedia} handleDelete={handleDelete} handleUpdateVisiblity={handleUpdateVisiblity} />
        {/* Title */}
        <div>
          <h2 className="card-title text-white text-lg font-bold drop-shadow-md">
            {asset.title}
          </h2>
        </div>
      </div>
    </div>
  )
});