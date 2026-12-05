import fs from 'fs';
import path from 'path';

const COLLECTIONS_DIR = path.resolve('public/collections');
const CIRCLE_FLAGS_PATH = path.join(COLLECTIONS_DIR, 'svg/circle-flags.json');
const SEARCH_INDEX_PATH = path.join(COLLECTIONS_DIR, 'search-index.json');
const REGISTRY_PATH = path.join(COLLECTIONS_DIR, 'registry.json');
const FLAGS_META_PATH = path.join(COLLECTIONS_DIR, 'flags-metadata.json');

// Custom Kashmir Flag (KMR) SVG recreated from the supplied reference image (3:2 ratio, 600x400)
// Features: dark green field (#01411C), saffron-orange upper-left canton (#F79400),
// 4 white horizontal stripes alternating with dark green stripes in the lower half,
// and a tilted white crescent + 5-pointed star in the upper-right dark green field.
const KASHMIR_SVG_BODY =
  '<rect width="600" height="400" fill="#01411C"/>' +
  '<rect width="300" height="204" fill="#F79400"/>' +
  '<rect y="220" width="600" height="22" fill="#FFFFFF"/>' +
  '<rect y="264" width="600" height="22" fill="#FFFFFF"/>' +
  '<rect y="308" width="600" height="22" fill="#FFFFFF"/>' +
  '<rect y="352" width="600" height="22" fill="#FFFFFF"/>' +
  '<path d="M465 36 A62 62 0 1 0 518 140 A50 50 0 1 1 465 36 Z" fill="#FFFFFF"/>' +
  '<polygon points="502,52 507,67 523,67 510,76 515,91 502,82 489,91 494,76 481,67 497,67" fill="#FFFFFF"/>';

