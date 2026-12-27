// The four fixed prose templates. "Looks like the same passage with the
// numbers changed": the wording is fixed and the slot facts are generated.
//
// Syntax: {id} inserts a fact; {a:id} / {A:id} inserts "a"/"an" + the fact (capital at
// a sentence start) chosen from the fact's text. Paragraph tiers set the
// length: tier 0 ≈ 250 words (Easy), + tier 1 ≈ 300 (Normal), + tier 2 ≈ 350
// (Hard). Every paragraph has at least two askable facts, so 20 questions can
// be spread with at most 2 per paragraph. Question stems never contain a slot
// value, and each one names exactly one fact.

import type { Group, PlaceScope, SlotSpec, Template } from '../types';
import { toMin } from './groups';

const T = (id: string, from: string, to: string, q: string): SlotSpec => ({ id, g: 'time', min: toMin(from), max: toMin(to), step: 5, q });
const N = (id: string, g: Group, min: number, max: number, q: string, step?: number): SlotSpec => ({ id, g, min, max, step, q });
const S = (id: string, g: Group, q: string): SlotSpec => ({ id, g, q });
const P = (id: string, scope: PlaceScope, q: string): SlotSpec => ({ id, g: 'place', scope, q });

export const OPS: Template = {
  id: 'ops',
  title: 'Operations Centre: Daily Report',
  kind: 'รายงานประจำวันของศูนย์ปฏิบัติการบิน',
  slots: [
    S('day_main', 'day', 'On which day did the events in the report take place?'),
    T('t_open', '05:00', '05:40', 'At what time did the operations centre open?'),
    S('nm_mgr', 'name', 'Who was the duty manager?'),
    N('n_staff', 'countS', 8, 24, 'How many staff members attended the first briefing?'),
    S('flt1', 'flight', 'What was the flight number of the first departure?'),
    P('city1', 'any', 'Where was the first departure going?'),
    T('t_dep1', '06:00', '06:55', 'At what time did the first departure leave?'),
    N('pax1', 'countL', 140, 390, 'How many passengers were on the first departure?'),
    T('t_rain', '07:10', '08:20', 'At what time did heavy rain reach the airport?'),
    N('dur_rain', 'minutes', 15, 45, 'For how long did loading stop because of the rain?'),
    N('n_late', 'countS', 3, 14, 'How many flights left late because of the rain?'),
    S('col_tug', 'colour', 'What colour was the tug that broke down?'),
    S('gate_tug', 'gate', 'Near which gate did the tug break down?'),
    S('nm_eng', 'name', 'Who led the engineering team that repaired the tug?'),
    S('flt2', 'flight', 'What was the number of the flight that was full in the afternoon?'),
    P('city2', 'any', 'Where was the full afternoon flight going?'),
    N('fuel2', 'moneyL', 120_000, 480_000, 'How much did the fuel for the full afternoon flight cost?', 1_000),
    N('pct_fuel', 'percent', 4, 19, 'By how much was that fuel bill higher than the month before?'),
    S('nm_purser', 'name', 'Who was the purser on the full afternoon flight?'),
    N('n_crew', 'countS', 6, 16, 'How many cabin crew worked on the full afternoon flight?'),
    N('dur_flt2', 'minutes', 55, 95, 'How long did the full afternoon flight take from gate to gate?'),
    T('t_med', '14:10', '15:20', 'At what time did a passenger feel unwell?'),
    S('seat_med', 'seat', 'In which seat was the passenger who felt unwell?'),
    T('t_peak', '16:00', '17:30', 'At what time was the terminal at its busiest?'),
    N('pax_peak', 'countL', 600, 990, 'How many people did security screen in the busiest hour?'),
    N('dur_wait', 'minutes', 10, 35, 'What was the average wait at the security checkpoint?'),
    N('pct_ontime', 'percent', 71, 96, 'What share of departures left on time?'),
    N('n_bags', 'countS', 4, 19, 'How many missing bags did staff trace?'),
    S('day_bags', 'day', 'By which day were all the missing bags back with their owners?'),
    S('nm_trainer', 'name', 'Who checked the cadets in the training building?'),
    N('n_cadets', 'countS', 4, 12, 'How many cadets were checked on engine failure drills?'),
    N('dur_sim', 'minutes', 45, 90, 'How long did each simulator session last?'),
    N('meal_price', 'moneyS', 120, 480, 'How much will each meal cost under the new catering contract?', 5),
    N('pct_cater', 'percent', 3, 15, 'How much will the new catering contract save on the old price?'),
    P('city_cater', 'dom', 'Where is the new catering supplier based?'),
    T('t_birds', '18:10', '18:50', 'At what time did wildlife staff clear birds from the runway?'),
    S('col_van', 'colour', "What colour was the wildlife team's van?"),
    N('n_birds', 'countS', 12, 40, 'How many birds were cleared from the runway?'),
    S('flt4', 'flight', 'What was the flight number of the last departure?'),
    P('city4', 'any', 'Where was the last departure going?'),
    T('t_last', '21:30', '23:40', 'At what time did the last departure push back?'),
    N('n_night', 'countS', 4, 12, 'How many staff were on duty for the night shift?'),
  ],
  paras: [
    {
      tier: 0,
      text: 'On {day_main}, the operations centre in Bangkok opened at {t_open}. The duty manager, {nm_mgr}, held a short briefing with {n_staff} staff members before the first departure of the day.',
    },
    {
      tier: 0,
      text: 'Flight {flt1} to {city1} was the first to leave, at {t_dep1}, with {pax1} passengers on board. The captain reported calm winds and a smooth climb over the gulf.',
    },
    {
      tier: 0,
      text: 'At {t_rain}, heavy rain moved across the airport. Loading stopped for {dur_rain}, and {n_late} flights left late, most of them bound for cities in the north.',
    },
    {
      tier: 0,
      text: '{A:col_tug} tug broke down near Gate {gate_tug}. The engineering team, led by {nm_eng}, replaced a fuel pump and had the tug working again within the hour.',
    },
    {
      tier: 0,
      text: 'In the afternoon, flight {flt2} to {city2} was completely full. The fuel bill for that trip came to {fuel2}, which was {pct_fuel} higher than the month before.',
    },
    {
      tier: 0,
      text: 'The purser on that flight, {nm_purser}, led a team of {n_crew} cabin crew. They served a hot meal and drinks, and the trip took {dur_flt2} from gate to gate.',
    },
    {
      tier: 0,
      text: 'At {t_med}, a passenger in seat {seat_med} felt unwell. A nurse who was travelling on the same flight helped, and the aircraft still landed on time.',
    },
    {
      tier: 0,
      text: 'By {t_peak}, the terminal was at its busiest. Security screened {pax_peak} people in one hour, and the average wait at the checkpoint was {dur_wait}.',
    },
    {
      tier: 0,
      text: 'The evening report showed that {pct_ontime} of departures left on time. Staff also traced {n_bags} missing bags, and every one was back with its owner by {day_bags}.',
    },
    {
      tier: 1,
      text: 'In the training building, {nm_trainer} checked {n_cadets} cadets on engine failure drills. Each simulator session lasted {dur_sim} and ended with a short debrief.',
    },
    {
      tier: 1,
      text: 'The catering contract was renewed at {meal_price} per meal, a saving of {pct_cater} on the old price. The new supplier is based in {city_cater}.',
    },
    {
      tier: 2,
      text: 'At {t_birds}, wildlife staff drove {a:col_van} van with loud speakers along the runway and cleared {n_birds} birds. No flights had to wait.',
    },
    {
      tier: 2,
      text: 'The last departure, flight {flt4} to {city4}, pushed back at {t_last}. The night shift then took over the centre with {n_night} staff on duty until morning.',
    },
  ],
};

