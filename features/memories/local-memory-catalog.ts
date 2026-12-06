import type { MemoryCatalog } from "@/features/memories/catalog";
import { demoGradients } from "@/lib/images/demo-art";
import type { Memory } from "@/types/memory";

const seedMemories = [
  {
    id: "sunset-train",
    title: "El tren de vuelta",
    description:
      "Volvimos sin prisa, viendo cómo el cielo cambiaba de color detrás de la ventana. Guardamos este día por la conversación, las risas y esa calma que solo aparece cuando estamos juntos.",
    memoryDate: "2026-08-16",
    place: "De regreso en tren",
    quote: "Qué bonito es cuando el día termina sin prisa.",
    companions: ["Abdair", "Alizon"],
    mood: "calm",
    notes: [
      {
        id: "train-note-1",
        authorName: "Abdair",
        body: "Recuerdo el ruido del tren y el momento en que el cielo cambió de color.",
        createdAt: "2026-08-17T20:10:00.000Z",
        isMine: true,
      },
    ],
    createdBy: "Alizon",
    photos: [
      {
        id: "train-window",
        alt: "Ilustración abstracta de un atardecer visto desde un tren",
        gradient: demoGradients.train,
      },
      {
        id: "train-sunset",
        alt: "Ilustración abstracta de un cielo cálido al atardecer",
        gradient: demoGradients.sunset,
      },
    ],
    songs: [
      {
        addedAt: "2026-08-16T10:00:00.000Z",
        addedBy: "Alizon",
        artist: "Lista compartida",
        id: "sunset-train-song",
        title: "Nuestra canción de regreso",
        url: "https://music.youtube.com/",
      },
    ],
  },
  {
    id: "quiet-lake",
    title: "Una mañana junto al lago",
    description:
      "Café caliente, aire frío y agua quieta. No hacía falta llenar el silencio: el paseo ya decía todo.",
    memoryDate: "2026-05-03",
    place: "Orilla del lago",
    companions: ["Alizon"],
    mood: "grateful",
    notes: [],
    createdBy: "Abdair",
    photos: [
      {
        id: "lake-morning",
        alt: "Ilustración abstracta de un lago verde azulado",
        gradient: demoGradients.lake,
      },
      {
        id: "lake-coast",
        alt: "Ilustración abstracta de una orilla clara y agua azul",
        gradient: demoGradients.coast,
      },
    ],
    songs: [],
  },
  {
    id: "market-flowers",
    title: "Flores del mercado",
    description:
      "Elegimos las más imperfectas. Terminaron alegrando la mesa toda la semana y ahora también viven aquí.",
    memoryDate: "2025-11-22",
    place: "Mercado central",
    quote: "Las más imperfectas siempre fueron las mejores.",
    companions: [],
    mood: "joyful",
    notes: [
      {
        id: "flowers-note-1",
        authorName: "Abdair",
        body: "Todavía tengo una flor seca entre las páginas del libro de cocina.",
        createdAt: "2025-11-24T09:30:00.000Z",
        isMine: true,
      },
    ],
    createdBy: "Alizon",
    photos: [
      {
        id: "market-bouquet",
        alt: "Ilustración abstracta de flores claras sobre hojas verdes",
        gradient: demoGradients.flowers,
      },
    ],
    songs: [
      {
        addedAt: "2025-11-22T10:00:00.000Z",
        addedBy: "Alizon",
        artist: "Lista compartida",
        id: "market-flowers-song",
        title: "Domingo lento",
        url: "https://open.spotify.com/",
      },
    ],
  },
  {
    id: "first-stargazing",
    title: "La noche de las estrellas",
    description:
      "Nos quedamos despiertos mucho más de lo planeado. Una noche pequeña que todavía se siente inmensa.",
    memoryDate: "2024-07-14",
    place: "La terraza de casa",
    quote: "Hay más estrellas de las que sabíamos contar.",
    companions: [],
    mood: "moved",
    notes: [],
    createdBy: "Abdair",
    photos: [
      {
        id: "starry-night",
        alt: "Ilustración abstracta de una luna sobre un cielo nocturno",
        gradient: demoGradients.night,
      },
    ],
    songs: [],
  },
] satisfies readonly Memory[];

const gradientPalette = Object.values(demoGradients);

const generatedMemories: readonly Memory[] = Array.from(
  { length: 26 },
  (_, index) => {
    const year = 2026 - Math.floor(index / 6);
    const month = String((index % 6) + 1).padStart(2, "0");
    const day = String(((index * 3) % 20) + 1).padStart(2, "0");
    const photoCount = index === 0 ? 5 : index === 1 ? 10 : 1;

    return {
      id: `shared-day-${String(index + 1).padStart(2, "0")}`,
      title: `Un día compartido ${String(index + 1).padStart(2, "0")}`,
      description:
        "Una nota breve para conservar los detalles que hacen nuestro este día.",
      memoryDate: `${year}-${month}-${day}`,
      createdBy: index % 2 === 0 ? "Alizon" : "Abdair",
      photos: Array.from({ length: photoCount }, (_, photoIndex) => ({
        id: `shared-photo-${String(index + 1).padStart(2, "0")}-${photoIndex + 1}`,
        alt: "Ilustración abstracta de un recuerdo compartido",
        gradient: gradientPalette[(index + photoIndex) % gradientPalette.length],
      })),
      companions: [],
      notes: [],
      songs: [],
    } satisfies Memory;
  },
);

const memories: readonly Memory[] = [...seedMemories, ...generatedMemories];

export const localMemoryCatalog: MemoryCatalog = {
  async list() {
    return memories;
  },
  async getById(id) {
    return memories.find((memory) => memory.id === id) ?? null;
  },
  async years() {
    return [...new Set(memories.map((memory) => Number(memory.memoryDate.slice(0, 4))))].sort(
      (left, right) => right - left,
    );
  },
};
