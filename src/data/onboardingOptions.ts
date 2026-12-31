// Curated, country-aware option datasets & bidirectional PLZ <-> City auto-fill for VELTOR Client Onboarding.
// Loaded exclusively inside the lazy OnboardingPage chunk (0 KB impact on the main website).

export type OnboardingMarket = 'at' | 'de' | 'ch' | 'uk' | 'ie' | 'us';

export interface SelectOption {
  id?: string;
  value: string;
  label?: string;
  meta?: string;
  keywords?: string;
}

export interface PostalCityEntry {
  market: OnboardingMarket;
  postalCode: string;
  city: string;
  region?: string;
}

export interface CountryOption {
  nameDe: string;
  nameEn: string;
  market?: OnboardingMarket;
  code: string;
}

export const COUNTRY_OPTIONS: readonly CountryOption[] = [
  { code: 'AT', nameDe: 'Österreich', nameEn: 'Austria', market: 'at' },
  { code: 'DE', nameDe: 'Deutschland', nameEn: 'Germany', market: 'de' },
  { code: 'CH', nameDe: 'Schweiz', nameEn: 'Switzerland', market: 'ch' },
  { code: 'IE', nameDe: 'Irland', nameEn: 'Ireland', market: 'ie' },
  { code: 'UK', nameDe: 'Vereinigtes Königreich', nameEn: 'United Kingdom', market: 'uk' },
  { code: 'US', nameDe: 'USA', nameEn: 'United States', market: 'us' },
  { code: 'LI', nameDe: 'Liechtenstein', nameEn: 'Liechtenstein' },
  { code: 'LU', nameDe: 'Luxemburg', nameEn: 'Luxembourg' },
  { code: 'IT', nameDe: 'Italien (inkl. Südtirol)', nameEn: 'Italy' },
  { code: 'NL', nameDe: 'Niederlande', nameEn: 'Netherlands' },
  { code: 'BE', nameDe: 'Belgien', nameEn: 'Belgium' },
  { code: 'FR', nameDe: 'Frankreich', nameEn: 'France' },
  { code: 'ES', nameDe: 'Spanien', nameEn: 'Spain' },
  { code: 'CA', nameDe: 'Kanada', nameEn: 'Canada' },
  { code: 'AU', nameDe: 'Australien', nameEn: 'Australia' },
];

