const PHOTOS = [
  { src: '', alt: 'Knotless braids', tag: 'Knotless' },
  { src: '', alt: 'Boho braids', tag: 'Boho' },
  { src: '', alt: 'Stitch cornrows', tag: 'Cornrows' },
  { src: '', alt: 'Marley twists', tag: 'Twists' },
  { src: '', alt: 'Freshly twisted locs', tag: 'Locs' },
  { src: '', alt: 'Passion twists', tag: 'Passion twists' },
  { src: '', alt: 'Feed-in braids', tag: 'Feed-ins' },
  { src: '', alt: 'Braided ponytail', tag: 'Ponytail' },
  { src: '', alt: 'Goddess braids', tag: 'Goddess' },
  { src: '', alt: 'Kids’ braids', tag: 'Kids' },
  { src: '', alt: 'Wash and style', tag: 'Wash & style' },
  { src: '', alt: 'Bridal braids', tag: 'Special day' },
];
const tints = ['from-plum to-rose', 'from-rose to-petal', 'from-petal to-rose', 'from-plum to-plum/60'];

export default function Gallery() {
  return (
    <section id="gallery" className="bg-white py-20">
      <div className="mx-auto max-w-5xl px-5">
        <h2 className="font-display text-4xl font-bold text-plum">Gallery</h2>
        <p className="mt-2 text-ink/70">A look at recent styles from our clients.</p>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {PHOTOS.map((p, i) => (
            <figure key={i} className="group relative aspect-[3/4] overflow-hidden rounded-2xl">
              {p.src ? (
                <>
                  <img src={p.src} alt={p.alt} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 text-sm font-medium text-white">{p.alt}</figcaption>
                </>
              ) : (
                <div role="img" aria-label={`Placeholder for photo: ${p.alt}`}
                  className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${tints[i % 4]} p-3 text-center text-white`}>
                  <span className="text-3xl">📷</span>
                  <span className="mt-2 font-display text-lg">{p.tag}</span>
                  <span className="text-xs opacity-80">Photo {i + 1}</span>
                </div>
              )}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}