import type { Lead } from '../types.js';

type SeedRow = [
  name: string,
  company: string,
  email: string,
  phone: string,
  secondaryPhone: string,
  website: string,
  source: string,
  exportMethod: 'api' | 'manual',
  product: string,
  city: string,
  state: string,
  country: string,
  classification: 'business' | 'individual' | 'unclassified',
  emailStatus: 'valid' | 'invalid' | 'suspect' | 'unchecked',
  emailed: boolean,
  coldCallStatus: 'not_called' | 'called' | 'interested' | 'no_answer',
  notes: string,
];

const RAW: SeedRow[] = [
  ['Michael Carter', 'Lumen Lighting Plus', 'info@lumenlightingplus.com', '+1 713-555-0142', '+1 713-555-0149', 'lumenlightingplus.com', 'Google Maps', 'manual', 'Singing Bowls', 'Houston', 'TX', 'United States', 'business', 'valid', true, 'interested', 'Showroom manager requested wholesale PDF catalog.'],
  ['Sarah Williams', 'Visual Home Decor', 'support@visualhomedecor.com', '+1 713-555-0187', '+1 713-555-0188', 'visualhomedecor.com', 'Google Maps', 'manual', 'Home Decor', 'Houston', 'TX', 'United States', 'business', 'valid', true, 'called', 'Found via Houston TX Google Maps showroom search; contact page listed support@.'],
  ['David Thompson', 'Houston Wellness Store', 'hello@houstonwellnessstore.com', '+1 832-555-0110', '', 'houstonwellnessstore.com', 'Google Search', 'api', 'Singing Bowls', 'Houston', 'TX', 'United States', 'business', 'valid', false, 'not_called', 'Sells meditation & sound healing accessories.'],
  ['Priya Sharma', 'Texas Aromas & Decor', 'priya@texasaromasdecor.com', '+1 832-555-0199', '', 'texasaromasdecor.com', 'LinkedIn', 'manual', 'Singing Bowls', 'Houston', 'TX', 'United States', 'business', 'unchecked', false, 'not_called', 'Connected on LinkedIn; buyer profile verified.'],
  ['James Miller', 'Lone Star Imports', 'james@lonestarimports.com', '+1 214-555-0103', '+1 214-555-0109', 'lonestarimports.com', 'ImportYeti', 'api', 'Home Decor', 'Dallas', 'TX', 'United States', 'business', 'valid', false, 'not_called', '5,000+ US import shipments recorded; active India/Asia sourcing.'],
  ['Emily Davis', 'Dallas Home Collective', 'emily@dallashomecollective.com', '+1 214-555-0164', '', 'dallashomecollective.com', 'Google Maps', 'api', 'Home Decor', 'Dallas', 'TX', 'United States', 'business', 'valid', true, 'called', 'Multi-store Texas showroom group.'],
  ['Robert Brown', 'Big D Wholesale', 'sales@bigdwholesale.com', '+1 972-555-0121', '', 'bigdwholesale.com', 'ThomasNet', 'manual', 'Home Decor', 'Dallas', 'TX', 'United States', 'business', 'unchecked', false, 'not_called', 'Listed as home furnishing wholesale distributor.'],
  ['Ava Martinez', 'Austin Sound Healing', 'ava@austinsoundhealing.com', '+1 512-555-0178', '', 'austinsoundhealing.com', 'Google Search', 'api', 'Singing Bowls', 'Austin', 'TX', 'United States', 'individual', 'valid', false, 'not_called', 'Solo sound healing practitioner; small order profile.'],
  ['Linda Nguyen', 'Capital Decor Studio', 'linda@capitaldecorstudio.com', '+1 512-555-0135', '', 'capitaldecorstudio.com', 'LinkedIn', 'manual', 'Home Decor', 'Austin', 'TX', 'United States', 'business', 'valid', false, 'not_called', 'Senior Buyer at interior decor retail studio.'],
  ['Chris Anderson', 'Hill Country Retail', 'chris@hillcountryretail.com', '+1 830-555-0156', '', 'hillcountryretail.com', 'Google Maps', 'api', 'Singing Bowls', 'Austin', 'TX', 'United States', 'business', 'suspect', false, 'no_answer', 'Left voicemail on primary showroom number.'],
  ['Sophia Clark', 'Pacific Home Imports', 'sophia@pacifichomeimports.com', '+1 415-555-0181', '+1 415-555-0185', 'pacifichomeimports.com', 'ImportYeti', 'api', 'Home Decor', 'San Francisco', 'CA', 'United States', 'business', 'valid', true, 'interested', 'Imports brass & artisan decor quarterly.'],
  ['Daniel Lee', 'Bay Area Wellness', 'daniel@bayareawellness.com', '+1 415-555-0129', '', 'bayareawellness.com', 'Google Maps', 'api', 'Singing Bowls', 'San Francisco', 'CA', 'United States', 'business', 'valid', false, 'not_called', ''],
  ['Olivia Rodriguez', 'Golden Gate Decor', 'olivia@goldengatedecor.com', '+1 510-555-0107', '', 'goldengatedecor.com', 'LinkedIn', 'manual', 'Home Decor', 'San Francisco', 'CA', 'United States', 'business', 'unchecked', false, 'not_called', ''],
  ['Ethan Walker', 'SF Sound & Spirit', 'ethan@gmail.com', '+1 415-555-0193', '', '', 'Google Search', 'api', 'Singing Bowls', 'San Francisco', 'CA', 'United States', 'individual', 'valid', false, 'not_called', 'Personal Gmail contact; low B2B priority.'],
  ['Isabella Young', 'SoCal Home Furnishings', 'isabella@socalhomefurnishings.com', '+1 213-555-0148', '', 'socalhomefurnishings.com', 'Trade Shows', 'manual', 'Home Decor', 'Los Angeles', 'CA', 'United States', 'business', 'valid', false, 'not_called', 'Exhibitor directory listing from LA Home & Gift Show.'],
  ['Noah Harris', 'LA Wellness Collective', 'noah@lawellnesscollective.com', '+1 310-555-0166', '', 'lawellnesscollective.com', 'Google Maps', 'api', 'Singing Bowls', 'Los Angeles', 'CA', 'United States', 'business', 'valid', true, 'called', ''],
  ['Mia Thompson', 'Westside Decor Mart', 'mia@westsidedecormart.com', '+1 310-555-0118', '', 'westsidedecormart.com', 'US Business Directories', 'manual', 'Home Decor', 'Los Angeles', 'CA', 'United States', 'business', 'suspect', false, 'not_called', 'Found via US Yellow Pages / Chamber directory.'],
  ['Lucas Martin', 'Angel City Imports', 'lucas@angelcityimports.com', '+1 323-555-0154', '', 'angelcityimports.com', 'ImportYeti', 'api', 'Home Decor', 'Los Angeles', 'CA', 'United States', 'business', 'unchecked', false, 'not_called', ''],
  ['Grace Kim', 'Windy City Decor', 'grace@windycitydecor.com', '+1 312-555-0172', '', 'windycitydecor.com', 'Google Maps', 'api', 'Home Decor', 'Chicago', 'IL', 'United States', 'business', 'valid', false, 'not_called', ''],
  ['Henry Moore', 'Chicago Sound Therapy', 'henry@chicagosoundtherapy.com', '+1 312-555-0101', '', 'chicagosoundtherapy.com', 'LinkedIn', 'manual', 'Singing Bowls', 'Chicago', 'IL', 'United States', 'business', 'valid', false, 'not_called', ''],
  ['Chloe Taylor', 'Midwest Home Supply', 'chloe@midwesthomesupply.com', '+1 773-555-0188', '', 'midwesthomesupply.com', 'ThomasNet', 'manual', 'Home Decor', 'Chicago', 'IL', 'United States', 'business', 'unchecked', false, 'not_called', ''],
  ['Alexander Reed', 'Lakeview Retail Group', 'alex@lakeviewretailgroup.com', '+1 773-555-0130', '', 'lakeviewretailgroup.com', 'Google Search', 'api', 'Singing Bowls', 'Chicago', 'IL', 'United States', 'business', 'valid', true, 'called', ''],
  ['Zoe Morgan', 'Empire State Decor', 'zoe@empirstatedecor.invalid', '+1 212-555-0126', '', 'empirstatedecor.com', 'Google Maps', 'api', 'Home Decor', 'New York', 'NY', 'United States', 'business', 'invalid', false, 'not_called', 'Bounced domain — flagged for cleanup.'],
  ['Benjamin Hall', 'NYC Wellness Boutique', 'ben@nycwellnessboutique.com', '+1 212-555-0197', '', 'nycwellnessboutique.com', 'LinkedIn', 'manual', 'Singing Bowls', 'New York', 'NY', 'United States', 'business', 'valid', false, 'not_called', ''],
  ['Avery Scott', 'Manhattan Home Goods', 'avery@manhattanhomegoods.com', '+1 646-555-0159', '', 'manhattanhomegoods.com', 'Company Websites', 'api', 'Lamps', 'New York', 'NY', 'United States', 'business', 'valid', false, 'not_called', ''],
  ['Jacob Allen', 'Brooklyn Sound Studio', 'jacob@yahoo.com', '+1 718-555-0133', '', '', 'Google Maps', 'manual', 'Singing Bowls', 'New York', 'NY', 'United States', 'individual', 'valid', false, 'not_called', ''],
  ['Ella Wright', 'Sunshine State Decor', 'ella@sunshinestatedecor.com', '+1 305-555-0112', '', 'sunshinestatedecor.com', 'Business Directories', 'api', 'Home Decor', 'Miami', 'FL', 'United States', 'business', 'unchecked', false, 'not_called', ''],
  ['William Green', 'Miami Wellness Hub', 'william@miamiwellnesshub.com', '+1 305-555-0174', '', 'miamiwellnesshub.com', 'Google Maps', 'api', 'Singing Bowls', 'Miami', 'FL', 'United States', 'business', 'valid', false, 'not_called', ''],
  ['Oliver Bennett', 'Thames Artisan Decor', 'buying@thamesartisandecor.co.uk', '+44 20 7946 0182', '', 'thamesartisandecor.co.uk', 'LinkedIn', 'manual', 'Singing Bowls', 'London', 'ENG', 'United Kingdom', 'business', 'valid', false, 'not_called', 'UK boutique buyer targeting handmade Indian crafts.'],
  ['Tariq Al Mansoor', 'Oasis Home Furnishings LLC', 'procurement@oasishomeuae.ae', '+971 4 555 0194', '', 'oasishomeuae.ae', 'Trade Shows', 'manual', 'Home Decor', 'Dubai', 'DXB', 'United Arab Emirates', 'business', 'valid', false, 'not_called', 'Met exhibitor list at Dubai Index Fair.'],
  ['Hannah Weber', 'Bavaria Klang & Raum GmbH', 'einkauf@bavariaklang.de', '+49 89 5550 1420', '', 'bavariaklang.de', 'Google Search', 'api', 'Singing Bowls', 'Munich', 'BY', 'Germany', 'business', 'unchecked', false, 'not_called', 'Wellness & sound therapy distributor in Bavaria.'],
  ['Scarlett Baker', 'South Beach Imports', 'scarlett@southbeachimports.com', '+1 786-555-0161', '', 'southbeachimports.com', 'ImportYeti', 'api', 'Home Decor', 'Miami', 'FL', 'United States', 'business', 'valid', false, 'not_called', ''],
];

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

export const seedLeads: Lead[] = RAW.map((r, i): Lead => ({
  id: `lead_${String(i + 1).padStart(3, '0')}`,
  name: r[0],
  company: r[1],
  email: r[2],
  phone: r[3],
  secondaryPhone: r[4],
  website: r[5],
  source: r[6],
  exportMethod: r[7],
  product: r[8],
  city: r[9],
  state: r[10],
  country: r[11],
  classification: r[12],
  classificationConfidence: r[12] === 'business' ? 0.94 : 0.87,
  classificationReason:
    r[12] === 'business'
      ? 'Company / showroom domain with B2B import, wholesale, or retail signals.'
      : 'Personal email provider or solo practitioner profile.',
  emailStatus: r[13],
  emailCheckedAt: r[13] === 'unchecked' ? null : isoDaysAgo(i % 9),
  emailed: r[14],
  coldCallStatus: r[15],
  notes: r[16],
  dateAdded: isoDaysAgo(30 - (i % 30)),
}));