export const POSTAL_CITY_DIRECTORY: readonly PostalCityEntry[] = [
  // Austria — Vienna (all 23 districts) + state capitals & major cities/towns
  { market: 'at', postalCode: '1010', city: 'Wien', region: 'Innere Stadt' },
  { market: 'at', postalCode: '1020', city: 'Wien', region: 'Leopoldstadt' },
  { market: 'at', postalCode: '1030', city: 'Wien', region: 'Landstraße' },
  { market: 'at', postalCode: '1040', city: 'Wien', region: 'Wieden' },
  { market: 'at', postalCode: '1050', city: 'Wien', region: 'Margareten' },
  { market: 'at', postalCode: '1060', city: 'Wien', region: 'Mariahilf' },
  { market: 'at', postalCode: '1070', city: 'Wien', region: 'Neubau' },
  { market: 'at', postalCode: '1080', city: 'Wien', region: 'Josefstadt' },
  { market: 'at', postalCode: '1090', city: 'Wien', region: 'Alsergrund' },
  { market: 'at', postalCode: '1100', city: 'Wien', region: 'Favoriten' },
  { market: 'at', postalCode: '1110', city: 'Wien', region: 'Simmering' },
  { market: 'at', postalCode: '1120', city: 'Wien', region: 'Meidling' },
  { market: 'at', postalCode: '1130', city: 'Wien', region: 'Hietzing' },
  { market: 'at', postalCode: '1140', city: 'Wien', region: 'Penzing' },
  { market: 'at', postalCode: '1150', city: 'Wien', region: 'Rudolfsheim-Fünfhaus' },
  { market: 'at', postalCode: '1160', city: 'Wien', region: 'Ottakring' },
  { market: 'at', postalCode: '1170', city: 'Wien', region: 'Hernals' },
  { market: 'at', postalCode: '1180', city: 'Wien', region: 'Währing' },
  { market: 'at', postalCode: '1190', city: 'Wien', region: 'Döbling' },
  { market: 'at', postalCode: '1200', city: 'Wien', region: 'Brigittenau' },
  { market: 'at', postalCode: '1210', city: 'Wien', region: 'Floridsdorf' },
  { market: 'at', postalCode: '1220', city: 'Wien', region: 'Donaustadt' },
  { market: 'at', postalCode: '1230', city: 'Wien', region: 'Liesing' },
  { market: 'at', postalCode: '2000', city: 'Stockerau', region: 'Niederösterreich' },
  { market: 'at', postalCode: '2020', city: 'Hollabrunn', region: 'Niederösterreich' },
  { market: 'at', postalCode: '2100', city: 'Korneuburg', region: 'Niederösterreich' },
  { market: 'at', postalCode: '2130', city: 'Mistelbach', region: 'Niederösterreich' },
  { market: 'at', postalCode: '2230', city: 'Gänserndorf', region: 'Niederösterreich' },
  { market: 'at', postalCode: '2320', city: 'Schwechat', region: 'Niederösterreich' },
  { market: 'at', postalCode: '2331', city: 'Vösendorf', region: 'Niederösterreich' },
  { market: 'at', postalCode: '2340', city: 'Mödling', region: 'Niederösterreich' },
  { market: 'at', postalCode: '2345', city: 'Brunn am Gebirge', region: 'Niederösterreich' },
  { market: 'at', postalCode: '2351', city: 'Wiener Neudorf', region: 'Niederösterreich' },
  { market: 'at', postalCode: '2380', city: 'Perchtoldsdorf', region: 'Niederösterreich' },
  { market: 'at', postalCode: '2500', city: 'Baden', region: 'Niederösterreich' },
  { market: 'at', postalCode: '2700', city: 'Wiener Neustadt', region: 'Niederösterreich' },
  { market: 'at', postalCode: '3002', city: 'Purkersdorf', region: 'Niederösterreich' },
  { market: 'at', postalCode: '3100', city: 'St. Pölten', region: 'Niederösterreich' },
  { market: 'at', postalCode: '3300', city: 'Amstetten', region: 'Niederösterreich' },
  { market: 'at', postalCode: '3400', city: 'Klosterneuburg', region: 'Niederösterreich' },
  { market: 'at', postalCode: '3430', city: 'Tulln an der Donau', region: 'Niederösterreich' },
  { market: 'at', postalCode: '3500', city: 'Krems an der Donau', region: 'Niederösterreich' },
  { market: 'at', postalCode: '3910', city: 'Zwettl', region: 'Niederösterreich' },
  { market: 'at', postalCode: '4020', city: 'Linz', region: 'Oberösterreich' },
  { market: 'at', postalCode: '4040', city: 'Linz', region: 'Urfahr' },
  { market: 'at', postalCode: '4050', city: 'Traun', region: 'Oberösterreich' },
  { market: 'at', postalCode: '4052', city: 'Ansfelden', region: 'Oberösterreich' },
  { market: 'at', postalCode: '4060', city: 'Leonding', region: 'Oberösterreich' },
  { market: 'at', postalCode: '4400', city: 'Steyr', region: 'Oberösterreich' },
  { market: 'at', postalCode: '4600', city: 'Wels', region: 'Oberösterreich' },
  { market: 'at', postalCode: '4810', city: 'Gmunden', region: 'Oberösterreich' },
  { market: 'at', postalCode: '4820', city: 'Bad Ischl', region: 'Oberösterreich' },
  { market: 'at', postalCode: '4840', city: 'Vöcklabruck', region: 'Oberösterreich' },
  { market: 'at', postalCode: '4910', city: 'Ried im Innkreis', region: 'Oberösterreich' },
  { market: 'at', postalCode: '5280', city: 'Braunau am Inn', region: 'Oberösterreich' },
  { market: 'at', postalCode: '5020', city: 'Salzburg', region: 'Salzburg' },
  { market: 'at', postalCode: '5400', city: 'Hallein', region: 'Salzburg' },
  { market: 'at', postalCode: '5500', city: 'Bischofshofen', region: 'Salzburg' },
  { market: 'at', postalCode: '5600', city: 'St. Johann im Pongau', region: 'Salzburg' },
  { market: 'at', postalCode: '5700', city: 'Zell am See', region: 'Salzburg' },
  { market: 'at', postalCode: '5760', city: 'Saalfelden am Steinernen Meer', region: 'Salzburg' },
  { market: 'at', postalCode: '6020', city: 'Innsbruck', region: 'Tirol' },
  { market: 'at', postalCode: '6060', city: 'Hall in Tirol', region: 'Tirol' },
  { market: 'at', postalCode: '6130', city: 'Schwaz', region: 'Tirol' },
  { market: 'at', postalCode: '6300', city: 'Wörgl', region: 'Tirol' },
  { market: 'at', postalCode: '6330', city: 'Kufstein', region: 'Tirol' },
  { market: 'at', postalCode: '6370', city: 'Kitzbühel', region: 'Tirol' },
  { market: 'at', postalCode: '9900', city: 'Lienz', region: 'Tirol' },
  { market: 'at', postalCode: '6700', city: 'Bludenz', region: 'Vorarlberg' },
  { market: 'at', postalCode: '6800', city: 'Feldkirch', region: 'Vorarlberg' },
  { market: 'at', postalCode: '6845', city: 'Hohenems', region: 'Vorarlberg' },
  { market: 'at', postalCode: '6850', city: 'Dornbirn', region: 'Vorarlberg' },
  { market: 'at', postalCode: '6890', city: 'Lustenau', region: 'Vorarlberg' },
  { market: 'at', postalCode: '6900', city: 'Bregenz', region: 'Vorarlberg' },
  { market: 'at', postalCode: '7000', city: 'Eisenstadt', region: 'Burgenland' },
  { market: 'at', postalCode: '7100', city: 'Neusiedl am See', region: 'Burgenland' },
  { market: 'at', postalCode: '7400', city: 'Oberwart', region: 'Burgenland' },
  { market: 'at', postalCode: '8010', city: 'Graz', region: 'Steiermark' },
  { market: 'at', postalCode: '8020', city: 'Graz', region: 'Steiermark' },
  { market: 'at', postalCode: '8045', city: 'Graz', region: 'Andritz' },
  { market: 'at', postalCode: '8160', city: 'Weiz', region: 'Steiermark' },
  { market: 'at', postalCode: '8200', city: 'Gleisdorf', region: 'Steiermark' },
  { market: 'at', postalCode: '8330', city: 'Feldbach', region: 'Steiermark' },
  { market: 'at', postalCode: '8430', city: 'Leibnitz', region: 'Steiermark' },
  { market: 'at', postalCode: '8600', city: 'Bruck an der Mur', region: 'Steiermark' },
  { market: 'at', postalCode: '8605', city: 'Kapfenberg', region: 'Steiermark' },
  { market: 'at', postalCode: '8700', city: 'Leoben', region: 'Steiermark' },
  { market: 'at', postalCode: '8720', city: 'Knittelfeld', region: 'Steiermark' },
  { market: 'at', postalCode: '9020', city: 'Klagenfurt am Wörthersee', region: 'Kärnten' },
  { market: 'at', postalCode: '9300', city: 'St. Veit an der Glan', region: 'Kärnten' },
  { market: 'at', postalCode: '9400', city: 'Wolfsberg', region: 'Kärnten' },
  { market: 'at', postalCode: '9500', city: 'Villach', region: 'Kärnten' },
  { market: 'at', postalCode: '9560', city: 'Feldkirchen in Kärnten', region: 'Kärnten' },
  { market: 'at', postalCode: '9800', city: 'Spittal an der Drau', region: 'Kärnten' },

  // Germany — major cities
  { market: 'de', postalCode: '10115', city: 'Berlin', region: 'Mitte' },
  { market: 'de', postalCode: '10117', city: 'Berlin', region: 'Mitte' },
  { market: 'de', postalCode: '10719', city: 'Berlin', region: 'Charlottenburg' },
  { market: 'de', postalCode: '14467', city: 'Potsdam', region: 'Brandenburg' },
  { market: 'de', postalCode: '20095', city: 'Hamburg', region: 'Altstadt' },
  { market: 'de', postalCode: '20354', city: 'Hamburg', region: 'Neustadt' },
  { market: 'de', postalCode: '23552', city: 'Lübeck', region: 'Schleswig-Holstein' },
  { market: 'de', postalCode: '24103', city: 'Kiel', region: 'Schleswig-Holstein' },
  { market: 'de', postalCode: '28195', city: 'Bremen', region: 'Bremen' },
  { market: 'de', postalCode: '30159', city: 'Hannover', region: 'Niedersachsen' },
  { market: 'de', postalCode: '33602', city: 'Bielefeld', region: 'NRW' },
  { market: 'de', postalCode: '34117', city: 'Kassel', region: 'Hessen' },
  { market: 'de', postalCode: '38100', city: 'Braunschweig', region: 'Niedersachsen' },
  { market: 'de', postalCode: '39104', city: 'Magdeburg', region: 'Sachsen-Anhalt' },
  { market: 'de', postalCode: '40213', city: 'Düsseldorf', region: 'NRW' },
  { market: 'de', postalCode: '44135', city: 'Dortmund', region: 'NRW' },
  { market: 'de', postalCode: '45127', city: 'Essen', region: 'NRW' },
  { market: 'de', postalCode: '47051', city: 'Duisburg', region: 'NRW' },
  { market: 'de', postalCode: '48143', city: 'Münster', region: 'NRW' },
  { market: 'de', postalCode: '50667', city: 'Köln', region: 'NRW' },
  { market: 'de', postalCode: '52062', city: 'Aachen', region: 'NRW' },
  { market: 'de', postalCode: '53111', city: 'Bonn', region: 'NRW' },
  { market: 'de', postalCode: '55116', city: 'Mainz', region: 'Rheinland-Pfalz' },
  { market: 'de', postalCode: '60311', city: 'Frankfurt am Main', region: 'Hessen' },
  { market: 'de', postalCode: '65183', city: 'Wiesbaden', region: 'Hessen' },
  { market: 'de', postalCode: '68159', city: 'Mannheim', region: 'Baden-Württemberg' },
  { market: 'de', postalCode: '69117', city: 'Heidelberg', region: 'Baden-Württemberg' },
  { market: 'de', postalCode: '70173', city: 'Stuttgart', region: 'Baden-Württemberg' },
  { market: 'de', postalCode: '76133', city: 'Karlsruhe', region: 'Baden-Württemberg' },
  { market: 'de', postalCode: '79098', city: 'Freiburg im Breisgau', region: 'Baden-Württemberg' },
  { market: 'de', postalCode: '80331', city: 'München', region: 'Bayern' },
  { market: 'de', postalCode: '80333', city: 'München', region: 'Maxvorstadt' },
  { market: 'de', postalCode: '83022', city: 'Rosenheim', region: 'Bayern' },
  { market: 'de', postalCode: '85049', city: 'Ingolstadt', region: 'Bayern' },
  { market: 'de', postalCode: '86150', city: 'Augsburg', region: 'Bayern' },
  { market: 'de', postalCode: '89073', city: 'Ulm', region: 'Baden-Württemberg' },
  { market: 'de', postalCode: '90402', city: 'Nürnberg', region: 'Bayern' },
  { market: 'de', postalCode: '93047', city: 'Regensburg', region: 'Bayern' },
  { market: 'de', postalCode: '94032', city: 'Passau', region: 'Bayern' },
  { market: 'de', postalCode: '97070', city: 'Würzburg', region: 'Bayern' },
  { market: 'de', postalCode: '99084', city: 'Erfurt', region: 'Thüringen' },
  { market: 'de', postalCode: '01067', city: 'Dresden', region: 'Sachsen' },
  { market: 'de', postalCode: '04109', city: 'Leipzig', region: 'Sachsen' },
  { market: 'de', postalCode: '09111', city: 'Chemnitz', region: 'Sachsen' },

  // Switzerland — major cities
  { market: 'ch', postalCode: '8001', city: 'Zürich', region: 'ZH' },
  { market: 'ch', postalCode: '8002', city: 'Zürich', region: 'ZH' },
  { market: 'ch', postalCode: '8400', city: 'Winterthur', region: 'ZH' },
  { market: 'ch', postalCode: '8610', city: 'Uster', region: 'ZH' },
  { market: 'ch', postalCode: '3000', city: 'Bern', region: 'BE' },
  { market: 'ch', postalCode: '3011', city: 'Bern', region: 'BE' },
  { market: 'ch', postalCode: '3600', city: 'Thun', region: 'BE' },
  { market: 'ch', postalCode: '2502', city: 'Biel/Bienne', region: 'BE' },
  { market: 'ch', postalCode: '4001', city: 'Basel', region: 'BS' },
  { market: 'ch', postalCode: '4051', city: 'Basel', region: 'BS' },
  { market: 'ch', postalCode: '5000', city: 'Aarau', region: 'AG' },
  { market: 'ch', postalCode: '5400', city: 'Baden', region: 'AG' },
  { market: 'ch', postalCode: '6003', city: 'Luzern', region: 'LU' },
  { market: 'ch', postalCode: '6300', city: 'Zug', region: 'ZG' },
  { market: 'ch', postalCode: '7000', city: 'Chur', region: 'GR' },
  { market: 'ch', postalCode: '8200', city: 'Schaffhausen', region: 'SH' },
  { market: 'ch', postalCode: '9000', city: 'St. Gallen', region: 'SG' },
  { market: 'ch', postalCode: '1003', city: 'Lausanne', region: 'VD' },
  { market: 'ch', postalCode: '1201', city: 'Genf', region: 'GE' },
  { market: 'ch', postalCode: '6900', city: 'Lugano', region: 'TI' },

  // Ireland — Dublin routing keys & major cities/towns
  { market: 'ie', postalCode: 'D01', city: 'Dublin', region: 'Dublin 1' },
  { market: 'ie', postalCode: 'D02', city: 'Dublin', region: 'Dublin 2' },
  { market: 'ie', postalCode: 'D04', city: 'Dublin', region: 'Dublin 4' },
  { market: 'ie', postalCode: 'D06', city: 'Dublin', region: 'Dublin 6' },
  { market: 'ie', postalCode: 'D08', city: 'Dublin', region: 'Dublin 8' },
  { market: 'ie', postalCode: 'D12', city: 'Dublin', region: 'Dublin 12' },
  { market: 'ie', postalCode: 'D14', city: 'Dublin', region: 'Dublin 14' },
  { market: 'ie', postalCode: 'D18', city: 'Dublin', region: 'Sandyford / D18' },
  { market: 'ie', postalCode: 'T12', city: 'Cork', region: 'Co. Cork' },
  { market: 'ie', postalCode: 'V94', city: 'Limerick', region: 'Co. Limerick' },
  { market: 'ie', postalCode: 'H91', city: 'Galway', region: 'Co. Galway' },
  { market: 'ie', postalCode: 'X91', city: 'Waterford', region: 'Co. Waterford' },
  { market: 'ie', postalCode: 'A92', city: 'Drogheda', region: 'Co. Louth' },
  { market: 'ie', postalCode: 'A91', city: 'Dundalk', region: 'Co. Louth' },
  { market: 'ie', postalCode: 'K67', city: 'Swords', region: 'Co. Dublin' },
  { market: 'ie', postalCode: 'A98', city: 'Bray', region: 'Co. Wicklow' },
  { market: 'ie', postalCode: 'C15', city: 'Navan', region: 'Co. Meath' },
  { market: 'ie', postalCode: 'R95', city: 'Kilkenny', region: 'Co. Kilkenny' },
  { market: 'ie', postalCode: 'W91', city: 'Naas', region: 'Co. Kildare' },
  { market: 'ie', postalCode: 'W12', city: 'Newbridge', region: 'Co. Kildare' },
  { market: 'ie', postalCode: 'Y35', city: 'Wexford', region: 'Co. Wexford' },
  { market: 'ie', postalCode: 'F91', city: 'Sligo', region: 'Co. Sligo' },

  // UK — major cities
  { market: 'uk', postalCode: 'EC1A', city: 'London', region: 'Central London' },
  { market: 'uk', postalCode: 'SW1A', city: 'London', region: 'Westminster' },
  { market: 'uk', postalCode: 'W1B', city: 'London', region: 'West End' },
  { market: 'uk', postalCode: 'M1', city: 'Manchester', region: 'Greater Manchester' },
  { market: 'uk', postalCode: 'B1', city: 'Birmingham', region: 'West Midlands' },
  { market: 'uk', postalCode: 'LS1', city: 'Leeds', region: 'West Yorkshire' },
  { market: 'uk', postalCode: 'BS1', city: 'Bristol', region: 'South West' },
  { market: 'uk', postalCode: 'L1', city: 'Liverpool', region: 'Merseyside' },
  { market: 'uk', postalCode: 'EH1', city: 'Edinburgh', region: 'Scotland' },
  { market: 'uk', postalCode: 'G1', city: 'Glasgow', region: 'Scotland' },
  { market: 'uk', postalCode: 'CF10', city: 'Cardiff', region: 'Wales' },
  { market: 'uk', postalCode: 'BT1', city: 'Belfast', region: 'Northern Ireland' },
  { market: 'uk', postalCode: 'OX1', city: 'Oxford', region: 'Oxfordshire' },
  { market: 'uk', postalCode: 'CB1', city: 'Cambridge', region: 'Cambridgeshire' },
  { market: 'uk', postalCode: 'BN1', city: 'Brighton', region: 'East Sussex' },

  // US — major hubs
  { market: 'us', postalCode: '10001', city: 'New York', region: 'NY' },
  { market: 'us', postalCode: '90001', city: 'Los Angeles', region: 'CA' },
  { market: 'us', postalCode: '94105', city: 'San Francisco', region: 'CA' },
  { market: 'us', postalCode: '92101', city: 'San Diego', region: 'CA' },
  { market: 'us', postalCode: '78701', city: 'Austin', region: 'TX' },
  { market: 'us', postalCode: '75201', city: 'Dallas', region: 'TX' },
  { market: 'us', postalCode: '77002', city: 'Houston', region: 'TX' },
  { market: 'us', postalCode: '33131', city: 'Miami', region: 'FL' },
  { market: 'us', postalCode: '33602', city: 'Tampa', region: 'FL' },
  { market: 'us', postalCode: '32801', city: 'Orlando', region: 'FL' },
  { market: 'us', postalCode: '80202', city: 'Denver', region: 'CO' },
  { market: 'us', postalCode: '80903', city: 'Colorado Springs', region: 'CO' },
  { market: 'us', postalCode: '85004', city: 'Phoenix', region: 'AZ' },
  { market: 'us', postalCode: '85251', city: 'Scottsdale', region: 'AZ' },
  { market: 'us', postalCode: '30303', city: 'Atlanta', region: 'GA' },
  { market: 'us', postalCode: '27601', city: 'Raleigh', region: 'NC' },
  { market: 'us', postalCode: '28202', city: 'Charlotte', region: 'NC' },
  { market: 'us', postalCode: '60601', city: 'Chicago', region: 'IL' },
  { market: 'us', postalCode: '02108', city: 'Boston', region: 'MA' },
  { market: 'us', postalCode: '98101', city: 'Seattle', region: 'WA' },
];

