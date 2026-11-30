/**
 * The Little Photobooth — the sample strip.
 *
 * Two friends, one strip, four poses that are really four years. Fictional
 * throughout. The photographs are from Pexels (free to use), served with CORS
 * headers so the download works from the demo too.
 */

const pexels = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1200`;

export const littlePhotoboothDemo = {
  photoCount: 4,
  photos: [
    { id: "demo-hill", url: pexels(1974927), caption: "The beginning of our nonsense.", focusX: 50, focusY: 55 },
    { id: "demo-toast", url: pexels(3171837), caption: "New Year’s, the loud one.", focusX: 50, focusY: 40 },
    { id: "demo-cake", url: pexels(1729797), caption: "You made a wish. I know what it was.", focusX: 50, focusY: 45 },
    { id: "demo-sunset", url: pexels(1415131), caption: "Us being us.", focusX: 48, focusY: 60 },
  ],
  finish: "warm-vintage",
  stripStyle: "warm-cream",
  orientation: "vertical",
  footerTitle: "The Us Collection",
  names: "Ana & Leah",
  date: "Est. 2019",
  message:
    "Leah —\n\nI went through every photo on my phone looking for the four that were most us. It took two evenings and I cried at a picture of a cake.\n\nSome moments deserve a second look. These are mine. Thank you for being in all of them.",
  soundEnabled: true,
};
