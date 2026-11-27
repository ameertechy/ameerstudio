/* The business twin dive: a film of the real model, scrubbed by the scroll through #how. The camera flies from
   the whole block down to the roof while the floors light up; it holds still when the page does. Phones, reduced
   motion and slow connections keep the poster stills and the full text. */
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = matchMedia('(min-width: 1024px)');
const fine = matchMedia('(pointer: fine)').matches;

// the hero photograph leans a little toward the pointer
const heroBg = document.querySelector('.hero__bg');
if (heroBg && fine && !reduced) {
  let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
  const step = () => {
    x += (tx - x) * 0.06; y += (ty - y) * 0.06;
    heroBg.style.transform = `translate3d(${(-x * 14).toFixed(2)}px, ${(-y * 10).toFixed(2)}px, 0) scale(1.03)`;
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(step) : 0;
  };
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; if (!raf) raf = requestAnimationFrame(step); }, { passive: true });
}

const how = document.getElementById('how');
const film = how && how.querySelector('video');
if (film && !reduced && wide.matches && !(navigator.connection && navigator.connection.saveData)) {
  const rows = [...how.querySelectorAll('.rows li')];
  let target = 0, shown = 0, last = performance.now(), raf = 0;
  const progress = () => {
    const r = how.getBoundingClientRect(), run = r.height - innerHeight;
    return run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
  };
  const mark = p => {
    const on = p < 0.25 ? -1 : Math.min(3, Math.floor((p - 0.25) / 0.17));
    rows.forEach((li, i) => li.classList.toggle('is-on', on < 0 ? true : i <= on));
  };
  const tick = now => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    shown += (target - shown) * Math.min(1, dt * 6);
    const dur = film.duration - 0.05, t = Math.min(dur, Math.max(0.01, shown * dur));
    const off = Math.abs(film.currentTime - t) > 1 / 30;
    if (!film.seeking && off) film.currentTime = t;
    // keep going until both the easing and the last seek have landed, so the film never stops on a stale frame
    if (Math.abs(target - shown) > 0.0005 || off || film.seeking) raf = requestAnimationFrame(tick);
  };
  const onScroll = () => { target = progress(); mark(target); if (!raf && film.readyState >= 1) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  film.src = film.dataset.src;
  film.addEventListener('loadeddata', () => { how.classList.add('is-live'); shown = target = progress(); film.currentTime = Math.max(0.01, shown * (film.duration - 0.05)); mark(target); }, { once: true });
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
}
