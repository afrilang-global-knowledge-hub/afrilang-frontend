export default function Loading() {
  return (
    <div
      className="flex min-h-screen items-center justify-center"
      role="status"
      aria-label="Loading"
    >
      <div className="flex min-h-screen w-full items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#4F3480] border-t-transparent" />
          <p className="font-inter text-xs font-medium text-[#6B7280]">Loading...</p>
        </div>
      </div>
    </div>
  );
}

// export default function Loading() {
//   return (
//     <div
//       className="flex min-h-screen items-center justify-center"
//       role="status"
//       aria-label="Loading"
//     >
//       <div className="size-8 animate-spin rounded-full border-2 border-neutral-300 border-t-brand" />
//     </div>
//   );
// }
