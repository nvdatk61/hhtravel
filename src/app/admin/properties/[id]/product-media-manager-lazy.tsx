"use client";

import dynamic from "next/dynamic";

/**
 * A Server Component dynamically importing a Client Component does not actually split it into
 * its own chunk (per Next.js's own docs); the dynamic() call has to live inside a Client
 * Component for that. This thin wrapper is that boundary, so the upload SDK pulled in by
 * ProductMediaManager isn't part of the admin property page's initial bundle.
 */
export const ProductMediaManagerLazy = dynamic(
  () => import("./product-media-manager").then((mod) => mod.ProductMediaManager),
);
