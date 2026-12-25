import Loader from "@/components/Loader";

export default function Loading() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-white dark:bg-zinc-950">
      <Loader />
    </div>
  );
}
