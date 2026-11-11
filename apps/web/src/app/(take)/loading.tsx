import { TakeSkeleton } from "@/components/take/take-skeleton";

/** Shown right away when a test screen opens, while the server fetches the attempt. */
export default function Loading() {
  return <TakeSkeleton />;
}
