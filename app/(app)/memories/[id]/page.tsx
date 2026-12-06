import Link from "next/link";
import { notFound } from "next/navigation";

import { MemoryGallery } from "@/components/gallery/memory-gallery";
import { PhotoLightboxProvider } from "@/components/gallery/photo-lightbox";
import { DeleteMemoryButton } from "@/components/memory/delete-memory-button";
import { Reveal } from "@/components/motion/reveal";
import { SongCollection } from "@/components/music/song-collection";
import { ButtonLink } from "@/components/ui/button-link";
import { ArrowLeftIcon, EditIcon } from "@/components/ui/icons";
import { getMemoryCatalog } from "@/features/memories";
import { formatMemoryDate, getMemoryMoment } from "@/lib/utils/format-memory-date";

type MemoryDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function MemoryDetailPage({ params }: MemoryDetailPageProps) {
  const { id } = await params;
  const catalog = await getMemoryCatalog();
  const memory = await catalog.getById(id);

  if (!memory) {
    notFound();
  }

  const [cover, ...galleryPhotos] = memory.photos;
  const moment = getMemoryMoment(memory.memoryDate);
  const anniversaryLabel =
    moment.anniversaryYears === 1
      ? "Hoy hace un año"
      : `Hoy hace ${moment.anniversaryYears} años`;

  return (
    <PhotoLightboxProvider photos={memory.photos} title={memory.title}>
    <article className="container-editorial py-8 sm:py-12">
      <Link
        aria-label="Volver a recuerdos"
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-button)] px-3 text-accent-hover transition-[color,background-color,transform] duration-[var(--motion-fast)] hover:-translate-x-1 hover:bg-accent-soft/45"
        href="/memories"
        title="Volver a recuerdos"
      >
        <ArrowLeftIcon />
      </Link>

      {cover ? (
        <div className="cover-drift -mx-4 mt-4 sm:mx-0 sm:mt-6">
          <MemoryGallery photos={[cover]} tone="print" />
        </div>
      ) : (
        <div className="mt-6">
          <MemoryGallery
            emptyAction={
              <ButtonLink href={`/memories/${memory.id}/edit`} variant="secondary">
                <EditIcon />
                Añadir fotos
              </ButtonLink>
            }
            photos={[]}
          />
        </div>
      )}

      <Reveal>
        <header className="mt-10 border-b border-border-soft pb-8 sm:mt-14 sm:pb-10">
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
            <time
              className="text-handwritten text-3xl leading-none text-accent-hover sm:text-4xl"
              dateTime={memory.memoryDate}
            >
              {formatMemoryDate(memory.memoryDate)}
            </time>
            {moment.anniversaryYears ? (
              <span className="text-handwritten text-2xl leading-none text-accent-hover sm:text-3xl">
                {anniversaryLabel}
              </span>
            ) : null}
          </div>
          <h1 className="mt-4 max-w-4xl text-balance font-serif text-4xl leading-[1.08] font-semibold sm:text-6xl lg:text-7xl">
            {memory.title}
          </h1>
          <p className="mt-5 text-sm text-text-soft">
            {moment.summary}
            <span aria-hidden="true" className="mx-2">·</span>
            Guardado por {memory.createdBy}
          </p>
        </header>
      </Reveal>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
        <section
          aria-labelledby="story-title"
          className="paper-sheet rounded-[var(--radius-card)] p-6 shadow-[var(--shadow-card)] sm:p-8"
        >
          <h2 className="font-serif text-2xl font-semibold" id="story-title">
            La historia
          </h2>
          <p className="drop-cap mt-4 max-w-[42.5rem] whitespace-pre-line text-lg leading-8 text-text-soft">
            {memory.description}
          </p>
        </section>
        <SongCollection memoryId={memory.id} songs={memory.songs} />
      </div>

      {galleryPhotos.length > 0 ? (
        <section aria-labelledby="gallery-title" className="mt-12 sm:mt-16">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-olive uppercase">
                Más momentos
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold" id="gallery-title">
                La galería
              </h2>
            </div>
            <p className="text-sm text-text-soft">
              {galleryPhotos.length} {galleryPhotos.length === 1 ? "foto" : "fotos"}
            </p>
          </div>
          <MemoryGallery featured={false} photos={galleryPhotos} tone="print" />
        </section>
      ) : null}

      <footer className="mt-14 flex flex-wrap items-center justify-center gap-3 border-t border-border-soft pt-10 sm:mt-20">
        <ButtonLink href={`/memories/${memory.id}/edit`} variant="secondary">
          <EditIcon />
          Editar recuerdo
        </ButtonLink>
        <DeleteMemoryButton memoryId={memory.id} />
      </footer>
    </article>
    </PhotoLightboxProvider>
  );
}