export const NEWS: Template = {
  id: 'news',
  title: 'Regional Airport Opens New Terminal',
  kind: 'ข่าวสนามบิน',
  slots: [
    P('city_air', 'dom', 'Which airport opened a new terminal?'),
    S('day_open', 'day', 'On which day did the new terminal open?'),
    N('n_months', 'countS', 14, 36, 'How many months did the terminal take to build?'),
    N('cost_proj', 'moneyM', 1_200, 4_800, 'How much did the new terminal cost?', 50),
    T('t_ribbon', '09:00', '10:30', 'At what time was the ribbon cut?'),
    S('nm_dir', 'name', 'Who is the airport director?'),
    N('n_guests', 'countL', 150, 480, 'About how many guests watched the opening ceremony?'),
    N('n_gates', 'countS', 6, 18, 'How many boarding gates does the new terminal have?'),
    N('n_counters', 'countS', 20, 48, 'How many check-in counters does the new terminal have?'),
    S('col_sign', 'colour', 'What colour are the signs that mark the gates?'),
    N('pax_day', 'countL', 1_200, 4_800, 'About how many passengers a day do officials expect?', 10),
    N('pct_growth', 'percent', 8, 35, 'How much higher than last year is the expected traffic?'),
    P('city_route', 'intl', 'To which city are most of the new travellers expected to fly?'),
    S('flt_first', 'flight', 'What was the number of the first flight from the new terminal?'),
    T('t_first', '11:00', '12:30', 'At what time did the first flight leave the new terminal?'),
    P('city_first', 'any', 'Where was the first flight from the new terminal going?'),
    N('n_parking', 'countL', 600, 2_400, 'How many spaces will the new car park have?', 10),
    N('fee_park', 'moneyS', 80, 350, 'How much will parking cost per day?', 10),
    N('dur_free', 'minutes', 15, 30, 'How long can drivers who are collecting passengers park for free?'),
    N('dur_bus', 'minutes', 10, 30, 'How often will the shuttle bus run?'),
    N('fee_bus', 'moneyS', 30, 120, 'How much does a single shuttle bus ticket cost?', 5),
    N('dur_trip', 'minutes', 35, 60, 'About how long does the shuttle bus trip take?'),
    N('n_panels', 'countL', 1_200, 4_800, 'How many solar panels cover the terminal roof?', 10),
    N('pct_solar', 'percent', 20, 45, "What share of the building's power comes from the solar panels?"),
    T('t_shops', '05:00', '06:30', 'At what time will the food shops open each day?'),
    S('day_market', 'day', 'On which day will the craft market be held?'),
    S('day_drill', 'day', 'On which day were the safety drills held?'),
    N('n_fire', 'countS', 3, 9, 'How many fire crews took part in the drill?'),
    N('sec_resp', 'seconds', 60, 180, 'How quickly did the first fire crew reach the aircraft?'),
    N('n_new_staff', 'countL', 110, 380, 'How many new staff did the airport hire?'),
    N('n_guides', 'countS', 5, 20, 'How many of the new staff are language guides?'),
    N('n_weeks', 'countS', 2, 8, 'How many weeks did training for the new team last?'),
    N('km_radar', 'km', 150, 450, 'How far away can the new weather radar see storms?', 10),
    P('city_radar', 'intl', 'Where did the engineers who installed the radar come from?'),
    N('n_nights', 'countS', 3, 12, 'Over how many nights was the radar installed?'),
    N('year_phase2', 'year', 2028, 2035, 'In which year is the second phase planned?'),
    N('n_gates2', 'countS', 4, 12, 'How many more gates will the second phase add?'),
    N('cost_phase2', 'moneyM', 600, 2_400, 'How much is the second phase expected to cost?', 50),
  ],
  paras: [
    {
      tier: 0,
      text: '{city_air} Airport opened its new domestic terminal on {day_open}. The project took {n_months} months to build and cost {cost_proj}, slightly less than the original budget.',
    },
    {
      tier: 0,
      text: 'The ribbon was cut at {t_ribbon} by the airport director, {nm_dir}. About {n_guests} guests watched the ceremony, including pilots, cabin crew and children from local schools.',
    },
    {
      tier: 0,
      text: 'The terminal has {n_gates} boarding gates and {n_counters} check-in counters. Every gate is marked with {a:col_sign} sign, so passengers can find their way quickly.',
    },
    {
      tier: 0,
      text: 'Officials expect about {pax_day} passengers a day, {pct_growth} more than last year. Most of the new travellers are expected to fly to {city_route}, where a new hotel zone has opened.',
    },
    {
      tier: 0,
      text: 'The first flight from the new terminal, {flt_first}, left at {t_first} for {city_first}. Every passenger on board received a small gift bag with the new airport logo.',
    },
    {
      tier: 0,
      text: 'A new car park with {n_parking} spaces opens next month. Parking will cost {fee_park} a day, and the first {dur_free} will be free for drivers who are collecting passengers.',
    },
    {
      tier: 0,
      text: 'A shuttle bus will link the terminal with the city centre every {dur_bus}. A single ticket costs {fee_bus}, and the trip takes about {dur_trip}, depending on traffic.',
    },
    {
      tier: 0,
      text: "The terminal roof is covered with {n_panels} solar panels. They supply about {pct_solar} of the building's power, and the rest comes from the regional grid.",
    },
    {
      tier: 0,
      text: 'Food shops in the departure hall will open daily at {t_shops}. On {day_market}, a craft market will also sell handmade goods from villages near the airport.',
    },
    {
      tier: 1,
      text: 'Safety drills were held on {day_drill}, when {n_fire} fire crews practised putting out a cabin fire on an old aircraft. The first crew reached it in {sec_resp}.',
    },
    {
      tier: 1,
      text: 'The airport also hired {n_new_staff} new staff, including {n_guides} guides who speak Chinese, Japanese or Korean. Training for the new team lasted {n_weeks} weeks.',
    },
    {
      tier: 2,
      text: 'Weather radar on the new control tower can see storms up to {km_radar} away. Engineers from {city_radar} installed it over {n_nights} nights of work.',
    },
    {
      tier: 2,
      text: 'A second phase, planned for {year_phase2}, will add {n_gates2} more gates. It is expected to cost {cost_phase2} and will be paid for by the regional government.',
    },
  ],
};

