// Centralized product image mapping.
// All product images are referenced as build-time URLs (WebP), so the correct
// src is known synchronously on first render. This avoids one extra JS module
// request per product image and removes the placeholder -> real image swap.

import bacWater from "@/assets/bac-water.webp";
import retatrutide from "@/assets/retatrutide.webp";
import retatrutide30mg from "@/assets/retatrutide-30mg.webp";
import retatrutide50mg from "@/assets/retatrutide-50mg.webp";
import tirzepatideGlobal from "@/assets/tirzepatide-10mg-global.webp";
import tirzepatide30mg from "@/assets/tirzepatide-30mg.webp";
import tb500 from "@/assets/tb-500-bright-clear.webp";
import bpc157 from "@/assets/bpc-157-bright-clear.webp";
import ghkCu from "@/assets/ghk-cu-bright-clear.webp";

import pt141 from "@/assets/pt-141.webp";
import aod9604 from "@/assets/aod-9604.webp";
import aicar from "@/assets/aicar.webp";
import motsC from "@/assets/mots-c.webp";
import amino1mq from "@/assets/5-amino-1mq.webp";
import cjc1295 from "@/assets/cjc-1295-ipamorelin-new.webp";
import selank from "@/assets/selank.webp";
import semax from "@/assets/semax.webp";
import nadPlus from "@/assets/nad-plus.webp";
import kpv from "@/assets/kpv.webp";
import epithalon from "@/assets/epithalon.webp";
import vip from "@/assets/vip.webp";
import thymalin from "@/assets/thymalin.webp";
import thymosinAlpha1 from "@/assets/thymosin-alpha-1.webp";
import ll37 from "@/assets/ll-37.webp";
import ss31 from "@/assets/ss-31.webp";
import melanotan1 from "@/assets/melanotan-1.webp";
import melanotan2 from "@/assets/melanotan-2.webp";
import ara290 from "@/assets/ara-290.webp";
import tesamorelin from "@/assets/tesamorelin.webp";
import hgh from "@/assets/hgh.webp";
import sluPP322 from "@/assets/slu-pp-322.webp";
import hcg from "@/assets/hcg.webp";
import hmg from "@/assets/hmg.webp";
import motsC40mg from "@/assets/mots-c-40mg.webp";
import kisspeptin from "@/assets/kisspeptin.webp";
import dsip from "@/assets/dsip.webp";
import testagen20mg from "@/assets/testagen-20mg.webp";
import dihexa10mg from "@/assets/dihexa-10mg.webp";
import pnc2710mg from "@/assets/pnc-27-10mg.webp";
import epithalon50mg from "@/assets/epithalon-50mg.webp";
import vilon20mg from "@/assets/vilon-20mg.webp";
import amino1mq50mg from "@/assets/5-amino-1mq-50mg.webp";
import fox04Dri from "@/assets/fox04-dri.webp";

// Default fallback image
import defaultProductImage from "@/assets/product-image.jpeg";

// Priority product IDs (first visible products)
const PRIORITY_IDS = new Set([998, 999, 12, 13, 15, 38, 39, 2, 10, 1]);

const productImageMap: Record<number, string> = {
  998: bacWater,
  999: bacWater,
  12: retatrutide,
  13: retatrutide30mg,
  39: retatrutide50mg,
  15: tirzepatideGlobal,
  38: tirzepatide30mg,
  1: bpc157,
  2: tb500,
  10: ghkCu,
  4: pt141,
  7: aod9604,
  9: aicar,
  11: motsC,
  14: amino1mq,
  17: cjc1295,
  18: selank,
  19: semax,
  20: nadPlus,
  21: kpv,
  22: epithalon,
  23: vip,
  24: thymalin,
  25: thymosinAlpha1,
  26: ll37,
  27: ss31,
  28: melanotan1,
  29: melanotan2,
  31: ara290,
  32: tesamorelin,
  33: hgh,
  34: sluPP322,
  35: hcg,
  36: hmg,
  37: motsC40mg,
  40: kisspeptin,
  100: dsip,
  41: testagen20mg,
  42: dihexa10mg,
  43: pnc2710mg,
  44: epithalon50mg,
  45: vilon20mg,
  46: amino1mq50mg,
  47: fox04Dri,
};

// Check if product is priority (above the fold)
export const isPriorityProduct = (productId: number): boolean => {
  return PRIORITY_IDS.has(productId);
};

// Synchronous getter — every product image URL is known at build time.
export const getProductImage = (productId: number): string => {
  return productImageMap[productId] ?? defaultProductImage;
};

// Kept for API compatibility with existing callers; resolves immediately.
export const loadProductImage = async (productId: number): Promise<string> => {
  return getProductImage(productId);
};

// Priority images are static URLs; nothing to preload.
export const preloadPriorityImages = (_productIds: number[]): void => {
  // No-op
};

export { defaultProductImage };
