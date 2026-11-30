
import React, { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Clock3,
  Star,
  ImageOff,
} from "lucide-react";

import "./RelatedPackages.css";

const normalize = (value) =>
  String(value || "").trim().toLowerCase();

/* ========================================
   PACKAGE CARD
======================================== */

const PackageCard = ({ slug, item }) => {
  const [imageError, setImageError] = useState(false);

  const location = item.location || item.title;
  const image = item.image || item.images?.[0];

  const hasPrice =
    item.price !== undefined &&
    item.price !== null &&
    item.price !== "";

  const handleScrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  };

  return (
    <article className="rp-card">

      {/* Package Image */}
      <Link
        to={`/package/${slug}`}
        className="rp-card-image"
        onClick={handleScrollTop}
        aria-label={`Explore ${item.title}`}
      >
        {image && !imageError ? (
          <img
            src={image}
            alt={item.title}
            loading="lazy"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="rp-image-fallback">
            <ImageOff size={32} />
            <span>{location}</span>
          </div>
        )}

        <span className="rp-holiday-label">
          Holiday Package
        </span>

        {item.rating != null && item.rating !== "" && (
          <span className="rp-rating">
            <Star size={13} fill="currentColor" />
            {item.rating}
          </span>
        )}
      </Link>

      {/* Package Details */}
      <div className="rp-card-content">

        <div className="rp-location">
          <MapPin size={15} />
          <span>{location}</span>
        </div>

        <Link
          to={`/package/${slug}`}
          className="rp-title-link"
          onClick={handleScrollTop}
        >
          <h3>{item.title}</h3>
        </Link>

        <div className="rp-duration">
          <Clock3 size={15} />
          <span>
            {item.duration || "Custom itinerary"}
          </span>
        </div>

        <p className="rp-description">
          {item.description ||
            `Discover beautiful destinations and memorable experiences in ${location}.`}
        </p>

        {/* Price and Button */}
        <div className="rp-card-footer">

          <div className="rp-price">
            {hasPrice ? (
              <>
                <span className="rp-price-label">
                  Starting from
                </span>

                <div className="rp-price-value">
                  <strong>{item.price}</strong>
                  <span>/ person</span>
                </div>
              </>
            ) : (
              <strong className="rp-request-price">
                Price on request
              </strong>
            )}
          </div>

          <Link
            to={`/package/${slug}`}
            className="rp-explore-btn"
            onClick={handleScrollTop}
          >
            Explore Package
            <ArrowRight size={17} />
          </Link>

        </div>
      </div>
    </article>
  );
};

/* ========================================
   RELATED PACKAGES
======================================== */

const RelatedPackages = ({
  currentSlug,
  currentPackage,
  packagesData,
}) => {
  const sliderRef = useRef(null);

  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoNext, setCanGoNext] = useState(false);

  const relatedPackages = useMemo(() => {
    const allPackages = packagesData || {};

    const activePackage =
      currentPackage || allPackages[currentSlug] || {};

    const getScore = (item) => {
      let score = 0;

      ["location", "country", "category"].forEach(
        (field, index) => {
          const value = normalize(item[field]);
          const activeValue = normalize(activePackage[field]);

          if (value && value === activeValue) {
            score += [5, 3, 2][index];
          }
        }
      );

      return score;
    };

    return Object.entries(allPackages)
      .filter(
        ([slug, item]) =>
          slug !== currentSlug && item?.title
      )
      .sort(
        ([, first], [, second]) =>
          getScore(second) - getScore(first)
      );
  }, [packagesData, currentSlug, currentPackage]);

  /* Update slider navigation */
  const updateNavigation = () => {
    const slider = sliderRef.current;

    if (!slider) return;

    const maxScroll =
      slider.scrollWidth - slider.clientWidth;

    setCanGoBack(slider.scrollLeft > 5);

    setCanGoNext(
      slider.scrollLeft < maxScroll - 5
    );
  };

  /* Reset slider when package changes */
  React.useEffect(() => {
    const slider = sliderRef.current;

    if (!slider) return;

    slider.scrollLeft = 0;
    updateNavigation();

    const observer = new ResizeObserver(
      updateNavigation
    );

    observer.observe(slider);

    return () => observer.disconnect();
  }, [currentSlug, relatedPackages.length]);

  /* Slide one card at a time */
  const handleSlide = (direction) => {
    const slider = sliderRef.current;

    if (!slider) return;

    const card = slider.querySelector(".rp-card");

    if (!card) return;

    const gap =
      parseFloat(getComputedStyle(slider).columnGap) || 0;

    const distance =
      card.getBoundingClientRect().width + gap;

    slider.scrollBy({
      left: direction * distance,
      behavior: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? "instant"
        : "smooth",
    });
  };

  if (!relatedPackages.length) return null;

  return (
    <section
      className="rp-section"
      aria-labelledby="rp-section-heading"
    >
      <div className="rp-container">

        {/* Section Header */}
        <div className="rp-header">

          <div className="rp-heading-content">

            <span className="rp-eyebrow">
              <span className="rp-eyebrow-line" />
              EXPLORE MORE DESTINATIONS
            </span>

            <h2 id="rp-section-heading">
              You May Also <span>Like</span>
            </h2>

            <p>
              Handpicked holidays for your next
              unforgettable journey.
            </p>

          </div>

          {/* Slider Controls */}
          <div className="rp-navigation">

            <button
              type="button"
              className="rp-nav-btn"
              onClick={() => handleSlide(-1)}
              disabled={!canGoBack}
              aria-label="Previous packages"
            >
              <ChevronLeft size={22} />
            </button>

            <button
              type="button"
              className="rp-nav-btn"
              onClick={() => handleSlide(1)}
              disabled={!canGoNext}
              aria-label="Next packages"
            >
              <ChevronRight size={22} />
            </button>

          </div>
        </div>

        {/* Package Slider */}
        <div
          className="rp-slider"
          ref={sliderRef}
          onScroll={updateNavigation}
          tabIndex={0}
          aria-label="Related holiday packages"
        >
          {relatedPackages.map(([slug, item]) => (
            <PackageCard
              key={slug}
              slug={slug}
              item={item}
            />
          ))}
        </div>

      </div>
    </section>
  );
};

export default RelatedPackages;