// Complete audited list of sovereign countries & observer states
// Columns: [alpha2, alpha3, numeric, name, continent, aliases[], type?]
const COUNTRIES = [
  ['af', 'AFG', '004', 'Afghanistan', 'Asia', ['kabul']],
  ['al', 'ALB', '008', 'Albania', 'Europe', ['tirana']],
  ['dz', 'DZA', '012', 'Algeria', 'Africa', ['algiers']],
  ['ad', 'AND', '020', 'Andorra', 'Europe', []],
  ['ao', 'AGO', '024', 'Angola', 'Africa', ['luanda']],
  ['ag', 'ATG', '028', 'Antigua and Barbuda', 'North America', ['antigua']],
  ['ar', 'ARG', '032', 'Argentina', 'South America', ['buenos aires']],
  ['am', 'ARM', '051', 'Armenia', 'Asia', ['yerevan']],
  ['au', 'AUS', '036', 'Australia', 'Australia / Oceania', ['canberra', 'aussie']],
  ['at', 'AUT', '040', 'Austria', 'Europe', ['vienna']],
  ['az', 'AZE', '031', 'Azerbaijan', 'Asia', ['baku']],
  ['bs', 'BHS', '044', 'Bahamas', 'North America', ['the bahamas', 'nassau']],
  ['bh', 'BHR', '048', 'Bahrain', 'Asia', ['manama']],
  ['bd', 'BGD', '050', 'Bangladesh', 'Asia', ['dhaka']],
  ['bb', 'BRB', '052', 'Barbados', 'North America', ['bridgetown']],
  ['by', 'BLR', '112', 'Belarus', 'Europe', ['minsk']],
  ['be', 'BEL', '056', 'Belgium', 'Europe', ['brussels']],
  ['bz', 'BLZ', '084', 'Belize', 'North America', []],
  ['bj', 'BEN', '204', 'Benin', 'Africa', []],
  ['bt', 'BTN', '064', 'Bhutan', 'Asia', ['thimphu']],
  ['bo', 'BOL', '068', 'Bolivia', 'South America', ['la paz', 'sucre']],
  ['ba', 'BIH', '070', 'Bosnia and Herzegovina', 'Europe', ['bosnia', 'sarajevo']],
  ['bw', 'BWA', '072', 'Botswana', 'Africa', ['gaborone']],
  ['br', 'BRA', '076', 'Brazil', 'South America', ['brasil', 'brasilia']],
  ['bn', 'BRN', '096', 'Brunei', 'Asia', ['brunei darussalam']],
  ['bg', 'BGR', '100', 'Bulgaria', 'Europe', ['sofia']],
  ['bf', 'BFA', '854', 'Burkina Faso', 'Africa', ['ouagadougou']],
  ['bi', 'BDI', '108', 'Burundi', 'Africa', []],
  ['cv', 'CPV', '132', 'Cabo Verde', 'Africa', ['cape verde']],
  ['kh', 'KHM', '116', 'Cambodia', 'Asia', ['phnom penh']],
  ['cm', 'CMR', '120', 'Cameroon', 'Africa', ['yaounde']],
  ['ca', 'CAN', '124', 'Canada', 'North America', ['ottawa']],
  ['cf', 'CAF', '140', 'Central African Republic', 'Africa', ['car', 'bangui']],
  ['td', 'TCD', '148', 'Chad', 'Africa', ['ndjamena']],
  ['cl', 'CHL', '152', 'Chile', 'South America', ['santiago']],
  ['cn', 'CHN', '156', 'China', 'Asia', ['prc', 'beijing']],
  ['co', 'COL', '170', 'Colombia', 'South America', ['bogota']],
  ['km', 'COM', '174', 'Comoros', 'Africa', []],
  ['cg', 'COG', '178', 'Congo (Republic of the Congo)', 'Africa', ['republic of the congo', 'congo-brazzaville', 'congo']],
  ['cd', 'COD', '180', 'Democratic Republic of the Congo', 'Africa', ['drc', 'dr congo', 'congo-kinshasa']],
  ['cr', 'CRI', '188', 'Costa Rica', 'North America', ['san jose']],
  ['ci', 'CIV', '384', "Côte d'Ivoire", 'Africa', ['cote divoire', 'ivory coast']],
  ['hr', 'HRV', '191', 'Croatia', 'Europe', ['zagreb']],
  ['cu', 'CUB', '192', 'Cuba', 'North America', ['havana']],
  ['cy', 'CYP', '196', 'Cyprus', 'Europe', ['nicosia']],
  ['cz', 'CZE', '203', 'Czech Republic', 'Europe', ['czechia', 'prague']],
  ['dk', 'DNK', '208', 'Denmark', 'Europe', ['copenhagen']],
  ['dj', 'DJI', '262', 'Djibouti', 'Africa', []],
  ['dm', 'DMA', '212', 'Dominica', 'North America', []],
  ['do', 'DOM', '214', 'Dominican Republic', 'North America', ['santo domingo']],
  ['ec', 'ECU', '218', 'Ecuador', 'South America', ['quito']],
  ['eg', 'EGY', '818', 'Egypt', 'Africa', ['cairo']],
  ['sv', 'SLV', '222', 'El Salvador', 'North America', ['san salvador']],
  ['gq', 'GNQ', '226', 'Equatorial Guinea', 'Africa', []],
  ['er', 'ERI', '232', 'Eritrea', 'Africa', ['asmara']],
  ['ee', 'EST', '233', 'Estonia', 'Europe', ['tallinn']],
  ['sz', 'SWZ', '748', 'Eswatini', 'Africa', ['swaziland']],
  ['et', 'ETH', '231', 'Ethiopia', 'Africa', ['addis ababa']],
  ['fj', 'FJI', '242', 'Fiji', 'Australia / Oceania', ['suva']],
  ['fi', 'FIN', '246', 'Finland', 'Europe', ['helsinki']],
  ['fr', 'FRA', '250', 'France', 'Europe', ['paris']],
  ['ga', 'GAB', '266', 'Gabon', 'Africa', ['libreville']],
  ['gm', 'GMB', '270', 'Gambia', 'Africa', ['the gambia']],
  ['ge', 'GEO', '268', 'Georgia', 'Asia', ['tbilisi']],
  ['de', 'DEU', '276', 'Germany', 'Europe', ['deutschland', 'berlin']],
  ['gh', 'GHA', '288', 'Ghana', 'Africa', ['accra']],
  ['gr', 'GRC', '300', 'Greece', 'Europe', ['hellas', 'athens']],
  ['gd', 'GRD', '308', 'Grenada', 'North America', []],
  ['gt', 'GTM', '320', 'Guatemala', 'North America', []],
  ['gn', 'GIN', '324', 'Guinea', 'Africa', ['conakry']],
  ['gw', 'GNB', '624', 'Guinea-Bissau', 'Africa', ['bissau']],
  ['gy', 'GUY', '328', 'Guyana', 'South America', ['georgetown']],
  ['ht', 'HTI', '332', 'Haiti', 'North America', ['port-au-prince']],
  ['hn', 'HND', '340', 'Honduras', 'North America', ['tegucigalpa']],
  ['hu', 'HUN', '348', 'Hungary', 'Europe', ['budapest']],
  ['is', 'ISL', '352', 'Iceland', 'Europe', ['reykjavik']],
  ['in', 'IND', '356', 'India', 'Asia', ['bharat', 'new delhi', 'indian']],
  ['id', 'IDN', '360', 'Indonesia', 'Asia', ['jakarta']],
  ['ir', 'IRN', '364', 'Iran', 'Asia', ['tehran', 'persia']],
  ['iq', 'IRQ', '368', 'Iraq', 'Asia', ['baghdad']],
  ['ie', 'IRL', '372', 'Ireland', 'Europe', ['dublin', 'eire']],
  ['it', 'ITA', '380', 'Italy', 'Europe', ['italia', 'rome']],
  ['jm', 'JAM', '388', 'Jamaica', 'North America', ['kingston']],
  ['jp', 'JPN', '392', 'Japan', 'Asia', ['nippon', 'tokyo']],
  ['jo', 'JOR', '400', 'Jordan', 'Asia', ['amman']],
  ['kz', 'KAZ', '398', 'Kazakhstan', 'Asia', ['astana']],
  ['ke', 'KEN', '404', 'Kenya', 'Africa', ['nairobi']],
  ['ki', 'KIR', '296', 'Kiribati', 'Australia / Oceania', []],
  ['kp', 'PRK', '408', 'Korea (North)', 'Asia', ['north korea', 'dprk', 'pyongyang']],
  ['kr', 'KOR', '410', 'Korea (South)', 'Asia', ['south korea', 'rok', 'seoul']],
  ['kw', 'KWT', '414', 'Kuwait', 'Asia', []],
  ['kg', 'KGZ', '417', 'Kyrgyzstan', 'Asia', ['bishkek']],
  ['la', 'LAO', '418', 'Laos', 'Asia', ['vientiane']],
  ['lv', 'LVA', '428', 'Latvia', 'Europe', ['riga']],
  ['lb', 'LBN', '422', 'Lebanon', 'Asia', ['beirut']],
  ['ls', 'LSO', '426', 'Lesotho', 'Africa', ['maseru']],
  ['lr', 'LBR', '430', 'Liberia', 'Africa', ['monrovia']],
  ['ly', 'LBY', '434', 'Libya', 'Africa', ['tripoli']],
  ['li', 'LIE', '438', 'Liechtenstein', 'Europe', ['vaduz']],
  ['lt', 'LTU', '440', 'Lithuania', 'Europe', ['vilnius']],
  ['lu', 'LUX', '442', 'Luxembourg', 'Europe', []],
  ['mg', 'MDG', '450', 'Madagascar', 'Africa', ['antananarivo']],
  ['mw', 'MWI', '454', 'Malawi', 'Africa', ['lilongwe']],
  ['my', 'MYS', '458', 'Malaysia', 'Asia', ['kuala lumpur']],
  ['mv', 'MDV', '462', 'Maldives', 'Asia', ['male']],
  ['ml', 'MLI', '466', 'Mali', 'Africa', ['bamako']],
  ['mt', 'MLT', '470', 'Malta', 'Europe', ['valletta']],
  ['mh', 'MHL', '584', 'Marshall Islands', 'Australia / Oceania', []],
  ['mr', 'MRT', '478', 'Mauritania', 'Africa', ['nouakchott']],
  ['mu', 'MUS', '480', 'Mauritius', 'Africa', ['port louis']],
  ['mx', 'MEX', '484', 'Mexico', 'North America', ['mexico city']],
  ['fm', 'FSM', '583', 'Micronesia', 'Australia / Oceania', ['federated states of micronesia']],
  ['md', 'MDA', '498', 'Moldova', 'Europe', ['chisinau']],
  ['mc', 'MCO', '492', 'Monaco', 'Europe', []],
  ['mn', 'MNG', '496', 'Mongolia', 'Asia', ['ulaanbaatar']],
  ['me', 'MNE', '499', 'Montenegro', 'Europe', ['podgorica']],
  ['ma', 'MAR', '504', 'Morocco', 'Africa', ['rabat']],
  ['mz', 'MOZ', '508', 'Mozambique', 'Africa', ['maputo']],
  ['mm', 'MMR', '104', 'Myanmar', 'Asia', ['burma', 'naypyidaw']],
  ['na', 'NAM', '516', 'Namibia', 'Africa', ['windhoek']],
  ['nr', 'NRU', '520', 'Nauru', 'Australia / Oceania', []],
  ['np', 'NPL', '524', 'Nepal', 'Asia', ['kathmandu']],
  ['nl', 'NLD', '528', 'Netherlands', 'Europe', ['holland', 'amsterdam', 'dutch']],
  ['nz', 'NZL', '554', 'New Zealand', 'Australia / Oceania', ['wellington', 'aotearoa']],
  ['ni', 'NIC', '558', 'Nicaragua', 'North America', ['managua']],
  ['ne', 'NER', '562', 'Niger', 'Africa', ['niamey']],
  ['ng', 'NGA', '566', 'Nigeria', 'Africa', ['abuja']],
  ['mk', 'MKD', '807', 'North Macedonia', 'Europe', ['macedonia', 'skopje']],
  ['no', 'NOR', '578', 'Norway', 'Europe', ['oslo']],
  ['om', 'OMN', '512', 'Oman', 'Asia', ['muscat']],
  ['pk', 'PAK', '586', 'Pakistan', 'Asia', ['islamabad', 'pakistani']],
  ['pw', 'PLW', '585', 'Palau', 'Australia / Oceania', []],
  ['ps', 'PSE', '275', 'Palestine', 'Asia', ['state of palestine', 'observer state'], 'observer'],
  ['pa', 'PAN', '591', 'Panama', 'North America', []],
  ['pg', 'PNG', '598', 'Papua New Guinea', 'Australia / Oceania', ['port moresby']],
  ['py', 'PRY', '600', 'Paraguay', 'South America', ['asuncion']],
  ['pe', 'PER', '604', 'Peru', 'South America', ['lima']],
  ['ph', 'PHL', '608', 'Philippines', 'Asia', ['manila']],
  ['pl', 'POL', '616', 'Poland', 'Europe', ['warsaw']],
  ['pt', 'PRT', '620', 'Portugal', 'Europe', ['lisbon']],
  ['qa', 'QAT', '634', 'Qatar', 'Asia', ['doha']],
  ['ro', 'ROU', '642', 'Romania', 'Europe', ['bucharest']],
  ['ru', 'RUS', '643', 'Russia', 'Europe', ['russian federation', 'moscow']],
  ['rw', 'RWA', '646', 'Rwanda', 'Africa', ['kigali']],
  ['kn', 'KNA', '659', 'Saint Kitts and Nevis', 'North America', ['st kitts']],
  ['lc', 'LCA', '662', 'Saint Lucia', 'North America', ['st lucia']],
  ['vc', 'VCT', '670', 'Saint Vincent and the Grenadines', 'North America', ['st vincent']],
  ['ws', 'WSM', '882', 'Samoa', 'Australia / Oceania', ['apia']],
  ['sm', 'SMR', '674', 'San Marino', 'Europe', []],
  ['st', 'STP', '678', 'São Tomé and Príncipe', 'Africa', ['sao tome and principe']],
  ['sa', 'SAU', '682', 'Saudi Arabia', 'Asia', ['ksa', 'riyadh']],
  ['sn', 'SEN', '686', 'Senegal', 'Africa', ['dakar']],
  ['rs', 'SRB', '688', 'Serbia', 'Europe', ['belgrade']],
  ['sc', 'SYC', '690', 'Seychelles', 'Africa', ['victoria']],
  ['sl', 'SLE', '694', 'Sierra Leone', 'Africa', ['freetown']],
  ['sg', 'SGP', '702', 'Singapore', 'Asia', []],
  ['sk', 'SVK', '703', 'Slovakia', 'Europe', ['bratislava']],
  ['si', 'SVN', '705', 'Slovenia', 'Europe', ['ljubljana']],
  ['sb', 'SLB', '090', 'Solomon Islands', 'Australia / Oceania', ['honiara']],
  ['so', 'SOM', '706', 'Somalia', 'Africa', ['mogadishu']],
  ['za', 'ZAF', '710', 'South Africa', 'Africa', ['pretoria', 'cape town']],
  ['ss', 'SSD', '728', 'South Sudan', 'Africa', ['juba']],
  ['es', 'ESP', '724', 'Spain', 'Europe', ['espana', 'madrid']],
  ['lk', 'LKA', '144', 'Sri Lanka', 'Asia', ['colombo']],
  ['sd', 'SDN', '729', 'Sudan', 'Africa', ['khartoum']],
  ['sr', 'SUR', '740', 'Suriname', 'South America', ['paramaribo']],
  ['se', 'SWE', '752', 'Sweden', 'Europe', ['stockholm']],
  ['ch', 'CHE', '756', 'Switzerland', 'Europe', ['bern', 'swiss']],
  ['sy', 'SYR', '760', 'Syria', 'Asia', ['damascus']],
  ['tj', 'TJK', '762', 'Tajikistan', 'Asia', ['dushanbe']],
  ['tz', 'TZA', '834', 'Tanzania', 'Africa', ['dodoma']],
  ['th', 'THA', '764', 'Thailand', 'Asia', ['bangkok']],
  ['tl', 'TLS', '626', 'Timor-Leste', 'Asia', ['east timor', 'dili']],
  ['tg', 'TGO', '768', 'Togo', 'Africa', ['lome']],
  ['to', 'TON', '776', 'Tonga', 'Australia / Oceania', ['nukualofa']],
  ['tt', 'TTO', '780', 'Trinidad and Tobago', 'North America', ['port of spain']],
  ['tn', 'TUN', '788', 'Tunisia', 'Africa', ['tunis']],
  ['tr', 'TUR', '792', 'Turkey', 'Asia', ['turkiye', 'ankara']],
  ['tm', 'TKM', '795', 'Turkmenistan', 'Asia', ['ashgabat']],
  ['tv', 'TUV', '798', 'Tuvalu', 'Australia / Oceania', []],
  ['ug', 'UGA', '800', 'Uganda', 'Africa', ['kampala']],
  ['ua', 'UKR', '804', 'Ukraine', 'Europe', ['kyiv']],
  ['ae', 'ARE', '784', 'United Arab Emirates', 'Asia', ['uae', 'dubai', 'abu dhabi']],
  ['gb', 'GBR', '826', 'United Kingdom', 'Europe', ['uk', 'britain', 'great britain', 'london']],
  ['us', 'USA', '840', 'United States', 'North America', ['usa', 'america', 'united states of america', 'washington']],
  ['uy', 'URY', '858', 'Uruguay', 'South America', ['montevideo']],
  ['uz', 'UZB', '860', 'Uzbekistan', 'Asia', ['tashkent']],
  ['vu', 'VUT', '548', 'Vanuatu', 'Australia / Oceania', ['port vila']],
  ['va', 'VAT', '336', 'Vatican City (observer state)', 'Europe', ['holy see', 'vatican'], 'observer'],
  ['ve', 'VEN', '862', 'Venezuela', 'South America', ['caracas']],
  ['vn', 'VNM', '704', 'Vietnam', 'Asia', ['viet nam', 'hanoi']],
  ['ye', 'YEM', '887', 'Yemen', 'Asia', ['sanaa']],
  ['zm', 'ZMB', '894', 'Zambia', 'Africa', ['lusaka']],
  ['zw', 'ZWE', '716', 'Zimbabwe', 'Africa', ['harare']],
];