export const LEGAL_FORMS_BY_MARKET: Record<OnboardingMarket, readonly SelectOption[]> = {
  at: [
    { value: 'GmbH', meta: 'Gesellschaft mit beschränkter Haftung' },
    { value: 'Einzelunternehmen', meta: 'nicht im Firmenbuch eingetragen' },
    { value: 'e.U.', meta: 'eingetragenes Einzelunternehmen' },
    { value: 'FlexCo', meta: 'Flexible Kapitalgesellschaft' },
    { value: 'OG', meta: 'Offene Gesellschaft' },
    { value: 'KG', meta: 'Kommanditgesellschaft' },
    { value: 'GmbH & Co KG', meta: 'Personengesellschaft' },
    { value: 'AG', meta: 'Aktiengesellschaft' },
    { value: 'GesbR', meta: 'Gesellschaft bürgerlichen Rechts' },
    { value: 'Freiberufler / Ordination', meta: 'Arzt, Anwalt, Ziviltechniker' },
    { value: 'Verein', meta: 'Ideeller / gemeinnütziger Verein' },
    { value: 'eGen', meta: 'Eingetragene Genossenschaft' },
  ],
  de: [
    { value: 'GmbH', meta: 'Gesellschaft mit beschränkter Haftung' },
    { value: 'UG (haftungsbeschränkt)', meta: 'Unternehmergesellschaft' },
    { value: 'Einzelunternehmen', meta: 'nicht im Handelsregister' },
    { value: 'e. K.', meta: 'eingetragener Kaufmann' },
    { value: 'GmbH & Co. KG', meta: 'Kommanditgesellschaft' },
    { value: 'GbR', meta: 'Gesellschaft bürgerlichen Rechts' },
    { value: 'eGbR', meta: 'eingetragene GbR' },
    { value: 'PartG mbB', meta: 'Partnerschaftsgesellschaft' },
    { value: 'OHG', meta: 'Offene Handelsgesellschaft' },
    { value: 'KG', meta: 'Kommanditgesellschaft' },
    { value: 'AG', meta: 'Aktiengesellschaft' },
    { value: 'Freiberufler', meta: '§ 18 EStG (Arzt, Anwalt, Berater)' },
    { value: 'e. V.', meta: 'Eingetragener Verein' },
  ],
  ch: [
    { value: 'GmbH', meta: 'Gesellschaft mit beschränkter Haftung' },
    { value: 'AG', meta: 'Aktiengesellschaft' },
    { value: 'Einzelunternehmen', meta: 'Natürliche Person' },
    { value: 'Kollektivgesellschaft', meta: 'Personengesellschaft' },
    { value: 'Kommanditgesellschaft', meta: 'Personengesellschaft' },
    { value: 'Verein', meta: 'ZGB Art. 60 ff.' },
    { value: 'Genossenschaft', meta: 'OR Art. 828 ff.' },
    { value: 'Stiftung', meta: 'ZGB Art. 80 ff.' },
  ],
  ie: [
    { value: 'Private Company Limited by Shares (Ltd)', meta: 'Companies Act 2014' },
    { value: 'Sole Trader', meta: 'Unincorporated individual' },
    { value: 'Designated Activity Company (DAC)', meta: 'Companies Act 2014' },
    { value: 'Partnership', meta: 'General / Limited Partnership' },
    { value: 'Company Limited by Guarantee (CLG)', meta: 'Non-profit / association' },
    { value: 'Unlimited Company (ULC)', meta: 'Companies Act 2014' },
    { value: 'PLC', meta: 'Public Limited Company' },
  ],
  uk: [
    { value: 'Private Limited Company (Ltd)', meta: 'Companies House' },
    { value: 'Sole Trader', meta: 'Self-employed' },
    { value: 'Limited Liability Partnership (LLP)', meta: 'Companies House' },
    { value: 'General Partnership', meta: 'Unincorporated' },
    { value: 'Public Limited Company (PLC)', meta: 'Companies House' },
    { value: 'Community Interest Company (CIC)', meta: 'Social enterprise' },
  ],
  us: [
    { value: 'LLC (Limited Liability Company)', meta: 'Most common US business' },
    { value: 'S-Corporation', meta: 'Pass-through corporation' },
    { value: 'C-Corporation (Inc.)', meta: 'Standard corporation' },
    { value: 'Sole Proprietorship', meta: 'Individual business' },
    { value: 'PLLC / PC', meta: 'Medical / Legal / Licensed professionals' },
    { value: 'LLP / LP', meta: 'Partnership' },
  ],
};

