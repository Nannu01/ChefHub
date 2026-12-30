import { ING, type Ingredient } from './ingredients';
import { DEPTS } from './ingredients';
import type { Recipe } from './recipes';

/** Emoji → ingredienti che rappresenta */
const MAP: Record<string, string> = {
  '🥒': 'zucchine cetrioli cetriolini', '🍆': 'melanzane', '🫑': 'peperoni', '🍅': 'pomodorini pomodori passata pelati concentrato pomodori_secchi', '🥕': 'carote', '🧅': 'cipolle cipolla_rossa scalogno porri cipollotti',
  '🧄': 'aglio aglio_polv', '🥬': 'sedano spinaci insalata cavolo_nero bietole cicoria cime_rapa verza cavolo_cappuccio cavolo_cinese lattuga spinaci_surg radicchio finocchi valeriana cavoletti crauti cavolo_viola', '🥔': 'patate gnocchi sedano_rapa',
  '🥦': 'broccoli cavolfiore broccoli_surg', '🎃': 'zucca', '🍄': 'funghi funghi_porcini funghi_misti funghi_secchi', '🥑': 'avocado', '🫛': 'fagiolini piselli edamame fave asparagi', '🌿': 'rucola basilico prezzemolo coriandolo menta aneto salvia erba_cipollina rosmarino origano timo alloro erbe_provenza pesto carciofi carciofi_surg carciofini capperi',
  '🫚': 'zenzero zenzero_polv curcuma', '🍋': 'limoni lime', '🍎': 'mele', '🍌': 'banane', '🫐': 'frutti_bosco mirtilli', '🍓': 'fragole', '🍊': 'arance pompelmo', '🍠': 'patate_dolci barbabietola ravanelli', '🌱': 'germogli_soia semi_chia semi_lino semi_zucca semi_girasole', '🌶️': 'peperoncino peperoncino_fresco jalapeno harissa salsa_piccante gochujang paprika paprika_aff curry_rosso',
  '🥭': 'mango mango_surg', '🍍': 'ananas', '🍐': 'pere', '🍑': 'pesche albicocche albicocche_secche', '🍇': 'uva uvetta', '🥝': 'kiwi', '🍒': 'ciliegie melograno mirtilli_rossi', '🍈': 'melone', '🍉': 'anguria', '🟣': 'fichi prugne prugne_secche',
  '🍗': 'petto_pollo cosce_pollo ali_pollo fusi_pollo macinato_pollo fesa_tacchino fesa_affettata', '🥩': 'macinato_manzo macinato_misto fettine_manzo bistecca spezzatino_manzo spezzatino_maiale filetto_maiale lonza bresaola hamburger_manzo', '🍖': 'costine agnello macinato_agnello',
  '🥓': 'guanciale pancetta prosciutto_cotto prosciutto_crudo speck salame mortadella bacon salame_piccante', '🌭': 'salsiccia wurstel', '🍣': 'salmone salmone_affumicato tonno_fresco spada', '🐟': 'merluzzo orata tonno tonno_nat sgombro acciughe alici trota platessa baccala bastoncini salsa_pesce', '🦐': 'gamberi surimi', '🦪': 'cozze vongole misto_mare salsa_ostriche', '🦑': 'calamari', '🐙': 'polpo',
  '🥚': 'uova albume', '🥛': 'latte yogurt yogurt_greco kefir panna panna_fresca bevanda_avena bevanda_soia bevanda_mandorla panna_vegetale yogurt_soia latte_condensato fiocchi_latte', '🧈': 'burro tofu tofu_affumicato tempeh seitan', '🧀': 'parmigiano pecorino mozzarella ricotta feta scamorza gorgonzola stracchino formaggio_fresco cheddar mascarpone burrata fontina asiago taleggio emmental brie caprino halloumi primo_sale sottilette',
  '🍞': 'pane pancarre pangrattato pane_segale panko fette_biscottate', '🥖': 'baguette ciabatta', '🫓': 'piadina tortillas pane_pita naan focaccia pasta_pizza fillo nachos taco_shell', '🥐': 'sfoglia brisee frolla', '🍔': 'panini_burger burger_vegetale', '🥯': 'friselle', '🍘': 'gallette cracker carta_riso',
  '🍝': 'spaghetti penne pasta_int lasagne tagliatelle orecchiette pastina fregola tagliatelle_fresche', '🥟': 'tortellini ravioli gyoza', '🍚': 'riso basmati riso_int riso_venere riso_insalate riso_sushi', '🌾': 'farro couscous quinoa avena farina bulgur orzo saraceno farina_int semola maizena farina_ceci', '🌽': 'polenta mais', '🍜': 'noodles spaghetti_riso udon soba ramen',
  '🫘': 'ceci fagioli_borlotti fagioli_cannellini fagioli_neri lenticchie lenticchie_rosse fagioli_rossi lenticchie_scatola hummus', '🫒': 'olive olive_verdi olio olio_semi olio_sesamo', '🥥': 'latte_cocco cocco_rape', '🍯': 'marmellata miele sciroppo_acero', '🥜': 'burro_arachidi arachidi anacardi pistacchi nocciole', '🌰': 'noci mandorle pinoli farina_mandorle crema_mandorle crema_nocciole',
  '🍫': 'cioccolato cacao', '🥣': 'muesli cornflakes', '💪': 'proteine', '🍲': 'minestrone wok_verdure dado', '🍷': 'vino_rosso marsala', '🥂': 'vino_bianco aceto aceto_bals aceto_mele aceto_riso', '🫙': 'soia senape maionese tahina ketchup salsa_bbq worcester hoisin teriyaki agrodolce miso curry_verde rafano', '🍛': 'curry garam_masala',
  '🍟': 'patatine', '🍨': 'gelato', '☕': 'caffe', '🍵': 'matcha', '🍺': 'birra', '🍬': 'zucchero zucchero_canna zucchero_velo vaniglia', '🌴': 'datteri', '🍙': 'nori',
};
const BY_ING = new Map(Object.entries(MAP).flatMap(([e, ids]) => ids.split(' ').map((id) => [id, e] as const)));
export const ingEmoji = (i?: Ingredient) => (i ? BY_ING.get(i.id) ?? (i.dept === 'K' ? '🧂' : DEPTS[i.dept].emoji) : '🥄');

