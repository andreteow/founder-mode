/* Optional media for the pitch page. Set a value to true once its file is in place;
   anything left false stays hidden, so the page never asks for a missing file.
   trailer.video    media/trailer.mp4
   trailer.poster   media/trailer-poster.webp
   trailer.captions media/trailer.vtt
   shots.<name>     shots/<name>.webp (a phone screen, 390 x 844 at 2x, so 780 x 1688) */
window.FOUNDER_MEDIA = {
  trailer: { video: true, poster: true, captions: true },
  shots: {
    'home': true,
    'conversation': true,
    'week-plan': true,
    'term-sheets': true,
    'league-table': true,
    'ipo-chart': true
  }
};
