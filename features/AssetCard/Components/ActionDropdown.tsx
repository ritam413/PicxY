"use client";

import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";

import { Button } from "@/components/ui/button";
import { FaGripVertical } from "react-icons/fa";
import {
  FaPen,
  FaPaperPlane,
  FaDownload,
  FaClipboard,
} from "react-icons/fa6";

import { Asset } from "../types/Asset.types";

interface Props {
  asset: Asset;
  isPublic: boolean;
  isCommunity?: boolean;
  handleDownloadMedia: () => void;
  onOpenChange?: (open: boolean) => void;
}

export default function ActionDropdown({
  asset,
  handleDownloadMedia,
  onOpenChange,
}: Props) {
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);

  const holdTimer = useRef<NodeJS.Timeout | null>(null);
  const closeTimer = useRef<NodeJS.Timeout | null>(null);

  const mediaUrl = asset.originalUrl ?? asset.url ?? "";

  // 🎬 ENTRY ANIMATION
  useEffect(() => {
    if (!menuRef.current || !open) return;

    const items = menuRef.current.querySelectorAll(".action-btn");

    gsap.fromTo(
      items,
      { opacity: 0, scale: 0, y: 20 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        stagger: 0.06,
        duration: 0.35,
        ease: "back.out(1.7)",
      }
    );
  }, [open]);

  // 🟢 OPEN
  const openMenu = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);

    setOpen(true);
    onOpenChange?.(true);
  };

  // 🔴 CLOSE (with animation)
  const closeMenu = () => {
    if (!menuRef.current) return;

    const items = menuRef.current.querySelectorAll(".action-btn");

    gsap.to(items, {
      opacity: 0,
      scale: 0,
      duration: 0.2,
      stagger: 0.04,
      onComplete: () => {
        setOpen(false);
        onOpenChange?.(false);
      },
    });
  };

  // hover + hold
  const handleMouseEnter = openMenu;

  const handleMouseLeave = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(closeMenu, 800);
  };

  const handleMouseDown = () => {
    holdTimer.current = setTimeout(openMenu, 300);
  };

  const handleMouseUp = () => {
    if (holdTimer.current) clearTimeout(holdTimer.current);
  };

  // 📋 Copy
  const handleCopy = async () => {
    await navigator.clipboard.writeText(mediaUrl);
  };

  // 🧹 Cleanup
  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
      if (holdTimer.current) clearTimeout(holdTimer.current);
    };
  }, []);

  return (
    <div
      className="absolute top-4 right-4"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
    >
      {/* Trigger */}
      <Button size="icon" variant="ghost" className="rounded-full text-white">
        <FaGripVertical />
      </Button>

      {/* 🌫️ Radial Glass Menu */}
      {open && (
        <div className="absolute top-0 right-0  w-44 h-44 translate-x-[0] translate-y-[0%]  flex items-center justify-center z-[99999]">
          <div
            ref={menuRef}
            className="
              relative w-40 h-40 rounded-full
              bg-white/10
              backdrop-blur-xl
              border border-white/20
              z-[9999]
              shadow-[0_0_40px_rgba(255,255,255,0.15)]
              flex items-center justify-center
            "
          >
            {/* Edit - Top Right */}
            <ActionBtn
              position="top-right"
              icon={<FaPen />}
              onClick={() =>
                router.push(`/edit/${encodeURIComponent(mediaUrl)}`)
              }
            />

            {/* Share - Bottom Right */}
            <ActionBtn
              position="bottom-right"
              icon={<FaPaperPlane />}
              onClick={() =>
                window.open(
                  `https://twitter.com/intent/tweet?url=${mediaUrl}`
                )
              }
            />

            {/* Download - Bottom Left */}
            <ActionBtn
              position="bottom-left"
              icon={<FaDownload />}
              onClick={handleDownloadMedia}
            />

            {/* Copy - Top Left */}
            <ActionBtn
              position="top-left"
              icon={<FaClipboard />}
              onClick={handleCopy}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// 🔘 Button
function ActionBtn({
  icon,
  onClick,
  position,
}: {
  icon: React.ReactNode;
  onClick: () => void;
  position: "top-right" | "bottom-right" | "bottom-left" | "top-left";
}) {
  const positionStyles = {
    "top-right": {
      top: "8px",
      right: "8px",
    },
    "bottom-right": {
      bottom: "8px",
      right: "8px",
    },
    "bottom-left": {
      bottom: "8px",
      left: "8px",
    },
    "top-left": {
      top: "8px",
      left: "8px",
    },
  };

  return (
    <button
      onClick={onClick}
      className={`
        action-btn
        absolute
        w-10 h-10 rounded-full
        bg-white text-black
        shadow-lg
        flex items-center justify-center
        hover:scale-110
        transition
        z-50
      `}
      style={{
        ...positionStyles[position],
      }}
    >
      {icon}
    </button>
  );
}