// Regional, State, Historical, Territory, Dependent Territory & International Organization Flags
const SPECIAL_FLAGS = [
  // Custom Regional Flag: Kashmir Flag (KMR) — NO ISO country code
  {
    id: 'kashmir',
    customId: 'KMR',
    iconName: 'kashmir',
    name: 'Kashmir Flag (KMR)',
    type: 'regional',
    category: 'Regional / State Flags',
    countryAssociation: 'Kashmir',
    continent: 'Asia',
    keywords: [
      'KMR',
      'Kashmir',
      'Azad Kashmir',
      'AJK',
      'Kashmir State Flag',
      'Azad Jammu Kashmir',
      'India',
      'Pakistan',
      'Asia',
      'Regional',
    ],
    attribution: 'ICONORA Custom Regional Vector (Supplied Reference)',
    licenseSpdx: 'CC0-1.0',
  },
  // Antarctica (continent representation)
  {
    id: 'aq',
    iconName: 'aq',
    name: 'Antarctica Flag',
    type: 'territory',
    category: 'Territory Flags',
    countryAssociation: 'Antarctica',
    continent: 'Antarctica',
    keywords: ['antarctica', 'south pole', 'aq', 'continent'],
  },
  {
    id: 'aq-true-south',
    iconName: 'aq-true-south',
    name: 'Antarctica (True South)',
    type: 'regional',
    category: 'Regional / State Flags',
    countryAssociation: 'Antarctica',
    continent: 'Antarctica',
    keywords: ['antarctica', 'true south', 'polar'],
  },
  // Regional & State Flags
  { id: 'gb-eng', iconName: 'gb-eng', name: 'England Flag', type: 'regional', category: 'Regional / State Flags', countryAssociation: 'United Kingdom', continent: 'Europe', keywords: ['england', 'uk', 'britain', 'st george'] },
  { id: 'gb-sct', iconName: 'gb-sct', name: 'Scotland Flag', type: 'regional', category: 'Regional / State Flags', countryAssociation: 'United Kingdom', continent: 'Europe', keywords: ['scotland', 'uk', 'saltire'] },
  { id: 'gb-wls', iconName: 'gb-wls', name: 'Wales Flag', type: 'regional', category: 'Regional / State Flags', countryAssociation: 'United Kingdom', continent: 'Europe', keywords: ['wales', 'uk', 'cymru', 'dragon'] },
  { id: 'gb-nir', iconName: 'gb-nir', name: 'Northern Ireland Flag', type: 'regional', category: 'Regional / State Flags', countryAssociation: 'United Kingdom', continent: 'Europe', keywords: ['northern ireland', 'ulster', 'uk'] },
  { id: 'es-ct', iconName: 'es-ct', name: 'Catalonia Flag', type: 'regional', category: 'Regional / State Flags', countryAssociation: 'Spain', continent: 'Europe', keywords: ['catalonia', 'catalunya', 'spain', 'senyera'] },
  { id: 'es-pv', iconName: 'es-pv', name: 'Basque Country Flag', type: 'regional', category: 'Regional / State Flags', countryAssociation: 'Spain', continent: 'Europe', keywords: ['basque', 'euskadi', 'spain'] },
  { id: 'es-ga', iconName: 'es-ga', name: 'Galicia Flag', type: 'regional', category: 'Regional / State Flags', countryAssociation: 'Spain', continent: 'Europe', keywords: ['galicia', 'spain'] },
  { id: 'ca-qc', iconName: 'ca-qc', name: 'Quebec Flag', type: 'state', category: 'State Flags', countryAssociation: 'Canada', continent: 'North America', keywords: ['quebec', 'canada', 'fleurdelise'] },
  { id: 'ca-bc', iconName: 'ca-bc', name: 'British Columbia Flag', type: 'state', category: 'State Flags', countryAssociation: 'Canada', continent: 'North America', keywords: ['british columbia', 'canada'] },
  { id: 'us-ca', iconName: 'us-ca', name: 'California State Flag', type: 'state', category: 'State Flags', countryAssociation: 'United States', continent: 'North America', keywords: ['california', 'usa', 'state flag', 'bear republic'] },
  { id: 'us-tx', iconName: 'us-tx', name: 'Texas State Flag', type: 'state', category: 'State Flags', countryAssociation: 'United States', continent: 'North America', keywords: ['texas', 'usa', 'lone star', 'state flag'] },
  { id: 'us-hi', iconName: 'us-hi', name: 'Hawaii State Flag', type: 'state', category: 'State Flags', countryAssociation: 'United States', continent: 'Australia / Oceania', keywords: ['hawaii', 'usa', 'state flag'] },
  { id: 'au-nsw', iconName: 'au-nsw', name: 'New South Wales Flag', type: 'state', category: 'State Flags', countryAssociation: 'Australia', continent: 'Australia / Oceania', keywords: ['new south wales', 'australia', 'state flag'] },
  { id: 'au-vic', iconName: 'au-vic', name: 'Victoria State Flag', type: 'state', category: 'State Flags', countryAssociation: 'Australia', continent: 'Australia / Oceania', keywords: ['victoria', 'australia', 'state flag'] },
  { id: 'au-qld', iconName: 'au-qld', name: 'Queensland Flag', type: 'state', category: 'State Flags', countryAssociation: 'Australia', continent: 'Australia / Oceania', keywords: ['queensland', 'australia', 'state flag'] },
  { id: 'au-aboriginal', iconName: 'au-aboriginal', name: 'Australian Aboriginal Flag', type: 'regional', category: 'Regional / State Flags', countryAssociation: 'Australia', continent: 'Australia / Oceania', keywords: ['aboriginal', 'indigenous', 'australia'] },
  { id: 'cn-hk', iconName: 'cn-hk', name: 'Hong Kong SAR Flag', type: 'territory', category: 'Territory Flags', countryAssociation: 'China', continent: 'Asia', keywords: ['hong kong', 'hk', 'sar', 'china'] },
  { id: 'mo', iconName: 'mo', name: 'Macau SAR Flag', type: 'territory', category: 'Territory Flags', countryAssociation: 'China', continent: 'Asia', keywords: ['macau', 'macao', 'sar', 'china'] },
  { id: 'tw', iconName: 'tw', name: 'Taiwan Flag', type: 'regional', category: 'Regional / State Flags', countryAssociation: 'Taiwan', continent: 'Asia', keywords: ['taiwan', 'taipei', 'tw'] },
  { id: 'xk', iconName: 'xk', name: 'Kosovo Flag', type: 'regional', category: 'Regional / State Flags', countryAssociation: 'Kosovo', continent: 'Europe', keywords: ['kosovo', 'pristina', 'xk'] },
  // Dependent Territory Flags
  { id: 'pr', iconName: 'pr', name: 'Puerto Rico Flag', type: 'dependent', category: 'Dependent Territory Flags', countryAssociation: 'United States', continent: 'North America', keywords: ['puerto rico', 'us territory', 'caribbean'] },
  { id: 'gu', iconName: 'gu', name: 'Guam Flag', type: 'dependent', category: 'Dependent Territory Flags', countryAssociation: 'United States', continent: 'Australia / Oceania', keywords: ['guam', 'us territory', 'oceania'] },
  { id: 'vi', iconName: 'vi', name: 'U.S. Virgin Islands Flag', type: 'dependent', category: 'Dependent Territory Flags', countryAssociation: 'United States', continent: 'North America', keywords: ['virgin islands', 'usvi', 'caribbean'] },
  { id: 'gl', iconName: 'gl', name: 'Greenland Flag', type: 'dependent', category: 'Dependent Territory Flags', countryAssociation: 'Denmark', continent: 'North America', keywords: ['greenland', 'kalaallit nunaat', 'denmark'] },
  { id: 'fo', iconName: 'fo', name: 'Faroe Islands Flag', type: 'dependent', category: 'Dependent Territory Flags', countryAssociation: 'Denmark', continent: 'Europe', keywords: ['faroe islands', 'denmark'] },
  { id: 'bm', iconName: 'bm', name: 'Bermuda Flag', type: 'dependent', category: 'Dependent Territory Flags', countryAssociation: 'United Kingdom', continent: 'North America', keywords: ['bermuda', 'british overseas territory'] },
  { id: 'ky', iconName: 'ky', name: 'Cayman Islands Flag', type: 'dependent', category: 'Dependent Territory Flags', countryAssociation: 'United Kingdom', continent: 'North America', keywords: ['cayman islands', 'caribbean'] },
  { id: 'gi', iconName: 'gi', name: 'Gibraltar Flag', type: 'dependent', category: 'Dependent Territory Flags', countryAssociation: 'United Kingdom', continent: 'Europe', keywords: ['gibraltar', 'british overseas territory'] },
  { id: 'fk', iconName: 'fk', name: 'Falkland Islands Flag', type: 'dependent', category: 'Dependent Territory Flags', countryAssociation: 'United Kingdom', continent: 'South America', keywords: ['falkland islands', 'malvinas'] },
  { id: 'pf', iconName: 'pf', name: 'French Polynesia Flag', type: 'dependent', category: 'Dependent Territory Flags', countryAssociation: 'France', continent: 'Australia / Oceania', keywords: ['french polynesia', 'tahiti'] },
  { id: 'nc', iconName: 'nc', name: 'New Caledonia Flag', type: 'dependent', category: 'Dependent Territory Flags', countryAssociation: 'France', continent: 'Australia / Oceania', keywords: ['new caledonia', 'kanaky'] },
  // Historical Flags
  { id: 'by-historical', iconName: 'by-historical', name: 'Belarus (Historical 1991–1995)', type: 'historical', category: 'Historical Flags', countryAssociation: 'Belarus', continent: 'Europe', keywords: ['belarus historical', 'white-red-white'] },
  { id: 'su', iconName: 'su', name: 'Soviet Union (Historical)', type: 'historical', category: 'Historical Flags', countryAssociation: 'Historical', continent: 'Europe', keywords: ['soviet union', 'ussr', 'historical'] },
  { id: 'yu', iconName: 'yu', name: 'Yugoslavia (Historical)', type: 'historical', category: 'Historical Flags', countryAssociation: 'Historical', continent: 'Europe', keywords: ['yugoslavia', 'historical'] },
  { id: 'af-emirate', iconName: 'af-emirate', name: 'Afghanistan (Emirate Variant)', type: 'historical', category: 'Historical Flags', countryAssociation: 'Afghanistan', continent: 'Asia', keywords: ['afghanistan', 'emirate', 'historical'] },
  // International Organization Flags
  { id: 'un', iconName: 'un', name: 'United Nations Flag', type: 'organization', category: 'International Organization Flags', countryAssociation: 'International', continent: 'Global', keywords: ['united nations', 'un', 'organization', 'international'] },
  { id: 'eu', iconName: 'eu', name: 'European Union Flag', type: 'organization', category: 'International Organization Flags', countryAssociation: 'Europe', continent: 'Europe', keywords: ['european union', 'eu', 'europe', 'organization'] },
  { id: 'nato', iconName: 'nato', name: 'NATO Flag', type: 'organization', category: 'International Organization Flags', countryAssociation: 'International', continent: 'Global', keywords: ['nato', 'otan', 'alliance', 'organization'] },
  { id: 'olympics', iconName: 'olympics', name: 'Olympic Flag', type: 'organization', category: 'International Organization Flags', countryAssociation: 'International', continent: 'Global', keywords: ['olympics', 'olympic rings', 'ioc', 'sports'] },
  { id: 'earth', iconName: 'earth', name: 'Earth Flag', type: 'organization', category: 'International Organization Flags', countryAssociation: 'Global', continent: 'Global', keywords: ['earth', 'planet', 'global', 'world'] },
];