export const REGISTER_COURTS_BY_MARKET: Record<OnboardingMarket, readonly SelectOption[]> = {
  at: [
    { value: 'Handelsgericht Wien', meta: 'Wien' },
    { value: 'Landesgericht Korneuburg', meta: 'Niederösterreich' },
    { value: 'Landesgericht St. Pölten', meta: 'Niederösterreich' },
    { value: 'Landesgericht Wiener Neustadt', meta: 'Niederösterreich' },
    { value: 'Landesgericht Krems an der Donau', meta: 'Niederösterreich' },
    { value: 'Landesgericht Eisenstadt', meta: 'Burgenland' },
    { value: 'Landesgericht für ZRS Graz', meta: 'Steiermark' },
    { value: 'Landesgericht Leoben', meta: 'Steiermark' },
    { value: 'Landesgericht Linz', meta: 'Oberösterreich' },
    { value: 'Landesgericht Wels', meta: 'Oberösterreich' },
    { value: 'Landesgericht Steyr', meta: 'Oberösterreich' },
    { value: 'Landesgericht Ried im Innkreis', meta: 'Oberösterreich' },
    { value: 'Landesgericht Salzburg', meta: 'Salzburg' },
    { value: 'Landesgericht Innsbruck', meta: 'Tirol' },
    { value: 'Landesgericht Feldkirch', meta: 'Vorarlberg' },
    { value: 'Landesgericht Klagenfurt', meta: 'Kärnten' },
  ],
  de: [
    { value: 'Amtsgericht Charlottenburg (Berlin)', meta: 'Berlin' },
    { value: 'Amtsgericht München', meta: 'Bayern' },
    { value: 'Amtsgericht Hamburg', meta: 'Hamburg' },
    { value: 'Amtsgericht Frankfurt am Main', meta: 'Hessen' },
    { value: 'Amtsgericht Köln', meta: 'NRW' },
    { value: 'Amtsgericht Stuttgart', meta: 'Baden-Württemberg' },
    { value: 'Amtsgericht Düsseldorf', meta: 'NRW' },
    { value: 'Amtsgericht Nürnberg', meta: 'Bayern' },
    { value: 'Amtsgericht Hannover', meta: 'Niedersachsen' },
    { value: 'Amtsgericht Leipzig', meta: 'Sachsen' },
    { value: 'Amtsgericht Dresden', meta: 'Sachsen' },
    { value: 'Amtsgericht Bremen', meta: 'Bremen' },
    { value: 'Amtsgericht Essen', meta: 'NRW' },
    { value: 'Amtsgericht Dortmund', meta: 'NRW' },
    { value: 'Amtsgericht Mannheim', meta: 'Baden-Württemberg' },
    { value: 'Amtsgericht Augsburg', meta: 'Bayern' },
    { value: 'Amtsgericht Regensburg', meta: 'Bayern' },
    { value: 'Amtsgericht Freiburg', meta: 'Baden-Württemberg' },
    { value: 'Amtsgericht Wiesbaden', meta: 'Hessen' },
    { value: 'Amtsgericht Mainz', meta: 'Rheinland-Pfalz' },
    { value: 'Amtsgericht Potsdam', meta: 'Brandenburg' },
  ],
  ch: [
    { value: 'Handelsregisteramt des Kantons Zürich', meta: 'ZH' },
    { value: 'Handelsregisteramt des Kantons Bern', meta: 'BE' },
    { value: 'Handelsregisteramt des Kantons Zug', meta: 'ZG' },
    { value: 'Handelsregisteramt des Kantons Basel-Stadt', meta: 'BS' },
    { value: 'Handelsregisteramt des Kantons Aargau', meta: 'AG' },
    { value: 'Handelsregisteramt des Kantons Luzern', meta: 'LU' },
    { value: 'Handelsregisteramt des Kantons St. Gallen', meta: 'SG' },
    { value: 'Handelsregisteramt des Kantons Genf', meta: 'GE' },
    { value: 'Handelsregisteramt des Kantons Waadt', meta: 'VD' },
    { value: 'Handelsregisteramt des Kantons Tessin', meta: 'TI' },
    { value: 'Handelsregisteramt des Kantons Graubünden', meta: 'GR' },
    { value: 'Handelsregisteramt des Kantons Schwyz', meta: 'SZ' },
  ],
  ie: [
    { value: 'Companies Registration Office (CRO), Dublin', meta: 'Ireland' },
    { value: 'Registered in Ireland (Sole Trader - Business Name)', meta: 'CRO RBN' },
  ],
  uk: [
    { value: 'England and Wales', meta: 'Companies House Cardiff' },
    { value: 'Scotland', meta: 'Companies House Edinburgh' },
    { value: 'Northern Ireland', meta: 'Companies House Belfast' },
  ],
  us: [
    { value: 'Delaware', meta: 'DE' },
    { value: 'Texas', meta: 'TX' },
    { value: 'Florida', meta: 'FL' },
    { value: 'California', meta: 'CA' },
    { value: 'Colorado', meta: 'CO' },
    { value: 'Arizona', meta: 'AZ' },
    { value: 'New York', meta: 'NY' },
    { value: 'North Carolina', meta: 'NC' },
    { value: 'Georgia', meta: 'GA' },
    { value: 'Wyoming', meta: 'WY' },
    { value: 'Nevada', meta: 'NV' },
    { value: 'Washington', meta: 'WA' },
  ],
};

export const CHAMBERS_BY_MARKET: Record<OnboardingMarket, readonly SelectOption[]> = {
  at: [
    { value: 'Wirtschaftskammer Wien (WKO)', meta: 'Wien' },
    { value: 'Wirtschaftskammer Niederösterreich (WKNÖ)', meta: 'NÖ' },
    { value: 'Wirtschaftskammer Oberösterreich (WKOÖ)', meta: 'OÖ' },
    { value: 'Wirtschaftskammer Steiermark (WKO)', meta: 'Stmk' },
    { value: 'Wirtschaftskammer Salzburg (WKS)', meta: 'Sbg' },
    { value: 'Wirtschaftskammer Tirol (WKT)', meta: 'Tirol' },
    { value: 'Wirtschaftskammer Vorarlberg (WKV)', meta: 'Vbg' },
    { value: 'Wirtschaftskammer Kärnten (WKK)', meta: 'Ktn' },
    { value: 'Wirtschaftskammer Burgenland (WKB)', meta: 'Bgld' },
    { value: 'Ärztekammer für Wien / Österreichische Ärztekammer', meta: 'Medizin' },
    { value: 'Österreichische Zahnärztekammer', meta: 'Zahnmedizin' },
    { value: 'Rechtsanwaltskammer Wien', meta: 'Recht' },
    { value: 'Kammer der Steuerberater und Wirtschaftsprüfer (KSW)', meta: 'Steuerberatung' },
    { value: 'Kammer der Ziviltechniker', meta: 'Architektur / Ingenieur' },
    { value: 'Magistrat der Stadt Wien (Magistratisches Bezirksamt)', meta: 'Gewerbebehörde' },
    { value: 'Zuständige Bezirkshauptmannschaft (BH)', meta: 'Gewerbebehörde' },
  ],
  de: [
    { value: 'Industrie- und Handelskammer (IHK)', meta: 'Gewerbe / Handel / B2B' },
    { value: 'Handwerkskammer (HWK)', meta: 'Handwerk / Bau / Energie' },
    { value: 'Landesärztekammer', meta: 'Medizin' },
    { value: 'Landeszahnärztekammer', meta: 'Zahnmedizin' },
    { value: 'Rechtsanwaltskammer', meta: 'Recht' },
    { value: 'Steuerberaterkammer', meta: 'Steuerberatung' },
    { value: 'Architekten- / Ingenieurkammer', meta: 'Planung / Bau' },
    { value: 'Kassenärztliche Vereinigung (KV)', meta: 'Arztpraxis' },
    { value: 'BaFin (Bundesanstalt für Finanzdienstleistungsaufsicht)', meta: 'Finanzen' },
    { value: 'Zuständiges Gewerbeamt / Ordnungsamt', meta: 'Erlaubnispflichtiges Gewerbe' },
  ],
  ch: [
    { value: 'FMH - Verbindung der Schweizer Ärztinnen und Ärzte', meta: 'Medizin' },
    { value: 'Schweizerischer Anwaltsverband (SAV)', meta: 'Recht' },
    { value: 'FINMA (Eidgenössische Finanzmarktaufsicht)', meta: 'Finanzen' },
    { value: 'Kantonale Gesundheitsdirektion', meta: 'Klinik / Praxis' },
    { value: 'Kantonale Handelskammer / Gewerbeverband', meta: 'Gewerbe' },
  ],
  ie: [
    { value: 'SEAI (Sustainable Energy Authority of Ireland)', meta: 'Solar / Heat Pumps' },
    { value: 'Safe Electric Ireland (RECI)', meta: 'Electrical Contractors' },
    { value: 'RGII (Register of Gas Installers of Ireland)', meta: 'Heating / Plumbing' },
    { value: 'Irish Medical Council (IMC)', meta: 'Medical / Aesthetic Clinic' },
    { value: 'Dental Council of Ireland', meta: 'Dental' },
    { value: 'Law Society of Ireland', meta: 'Solicitors' },
    { value: 'Property Services Regulatory Authority (PSRA)', meta: 'Real Estate' },
    { value: 'Central Bank of Ireland (CBI)', meta: 'Financial Services' },
  ],
  uk: [
    { value: 'General Medical Council (GMC)', meta: 'Medical / Aesthetics' },
    { value: 'Care Quality Commission (CQC)', meta: 'Clinics (England)' },
    { value: 'General Dental Council (GDC)', meta: 'Dental' },
    { value: 'MCS Certified / NICEIC', meta: 'Solar / Heat Pumps / Electrical' },
    { value: 'Gas Safe Register', meta: 'Heating / Plumbing' },
    { value: 'Solicitors Regulation Authority (SRA)', meta: 'Law Firms' },
    { value: 'Financial Conduct Authority (FCA)', meta: 'Finance / Insurance' },
    { value: 'RICS (Royal Institution of Chartered Surveyors)', meta: 'Property / Construction' },
  ],
  us: [
    { value: 'State Contractors License Board (CSLB / ROC / TDLR)', meta: 'Trades / Solar / Roofing' },
    { value: 'State Medical Board', meta: 'Medical / MedSpa' },
    { value: 'State Bar Association', meta: 'Law Firms' },
    { value: 'State Board of Accountancy', meta: 'CPA / Tax' },
    { value: 'State Real Estate Commission', meta: 'Real Estate' },
  ],
};

