// Written content for the plates and the archive rooms.
// Figures quoted in the commentaries are room-level shares from the probate databases
// (share of the cluster's representative rooms holding the object) unless they are marked
// as household figures, which come from the thesis (Appendix 4, Tables 3.2–3.4 and 5.1).

export const ROMAN = { 1: 'I', 2: 'II', 3: 'III' };
export const YEARS = ['1835', '1880', '1912'];
export const PLATE_NO = (y, c) => (Number(c) - 1) * 3 + YEARS.indexOf(String(y)) + 1;
export const PLATE_ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];

export const PLATES = {
  '1835-1': {
    title: 'One room for everything',
    text: [
      'The households of Cluster I lived in four or five rooms. In fewer than a third of them did the notary find a room he called a kitchen, and in one in twenty a room he called a bedroom. The living room drawn here was, in 68 of 72 inventories, simply <i>de kamer</i>: the room.',
      'It held the household’s whole day. Rush-seated chairs stood in four rooms out of five, six of them as a rule, round a plain deal table; three quarters of these rooms also held a bed, with its straw sack, mattress and feather bolster. A cupboard, a chest of drawers, a coffee pot with cups and saucers, pewter plates. A crucifix, a small mirror, a print or two in black frames. Comfort here is real, but it serves every hour and every purpose.',
    ],
  },
  '1835-2': {
    title: 'The best room',
    text: [
      'Cluster II households had nearly three times the rooms of Cluster I (11.7 against 4.5 on average) and more than four times the movable wealth. Most now had a separate kitchen (86 per cent), which freed the best room from cooking. It was still often slept in: a bed stood in more than half of these rooms.',
      'The difference lies in finish rather than in kind. Curtains hang at the windows, a table carpet covers the table, and there is a secretaire or a writing desk in almost a quarter of the rooms. Only one household in eleven had a room the notary called a <i>salon</i>. The respectable front room was still being invented.',
    ],
  },
  '1835-3': {
    title: 'Mahogany and a pendule',
    text: [
      'Thirteen households, every one with servants, living in an average of thirty rooms. Their representative room was a salon, dining room or richly furnished <i>kamer</i>, and wherever the notary named a wood, it was mahogany.',
      'Eleven chairs as a rule, fauteuils in more than half of these rooms, a card table and a buffet in almost half. On the mantelpiece a gilt pendule under its glass dome, flanked by vases (both in 62 per cent). A crystal chandelier hangs in almost a third of these rooms, and a fire screen stands before the hearth. Fewer than one in four held a bed. The room was for receiving, and it said so.',
    ],
  },
  '1880-1': {
    title: 'A clock on the mantelpiece',
    text: [
      'By 1880 more Cluster I households had a kitchen (62 per cent) and some a named bedroom (35 per cent), but the living room still held a bed in half the inventories. What changed is the mantelpiece. A pendule stands there in two rooms out of five, often under its glass dome, flanked by a pair of porcelain vases (44 per cent).',
      'Lace stores now hang in three windows out of four. Mahogany has reached the table and the chest of drawers. Half of these households owned a mantel clock (Appendix 4.2), against one in ten in 1835. Here the rising floor of domestic comfort is plain to see.',
    ],
  },
  '1880-2': {
    title: 'Towards a salon',
    text: [
      'A third of Cluster II households now had a room called a salon, and their representative room was as often a salon as a <i>voorkamer</i>. Beds have largely left it (22 per cent). In their place come the objects of reception: a carpet (59 per cent), a pendule (59), a sofa and an open fire (both 31), paintings (29).',
      'The furnishing is that of the bourgeois salon at a smaller scale and with fewer pieces. The thesis shows what made such a room a salon. It was not any single object but the rest of the house: a kitchen, a bedroom and a dining room that took away the other uses of the room.',
    ],
  },
  '1880-3': {
    title: 'The salon',
    text: [
      'In sixteen of nineteen Cluster III inventories the notary entered a <i>salon</i>, and that is the room drawn here: the room of James Ensor’s <i>Burgersalon</i> of 1881. Not one held a bed. A sofa (68 per cent) and fauteuils (53), a round salon table, an open fire with a marble mantelpiece, a gilt pendule with matching candelabra or vases, a chandelier (42), engravings and paintings in gilt frames.',
      'The walls are papered, the windows dressed with curtains, valances and lace (84 per cent), and the floor is carpeted (68 per cent). Every object carries a social meaning here, and the whole room makes a claim about the household.',
    ],
  },
  '1912-1': {
    title: 'A front room that is also a bedroom',
    text: [
      'Cluster I households of 1912 lived in fewer rooms than their predecessors (3.6 on average). Their front room was often the bedroom as well: a bed stood in half of these rooms, a washstand with basin and ewer in two in five, a mirrored wardrobe in one in six. Chairs, a table, a mirror and curtains complete the room.',
      'The room looks sparse, partly because the 1912 notaries recorded far less: they bundled cheap goods into single lots, and the mean number of objects recorded per household fell by half. When an object seems to disappear in 1912, it may have been under-recorded rather than given up. Lower the threshold and the pendule, vases, oilcloth and the sewing machine appear.',
    ],
    caveat: true,
  },
  '1912-2': {
    title: 'Oak, and a garniture on the mantel',
    text: [
      'The Cluster II front room of 1912 is furnished in oak, often in the <i>Vieux Flamand</i> style, with leather-backed chairs (83 per cent of rooms), a table, a large mirror, and curtains at the windows. A matching mantel garniture of clock and side pieces stands in two rooms out of five, and paintings hang in nearly half.',
      'Beds stand in fewer than a quarter of these rooms. Linoleum, the new floor covering of the period, lies in almost a quarter of them, though never in a salon. One Cluster II household in eight owned a piano (Appendix 4.3).',
    ],
    caveat: true,
  },
  '1912-3': {
    title: 'Gas light and an open fire',
    text: [
      'Two thirds of Cluster III households had a salon in 1912, and it is their salon that is drawn here. Gas has arrived: a gas chandelier hangs in almost a third of these rooms. Yet the open fire remains (43 per cent), now a foyer with a brass front. Functionally it was redundant; socially it was not.',
      'Fauteuils (57 per cent), a sofa, a table with a heavy cloth, paintings by named artists (50), statuettes (48), a pendule and a textile carpet (75). Nearly half of these households owned a piano. The other clusters now had many of these goods too. What still set this room apart was how many there were, how good they were, and how they were combined.',
    ],
  },
};