// 1. Load & update circle-flags.json with Kashmir Flag (KMR) and remove excluded entries
const circleFlags = JSON.parse(fs.readFileSync(CIRCLE_FLAGS_PATH, 'utf8'));
delete circleFlags['il'];
for (const key of Object.keys(circleFlags)) {
  if (key.startsWith('il-')) delete circleFlags[key];
}
circleFlags['kashmir'] = [KASHMIR_SVG_BODY, 600, 400];
fs.writeFileSync(CIRCLE_FLAGS_PATH, JSON.stringify(circleFlags));

// 2. Verify all countries and special flags exist in circleFlags
const missing = [];
const structuredFlags = [];

for (const [alpha2, alpha3, numeric, name, continent, aliases, type = 'sovereign'] of COUNTRIES) {
  if (!circleFlags[alpha2]) {
    missing.push({ alpha2, name });
    continue;
  }
  const kw = Array.from(
    new Set([
      name.toLowerCase(),
      alpha2.toUpperCase(),
      alpha3,
      numeric,
      continent.toLowerCase(),
      ...aliases.map((a) => a.toLowerCase()),
    ])
  );
  structuredFlags.push({
    id: alpha2,
    collectionId: 'circle-flags',
    iconName: alpha2,
    name,
    type,
    category: type === 'observer' ? 'Observer States' : 'Country Flags',
    isoAlpha2: alpha2.toUpperCase(),
    isoAlpha3: alpha3,
    numericCode: numeric,
    continent,
    keywords: kw,
    format: 'svg',
    attribution: 'Circle Flags (MIT License)',
    licenseSpdx: 'MIT',
  });
}

