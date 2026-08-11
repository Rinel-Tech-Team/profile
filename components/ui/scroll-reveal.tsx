"use client";

import React, { useEffect, useRef, useState } from "react";

type AnimationVariant =
  | "fade-up"
  | "fade-down"
  | "fade-left"
  | "fade-right"
  | "zoom-in"
  | "flip-up";

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: AnimationVariant;
  delay?: number; // delay in ms
  duration?: number; // duration in ms
  className?: string;
  reAnimate?: boolean; // if true, re-animates every time element enters viewport (scroll up/down)
}

export function ScrollReveal({
  children,
  variant = "fade-up",
  delay = 0,
  duration = 700,
  className = "",
  reAnimate = true,
}: ScrollRevealProps) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        } else if (reAnimate) {
          setIsVisible(false);
        }
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -50px 0px",
      }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [reAnimate]);

  const getVariantStyles = () => {
    if (isVisible) {
      return {
        opacity: 1,
        transform: "translate3d(0, 0, 0) scale(1) rotateX(0deg)",
        filter: "blur(0px)",
      };
    }

    switch (variant) {
      case "fade-up":
        return {
          opacity: 0,
          transform: "translate3d(0, 45px, 0)",
          filter: "blur(4px)",
        };
      case "fade-down":
        return {
          opacity: 0,
          transform: "translate3d(0, -45px, 0)",
          filter: "blur(4px)",
        };
      case "fade-left":
        return {
          opacity: 0,
          transform: "translate3d(-50px, 0, 0)",
          filter: "blur(4px)",
        };
      case "fade-right":
        return {
          opacity: 0,
          transform: "translate3d(50px, 0, 0)",
          filter: "blur(4px)",
        };
      case "zoom-in":
        return {
          opacity: 0,
          transform: "scale(0.9) translate3d(0, 20px, 0)",
          filter: "blur(4px)",
        };
      case "flip-up":
        return {
          opacity: 0,
          transform: "perspective(1000px) rotateX(-15deg) translate3d(0, 35px, 0)",
          filter: "blur(4px)",
        };
      default:
        return {
          opacity: 0,
          transform: "translate3d(0, 40px, 0)",
          filter: "blur(4px)",
        };
    }
  };

  return (
    <div
      ref={ref}
      className={className}
      style={{
        ...getVariantStyles(),
        transitionProperty: "opacity, transform, filter",
        transitionDuration: `${duration}ms`,
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
        willChange: "opacity, transform",
      }}
    >
      {children}
    </div>
  );
}
