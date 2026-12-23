// Simmer's pictures. Every dish and ingredient was modeled and rendered in 3D for this app (they are not photographs).
// dishes/<id>.webp is the full picture, dishes/<id>-s.webp the small one, dishes/<id>-a.webp the short clip of it coming
// together. food/<ingredient id>.webp is an ingredient. PIC changes when the pictures do, so phones keep their copies until then.
export const PIC = '1';
export const LOOKS = ['pot-roast', 'carnitas', 'beef-chili', 'beef-stew', 'barbacoa', 'turkey-chili', 'lentil-stew', 'burrito-bowl', 'balsamic-chicken', 'greek-chicken', 'white-chili', 'coconut-chicken', 'turkey-breast', 'chicken-marinara',
  'fajita-bowls', 'tuscan-chicken', 'sweet-potato-chili', 'verde-pork', 'turkey-taco', 'cacciatore', 'pork-loin', 'italian-beef', 'peanut-chicken', 'chicken-sp-chili', 'pork-apples',
  'banana-pancakes', 'egg-cups', 'oat-cups', 'french-toast', 'yogurt-muffins', 'oat-cookies', 'pb-bars', 'turkey-meatballs', 'broccoli-bites', 'sweet-potato-sticks', 'yogurt-drops', 'applesauce', 'apple-oat-squares', 'turkey-patties', 'blueberry-bars', 'bean-quesadillas',
  'wo-lemon-chicken', 'wo-salmon', 'wo-meatballs', 'wo-fajitas', 'wo-pork-tenderloin', 'wo-drumsticks', 'wo-stuffed-peppers', 'wo-dijon-chicken', 'wo-pork-chops', 'wo-turkey-burgers', 'wo-chili-lime-bowls', 'wo-egg-squares', 'wo-nuggets', 'wo-pizza-strips'];
const SIDE_ART = ['side-broccoli', 'side-green-beans', 'side-sweet-potato', 'side-carrots', 'side-potatoes', 'side-peppers', 'side-apples'];
// A family recipe borrows the picture of the dish it most resembles.
export const lookOf = (id, look, oven) => (LOOKS.includes(id) || SIDE_ART.includes(id) ? id : LOOKS.includes(look) ? look : oven ? 'wo-lemon-chicken' : 'pot-roast');
export function dish(id, look = '', oven = false, big = false, alt = '') {
  return `<img class="dish" src="dishes/${lookOf(id, look, oven)}${big ? '' : '-s'}.webp?v=${PIC}" width="${big ? 720 : 320}" height="${big ? 540 : 240}" alt="${alt}" decoding="async"${big ? '' : ' loading="lazy"'}>`;
}
export const clipOf = (id, look, oven) => { const k = lookOf(id, look, oven); return /^side-/.test(k) || LOOKS.indexOf(k) >= 25 && LOOKS.indexOf(k) <= 40 || /egg-squares|nuggets|pizza/.test(k) ? '' : `dishes/${k}-a.webp?v=${PIC}`; };
export const food = (id, section = '') => `<img class="food" src="food/${String(id).startsWith('x_') ? 'x-' + section.replace(/ /g, '-') : id}.webp?v=${PIC}" width="160" height="160" alt="" loading="lazy" decoding="async">`;

const I = (d, extra = '') => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
export const ICON = {
  pot: I('<path d="M4.5 10.5h15v5.5a3.5 3.5 0 0 1-3.5 3.5H8a3.5 3.5 0 0 1-3.5-3.5zM2.5 12h2M19.500 12h2M5.500 8a6.500 3.200 0 0 1 13 0M12 4.800V3.500"/>'),
  oven: I('<rect x="3" y="5" width="18" height="13.500" rx="2.500"/><path d="M6.500 8.500h8v6.500h-8zM18 9h.01M18 12h.01M18 15h.01M6 18.500V20M18 18.500V20"/>'),
  home: I('<path d="M4 14a8 8 0 0 1 16 0zM2.500 17.500h19M12 6V4.500"/>'),
  recipes: I('<path d="M12 6.500C10 5 7 4.500 4 5v13c3-.500 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.500-6 0-8 1.500zM12 6.500V19.500"/>'),
  kitchen: I('<path d="M3 11h18M3 20h18M5.500 11V6.500h4V11M12.500 11V4.500h5V11M6 20v-4.500h5V20M14.500 20v-6h3.500v6"/>'),
  list: I('<path d="M9.500 6.500H20M9.500 12H20M9.500 17.500H20M3.800 6.500l1.200 1.200 2-2.400M3.800 12l1.200 1.200 2-2.400M3.800 17.500l1.200 1.200 2-2.400"/>'),
  swap: I('<path d="M7 4.500 3.500 8 7 11.500M3.500 8H17M17 12.500l3.500 3.500-3.500 3.500M20.500 16H7"/>'),
  turn: I('<path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300M19.500 3.500v4h-4"/>'),
  check: I('<path d="m5 12.500 4.500 4.500L19 7.500"/>', 'stroke-width="2.600"'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  snow: I('<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500"/>'),
  camera: I('<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/>'),
  bell: I('<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500h4"/>'),
};
