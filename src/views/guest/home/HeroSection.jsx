"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudRain,
  Moon,
  Sun,
} from "lucide-react";
import { HERO_SLIDES } from "../../../data/media";
import { TRANSLATIONS } from "../../../data/translations";

/**
 * Full-viewport Hero section with looping background video,
 * live Kep Bay weather & dynamic day/night icon, typewriter headline,
 * and slide controls.
 */
export function HeroSection({ t, navigate }) {
  const [heroIdx, setHeroIdx] = useState(0);
  const [typedTitle, setTypedTitle] = useState("");
  const [weather, setWeather] = useState(null);

  const heroT = t?.hero || TRANSLATIONS.EN.hero;
  const slide = HERO_SLIDES[heroIdx];
  const heroCopy = t?.hero?.slides?.[heroIdx] || slide;
  const fullTitle = heroCopy?.title || "";

  // Auto-advance hero copy slides every 7 seconds
  useEffect(() => {
    const id = setInterval(
      () => setHeroIdx((i) => (i + 1) % HERO_SLIDES.length),
      7000
    );
    return () => clearInterval(id);
  }, []);

  // Typewriter animation when the active slide title changes
  useEffect(() => {
    setTypedTitle("");
    let charIndex = 0;
    const timer = setInterval(() => {
      charIndex += 1;
      setTypedTitle(fullTitle.slice(0, charIndex));
      if (charIndex >= fullTitle.length) clearInterval(timer);
    }, 28);
    return () => clearInterval(timer);
  }, [fullTitle]);

  // Fetch live Kep Bay weather and day/night status every 15 minutes (Open-Meteo, no API key required)
  useEffect(() => {
    const getWeatherLabel = (code) => {
      if (code === 0) return "Clear Sky";
      if (code <= 3) return "Partly Cloudy";
      if (code <= 48) return "Coastal Mist";
      if (code <= 67) return "Light Rain";
      if (code <= 82) return "Rain Showers";
      return "Coastal Breeze";
    };

    const fetchKepWeather = async () => {
      try {
        const res = await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=10.4833&longitude=104.3167&current=temperature_2m,weather_code,is_day&timezone=Asia%2FPhnom_Penh"
        );
        if (!res.ok) return;
        const data = await res.json();
        const temp = Math.round(data?.current?.temperature_2m);
        const code = data?.current?.weather_code;
        const isDay = data?.current?.is_day === 1;

        if (!Number.isNaN(temp)) {
          setWeather({
            text: `${temp}°C · ${getWeatherLabel(code)} · Kep Bay`,
            code,
            isDay,
          });
        }
      } catch {
        // Silently fall back to static translation text when offline
      }
    };

    fetchKepWeather();
    const timer = setInterval(fetchKepWeather, 15 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  // Select matching icon based on live precipitation, cloud cover, and time of day
  const WeatherIcon = !weather
    ? Sun
    : weather.code >= 51
      ? CloudRain
      : weather.code >= 2 && weather.code <= 48
        ? Cloud
        : weather.isDay
          ? Sun
          : Moon;

  const prevSlide = () =>
    setHeroIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const nextSlide = () => setHeroIdx((i) => (i + 1) % HERO_SLIDES.length);

  return (
    <section className="relative h-[80vh] sm:h-[86vh] min-h-[600px] sm:min-h-[680px] max-h-[860px] flex items-center justify-center overflow-hidden">
      {/* Looping Background Video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        poster={HERO_SLIDES[0]?.url}
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src="/videos/hero-bg.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-gradient-to-b from-[#0b1215]/55 via-[#0b1215]/45 to-[#0b1215]/75 pointer-events-none" />

      {/* Carousel Navigation Arrows (Tablet & Desktop) */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous Hero Slide"
        className="hidden sm:flex absolute left-4 lg:left-7 top-1/2 -translate-y-1/2 z-20 w-11 h-11 lg:w-12 lg:h-12 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md border border-white/25 text-white items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 shadow-lg"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next Hero Slide"
        className="hidden sm:flex absolute right-4 lg:right-7 top-1/2 -translate-y-1/2 z-20 w-11 h-11 lg:w-12 lg:h-12 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md border border-white/25 text-white items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 shadow-lg"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Hero Copy & CTA Stack */}
      <div className="relative z-10 max-w-3xl w-full mx-auto px-5 sm:px-16 pt-12 sm:pt-24 pb-16 sm:pb-24 text-white text-center flex flex-col items-center space-y-5 sm:space-y-6">
        {/* Live Kep Bay Weather Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] sm:text-xs font-semibold">
          <WeatherIcon className="w-3.5 h-3.5 text-[#E5C17B] shrink-0" />
          <span>{weather?.text || heroT.weather}</span>
        </div>

        <div className="space-y-3 sm:space-y-4 w-full">
          <div className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.2em] sm:tracking-[0.26em] text-[#E5C17B]">
            {heroCopy.eyebrow}
          </div>
          <h1 className="font-luxury text-3xl sm:text-5xl lg:text-5xl xl:text-6xl font-normal tracking-tight leading-[1.16] drop-shadow-sm min-h-[2.6em] sm:min-h-[2.4em]">
            {typedTitle}
            <span aria-hidden="true" className="typewriter-cursor">
              |
            </span>
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-slate-100 max-w-2xl mx-auto leading-relaxed drop-shadow-sm min-h-[3.2em]">
            {heroCopy.subtitle}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3 pt-1 sm:pt-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => navigate("suites")}
            className="w-full max-w-[260px] sm:w-auto h-11 sm:h-12 px-6 sm:px-7 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg"
          >
            <span>{heroT.exploreSuites}</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
          <button
            type="button"
            onClick={() => navigate("activities")}
            className="w-full max-w-[260px] sm:w-auto h-11 sm:h-12 px-5 sm:px-6 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-semibold cursor-pointer transition-all"
          >
            {heroT.coastalExperiences}
          </button>
        </div>

        {/* Slide Indicators */}
        <div className="flex items-center justify-center gap-2 pt-2 sm:pt-3">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setHeroIdx(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                heroIdx === i
                  ? "w-8 sm:w-10 bg-[#C89B4B]"
                  : "w-3.5 sm:w-4 bg-white/40 hover:bg-white/75"
              }`}
            />
          ))}
          <span className="ml-2 text-xs font-mono-code text-white/85">
            0{heroIdx + 1} / 0{HERO_SLIDES.length}
          </span>
        </div>
      </div>
    </section>
  );
}