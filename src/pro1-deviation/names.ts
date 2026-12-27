// Name pools: Swedish, Thai (romanised, RTGS-style) and English. Plain ASCII
// letters only, so every character on screen is one the error rules cover
// (no å/ä/ö, which would add a second kind of look-alike). Each person takes
// a surname and a first name from the same pool.

export type Culture = 'sv' | 'th' | 'en';

export const CULTURES: Culture[] = ['sv', 'th', 'en'];

export const SURNAMES: Record<Culture, string[]> = {
  sv: [
    'Lindqvist', 'Andersson', 'Johansson', 'Karlsson', 'Nilsson', 'Eriksson', 'Larsson', 'Olsson', 'Persson', 'Svensson',
    'Gustafsson', 'Pettersson', 'Jonsson', 'Jansson', 'Hansson', 'Bengtsson', 'Jakobsson', 'Magnusson', 'Lindberg', 'Lindgren',
    'Axelsson', 'Berglund', 'Lundberg', 'Lundgren', 'Mattsson', 'Berg', 'Fredriksson', 'Sandberg', 'Henriksson', 'Forsberg',
    'Wallin', 'Danielsson', 'Lundin', 'Holm', 'Gunnarsson', 'Samuelsson', 'Fransson', 'Lindholm', 'Nyberg', 'Holmberg',
    'Arvidsson', 'Isaksson', 'Nordin', 'Lundqvist', 'Bergqvist', 'Blomqvist', 'Hedlund', 'Dahlberg', 'Sundberg', 'Ekstrand',
    'Westberg', 'Lindahl', 'Nordqvist', 'Bergman', 'Sundqvist', 'Hellberg', 'Ekman', 'Nyman', 'Strand', 'Lindell',
    'Wahlberg', 'Hedberg', 'Ahlgren', 'Ljung', 'Ekberg', 'Granberg', 'Viklund', 'Edlund', 'Falk', 'Sjoblad',
  ],
  th: [
    'Srisawat', 'Chaiyaporn', 'Saetang', 'Wongsuwan', 'Thongchai', 'Somboon', 'Kongsiri', 'Rattanakul', 'Boonmee', 'Suksawat',
    'Charoenkul', 'Jitpanya', 'Kaewkla', 'Phromsri', 'Sangthong', 'Thammasat', 'Intharakul', 'Siriwat', 'Wongsakul', 'Kittikun',
    'Pongpanich', 'Sukprasert', 'Rungruang', 'Chaisiri', 'Thongdee', 'Panyasiri', 'Ruangsri', 'Sombat', 'Suwannarat', 'Chaowalit',
    'Saelim', 'Saengchai', 'Pattanapong', 'Kaewmanee', 'Boonyarit', 'Chanthawong', 'Inthasorn', 'Jaidee', 'Kamonrat', 'Khemthong',
    'Limpakorn', 'Malaiwong', 'Nakprasit', 'Ongsakul', 'Phetcharat', 'Promma', 'Rakchat', 'Sakulrat', 'Sirikul', 'Sitthichai',
    'Sonsuk', 'Tangsiri', 'Thepsuwan', 'Uthaiwan', 'Wattana', 'Wiriya', 'Yodsuk', 'Chuenjai', 'Kittisak', 'Paisan',
    'Sriwong', 'Bunnag', 'Ketsiri', 'Netsuwan', 'Pinthong',
  ],
  en: [
    'Smith', 'Johnson', 'Williams', 'Brown', 'Taylor', 'Wilson', 'Davies', 'Evans', 'Thomas', 'Roberts',
    'Walker', 'Wright', 'Robinson', 'Thompson', 'White', 'Hughes', 'Edwards', 'Green', 'Hall', 'Wood',
    'Harris', 'Lewis', 'Martin', 'Jackson', 'Clarke', 'Turner', 'Hill', 'Scott', 'Cooper', 'Morris',
    'Ward', 'Moore', 'King', 'Watson', 'Baker', 'Harrison', 'Morgan', 'Young', 'Allen', 'Mitchell',
    'Bell', 'Russell', 'Campbell', 'Kelly', 'Bennett', 'Abbott', 'Elliott', 'Sullivan', 'Fletcher', 'Marshall',
    'Barnett', 'Spencer', 'Murphy', 'Collins', 'Stewart', 'Henderson', 'Kennedy', 'Matthews', 'Chapman', 'Webster',
    'Gardner', 'Holloway', 'Pennington', 'Griffiths', 'Lambert', 'Powell', 'Carter', 'Parker', 'Foster', 'Howell',
  ],
};

export const FIRST_NAMES: Record<Culture, string[]> = {
  sv: [
    'Anna', 'Erik', 'Lars', 'Karin', 'Johan', 'Elin', 'Anders', 'Maria', 'Nils', 'Ingrid',
    'Per', 'Sofia', 'Olof', 'Linnea', 'Gustav', 'Astrid', 'Henrik', 'Malin', 'Magnus', 'Sara',
    'Fredrik', 'Mikael', 'Ebba', 'Stefan', 'Frida', 'Jonas', 'Hanna', 'Mattias', 'Lena', 'Kristina',
    'Oskar', 'Annika', 'Viktor', 'Jenny', 'Axel', 'Helena', 'Lennart', 'Birgitta', 'Ulf', 'Agneta',
    'Sven', 'Ylva', 'Bengt', 'Ingela', 'Torbjorn',
  ],
  th: [
    'Anan', 'Somchai', 'Kittisak', 'Nattapong', 'Pimchanok', 'Siriporn', 'Apinya', 'Thanakorn', 'Chaiwat', 'Wiroj',
    'Supachai', 'Nipon', 'Pornthip', 'Kanokwan', 'Wanida', 'Sasithorn', 'Jirayu', 'Thitima', 'Rattana', 'Natthida',
    'Pakorn', 'Sompong', 'Teerawat', 'Wichai', 'Narong', 'Duangjai', 'Sunisa', 'Anucha', 'Chatchai', 'Ekkachai',
    'Kamon', 'Lalita', 'Manop', 'Nuttawut', 'Orathai', 'Prasert', 'Rungnapa', 'Sakchai', 'Tanawat', 'Usa',
    'Waraporn', 'Yupin', 'Issara', 'Itsaree',
  ],
  en: [
    'James', 'Emma', 'Oliver', 'Sophie', 'William', 'Grace', 'Thomas', 'Lucy', 'Henry', 'Emily',
    'Jack', 'Hannah', 'George', 'Isabel', 'Daniel', 'Chloe', 'Samuel', 'Ella', 'Joseph', 'Molly',
    'Matthew', 'Holly', 'Benjamin', 'Jessica', 'Edward', 'Rebecca', 'Harry', 'Annabel', 'Charlotte', 'Philip',
    'Laura', 'Peter', 'Alice', 'Michael', 'Sarah', 'Robert', 'Bethany', 'Gemma', 'Isaac', 'Imogen',
  ],
};