/** Il piatto in un'emoji: prima il nome, poi l'ingrediente che pesa di più */
const DISH: [RegExp, string][] = [
  [/pizza|calzon|sfincione|flammkuchen|\bpide\b/, '🍕'], [/hamburger|burger|sloppy|chivito/, '🍔'], [/tacos?\b|tostada|chalupa|arepa/, '🌮'], [/burrito|fajitas|wrap|piadina|quesadilla|chimichanga|enchilad|kati roll|involtin.* primavera|lumpia/, '🌯'], [/pita|gyros|shawarma|falafel|ameya|souvlaki|hawawshi|sabich|cevapcici/, '🥙'], [/hot dog/, '🌭'],
  [/ramen|noodle|udon|soba|pho|laksa|pad thai|mein|yakisoba|japchae|lagman|bun bowl/, '🍜'], [/risott|orzott|farrott|arancin|paella|jambalaya|\briso\b|riso_|pilaf|pulao|plov|biryani|jollof|nasi |sushi|chirashi|poke|congee|khao|arroz|waakye/, '🍚'], [/curry|dal |dahl|masala|korma|madras|tandoori|massaman|panang|karahi|keema|rajma|sambar|wat /, '🍛'],
  [/tortellin|raviol|gyoza|pierogi|varenyky|wonton|agnolotti/, '🥟'], [/spaghett|pasta\b|penne|lasagn|cannellon|bucatini|gnocc|tagliatell|orecchiett|linguin|bigoli|fregola|pizzoccher|timballo|passatelli|spatzle|fleckerl|fettuccine|mac and/, '🍝'],
  [/fondut/, '🫕'], [/pancake|crepes|crespelle|blinis|syrniki|farinata|kaiserschmarrn/, '🥞'], [/waffle/, '🧇'], [/muffin|cupcake|cheesecake in tazza|mug cake/, '🧁'], [/plumcake|torta di|banana bread|scones/, '🍰'], [/biscott|barrette/, '🍪'], [/torta salata|quiche|crostata|pie\b|erbazzone|strudel|spanakopita|pastilla|torta rustica|empanadas|borek|fagottini/, '🥧'],
  [/frullat|smoothie|lassi/, '🥤'], [/porridge|overnight|yogurt|parfait|budino|muesli|granola|skyr|kefir|bowl ai frutti|acai|latte e? ?cereali|fiocchi di latte|couscous dolce|quinoa dolce/, '🥣'], [/toast|sandwich|tramezzin|panin|bruschett|croston|bagel|friselle|croque|tuna melt|banh mi/, '🥪'], [/french toast|pain perdu|torrijas|fette biscottate|^pane /, '🍞'],
  [/polpetton|meatloaf/, '🥩'],
  [/zupp|minestr|vellutat|crema di|chowder|stew|soup|brodo|gazpacho|harira|ribollita|ramen|borsch|chorba|gumbo|caldo|tom /, '🥣'], [/insalat|bowl|caprese|panzanella|tabbouleh|fattoush|carpaccio/, '🥗'], [/^uov|frittat|egg|^torta di uov|omelette|shakshuka|tortilla di|huevos|chilaquiles/, '🍳'],
  [/uova (al|alla|in|con)|e uova|con uov/, '🍳'],
  [/spiedin|kebab|yakitori|satay/, '🍢'], [/chili|goulash|gulasch|spezzatin|stufat|brasat|bourguignon|bigos|tajine|peposo|feijoada|umido/, '🍲'], [/polpett|kofta|keftedes|kofte|frikadeller|falafel/, '🧆'], [/gamber|scampi/, '🍤'], [/cozze|vongole|saute di/, '🦪'], [/calamar|seppi/, '🦑'], [/polpo/, '🐙'],
  [/salmon|tonno|spada|sashimi/, '🍣'], [/merluzz|orata|pesce|trota|alici|sgombro|platessa|baccal|bacalhau/, '🐟'], [/pollo|tacchin|chicken/, '🍗'], [/costine|agnello|ribs|lamb/, '🍖'], [/salsicci|wurstel/, '🌭'], [/manzo|bistecc|taglia|cotolett|scaloppin|lonza|maiale|arista|bitoque|milanesa|asado|schnitzel/, '🥩'],
  [/parmigiana|melanzan/, '🍆'], [/peperon/, '🫑'], [/zucchin/, '🥒'], [/patat/, '🥔'], [/funghi/, '🍄'], [/tofu|tempeh|seitan/, '🥡'], [/ceci|fagiol|lenticch|hummus/, '🫘'], [/polenta/, '🌽'], [/couscous|bulgur|quinoa|farro/, '🥗'],
];
const memo = new Map<string, string[]>();
/** Prima emoji: il piatto. Le altre: i suoi ingredienti più riconoscibili. */
export function dishEmoji(r: Recipe): string[] {
  const key = r.id + r.name;
  let x = memo.get(key);
  if (!x) {
    const n = r.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ');
    const main = DISH.find(([re]) => re.test(n))?.[1];
    const w = (id: string, q: number) => { const i = ING[id]; return !i || i.dept === 'K' ? 0 : (i.unit === 'pz' ? q * (i.gpp || 50) : q) * ({ V: 1.5, D: 0.7, G: 1.2 } as Record<string, number>)[i.dept] || q; };
    const rest = [...new Set([...r.ings].sort((a, b) => w(b.id, b.qty) - w(a.id, a.qty)).map((i) => ingEmoji(ING[i.id])))].filter((e) => !['🧂', '🥄', '🌾', main].includes(e));
    memo.set(key, (x = main ? [main, ...rest.slice(0, 3)] : [rest[0] ?? '🍽️', ...rest.slice(1, 4)]));
  }
  return x;
}
export const flag = (cc: string) => [...cc.toUpperCase()].map((c) => String.fromCodePoint(0x1f1a5 + c.charCodeAt(0))).join('');
export const COUNTRY: Record<string, string> = {
  it: 'Italia', in: 'India', mx: 'Messico', gb: 'Regno Unito', us: 'Stati Uniti', se: 'Svezia', ch: 'Svizzera', gr: 'Grecia', th: 'Thailandia', jp: 'Giappone', au: 'Australia', fr: 'Francia', be: 'Belgio', at: 'Austria', es: 'Spagna', lb: 'Libano', tr: 'Turchia', ie: 'Irlanda',
  il: 'Israele', eg: 'Egitto', ua: 'Ucraina', ru: 'Russia', de: 'Germania', ve: 'Venezuela', br: 'Brasile', cn: 'Cina', sg: 'Singapore', pt: 'Portogallo', ma: 'Marocco', pe: 'Perù', cy: 'Cipro', ps: 'Palestina', ir: 'Iran', dz: 'Algeria', tn: 'Tunisia', ly: 'Libia', hr: 'Croazia', al: 'Albania', mt: 'Malta',
  nl: 'Paesi Bassi', fi: 'Finlandia', dk: 'Danimarca', hu: 'Ungheria', pl: 'Polonia', lt: 'Lituania', uz: 'Uzbekistan', ro: 'Romania', bg: 'Bulgaria', rs: 'Serbia', vn: 'Vietnam', kr: 'Corea', lk: 'Sri Lanka', hk: 'Hong Kong', my: 'Malesia', id: 'Indonesia', ph: 'Filippine', mm: 'Birmania', np: 'Nepal', kh: 'Cambogia',
  pk: 'Pakistan', bd: 'Bangladesh', cu: 'Cuba', jm: 'Giamaica', ar: 'Argentina', co: 'Colombia', uy: 'Uruguay', do: 'Rep. Dominicana', pr: 'Porto Rico', ca: 'Canada', sn: 'Senegal', gm: 'Gambia', gh: 'Ghana', ng: 'Nigeria', et: 'Etiopia', ke: 'Kenya', za: 'Sudafrica', cv: 'Capo Verde',
};