for (const sp of SPECIAL_FLAGS) {
  if (!circleFlags[sp.iconName]) {
    missing.push({ alpha2: sp.iconName, name: sp.name });
    continue;
  }
  structuredFlags.push({
    id: sp.id,
    ...(sp.customId ? { customId: sp.customId } : {}),
    collectionId: 'circle-flags',
    iconName: sp.iconName,
    name: sp.name,
    type: sp.type,
    category: sp.category,
    countryAssociation: sp.countryAssociation,
    continent: sp.continent,
    keywords: sp.keywords,
    format: 'svg',
    attribution: sp.attribution || 'Circle Flags (MIT License)',
    licenseSpdx: sp.licenseSpdx || 'MIT',
  });
}

// 3. Write structured flags-metadata.json
const continentCounts = {};
for (const f of structuredFlags) {
  continentCounts[f.continent] = (continentCounts[f.continent] || 0) + 1;
}

fs.writeFileSync(
  FLAGS_META_PATH,
  JSON.stringify(
    {
      totalFlags: structuredFlags.length,
      sovereignCount: structuredFlags.filter((f) => f.type === 'sovereign' || f.type === 'observer').length,
      specialCount: structuredFlags.filter((f) => f.type !== 'sovereign' && f.type !== 'observer').length,
      continentCounts,
      flags: structuredFlags,
    },
    null,
    2
  )
);