export interface IndustryPreset {
  industryDe: string;
  industryEn: string;
  purposeDe: string;
  purposeEn: string;
  keywords: string;
}

export const INDUSTRY_AND_PURPOSE_PRESETS: readonly IndustryPreset[] = [
  {
    industryDe: 'Photovoltaik, Solar & Batteriespeicher',
    industryEn: 'Solar PV & Battery Storage',
    purposeDe: 'Planung, Verkauf und Installation von Photovoltaikanlagen und Stromspeichern',
    purposeEn: 'Design, supply, and installation of solar PV and battery storage systems',
    keywords: 'pv solar energie photovoltaik strom',
  },
  {
    industryDe: 'Wärmepumpen, Heizung, Klima & Sanitär (HKLS)',
    industryEn: 'Heat Pumps, HVAC & Plumbing',
    purposeDe: 'Installation, Wartung und Service von Heizungs-, Wärmepumpen-, Klima- und Sanitäranlagen',
    purposeEn: 'Installation, servicing, and maintenance of heat pumps, HVAC, and plumbing systems',
    keywords: 'installateur heizung klima lüftung hvac plumbing wärmepumpe',
  },
  {
    industryDe: 'Dachdeckerei, Spenglerei & Zimmerei',
    industryEn: 'Roofing, Cladding & Carpentry',
    purposeDe: 'Ausführung von Dachdecker-, Spengler-, Schwarzdecker- und Dachsanierungsarbeiten',
    purposeEn: 'Residential and commercial roofing, guttering, and structural roof repairs',
    keywords: 'dach dachdecker spengler roofing zimmerei',
  },
  {
    industryDe: 'Elektrotechnik, Smart Home & E-Mobilität',
    industryEn: 'Electrical Contracting, Smart Home & EV Charging',
    purposeDe: 'Ausführung von Elektroinstallationen, Wallbox-Anlagen und Smart-Home-Systemen',
    purposeEn: 'Commercial and residential electrical installations, EV chargers, and smart automation',
    keywords: 'elektriker elektro wallbox ev charger',
  },
  {
    industryDe: 'Bauunternehmen, Baumeister & Sanierung',
    industryEn: 'General Contracting, Construction & Renovation',
    purposeDe: 'Planung und Ausführung von Hochbau-, Umbau- und Sanierungsarbeiten als Baumeisterbetrieb',
    purposeEn: 'General construction, commercial build-outs, and full property renovations',
    keywords: 'bau baumeister sanierung umbau trockenbau maler fliesen',
  },
  {
    industryDe: 'Fenster, Türen & Sonnenschutz',
    industryEn: 'Windows, Doors & Shading Systems',
    purposeDe: 'Handel und Montage von Fenstern, Türen, Wintergärten und Sonnenschutzsystemen',
    purposeEn: 'Supply and installation of windows, doors, glazing, and shading systems',
    keywords: 'fenster türen markisen rollläden pergola',
  },
  {
    industryDe: 'Privatklinik & Ästhetische Medizin / Dermatologie',
    industryEn: 'Private Aesthetic Clinic & Dermatology',
    purposeDe: 'Ärztliche Behandlungen im Bereich ästhetische Medizin, Dermatologie und plastische Chirurgie',
    purposeEn: 'Medical aesthetics, dermatology, and non-surgical or surgical aesthetic treatments',
    keywords: 'klinik arzt medizin ästhetik dermatologie botox laser schönheit medspa',
  },
  {
    industryDe: 'Zahnarztpraxis, Implantologie & Kieferorthopädie',
    industryEn: 'Dental Clinic, Implants & Orthodontics',
    purposeDe: 'Zahnmedizinische Behandlungen, Implantologie, Prophylaxe und Kieferorthopädie',
    purposeEn: 'General dentistry, dental implants, cosmetic dentistry, and orthodontics',
    keywords: 'zahnarzt dental kieferorthopäde implantat',
  },
  {
    industryDe: 'Facharztordination / Wahlarztpraxis',
    industryEn: 'Specialist Medical Practice',
    purposeDe: 'Fachärztliche Diagnostik, Beratung und Behandlung',
    purposeEn: 'Specialist clinical diagnostics, consultations, and medical care',
    keywords: 'ordination wahlarzt facharzt praxis arzt',
  },
  {
    industryDe: 'Physiotherapie, Osteopathie & Rehabilitation',
    industryEn: 'Physiotherapy, Osteopathy & Rehabilitation',
    purposeDe: 'Physiotherapeutische und osteopathische Behandlungen sowie medizinische Trainingstherapie',
    purposeEn: 'Physiotherapy, sports rehabilitation, and manual therapy services',
    keywords: 'physio therapie osteopathie reha',
  },
  {
    industryDe: 'Rechtsanwaltskanzlei',
    industryEn: 'Law Firm / Solicitors',
    purposeDe: 'Rechtsberatung und rechtsfreundliche Vertretung vor Gerichten und Behörden',
    purposeEn: 'Legal advisory, corporate counsel, and litigation representation',
    keywords: 'anwalt rechtsanwalt kanzlei law solicitor',
  },
  {
    industryDe: 'Steuerberatung, Buchhaltung & Wirtschaftsprüfung',
    industryEn: 'Tax Advisory, Accounting & Audit',
    purposeDe: 'Steuerberatung, Jahresabschlüsse, Lohnverrechnung und betriebswirtschaftliche Beratung',
    purposeEn: 'Tax advisory, accounting, payroll, and financial audit services',
    keywords: 'steuerberater buchhaltung bilanz cpa accounting',
  },
  {
    industryDe: 'B2B-Unternehmensberatung & Consulting',
    industryEn: 'B2B Management Consulting & Advisory',
    purposeDe: 'Unternehmensberatung einschließlich der Unternehmensorganisation',
    purposeEn: 'B2B management consulting, strategy, and operational advisory',
    keywords: 'beratung consulting b2b strategie coaching',
  },
  {
    industryDe: 'Immobilienmakler, Bauträger & Hausverwaltung',
    industryEn: 'Real Estate Brokerage, Development & Property Management',
    purposeDe: 'Immobilienvermittlung, Bauträgertätigkeit und gewerbliche/private Hausverwaltung',
    purposeEn: 'Commercial and residential property brokerage, development, and management',
    keywords: 'immobilien makler bauträger hausverwaltung real estate',
  },
  {
    industryDe: 'IT-Dienstleistung, Software & SaaS',
    industryEn: 'IT Services, Software & SaaS',
    purposeDe: 'Dienstleistungen in der automatischen Datenverarbeitung und Informationstechnik',
    purposeEn: 'Software engineering, cloud infrastructure, IT consulting, and SaaS solutions',
    keywords: 'it software saas cloud agentur ki ai web',
  },
  {
    industryDe: 'Marketing-, Werbe- & Performance-Agentur',
    industryEn: 'Marketing, Branding & Performance Agency',
    purposeDe: 'Werbeagentur, Online-Marketing, Webdesign und digitale Kommunikation',
    purposeEn: 'Digital marketing, paid acquisition, brand strategy, and web design',
    keywords: 'marketing werbung agentur seo ads',
  },
  {
    industryDe: 'Garten-, Landschaftsbau & Poolbau',
    industryEn: 'Landscaping, Outdoor Living & Pools',
    purposeDe: 'Planung und Ausführung von Garten-, Landschafts-, Terrassen- und Poolbauarbeiten',
    purposeEn: 'Landscape architecture, outdoor construction, and swimming pool installation',
    keywords: 'garten landschaft pool schwimmbad',
  },
  {
    industryDe: 'Kfz-Werkstatt, Aufbereitung & Autohandel',
    industryEn: 'Automotive Workshop, Detailing & Dealership',
    purposeDe: 'Kraftfahrzeugtechnik, Reparatur, Fahrzeugaufbereitung und Handel mit Kraftfahrzeugen',
    purposeEn: 'Automotive repair, detailing, tinting, and vehicle sales',
    keywords: 'auto kfz werkstatt handel detailing',
  },
  {
    industryDe: 'E-Commerce & Online-Handel',
    industryEn: 'E-Commerce & Online Retail',
    purposeDe: 'Handel mit Waren aller Art im Versand- und Onlinehandel',
    purposeEn: 'Online retail and direct-to-consumer e-commerce',
    keywords: 'shop onlineshop webshop handel retail',
  },
  {
    industryDe: 'Finanz- & Versicherungsberatung',
    industryEn: 'Financial Advisory & Insurance Brokerage',
    purposeDe: 'Versicherungsvermittlung und gewerbliche Vermögensberatung',
    purposeEn: 'Insurance brokerage, wealth advisory, and mortgage consulting',
    keywords: 'versicherung finanzen makler kredit vermögen',
  },
  {
    industryDe: 'Andere / Sonstige Branche',
    industryEn: 'Other / Custom Industry',
    purposeDe: 'Andere / Persönlich besprechen',
    purposeEn: 'Other / Discuss in person',
    keywords: 'andere sonstige custom other individuell sonstiges',
  },
];