// The archive rooms: case households discussed in the thesis
export const CASES = {
  bluckers: {
    name: 'Gérard Bluckers',
    place: 'Zurenborgstraat, 1912',
    who: 'Teacher at the École industrielle; died 10 September 1912, aged 44. Rented house. Cluster II.',
    text: [
      'The thesis opens with this inventory. Bluckers owned no real estate, so his widow filed no inheritance declaration, and to the tax records he was one of the many propertyless. The notary Émile Van der Avoort found something else: a separate kitchen, a named bedroom, a veranda, shares and bonds, and a front room furnished as a bourgeois interior.',
      'The <i>chambre de devant</i> held a sofa, two fauteuils, four chairs, a carpet, a suspension lamp, window garnitures, a pedestal with statuettes, a pair of vases, five paintings and a fireplace (<i>foyer</i>). It was appraised at 219 francs.',
    ],
    ref: 'RAB, R02 Notariaat, 15545 (É.C. Van der Avoort), 1912, no. 12291.',
  },
  lenesse: {
    name: 'Elisa Lenesse',
    place: 'Molenaarsstraat, 1912',
    who: 'Wife of Jan Baptiste Reaymaeckers, stevedore for the Red Star Line. Cluster III.',
    text: [
      'A stevedore’s household with a front room that equals many salons. The ground-floor <i>voorkamer</i> was appraised at 1,433 francs. It held a carved walnut suite of canapé, two armchairs and two chairs in green silk, two walnut vitrines, a gilt mirror, a garniture of clock and candelabra in zinc and green onyx, Chinese vases, statuettes and a marble bust.',
      'The notary still called it a <i>voorkamer</i>, not a salon. The thesis sets it beside Marie Veders’s salon, recorded by the same notary in the same year. What made a room a salon was less its contents than the house around it.',
    ],
    ref: 'RAB, R02 Notariaat, 19287 (L. Lauwers), 1912, no. 5580.',
  },
  veders: {
    name: 'Marie Veders',
    place: 'Mechelsesteenweg, 1912',
    who: 'Wife of Adolphe Campus. Cluster III.',
    text: [
      'The ground-floor <i>salon</i> of a large house, recorded by the same notary as the Lenesse inventory and in the same year. It held a gilt mantel mirror, a pendule with marble and bronze candlesticks, a canapé and fauteuils, a candle chandelier with drops, two paintings by Stobbaerts, and window garnitures with white curtains.',
      'The house also had a dining room, a kitchen, two bedrooms and a <i>petite chambre</i>. Because each of those uses had its own room, the salon was left free to be a salon.',
    ],
    ref: 'RAB, R02 Notariaat, 19287 (L. Lauwers), 1912, no. 5551.',
  },
  willaert: {
    name: 'Constant Willaert',
    place: 'Prinsstraat, 1912',
    who: 'Merchant (<i>négociant</i>). Cluster III.',
    text: [
      'A <i>salle à manger, style flamand</i> appraised at 5,980 francs: the historicising Flemish Renaissance dining room favoured by Antwerp’s wealthy merchants. Twelve chairs, two buffets, a canapé, a gas chandelier and a fireplace; a marble Hercules and a bronze bust of Leopold I.',
      'On the walls hung paintings attributed by the notary to Verlat, Van Leemputten, De Keyser, Van Rijswijck and others. The ground-floor salon beside it held a piano and a gas fire.',
    ],
    ref: 'RAB, R02 Notariaat, 15097 (R. de Gottal), 1912, no. 4961.',
  },
  stuyck: {
    name: 'Anna Maria Stuyck',
    place: 'Van Straelenstraat, 1880',
    who: 'Wife of Adrianus Pols, overseer of works. Cluster I.',
    text: [
      'A first-floor front room in a household of Cluster I, and the best-furnished room in the house. It held a round mahogany table with a marble top, six mahogany chairs with cushions, a mahogany chest and <i>chiffonnière</i>, a gilt mirror, portraits of the couple, a suspension lamp, two petroleum lamps and two porcelain coffee services.',
      'The same room also held a mahogany bedstead with its mattresses, bolster and white counterpane. The respectable sitting room and the bedroom were one room.',
    ],
    ref: 'RAB, R02 Notariaat, 11775 (J.F. Belloy), 1880, no. 5945.',
  },
  pierions: {
    name: 'The Pierions household',
    place: 'Orteliuskaai, 1880',
    who: 'Maria Marievoet and Franciscus Pierions, innkeeper. Cluster I.',
    text: [
      'The estaminet faced the quay. It held a carom billiard table, ten elm tables, eighty chairs and sixty stools, a stove, a counter with a beer pump, glasses and printed pictures. Behind it lay the family’s room, with a wardrobe, a cooking range, six chairs, a table, a chest of drawers, a porcelain service and an upright piano by Berrens.',
      'Henri De Braekeleer painted rooms like these on the Antwerp quays. Work and household shared one house, and the line between them ran through a single doorway.',
    ],
    ref: 'Notary Gheysens, 7 December 1880, code 2,1,9-5935 (the reference is not given in the thesis).',
  },
  kets: {
    name: 'Anne Marie Kets',
    place: 'Wolstraat, 1834',
    who: 'Shopkeeper (<i>handelaarster</i>), wife of Antoine Vanderpoorten. Cluster II.',
    text: [
      'A fourteen-room house with a former shop on the street. The ground-floor room on the courtyard held an oval table under oilcloth with a table carpet, ten chairs, an inlaid secretaire-buffet, an oak chest of drawers, a mirror and a tea and coffee service on a tin tray.',
      'Upstairs, the front room combined a prie-dieu, a writing desk, a table, three chairs, a dressing table and porcelain, with a feather bed behind alcove curtains. The thesis compares it with households of similar means in 1912 to show how differently the same budget could be spent.',
    ],
    ref: 'RAB, R02 Notariaat, 10790 (Pissigard), 1835, no. 163 (inventory dated 10 July 1834).',
  },
};