export const NOTICE: Template = {
  id: 'notice',
  title: 'Notice to All Staff: Changes from Next Week',
  kind: 'ประกาศของสายการบินถึงพนักงาน',
  slots: [
    S('day_start', 'day', 'On which day do the new rules begin?'),
    N('n_reps', 'countS', 5, 19, 'How many staff representatives agreed the changes?'),
    S('nm_chair', 'name', 'Who chaired the meeting about the new rules?'),
    N('n_hours', 'countS', 8, 12, 'Above what flight length, in hours, does the new rest rule apply?'),
    N('n_rest', 'countS', 13, 18, 'For at least how many hours must crew rest after a long flight?'),
    T('t_rest', '04:30', '05:30', 'At what time will the crew centre rest rooms open?'),
    S('col_jacket', 'colour', "What colour is the pilots' new jacket?"),
    S('col_scarf', 'colour', "What colour is the cabin crew's new scarf?"),
    N('n_shirts', 'countS', 3, 6, 'How many free shirts may each staff member order?'),
    N('price_shirt', 'moneyS', 250, 890, 'How much does each extra shirt cost?', 10),
    T('t_order', '15:00', '17:30', 'Extra shirts must be ordered before what time?'),
    S('day_order', 'day', 'On which day is the deadline for ordering extra shirts?'),
    S('bldg', 'gate', 'In which building will the staff canteen be?'),
    T('t_canteen', '10:30', '11:30', 'At what time will the staff canteen open?'),
    N('price_lunch', 'moneyS', 45, 120, 'How much will a set lunch cost?', 5),
    T('t_sec_open', '07:00', '08:30', 'At what time does the security office open?'),
    T('t_sec_close', '16:00', '19:00', 'At what time does the security office close?'),
    N('price_permit', 'moneyS', 600, 2_400, 'How much does a parking permit cost for the year?', 50),
    S('day_health', 'day', 'On which day will the health check be held?'),
    N('age_check', 'age', 35, 55, 'Crew over what age must attend the health check?', 5),
    N('n_health', 'countL', 120, 480, 'About how many staff are expected at the health check?'),
    { ...N('pct_punct', 'percent', 78, 95, 'What was punctuality last quarter?'), gt: 'pct_prev' },
    N('pct_prev', 'percent', 65, 90, 'What was punctuality in the quarter before last?'),
    P('city_best', 'any', "Which city's ground team had the best result?"),
    S('nm_hr', 'name', 'To whom should questions about the new rules be sent?'),
    S('day_q', 'day', 'Before which day should questions about the new rules be sent?'),
    N('n_types', 'countS', 3, 9, 'For how many aircraft types does the tablet hold manuals?'),
    N('kg_manuals', 'kg', 8, 20, 'About how much does each old paper manual weigh?'),
    S('day_party', 'day', 'On which day is the staff party?'),
    P('city_party', 'dom', 'In which city is the staff party?'),
    N('price_party', 'moneyS', 300, 900, 'How much does a ticket for the staff party cost?', 50),
    T('t_party', '18:00', '19:30', 'At what time will buses leave for the staff party?'),
    N('n_bikes', 'countS', 10, 40, 'How many new bicycle racks can staff use?'),
    S('bldg2', 'gate', 'Next to which building are the new bicycle racks?'),
    N('pct_bike', 'percent', 20, 60, 'What share of the cost of a new helmet will the company pay?', 5),
    N('n_new_pilots', 'countS', 6, 30, 'How many new pilots joined this month?'),
    S('day_newpilot', 'day', "On which day is the new pilots' first training flight?"),
    S('nm_chief', 'name', 'Who is the chief pilot?'),
  ],
  paras: [
    {
      tier: 0,
      text: 'From {day_start} next week, the company will introduce new rules for crew rest and rostering. The changes were agreed with {n_reps} staff representatives at a meeting chaired by {nm_chair}.',
    },
    {
      tier: 0,
      text: 'Crew on flights longer than {n_hours} hours will rest for at least {n_rest} hours before their next duty. The rest rooms at the crew centre will now open at {t_rest}.',
    },
    {
      tier: 0,
      text: 'A new uniform will be introduced in stages. Pilots will receive {a:col_jacket} jacket first, and cabin crew will then get {a:col_scarf} scarf with the company logo.',
    },
    {
      tier: 0,
      text: 'Each staff member may order {n_shirts} shirts free of charge. Extra shirts cost {price_shirt} each and must be ordered before {t_order} on {day_order}.',
    },
    {
      tier: 0,
      text: 'The staff canteen will move to the second floor of Building {bldg}. It will open at {t_canteen}, and a set lunch will cost {price_lunch} for all staff.',
    },
    {
      tier: 0,
      text: 'Parking permits are renewed at the security office, which is open from {t_sec_open} to {t_sec_close}. A new permit costs {price_permit} for the whole year.',
    },
    {
      tier: 0,
      text: 'A health check will be held on {day_health} for all crew over the age of {age_check}. About {n_health} staff are expected to attend during the day.',
    },
    {
      tier: 0,
      text: 'Punctuality last quarter was {pct_punct}, up from {pct_prev} the quarter before. Managers thanked the ground team in {city_best} for the best result in the network.',
    },
    {
      tier: 0,
      text: 'Questions about the new rules should be sent to {nm_hr} in the human resources office before {day_q}. Late questions will be answered at the next staff meeting.',
    },
    {
      tier: 1,
      text: 'Every pilot will receive a tablet with the manuals for all {n_types} aircraft types. The old paper manuals, which weigh about {kg_manuals} each, will be recycled.',
    },
    {
      tier: 1,
      text: 'The annual staff party will take place on {day_party} at a hotel in {city_party}. Tickets cost {price_party}, and buses will leave the head office at {t_party}.',
    },
    {
      tier: 2,
      text: 'Staff who cycle to work can now use {n_bikes} new bicycle racks next to Building {bldg2}. The company will also pay {pct_bike} of the cost of a new helmet.',
    },
    {
      tier: 2,
      text: 'Finally, the company welcomed {n_new_pilots} new pilots this month. Their first training flight will take place on {day_newpilot} with the chief pilot, {nm_chief}.',
    },
  ],
};

