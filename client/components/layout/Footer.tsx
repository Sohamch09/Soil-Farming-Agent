export default function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="container py-8 text-sm text-muted-foreground flex flex-col md:flex-row items-center justify-between gap-4">
        <p>© {new Date().getFullYear()} Soil Farming Agent</p>
        <p className="text-xs">Helping farmers match crops to soils and find trusted distributors.</p>
      </div>
    </footer>
  );
}
