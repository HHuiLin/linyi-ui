export function PreviewFallback() {
  return (
    <div
      aria-hidden="true"
      className="w-full h-full min-h-[120px] flex items-center justify-center"
    >
      <div className="h-14 w-24 rounded-xl bg-well opacity-35" />
    </div>
  );
}