// 4. Enrich search-index.json and registry.json so Global Search finds all flags & Kashmir
const searchIndex = JSON.parse(fs.readFileSync(SEARCH_INDEX_PATH, 'utf8'));
const cfColIdx = searchIndex.collections.indexOf('circle-flags');
const flagsCatIdx = searchIndex.categories.indexOf('Flags');
const coloredStyleIdx = searchIndex.styles.indexOf('Colored');

// Remove any excluded (il / il-*) entries from searchIndex
searchIndex.items = searchIndex.items.filter(
  (item) => !(item[0] === cfColIdx && (item[1] === 'il' || String(item[1]).startsWith('il-')))
);

const flagByIconName = new Map();
for (const f of structuredFlags) {
  flagByIconName.set(f.iconName, f);
}

let hasKashmirInIndex = false;
for (let i = 0; i < searchIndex.items.length; i++) {
  const item = searchIndex.items[i];
  if (item[0] !== cfColIdx) continue;
  const iconName = item[1];
  if (iconName === 'kashmir') hasKashmirInIndex = true;
  const meta = flagByIconName.get(iconName);
  if (meta) {
    const existingKw = item[5] ? item[5].split(' ').filter(Boolean) : [];
    const merged = Array.from(
      new Set([
        ...existingKw,
        ...meta.keywords.map((k) => k.toLowerCase()),
        'flag',
        meta.continent.toLowerCase(),
      ])
    );
    item[5] = merged.join(' ');
  }
}