export const PROFESSION_LAW_OPTIONS: readonly SelectOption[] = [
  { value: 'Kein reglementierter Beruf (freies Gewerbe)', meta: 'Standard B2B / Agentur / IT' },
  { value: 'Gewerbeordnung 1994 (GewO, ris.bka.gv.at)', meta: 'Österreich · Gewerbe / Handwerk' },
  { value: 'Baumeistergewerbe (§ 99 GewO, Österreich)', meta: 'AT Bau' },
  { value: 'Facharzt / Ärztin · Ärztegesetz 1998 (Österreich)', meta: 'AT Medizin' },
  { value: 'Facharzt / Ärztin · BÄO & Berufsordnung der Landesärztekammer (DE)', meta: 'DE Medizin' },
  { value: 'Zahnarzt / Zahnärztin · Zahnärztegesetz (ZÄG / ZHG)', meta: 'AT / DE Zahnmedizin' },
  { value: 'Handwerksordnung (HwO, Deutschland)', meta: 'DE Meisterbetrieb / Handwerk' },
  { value: 'Rechtsanwalt / Rechtsanwältin (RAO / BRAO)', meta: 'AT / DE Kanzlei' },
  { value: 'Steuerberater / Wirtschaftsprüfer (WTBG / StBerG)', meta: 'AT / DE Steuer' },
  { value: 'Immobilientreuhänder (§ 117 GewO / § 34c GewO)', meta: 'AT / DE Immobilien' },
  { value: 'Versicherungsvermittlung (§ 137 GewO / § 34d GewO)', meta: 'AT / DE Versicherung' },
  { value: 'Medical Practitioner · Irish Medical Council (Medical Practitioners Act 2007)', meta: 'Ireland' },
  { value: 'Medical Practitioner · GMC Good Medical Practice (UK)', meta: 'United Kingdom' },
  { value: 'Solicitor · Law Society of Ireland / SRA (UK)', meta: 'IE / UK Law' },
];

export const WEBSITE_LANGUAGE_OPTIONS: readonly SelectOption[] = [
  { value: 'Deutsch', meta: 'AT / DE / CH' },
  { value: 'English', meta: 'IE / UK / US' },
  { value: 'Deutsch & Englisch', meta: 'Zweisprachig' },
  { value: 'Deutsch, Englisch & Französisch', meta: 'DACH / CH' },
  { value: 'Deutsch, Französisch & Italienisch', meta: 'Schweiz' },
  { value: 'English & Spanish', meta: 'US Bilingual' },
];

export const HOSTING_PROVIDER_OPTIONS: readonly SelectOption[] = [
  { value: 'Vercel', meta: 'High-Speed Edge Hosting' },
  { value: 'Cloudflare', meta: 'DNS / Pages / Edge' },
  { value: 'World4You', meta: 'Österreich' },
  { value: 'easyname', meta: 'Österreich' },
  { value: 'Hetzner', meta: 'Deutschland' },
  { value: 'IONOS (1&1)', meta: 'Deutschland / International' },
  { value: 'STRATO', meta: 'Deutschland' },
  { value: 'ALL-INKL.COM', meta: 'Deutschland' },
  { value: 'Hostpoint', meta: 'Schweiz' },
  { value: 'Cyon', meta: 'Schweiz' },
  { value: 'Infomaniak', meta: 'Schweiz' },
  { value: 'Blacknight', meta: 'Irland' },
  { value: 'GoDaddy', meta: 'UK / US / International' },
  { value: 'Namecheap', meta: 'International' },
  { value: 'AWS (Amazon Web Services)', meta: 'Cloud' },
  { value: 'Noch kein Hosting vorhanden (bitte einrichten)', meta: 'Neuaufbau' },
];

export const RESPONSE_SLA_OPTIONS_DE: readonly SelectOption[] = [
  { value: 'Innerhalb von 15 Minuten (Notdienst)', meta: 'Höchste Conversion im Notdienst' },
  { value: 'Innerhalb von 2 Werktagsstunden', meta: 'High-Ticket Standard' },
  { value: 'Innerhalb von 4 Werktagsstunden', meta: 'Schnelle B2B-Antwort' },
  { value: 'Noch am selben Werktag', meta: 'Zuverlässig' },
  { value: 'Innerhalb von 24 Stunden (werktags)', meta: 'Standard' },
  { value: 'Innerhalb von 1–2 Werktagen', meta: 'Beratungsintensiv' },
];

export const RESPONSE_SLA_OPTIONS_EN: readonly SelectOption[] = [
  { value: 'Within 15 minutes (Emergency)', meta: 'Highest emergency conversion' },
  { value: 'Within 2 business hours', meta: 'High-ticket standard' },
  { value: 'Within 4 business hours', meta: 'Fast B2B turnaround' },
  { value: 'Same business day', meta: 'Reliable' },
  { value: 'Within 24 hours (business days)', meta: 'Standard' },
  { value: 'Within 1-2 business days', meta: 'Consultative' },
];

export const OPENING_HOURS_OPTIONS_DE: readonly SelectOption[] = [
  { value: 'Persönlich besprechen', meta: 'Im Kickoff gemeinsam festlegen' },
  { value: 'Mo–Fr 08:00–17:00 Uhr' },
  { value: 'Mo–Fr 08:00–18:00 Uhr' },
  { value: 'Mo–Fr 07:30–16:30 Uhr' },
  { value: 'Mo–Do 08:00–17:00 Uhr · Fr 08:00–13:00 Uhr' },
  { value: 'Mo–Fr 09:00–18:00 Uhr · Sa 09:00–13:00 Uhr' },
  { value: '24/7 Notdienst telefonisch erreichbar' },
  { value: 'Termine nach persönlicher Vereinbarung' },
];

export const OPENING_HOURS_OPTIONS_EN: readonly SelectOption[] = [
  { value: 'Discuss in person', meta: 'Finalize together during kickoff' },
  { value: 'Mon-Fri 8:00 AM - 5:00 PM' },
  { value: 'Mon-Fri 9:00 AM - 5:30 PM' },
  { value: 'Mon-Fri 8:00 AM - 6:00 PM · Sat 9:00 AM - 1:00 PM' },
  { value: '24/7 Emergency Call-Out Available' },
  { value: 'By Appointment Only' },
];

export const DAY_RANGE_OPTIONS_DE: readonly string[] = [
  'Mo–Fr',
  'Mo–Do',
  'Mo–Sa',
  'Mo–So',
  'Mo',
  'Di',
  'Mi',
  'Do',
  'Fr',
  'Sa',
  'So',
];

export const DAY_RANGE_OPTIONS_EN: readonly string[] = [
  'Mon-Fri',
  'Mon-Thu',
  'Mon-Sat',
  'Mon-Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
];

export const TIME_SLOTS_30M: readonly string[] = [
  '06:00',
  '06:30',
  '07:00',
  '07:30',
  '08:00',
  '08:30',
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
  '13:00',
  '13:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
  '17:00',
  '17:30',
  '18:00',
  '18:30',
  '19:00',
  '19:30',
  '20:00',
  '20:30',
  '21:00',
  '21:30',
  '22:00',
];

export const SPECIAL_DATA_OPTIONS_DE: readonly SelectOption[] = [
  { value: 'Keine besonderen Daten (nur normale Kontakt-/Anfragedaten)', meta: 'Standard' },
  { value: 'Gesundheitsdaten / Patientenanamnese (Art. 9 DSGVO)', meta: 'Klinik / Praxis' },
  { value: 'Online-Zahlungen / Webshop-Checkout (Stripe / PCI-DSS)', meta: 'E-Commerce' },
  { value: 'Mandantendaten mit Berufsgeheimnis (§ 203 StGB / RAO)', meta: 'Kanzlei / Steuer' },
  { value: 'Finanz- & Versicherungsdaten (KYC / Bonität)', meta: 'Finanzen' },
];

export const SPECIAL_DATA_OPTIONS_EN: readonly SelectOption[] = [
  { value: 'None (standard business/contact inquiry data only)', meta: 'Standard' },
  { value: 'Health / Patient Intake Data (GDPR Art. 9 / HIPAA)', meta: 'Clinic / Medical' },
  { value: 'Online Payments / E-Commerce Checkout (Stripe / PCI-DSS)', meta: 'E-Commerce' },
  { value: 'Privileged Legal / Tax Client Records', meta: 'Law / Advisory' },
  { value: 'Financial / Insurance / KYC Records', meta: 'Finance' },
];

export const COMMON_TOOLS_CHIPS: readonly string[] = [
  'Google Ads',
  'Meta Pixel',
  'Google Analytics 4',
  'Microsoft Clarity',
  'HubSpot',
  'Pipedrive',
  'Salesforce',
  'Cal.com',
  'Calendly',
  'Doctolib',
  'Google Workspace',
  'Microsoft 365',
  'Stripe',
  'Mailchimp',
  'Brevo',
  'Make.com',
  'WhatsApp Business',
];

