"use client";

import { useState } from "react";
import LoadingSpinner from "@/components/loadingSpinner";
import Image from "next/image";
import type { Gift } from "@/types";

interface Props {
  gift: Gift;
  headingLevel: "h2" | "h3";
  onSelectGift: () => void;
}

export default function GiftCard({ gift, headingLevel, onSelectGift }: Props) {
  const [loading, setLoading] = useState(true);
  const Heading = headingLevel;
  return (
    <div
      className="card-shine gradient-border bg-white rounded-2xl p-6 flex flex-col gap-4 items-center cursor-pointer transition-all duration-300 hover:-translate-y-2 hover:shadow-xl group"
      onClick={onSelectGift}
    >
      {/* Image with gradient ring */}
      <div className="relative w-44 h-44 rounded-2xl overflow-hidden bg-gradient-to-br from-brand-blue-pale to-brand-pink-pale flex items-center justify-center p-1">
        <div className="w-full h-full rounded-xl overflow-hidden bg-white relative">
          {gift.imageUrl ? (
            <>
              {loading && <LoadingSpinner color="blue" />}
              <Image
                width={176}
                height={176}
                src={gift.imageUrl}
                alt={gift.name}
                className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-110 ${
                  loading ? "opacity-0" : "opacity-100"
                }`}
                onLoad={() => setLoading(false)}
              />
            </>
          ) : (
            <div className="w-full h-full bg-linear-to-br from-brand-blue to-brand-pink flex items-center justify-center">
              <span className="text-5xl" aria-hidden="true">
                🎁
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Name */}
      {/* Name: the button makes the card reachable and openable with the keyboard;
          its click bubbles up to the card's onClick. */}
      <Heading className="font-heading text-brand-blue-dark text-lg font-bold transition-colors duration-200 group-hover:text-brand-pink">
        <button
          type="button"
          className="cursor-pointer rounded-md [text-align:inherit] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink/50"
        >
          {gift.name}
        </button>
      </Heading>

      {/* Price badge */}
      <span className="inline-flex items-center gap-1 bg-gradient-to-r from-brand-blue to-brand-pink text-white text-sm font-semibold px-4 py-1 rounded-full">
        ${gift.price}
      </span>
    </div>
  );
}
