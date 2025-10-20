export default function PublicFooter() {
  return (
    <footer className="border-top py-3 text-center text-muted">
      <small>© {new Date().getFullYear()} Gerenciador NBA</small>
    </footer>
  );
}