if (!hasKashmirInIndex) {
  const kashmirMeta = flagByIconName.get('kashmir');
  searchIndex.items.push([
    cfColIdx,
    'kashmir',
    flagsCatIdx,
    coloredStyleIdx,
    3, // colored
    kashmirMeta.keywords.map((k) => k.toLowerCase()).join(' ') + ' flag',
  ]);
}

fs.writeFileSync(SEARCH_INDEX_PATH, JSON.stringify(searchIndex));

// Update registry.json count for circle-flags and totalIcons
const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
const cfReg = registry.collections.find((c) => c.id === 'circle-flags');
if (cfReg) {
  const prevCount = cfReg.count;
  cfReg.count = Object.keys(circleFlags).length;
  registry.totalIcons += cfReg.count - prevCount;
}
fs.writeFileSync(REGISTRY_PATH, JSON.stringify(registry));

console.log('Flags Metadata Built:');
console.log('  Missing SVG keys:', missing.length, missing);
console.log('  Total structured flags:', structuredFlags.length);
console.log('  Sovereign + Observer:', structuredFlags.filter((f) => f.type === 'sovereign' || f.type === 'observer').length);
console.log('  Regional / State / Territory / Historical / Org:', structuredFlags.filter((f) => f.type !== 'sovereign' && f.type !== 'observer').length);
console.log('  Total circle-flags SVG assets:', Object.keys(circleFlags).length);
console.log('  By continent:', continentCounts);
