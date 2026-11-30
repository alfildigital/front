import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Calendar, Tag, Download, X, ZoomIn } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { ErrorBanner } from '@/components/common/ErrorBanner';
import { Skeleton } from '@/components/common/Skeleton';
import { useNoticia } from '@/hooks/queries/useNoticias';
import { formatDate, formatFileSize, truncateText } from '@/utils/formatters';
import { Reveal } from '@/components/common/Reveal';
import { noticiaImagen, base64ToBlobUrl } from '@/utils/fileUtils';
import type { Noticia } from '@/types';

function useAdjuntoUrl(n: Noticia | undefined): string | null {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const ruta = n?.archivo_ruta ?? null;
  const contenido = n?.archivo_contenido ?? null;
  const tipo = n?.archivo_tipo ?? null;

  useEffect(() => {
    if (ruta) {
      setBlobUrl(ruta);
      return;
    }
    if (!contenido) {
      setBlobUrl(null);
      return;
    }
    const mime = tipo ?? 'application/pdf';
    const url = base64ToBlobUrl(contenido, mime);
    setBlobUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [ruta, contenido, tipo]);

  return blobUrl;
}

export default function NoticiaDetallePage() {
  const { id } = useParams<{ id: string }>();
  const numericId = parseInt(id ?? '0', 10);
  const { data, isPending, isError, refetch } = useNoticia(numericId);
  const [imagenAmpliada, setImagenAmpliada] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const imagen = data ? noticiaImagen(data) : null;
  const adjuntoUrl = useAdjuntoUrl(data);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (imagenAmpliada && !dialog.open) dialog.showModal();
    if (!imagenAmpliada && dialog.open) dialog.close();
  }, [imagenAmpliada]);

  const tituloSeo = data?.titulo
    ? truncateText(data.titulo, 35)
    : `Noticia ${numericId}`;
  const descripcionSeo = data
    ? truncateText(
      `${data.titulo}. ${data.contenido.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()} Leé la nota completa en el sitio del Colegio.`,
      157,
    )
    : truncateText(
      `Leé la noticia institucional número ${numericId} del Colegio de Profesionales en Educación Especial: consultá su contenido, novedades y documentos para profesionales en Misiones.`,
      157,
    );

  return (
    <Layout>
      <Helmet>
        <title>{tituloSeo} | Colegio Profesional</title>
        <meta name="description" content={descripcionSeo} />
      </Helmet>

      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          to="/noticias"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Volver a noticias
        </Link>

        {isPending && (
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-4 w-full" count={5} />
          </div>
        )}

        {isError && (
          <ErrorBanner
            message="No se pudo cargar la noticia. Es posible que no exista o haya sido eliminada."
            onRetry={refetch}
          />
        )}

        {data && (
          <article>
            <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" aria-hidden="true" />
                {formatDate(data.fecha_publicacion)}
              </span>
              {data.autor && (
                <span className="flex items-center gap-1 rounded-full bg-primary-100 px-2 py-0.5 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400">
                  <Tag className="h-3 w-3" aria-hidden="true" />
                  {data.autor}
                </span>
              )}
            </div>

            <Reveal>
              <h1 className="mb-6 text-2xl font-bold text-gray-900 dark:text-gray-100 sm:text-3xl">
                {data.titulo}
              </h1>
            </Reveal>

            {imagen && (
              <>
                <div className="group relative mb-8 border border-collapse border-secondary-200 overflow-hidden rounded-xl dark:border-primary-700">
                  <button
                    type="button"
                    className="block w-full cursor-zoom-in"
                    aria-label={`Ampliar imagen: ${data.titulo}`}
                    title="Ampliar imagen"
                    onClick={() => setImagenAmpliada(true)}
                  >
                    <img
                      src={imagen}
                      alt={data.titulo}
                      className="h-64 w-full object-contain sm:h-80"
                    />
                    <span className="absolute bottom-3 right-3 rounded-full bg-black/65 p-2 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                      <ZoomIn className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </button>
                </div>

                <dialog
                  ref={dialogRef}
                  aria-label={`Imagen ampliada: ${data.titulo}`}
                  className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-transparent p-4 text-white backdrop:bg-transparent"
                  onCancel={(event) => {
                    event.preventDefault();
                    setImagenAmpliada(false);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                      event.preventDefault();
                      setImagenAmpliada(false);
                    }
                  }}
                  onClick={(event) => {
                    if (event.target === event.currentTarget) setImagenAmpliada(false);
                  }}
                >
                  <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
                    <img
                      src={imagen}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-2xl"
                    />
                    <button
                      type="button"
                      autoFocus
                      aria-label="Cerrar imagen ampliada"
                      title="Cerrar"
                      className="absolute right-4 top-4 z-20 rounded-full bg-black/25 p-2 text-white transition-colors hover:bg-black/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                      onClick={() => setImagenAmpliada(false)}
                    >
                      <X className="h-6 w-6" aria-hidden="true" />
                    </button>
                    <img
                      src={imagen}
                      alt={data.titulo}
                      className="relative z-10 max-h-full max-w-full object-contain drop-shadow-[0_8px_30px_rgba(0,0,0,0.35)]"
                    />
                  </div>
                </dialog>
              </>
            )}

            <div
              className="prose prose-gray max-w-none dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: data.contenido }}
            />

            {adjuntoUrl && (
              <div className="mt-10 rounded-xl border border-gray-200 bg-gray-50 p-5 dark:border-gray-700 dark:bg-gray-800/30">
                <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Documento adjunto
                </h2>
                <ul className="space-y-2">
                  <li>
                    <a
                      href={adjuntoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm transition-colors hover:border-primary-300 hover:bg-primary-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-primary-700 dark:hover:bg-primary-900/10"
                    >
                      <span className="font-medium text-gray-800 dark:text-gray-200">
                        {data.archivo_nombre ?? 'Descargar documento'}
                      </span>
                      <span className="flex items-center gap-2 text-xs text-gray-400">
                        {data.archivo_tamano ? formatFileSize(data.archivo_tamano) : null}
                        <Download className="h-4 w-4 text-primary-500" aria-hidden="true" />
                      </span>
                    </a>
                  </li>
                </ul>
              </div>
            )}
          </article>
        )}
      </div>
    </Layout>
  );
}