export const GROUP_NAMES = {
  seating: 'Seating', tables: 'Tables', storage: 'Case furniture', bed: 'Sleeping', washing: 'Washing', walls: 'On the walls',
  time: 'Clocks', mantel: 'Ornament', devotion: 'Devotion', heating: 'Heating', lighting: 'Lighting', textiles: 'Textiles',
  tableware: 'Tableware', pastimes: 'Pastimes', work: 'Household work',
};

// A few longer notes for the object sheet, from the thesis
export const NOTES = {
  pendule: 'Of all decorative objects, the pendule spread fastest between 1835 and 1880. In 1835 it was a marker of Cluster III; by 1880 half of Cluster I households owned one.',
  piano: 'The piano stayed a marker of distinction throughout. In 1912 it was found in 45.5 per cent of Cluster III households, against 9 per cent in Cluster I.',
  linoleum: 'Linoleum appears only in the 1912 inventories. It was laid in front rooms and bedrooms but never, in this sample, in a salon.',
  openfire: 'An open fire in a house that already had stoves or gas was, in practical terms, redundant. Keeping one was a deliberate inefficiency and a mark of distinction.',
  gaslight: 'Gas lighting is recorded only from 1912, in the form of gas chandeliers and suspension lamps. It was concentrated in Cluster III.',
  bed: 'The presence of a bed in the best room is the clearest sign that a room served more than one purpose. In 1912, 78 per cent of rooms called a voorkamer held sleeping equipment.',
  carpet: 'Textile carpets moved from the margins (4 per cent of Cluster I households in 1835) to the norm. By 1912 most households of all clusters owned one.',
  prints: 'Prints in black frames gave way after 1880 to engravings with mounts and gilt frames, and in the richest households to paintings attributed to named artists.',
  sofa: 'The sofa or canapé is the most characteristic piece of the receiving room. In 1880 it was found in 68 per cent of Cluster III salons.',
  stove: 'The cast-iron column stove (Leuvense stoof) heated most Antwerp living rooms. In the poorest households it also served for cooking.',
  crucifix: 'Devotional objects were most common in the poorer clusters and became rarer in the front room over the century.',
};
