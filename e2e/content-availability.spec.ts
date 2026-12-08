import { test, expect } from "@playwright/test";
import { availableEditorial, isRetiredContentPath } from "../src/data/contentAvailability";
import { blogPosts } from "../src/data/blogPosts";
import { SEO_LANDING_PAGES } from "../src/data/seoLandingPages";
import { buyLandingPages } from "../src/data/buyLandingPages";
import { RESEARCH_LIBRARY } from "../src/data/researchLibrary";

test("Semaglutide information is unavailable, including comparison routes", () => {
  expect(isRetiredContentPath("/semaglutide-research-peptide")).toBe(true);
  expect(isRetiredContentPath("/buy/retatrutide-vs-semaglutide?utm_source=test")).toBe(true);
  expect(isRetiredContentPath("/learn/semaglutide-vs-tirzepatide-vs-retatrutide")).toBe(true);
  expect(isRetiredContentPath("/peptides/retatrutide")).toBe(false);
  expect(availableEditorial({
    intro: "Retatrutide is listed. Semaglutide is a comparator. Tirzepatide is listed.",
    links: [{ label: "Semaglutide", href: "/semaglutide-research-peptide" }, { label: "Retatrutide", href: "/peptides/retatrutide" }],
  })).toEqual({ intro: "Retatrutide is listed. Tirzepatide is listed.", links: [{ label: "Retatrutide", href: "/peptides/retatrutide" }] });
  expect(JSON.stringify([blogPosts, SEO_LANDING_PAGES, buyLandingPages, RESEARCH_LIBRARY])).not.toMatch(/semaglutide|semigluetide/i);
  expect(buyLandingPages.find((page) => page.slug === "glp1-peptides")?.title).toBeTruthy();
});