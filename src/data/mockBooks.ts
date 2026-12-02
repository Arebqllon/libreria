import { Book } from '@/types/book';

export const MOCK_BOOKS: Book[] = [
  {
    id: 'bk-01',
    title: 'Crónicas de la Niebla Pastel',
    author: 'Elena Valdés',
    price: 58000,
    category: 'Fantasía',
    rating: 4.9,
    pages: 412,
    coverColor: '#fbcfe8',
    spineColor: '#f472b6',
    accentColor: '#db2777',
    badge: 'Más Vendido',
    totalChapters: 14,
    freeChaptersCount: 10,
    synopsis:
      'En una ciudad suspendida entre nubes de lavanda, una joven cartógrafa descubre un atlas cuyas páginas cambian según las emociones de quien las lee.',
    chapters: [
      {
        number: 1,
        title: 'El Observatorio de Cristal',
        isFree: true,
        content:
          'Cada mañana, antes de que la bruma rosada cubriera los tejados de pizarra, Clara subía los ciento cuarenta peldaños de la torre norte. Allí, los astrolabios no medían estrellas, sino corrientes de memoria líquida...',
      },
      {
        number: 2,
        title: 'Tinta de Sal y Estrella',
        isFree: true,
        content:
          'El manuscrito llegó sin remitente dentro de una caja forrada en terciopelo azul pálido. Al abrirlo, las líneas de tinta parecieron respirar al compás de la lluvia contra el ventanal...',
      },
      {
        number: 11,
        title: 'El Umbral del Eclipse (Bloqueado)',
        isFree: false,
        content: 'Adquiere la edición completa para desbloquear los capítulos 11 al 14.',
      },
    ],
  },
  {
    id: 'bk-02',
    title: 'La Ilíada: Edición Anotada',
    author: 'Homero',
    price: 72000,
    category: 'Clásicos',
    rating: 5.0,
    pages: 560,
    coverColor: '#ddd6fe',
    spineColor: '#a78bfa',
    accentColor: '#7c3aed',
    badge: 'Edición Especial',
    totalChapters: 24,
    freeChaptersCount: 3,
    synopsis:
      'Traducción íntegra con notas históricas, mapas de la antigua Troya y análisis detallado canto por canto.',
    chapters: [
      {
        number: 1,
        title: 'Canto I: La Peste y la Cólera',
        isFree: true,
        content:
          'Canta, oh diosa, la cólera del Pelida Aquiles; cólera funesta que causó infinitos males a los aqueos y precipitó al Hades muchas almas valerosas de héroes...',
      },
      {
        number: 2,
        title: 'Canto II: El Sueño de Agamenón',
        isFree: true,
        content:
          'Todos los demás dioses y hombres que combaten en carros dormían durante toda la noche; pero Zeus no probaba el dulce sueño...',
      },
    ],
  },
  {
    id: 'bk-03',
    title: 'Arquitectura de Mundos Digitales',
    author: 'Mateo Ríos',
    price: 85000,
    category: 'Diseño & Arte',
    rating: 4.8,
    pages: 320,
    coverColor: '#bae6fd',
    spineColor: '#38bdf8',
    accentColor: '#0284c7',
    badge: 'Nuevo',
    totalChapters: 12,
    freeChaptersCount: 4,
    synopsis:
      'Un recorrido visual por la teoría del color, tipografía moderna, espacios tridimensionales interactivos y narrativa visual.',
    chapters: [
      {
        number: 1,
        title: 'Luz, Profundidad y Retícula',
        isFree: true,
        content:
          'El diseño contemporáneo ha abandonado la rigidez plana para abrazar la profundidad táctil. Cuando un usuario interactúa con una superficie, espera física, inercia y respuesta orgánica...',
      },
    ],
  },
  {
    id: 'bk-04',
    title: 'Jardines de Órbita Baja',
    author: 'Sofía Chen',
    price: 64000,
    category: 'Ciencia Ficción',
    rating: 4.7,
    pages: 388,
    coverColor: '#fed7aa',
    spineColor: '#fb923c',
    accentColor: '#ea580c',
    totalChapters: 16,
    freeChaptersCount: 5,
    synopsis:
      'En el año 2140, los invernaderos orbitales abastecen de oxígeno a la Tierra, hasta que una semilla desconocida comienza a alterar la gravedad de la estación.',
    chapters: [
      {
        number: 1,
        title: 'Gravedad Cero en el Sector 4',
        isFree: true,
        content:
          'Las gotas de riego flotaban como pequeñas perlas luminosas entre los helechos bioluminiscentes antes de adherirse suavemente a las raíces suspendidas...',
      },
    ],
  },
  {
    id: 'bk-05',
    title: 'Cartas a un Café de Medianoche',
    author: 'Julián Mora',
    price: 49000,
    category: 'Ficción',
    rating: 4.6,
    pages: 254,
    coverColor: '#fecdd3',
    spineColor: '#fb7185',
    accentColor: '#e11d48',
    totalChapters: 10,
    freeChaptersCount: 4,
    synopsis:
      'Entre el aroma a vainilla y páginas viejas, dos desconocidos intercambian notas ocultas dentro de los libros prestados de una librería de barrio.',
    chapters: [
      {
        number: 1,
        title: 'La Mesa junto a la Ventana',
        isFree: true,
        content:
          'El marcador de páginas tenía una esquina doblada y tres palabras escritas a lápiz en el margen inferior de la página cuarenta y dos...',
      },
    ],
  },
  {
    id: 'bk-06',
    title: 'El Bosque de los Relojes Detenidos',
    author: 'Camila Duarte',
    price: 61500,
    category: 'Fantasía',
    rating: 4.9,
    pages: 440,
    coverColor: '#c7d2fe',
    spineColor: '#818cf8',
    accentColor: '#4f46e5',
    badge: 'Recomendado',
    totalChapters: 18,
    freeChaptersCount: 6,
    synopsis:
      'Donde el tiempo se congela en otoño eterno, un relojero aprendiz debe reparar el péndulo central antes de que los recuerdos del pueblo se desvanezcan.',
    chapters: [
      {
        number: 1,
        title: 'Las Tres y Cuarto de Siempre',
        isFree: true,
        content:
          'Ninguna aguja había avanzado en Valdeluna desde el invierno de 1923, sin embargo las hojas seguían cayendo sin tocar jamás el suelo empedrado...',
      },
    ],
  },
];