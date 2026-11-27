import { DetailPageSkeleton } from "@/shared/components/DetailPageSkeleton";

// Sin esto el clic entre fichas hermanas no da señal hasta que llega la vista nueva.
export default function Loading() {
  return <DetailPageSkeleton />;
}