export const COMMON_CERT_CHIPS_DE: readonly string[] = [
  'Meisterbetrieb',
  'WKO-Mitglied',
  'TÜV-geprüft',
  'ISO 9001',
  'Fronius System Partner',
  'Daikin Partner',
  'ÖÄK-Diplom',
  '100 % Inhouse-Team',
];

export const COMMON_CERT_CHIPS_EN: readonly string[] = [
  'SEAI Registered',
  'Safe Electric',
  'MCS Certified',
  'Gas Safe Registered',
  'ISO 9001',
  'CQC Registered',
  'GMC / IMC Registered',
  '100% In-House Team',
];

/**
 * Resolves the active directory market strictly from the selected country text
 * (falling back to primaryMarket only when country is empty).
 * Returns null for countries without a dedicated local PLZ directory (e.g. IT, NL, LI),
 * so Austrian/German entries never leak into other countries' dropdowns.
 */
export function resolveDirectoryMarket(
  countryText: string,
  fallbackMarket: OnboardingMarket
): OnboardingMarket | null {
  const normalized = countryText.trim().toLowerCase();
  if (!normalized) return fallbackMarket;
  const matched = COUNTRY_OPTIONS.find(
    (c) =>
      c.nameDe.toLowerCase() === normalized ||
      c.nameEn.toLowerCase() === normalized ||
      c.code.toLowerCase() === normalized
  );
  if (matched) return matched.market ?? null;
  // Partial country match for typed names like "Österreich", "Germany", "UK"
  if (normalized.includes('österreich') || normalized.includes('austria')) return 'at';
  if (normalized.includes('deutsch') || normalized.includes('germany')) return 'de';
  if (normalized.includes('schweiz') || normalized.includes('switzerland')) return 'ch';
  if (normalized.includes('irland') || normalized.includes('ireland')) return 'ie';
  if (
    normalized.includes('vereinigtes königreich') ||
    normalized.includes('united kingdom') ||
    normalized.includes('england') ||
    normalized.includes('scotland') ||
    normalized.includes('großbritannien')
  ) {
    return 'uk';
  }
  if (normalized === 'usa' || normalized.includes('united states') || normalized.includes('vereinigte staaten')) {
    return 'us';
  }
  return null;
}

/**
 * Strict per-country input sanitizer for Postal / ZIP / Eircode fields.
 * Prevents invalid characters (e.g. letters in AT/DE/CH/US) while typing.
 */
export function sanitizePostalInput(raw: string, market: OnboardingMarket | null): string {
  if (market === 'at' || market === 'ch') {
    return raw.replace(/\D/g, '').slice(0, 4);
  }
  if (market === 'de') {
    return raw.replace(/\D/g, '').slice(0, 5);
  }
  if (market === 'us') {
    return raw.replace(/[^0-9-]/g, '').slice(0, 10);
  }
  if (market === 'ie' || market === 'uk') {
    return raw
      .toUpperCase()
      .replace(/[^A-Z0-9 ]/g, '')
      .replace(/\s{2,}/g, ' ')
      .slice(0, 8);
  }
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9 -]/g, '')
    .replace(/\s{2,}/g, ' ')
    .slice(0, 10);
}

/**
 * Validates any postal code (including small villages not present in the curated dropdown)
 * strictly against the official national postal code format of the chosen country.
 */
export function validatePostalCode(
  postalCode: string,
  market: OnboardingMarket | null,
  isDe: boolean
): { valid: boolean; error?: string } {
  const value = postalCode.trim();
  if (!value) {
    return {
      valid: false,
      error: isDe ? 'Bitte eine gültige PLZ eingeben.' : 'Please enter a valid postal code.',
    };
  }

  if (market === 'at') {
    if (!/^[1-9]\d{3}$/.test(value)) {
      return {
        valid: false,
        error: isDe
          ? 'Österreichische PLZ muss genau 4 Ziffern haben (1010–9992, z. B. 1010).'
          : 'Austrian postal codes must be exactly 4 digits (1010-9992).',
      };
    }
    const num = Number(value);
    if (num < 1010 || num > 9992) {
      return {
        valid: false,
        error: isDe
          ? 'Ungültige österreichische PLZ (gültiger Bereich: 1010–9992).'
          : 'Invalid Austrian postal code (valid range: 1010-9992).',
      };
    }
    return { valid: true };
  }

  if (market === 'de') {
    if (!/^(?:0[1-9]\d{3}|[1-9]\d{4})$/.test(value)) {
      return {
        valid: false,
        error: isDe
          ? 'Deutsche PLZ muss genau 5 Ziffern haben (01001–99998, z. B. 80331).'
          : 'German postal codes must be exactly 5 digits (01001-99998).',
      };
    }
    const num = Number(value);
    if (num < 1001 || num > 99998) {
      return {
        valid: false,
        error: isDe
          ? 'Ungültige deutsche PLZ (gültiger Bereich: 01001–99998).'
          : 'Invalid German postal code (valid range: 01001-99998).',
      };
    }
    return { valid: true };
  }

  if (market === 'ch') {
    if (!/^[1-9]\d{3}$/.test(value)) {
      return {
        valid: false,
        error: isDe
          ? 'Schweizer PLZ muss genau 4 Ziffern haben (1000–9658, z. B. 8001).'
          : 'Swiss postal codes must be exactly 4 digits (1000-9658).',
      };
    }
    const num = Number(value);
    if (num < 1000 || num > 9658) {
      return {
        valid: false,
        error: isDe
          ? 'Ungültige Schweizer PLZ (gültiger Bereich: 1000–9658).'
          : 'Invalid Swiss postal code (valid range: 1000-9658).',
      };
    }
    return { valid: true };
  }

  if (market === 'ie') {
    // Official Irish Eircode format (Routing Key 3 chars, or full 7-char Eircode like D02 AF30)
    // Valid Eircode letters exclude B, G, I, J, L, M, O, Q, S, U, Z
    if (!/^[AC-FHKNPRTV-Y]\d{2}(?:\s?[0-9AC-FHKNPRTV-Y]{4})?$/i.test(value)) {
      return {
        valid: false,
        error: isDe
          ? 'Ungültiger irischer Eircode (z. B. D02 oder D02 AF30).'
          : 'Invalid Irish Eircode (e.g. D02 or D02 AF30).',
      };
    }
    return { valid: true };
  }

  if (market === 'uk') {
    if (!/^(?:[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}|[A-Z]{1,2}\d[A-Z\d]?)$/i.test(value)) {
      return {
        valid: false,
        error: isDe
          ? 'Ungültiger UK-Postcode (z. B. SW1A 1AA oder EC1A).'
          : 'Invalid UK postcode (e.g. SW1A 1AA or EC1A).',
      };
    }
    return { valid: true };
  }

  if (market === 'us') {
    if (!/^\d{5}(?:-\d{4})?$/.test(value)) {
      return {
        valid: false,
        error: isDe
          ? 'US ZIP-Code muss 5 Ziffern haben (z. B. 10001 oder 10001-1234).'
          : 'US ZIP code must be 5 digits (e.g. 10001 or 10001-1234).',
      };
    }
    const zip5 = Number(value.slice(0, 5));
    if (zip5 < 501 || zip5 > 99950) {
      return {
        valid: false,
        error: isDe ? 'Ungültiger US ZIP-Code.' : 'Invalid US ZIP code.',
      };
    }
    return { valid: true };
  }

  // Other countries (e.g. IT, NL, LI, FR, ES)
  if (!/^[A-Z0-9][A-Z0-9\s-]{1,8}[A-Z0-9]$/i.test(value)) {
    return {
      valid: false,
      error: isDe
        ? 'Bitte eine gültige Postleitzahl (3–10 Zeichen) eingeben.'
        : 'Please enter a valid postal code (3-10 characters).',
    };
  }
  return { valid: true };
}

/**
 * Strips all digits and disallowed symbols from city/town input immediately while typing.
 * Allows Unicode letters (incl. ÄÖÜß & accents), spaces, hyphens, dots ("St. Pölten"),
 * slashes ("Biel/Bienne"), and apostrophes.
 */
