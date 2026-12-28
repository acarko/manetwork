import { PageIntro } from '@/components/layout/PageIntro';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <>
      <PageIntro
        index="404"
        kicker="Bulunamadı"
        title={
          <>
            Run-<em>out</em>
          </>
        }
        lead="Plağın sonundaki sessiz oluk. Bu kısma hiçbir şey basılmamış."
      />
      <section className="surface-ink section">
        <div className="container">
          <Button to="/" arrow>
            Başa dön
          </Button>
        </div>
      </section>
    </>
  );
}