export const TRIP: Template = {
  id: 'trip',
  title: 'Itinerary: Cadet Study Tour',
  kind: 'กำหนดการเดินทาง',
  slots: [
    N('n_group', 'countS', 12, 30, 'How many cadets are going on the study tour?'),
    S('day_depart', 'day', 'On which day does the study tour begin?'),
    S('nm_leader', 'name', 'Who is the tour leader?'),
    T('t_meet', '05:00', '05:55', 'At what time will the group meet at the check-in area?'),
    S('flt_out', 'flight', 'What is the number of the outbound flight?'),
    T('t_out', '07:00', '08:00', 'At what time does the outbound flight leave?'),
    P('city_trip', 'intl', 'In which city does the study tour take place?'),
    T('t_land', '12:00', '14:30', 'At what time does the outbound flight land?'),
    S('col_coach', 'colour', 'What colour is the coach that meets the group?'),
    N('km_hotel', 'km', 15, 60, 'How far is the hotel from the airport?'),
    N('price_room', 'moneyS', 1_200, 3_600, 'How much does a hotel room cost per night?', 50),
    T('t_breakfast', '06:00', '07:00', 'From what time is breakfast served at the hotel?'),
    N('n_engineers', 'countL', 120, 480, 'How many engineers build wings at the aircraft factory?'),
    N('dur_factory', 'minutes', 60, 120, 'How long does the factory visit last?'),
    T('t_lunch', '15:00', '15:45', 'At what time is lunch on the factory day?'),
    N('budget', 'moneyS', 400, 1_500, "What is each cadet's daily budget?", 50),
    S('day_receipts', 'day', 'On which day must receipts be handed to the tour leader?'),
    N('n_sims', 'countS', 3, 12, 'How many simulators does the flight school have?'),
    S('col_prize', 'colour', 'What colour is the cap for the best landing?'),
    N('price_museum', 'moneyS', 120, 480, 'How much does museum entry cost?', 10),
    S('nm_guide', 'name', 'Who is the museum guide?'),
    N('n_years', 'countS', 4, 25, 'How many years has the guide worked at the museum?'),
    N('temp_top', 'temp', 24, 36, 'What is the usual top temperature at this time of year?'),
    N('n_rain', 'countS', 2, 9, 'On how many days a month is rain expected?'),
    S('flt_back', 'flight', 'What is the number of the return flight?'),
    S('day_back', 'day', 'On which day does the return flight leave?'),
    T('t_back', '19:00', '21:00', 'At what time does the return flight leave?'),
    N('kg_bag', 'kg', 15, 30, 'What is the weight limit for each checked bag?'),
    S('nm_assist', 'name', 'Who is the assistant leader?'),
    N('room_assist', 'room', 201, 899, 'In which room is the assistant leader staying?'),
    S('day_free', 'day', 'On which day is the free evening?'),
    N('km_market', 'km', 2, 9, 'How far is the night market from the hotel?'),
    T('t_curfew', '22:00', '23:30', 'By what time must cadets be back on the free evening?'),
    N('price_ins', 'moneyS', 350, 1_200, 'How much does travel insurance cost per person?', 10),
    N('cover', 'moneyL', 200_000, 900_000, 'Up to what amount does the insurance cover medical bills?', 10_000),
    P('city_ins', 'any', 'Where does the insurance company have an office?'),
    N('n_words', 'countL', 300, 900, 'About how many words should each report be?', 50),
    N('n_days_report', 'countS', 5, 14, 'How many days after the return are reports due?'),
    S('nm_marker', 'name', 'Who will mark the reports?'),
  ],
  paras: [
    {
      tier: 0,
      text: 'The study tour for {n_group} cadets begins on {day_depart}. The group will meet the tour leader, {nm_leader}, at the check-in area at {t_meet}.',
    },
    {
      tier: 0,
      text: 'Flight {flt_out} leaves at {t_out} and lands in {city_trip} at {t_land}, local time. {A:col_coach} coach will be waiting outside the arrivals hall.',
    },
    {
      tier: 0,
      text: 'The hotel is {km_hotel} from the airport. Each room costs {price_room} a night, and breakfast is served from {t_breakfast} in the ground-floor restaurant.',
    },
    {
      tier: 0,
      text: 'On the second day, the group will visit an aircraft factory, where {n_engineers} engineers build wings for new jets. The visit lasts {dur_factory}, and a late lunch is at {t_lunch}.',
    },
    {
      tier: 0,
      text: 'Each cadet has a daily budget of {budget} for meals and local transport. All receipts must be kept and handed to the tour leader on {day_receipts}.',
    },
    {
      tier: 0,
      text: 'On the third day, the group will spend the morning at a flight school with {n_sims} simulators. Each cadet will fly a short circuit, and the best landing wins {a:col_prize} cap.',
    },
    {
      tier: 0,
      text: 'A museum visit is planned for the afternoon. Entry costs {price_museum}, and the guide, {nm_guide}, has worked at the museum for {n_years} years.',
    },
    {
      tier: 0,
      text: 'The weather at this time of year is usually dry, with a top temperature of about {temp_top}. Rain is expected on only {n_rain} days a month.',
    },
    {
      tier: 0,
      text: 'The return flight, {flt_back}, leaves on {day_back} at {t_back}. Each cadet may check in one bag of up to {kg_bag}, plus a small cabin bag.',
    },
    {
      tier: 1,
      text: 'Cadets must carry their passports at all times. A copy of each passport will be kept by the assistant leader, {nm_assist}, who is staying in room {room_assist}.',
    },
    {
      tier: 1,
      text: 'A free evening is planned for {day_free}. Cadets may visit the night market, which is {km_market} from the hotel, but they must be back by {t_curfew}.',
    },
    {
      tier: 2,
      text: 'Travel insurance costs {price_ins} per person and covers medical bills of up to {cover}. The insurance company has an office in {city_ins}.',
    },
    {
      tier: 2,
      text: 'After the tour, each cadet will write a report of about {n_words} words. Reports are due {n_days_report} days after the return and will be marked by {nm_marker}.',
    },
  ],
};

export const TEMPLATES: Template[] = [OPS, NEWS, NOTICE, TRIP];