export function sanitizeCityInput(raw: string): string {
  return raw.replace(/[^\p{L}\s.'/-]/gu, '').slice(0, 80);
}

/**
 * Validates that a city/town name consists strictly of plausible letters (no digits/gibberish).
 */
export function validateCityName(
  city: string,
  isDe: boolean
): { valid: boolean; error?: string } {
  const value = city.trim();
  if (!value) {
    return {
      valid: false,
      error: isDe ? 'Bitte Ort / Stadt eingeben.' : 'Please enter a city or town.',
    };
  }
  if (/\d/.test(value)) {
    return {
      valid: false,
      error: isDe
        ? 'Ort / Stadt darf keine Ziffern enthalten.'
        : 'City / town cannot contain numbers.',
    };
  }
  if (!/^\p{L}[\p{L}\s.'/-]{1,79}$/u.test(value)) {
    return {
      valid: false,
      error: isDe
        ? 'Bitte einen gültigen Ortsnamen (nur Buchstaben) eingeben.'
        : 'Please enter a valid city name (letters only).',
    };
  }
  const lettersOnly = value.match(/\p{L}/gu) || [];
  if (lettersOnly.length < 2) {
    return {
      valid: false,
      error: isDe
        ? 'Ortsname muss mindestens 2 Buchstaben enthalten.'
        : 'City name must contain at least 2 letters.',
    };
  }
  if (/(.)\1{3,}/iu.test(value) || /(?:asdf|qwert|yxcv|zxcv|hjkl)/i.test(value)) {
    return {
      valid: false,
      error: isDe
        ? 'Bitte einen echten Ortsnamen eingeben.'
        : 'Please enter a real city name.',
    };
  }
  if (lettersOnly.length >= 4 && !/[aeiouyäöüáéíóúàèìòùâêîôûåøæœ]/i.test(value)) {
    return {
      valid: false,
      error: isDe
        ? 'Dieser Ortsname wirkt ungültig. Bitte Schreibweise prüfen.'
        : 'This city name looks invalid. Please check the spelling.',
    };
  }
  return { valid: true };
}

/**
 * Finds a matching postal directory entry strictly within the given market.
 * Supports full Irish Eircodes ("D02 AF30" -> routing key "D02") and UK postcodes ("SW1A 1AA" -> "SW1A").
 */
export function findPostalMatchInMarket(
  postalCode: string,
  market: OnboardingMarket | null
): PostalCityEntry | undefined {
  if (!market) return undefined;
  const normalized = postalCode.trim().toUpperCase();
  if (!normalized) return undefined;

  const exact = POSTAL_CITY_DIRECTORY.find(
    (e) => e.market === market && e.postalCode.toUpperCase() === normalized
  );
  if (exact) return exact;

  if (market === 'ie' && normalized.length >= 3) {
    const routingKey = normalized.replace(/\s+/g, '').slice(0, 3);
    return POSTAL_CITY_DIRECTORY.find(
      (e) => e.market === 'ie' && e.postalCode.toUpperCase() === routingKey
    );
  }

  if (market === 'uk' && normalized.includes(' ')) {
    const outward = normalized.split(' ')[0];
    return POSTAL_CITY_DIRECTORY.find(
      (e) => e.market === 'uk' && e.postalCode.toUpperCase() === outward
    );
  }

  return undefined;
}

function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }
  return dp[m][n];
}

/**
 * Checks if a typed city name in the active market is a likely typo of a known city
 * (e.g. "Wein" -> "Wien", "Münchn" -> "München", "Salzbrug" -> "Salzburg").
 */
export function findCityTypoSuggestion(
  city: string,
  market: OnboardingMarket | null
): PostalCityEntry | undefined {
  if (!market) return undefined;
  const normalized = city.trim().toLowerCase();
  if (normalized.length < 3) return undefined;

  const entries = POSTAL_CITY_DIRECTORY.filter((e) => e.market === market);
  // If already an exact city match in this market, no typo suggestion needed
  if (entries.some((e) => e.city.toLowerCase() === normalized)) return undefined;

  let best: { entry: PostalCityEntry; dist: number } | undefined;
  const seenCities = new Set<string>();
  for (const entry of entries) {
    const lower = entry.city.toLowerCase();
    if (seenCities.has(lower)) continue;
    seenCities.add(lower);

    const maxDist = lower.length <= 5 ? 1 : 2;
    if (Math.abs(lower.length - normalized.length) > maxDist) continue;
    const dist = damerauLevenshtein(normalized, lower);
    if (dist > 0 && dist <= maxDist && (!best || dist < best.dist)) {
      best = { entry, dist };
    }
  }
  return best?.entry;
}

export interface ParsedHoursSlot {
  days: number[];
  startMin: number;
  endMin: number;
  raw: string;
}

const DAY_TOKEN_TO_INDEX: Record<string, number> = {
  mo: 0,
  mon: 0,
  montag: 0,
  monday: 0,
  di: 1,
  tue: 1,
  dienstag: 1,
  tuesday: 1,
  mi: 2,
  wed: 2,
  mittwoch: 2,
  wednesday: 2,
  do: 3,
  thu: 3,
  donnerstag: 3,
  thursday: 3,
  fr: 4,
  fri: 4,
  freitag: 4,
  friday: 4,
  sa: 5,
  sat: 5,
  samstag: 5,
  saturday: 5,
  so: 6,
  sun: 6,
  sonntag: 6,
  sunday: 6,
};

export function expandDayRange(dayExpr: string): number[] {
  const cleaned = dayExpr.trim().toLowerCase();
  if (!cleaned) return [];
  const rangeMatch = cleaned.match(/^([a-zäöü]+)\s*[–-]\s*([a-zäöü]+)$/);
  if (rangeMatch) {
    const start = DAY_TOKEN_TO_INDEX[rangeMatch[1]];
    const end = DAY_TOKEN_TO_INDEX[rangeMatch[2]];
    if (start === undefined || end === undefined) return [];
    const days: number[] = [];
    if (start <= end) {
      for (let d = start; d <= end; d++) days.push(d);
    } else {
      for (let d = start; d <= 6; d++) days.push(d);
      for (let d = 0; d <= end; d++) days.push(d);
    }
    return days;
  }
  const single = DAY_TOKEN_TO_INDEX[cleaned];
  return single !== undefined ? [single] : [];
}

export function parseTimeToMinutes(raw: string): number | null {
  const m = raw.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(am|pm))?$/i);
  if (!m) return null;
  let hours = Number(m[1]);
  const minutes = Number(m[2]);
  const meridiem = m[3]?.toLowerCase();
  if (minutes < 0 || minutes > 59) return null;
  if (meridiem) {
    if (hours < 1 || hours > 12) return null;
    if (meridiem === 'am') {
      hours = hours === 12 ? 0 : hours;
    } else {
      hours = hours === 12 ? 12 : hours + 12;
    }
  } else if (hours < 0 || hours > 24 || (hours === 24 && minutes > 0)) {
    return null;
  }
  return hours * 60 + minutes;
}

export function parseOpeningHoursSlots(text: string): ParsedHoursSlot[] {
  if (!text.trim()) return [];
  const segments = text
    .split(/[·;,\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const slots: ParsedHoursSlot[] = [];
  for (const seg of segments) {
    const match = seg.match(
      /^([A-Za-zÄÖÜäöü]+(?:\s*[–-]\s*[A-Za-zÄÖÜäöü]+)?)\s+(\d{1,2}:\d{2}(?:\s*(?:AM|PM))?)\s*[–-]\s*(\d{1,2}:\d{2}(?:\s*(?:AM|PM))?)(?:\s*Uhr)?$/i
    );
    if (!match) continue;
    const days = expandDayRange(match[1]);
    const startMin = parseTimeToMinutes(match[2]);
    const endMin = parseTimeToMinutes(match[3]);
    if (days.length === 0 || startMin === null || endMin === null || endMin <= startMin) {
      continue;
    }
    slots.push({ days, startMin, endMin, raw: seg });
  }
  return slots;
}

export function isIntervalFreeForDays(
  days: readonly number[],
  startMin: number,
  endMin: number,
  occupied: readonly ParsedHoursSlot[]
): boolean {
  if (days.length === 0 || endMin <= startMin) return false;
  for (const slot of occupied) {
    const sharesDay = days.some((d) => slot.days.includes(d));
    if (!sharesDay) continue;
    if (startMin < slot.endMin && endMin > slot.startMin) {
      return false;
    }
  }
  return true;
}

export function getAvailableEndTimes(
  dayRange: string,
  fromTime: string,
  occupied: readonly ParsedHoursSlot[]
): string[] {
  const days = expandDayRange(dayRange);
  const startMin = parseTimeToMinutes(fromTime);
  if (days.length === 0 || startMin === null) return [];
  const result: string[] = [];
  for (const candidate of TIME_SLOTS_30M) {
    const endMin = parseTimeToMinutes(candidate);
    if (endMin === null || endMin <= startMin) continue;
    if (isIntervalFreeForDays(days, startMin, endMin, occupied)) {
      result.push(candidate);
    }
  }
  return result;
}

export function getAvailableStartTimes(
  dayRange: string,
  occupied: readonly ParsedHoursSlot[]
): string[] {
  const days = expandDayRange(dayRange);
  if (days.length === 0) return [];
  const result: string[] = [];
  for (const candidate of TIME_SLOTS_30M) {
    if (getAvailableEndTimes(dayRange, candidate, occupied).length > 0) {
      result.push(candidate);
    }
  }
  return result;
}

export function canAppendOpeningHoursSlot(
  existingText: string,
  dayRange: string,
  fromTime: string,
  toTime: string
): { ok: boolean; reason?: 'invalid_range' | 'duplicate' | 'overlap' } {
  const days = expandDayRange(dayRange);
  const startMin = parseTimeToMinutes(fromTime);
  const endMin = parseTimeToMinutes(toTime);
  if (days.length === 0 || startMin === null || endMin === null || endMin <= startMin) {
    return { ok: false, reason: 'invalid_range' };
  }
  const occupied = parseOpeningHoursSlots(existingText);
  for (const slot of occupied) {
    const sameDays =
      slot.days.length === days.length && days.every((d) => slot.days.includes(d));
    if (sameDays && slot.startMin === startMin && slot.endMin === endMin) {
      return { ok: false, reason: 'duplicate' };
    }
    const sharesDay = days.some((d) => slot.days.includes(d));
    if (sharesDay && startMin < slot.endMin && endMin > slot.startMin) {
      return { ok: false, reason: 'overlap' };
    }
  }
  return { ok: true };
}
