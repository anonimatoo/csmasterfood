export function FireIdentity({ size = 96 }: { size?: number }) {
  return (
    <>
      <img src="/cs-fire.svg" alt="" width={size} height={size} className="mx-auto mb-3" />
      <div className="text-3xl font-bold tracking-tight">CS Master Food</div>
      <div className="text-sm text-muted-foreground">Gestão inteligente. Operação completa.</div>
    </>
  );
}
