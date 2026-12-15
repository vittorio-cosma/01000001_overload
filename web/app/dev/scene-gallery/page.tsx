/**
 * SCENE PLATES — dev gallery (route guard).
 *
 * Dev builds only — 404s in production, like the glitch gallery. The interactive
 * studio is the client component in ./gallery.
 */

import { notFound } from "next/navigation";
import { SceneGallery } from "./gallery";

export const metadata = {
  title: "Scene plates — gallery",
  robots: { index: false, follow: false },
};

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <SceneGallery />;
}
