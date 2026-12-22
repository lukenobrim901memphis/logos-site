// --- CONFIGURATION ---
var userHome = Folder.myDocuments.parent.fsName; 
var icloudRoot = userHome + "/Library/Mobile Documents/com~apple~CloudDocs/Sports/Jerseys/MiLB";

var sourceFolder = new Folder(icloudRoot + "/2019 MiLB Full jerseys");
var exportFolder = new Folder(icloudRoot + "/MiLB Jersey numbers 2019");

// PASTE DATA HERE: Wrap each copied spreadsheet line in single quotes, ending with a comma.
var lines = [
"2019/04/04	David Holman	ABQ	36	Home purple	2019/04/04 isotopes36 David Holman",
"2019/04/04	Jesus Tinoco	ABQ	45	Home purple	2019/04/04 isotopes45 Jesus Tinoco",
"2019/04/04	Noel Cuevas	ABQ	15	Home purple	2019/04/04 isotopes15 Noel Cuevas",
"2019/04/04	Peter Mooney	ABQ	11	Home purple	2019/04/04 isotopes11 Peter Mooney",
"2019/04/04	Ryan Castellani	ABQ	26	Home purple	2019/04/04 isotopes26 Ryan Castellani",
"2019/04/04	Sam Hilliard	ABQ	14	Home purple	2019/04/04 isotopes14 Sam Hilliard",
"2019/04/04	Yency Almonte	ABQ	30	Home purple	2019/04/04 isotopes30 Yency Almonte",
"2019/04/04	Yonathan Daza	ABQ	2	Home purple	2019/04/04 isotopes2 Yonathan Daza",
"2019/04/04	Carlos Estévez	ABQ	54	Home purple	2019/04/04 isotopes54 Carlos Estévez",
"2019/04/04	Pat Valaika	ABQ	4	Home purple	2019/04/04 isotopes4 Pat Valaika",
"2019/04/04	Jeff Hoffman	ABQ	23	Home purple	2019/04/04 isotopes23 Jeff Hoffman",
"2019/04/04	Brian Mundell	ABQ	21	Home purple	2019/04/04 isotopes21 Brian Mundell",
"2019/04/04	Dom Nuñez	ABQ	5	Home purple	2019/04/04 isotopes5 Dom Nuñez",
"2019/04/04	Elliot Soto	ABQ	3	Home purple	2019/04/04 isotopes3 Elliot Soto",
"2019/04/04	Jairo Díaz	ABQ	18	Home purple	2019/04/04 isotopes18 Jairo Díaz",
"2019/04/04	Justin Lawrence	ABQ	25	Home purple	2019/04/04 isotopes25 Justin Lawrence",
"2019/04/04	Matt Pierpont	ABQ	22	Home purple	2019/04/04 isotopes22 Matt Pierpont",
"2019/04/04	Nelson Molina	ABQ	12	Home purple	2019/04/04 isotopes12 Nelson Molina",
"2019/04/04	Nic Motley	ABQ	23	Home purple	2019/04/04 isotopes23 Nic Motley",
"2019/04/04	Scott Burcham	ABQ	8	Home purple	2019/04/04 isotopes8 Scott Burcham",
"2019/04/04	Steven Linkous	ABQ	13	Home purple	2019/04/04 isotopes13 Steven Linkous",
"2019/04/04	Chi Chi González	ABQ	24	Home purple	2019/04/04 isotopes24 Chi Chi González",
"2019/04/04	Drew Butera	ABQ	16	Home purple	2019/04/04 isotopes16 Drew Butera",
"2019/04/04	Evan Grills	ABQ	28	Home purple	2019/04/04 isotopes28 Evan Grills",
"2019/04/04	Mitch Horacek	ABQ	33	Home purple	2019/04/04 isotopes33 Mitch Horacek",
"2019/04/04	Roberto Ramos	ABQ	44	Home purple	2019/04/04 isotopes44 Roberto Ramos",
"2019/04/04	Brian Mundell	ABQ	13	Home purple	2019/04/04 isotopes13 Brian Mundell",
"2019/04/04	Danny Barnes	BFL	24	Home white blue hat	2019/04/04 bisons24 Danny Barnes",
"2019/04/04	David Paulino	BFL	18	Home white blue hat	2019/04/04 bisons18 David Paulino",
"2019/04/04	Eric Sogard	BFL	5	Home white blue hat	2019/04/04 bisons5 Eric Sogard",
"2019/04/04	Jason Adam	BFL	40	Home white blue hat	2019/04/04 bisons40 Jason Adam",
"2019/04/04	Pat Cantwell	BFL	3	Home white blue hat	2019/04/04 bisons3 Pat Cantwell",
"2019/04/04	Reese McGuire	BFL	7	Home white blue hat	2019/04/04 bisons7 Reese McGuire",
"2019/04/04	Andrew Guillotte	BFL	8	Home white blue hat	2019/04/04 bisons8 Andrew Guillotte",
"2019/04/04	Andy Burns	BFL	9	Home white blue hat	2019/04/04 bisons9 Andy Burns",
"2019/04/04	Bo Bichette	BFL	13	Home white blue hat	2019/04/04 bisons13 Bo Bichette",
"2019/04/04	Cavan Biggio	BFL	21	Home white blue hat	2019/04/04 bisons21 Cavan Biggio",
"2019/04/04	Corey Copping	BFL	70	Home white blue hat	2019/04/04 bisons70 Corey Copping",
"2019/04/04	Danny Young	BFL	71	Home white blue hat	2019/04/04 bisons71 Danny Young",
"2019/04/04	Dusty Isaacs	BFL	37	Home white blue hat	2019/04/04 bisons37 Dusty Isaacs",
"2019/04/04	Gunnar Heidt	BFL	2	Home white blue hat	2019/04/04 bisons2 Gunnar Heidt",
"2019/04/04	Jordan Patterson	BFL	15	Home white blue hat	2019/04/04 bisons15 Jordan Patterson",
"2019/04/04	Jordan Romano	BFL	23	Home white blue hat	2019/04/04 bisons23 Jordan Romano",
"2019/04/04	Zach Jackson	BFL	38	Home white blue hat	2019/04/04 bisons38 Zach Jackson",
"2019/04/04	Anthony Alford	BFL	26	Home white blue hat	2019/04/04 bisons26 Anthony Alford",
"2019/04/04	Derek Law	BFL	41	Home white blue hat	2019/04/04 bisons41 Derek Law",
"2019/04/04	Sean Reid-Foley	BFL	54	Home white blue hat	2019/04/04 bisons54 Sean Reid-Foley",
"2019/04/04	Carson Fulmer	CHR	18	Home white	2019/04/04 knights18 Carson Fulmer",
"2019/04/04	Charlie Tilson	CHR	4	Home white	2019/04/04 knights4 Charlie Tilson",
"2019/04/04	Dylan Cease	CHR	25	Home white	2019/04/04 knights25 Dylan Cease",
"2019/04/04	Evan Marshall	CHR	30	Home white	2019/04/04 knights30 Evan Marshall",
"2019/04/04	Jordan Stephens	CHR	27	Home white	2019/04/04 knights27 Jordan Stephens",
"2019/04/04	Josh Osich	CHR	22	Home white	2019/04/04 knights22 Josh Osich",
"2019/04/04	Juan Minaya	CHR	31	Home white	2019/04/04 knights31 Juan Minaya",
"2019/04/04	Matt Skole	CHR	21	Home white	2019/04/04 knights21 Matt Skole",
"2019/04/04	Preston Tucker	CHR	3	Home white	2019/04/04 knights3 Preston Tucker",
"2019/04/04	Ryan Goins	CHR	1	Home white	2019/04/04 knights1 Ryan Goins",
"2019/04/04	Seby Zavala	CHR	5	Home white	2019/04/04 knights5 Seby Zavala",
"2019/04/04	Thyago Vieira	CHR	10	Home white	2019/04/04 knights10 Thyago Vieira",
"2019/04/04	Nicky Delmonico	CHR	13	Home white	2019/04/04 knights13 Nicky Delmonico",
"2019/04/04	Alcides Escobar	CHR	2	Home white	2019/04/04 knights2 Alcides Escobar",
"2019/04/04	Brandon Guyer	CHR	11	Home white	2019/04/04 knights11 Brandon Guyer",
"2019/04/04	Danny Mendick	CHR	17	Home white	2019/04/04 knights17 Danny Mendick",
"2019/04/04	Dylan Covey	CHR	20	Home white	2019/04/04 knights20 Dylan Covey",
"2019/04/04	Ian Hamilton	CHR	29	Home white	2019/04/04 knights29 Ian Hamilton",
"2019/04/04	Zach Thompson	CHR	32	Home white	2019/04/04 knights32 Zach Thompson",
"2019/04/04	Zack Collins	CHR	8	Home white	2019/04/04 knights8 Zack Collins",
"2019/04/04	A.J. Cole	CLB	36	Home white	2019/04/04 clippers36 A.J. Cole",
"2019/04/04	Asher Wojciechowski	CLB	29	Home white	2019/04/04 clippers29 Asher Wojciechowski",
"2019/04/04	Bobby Bradley	CLB	44	Home white	2019/04/04 clippers44 Bobby Bradley",
"2019/04/04	Brooks Pounders	CLB	53	Home white	2019/04/04 clippers53 Brooks Pounders",
"2019/04/04	Carlos González	CLB	24	Home white	2019/04/04 clippers24 Carlos González",
"2019/04/04	Chih-Wei Hu	CLB	34	Home white	2019/04/04 clippers34 Chih-Wei Hu",
"2019/04/04	Cody Anderson	CLB	41	Home white	2019/04/04 clippers41 Cody Anderson",
"2019/04/04	Jefry Rodriguez	CLB	26	Home white	2019/04/04 clippers26 Jefry Rodriguez",
"2019/04/04	Josh D. Smith	CLB	39	Home white	2019/04/04 clippers39 Josh D. Smith",
"2019/04/04	Michael Peoples	CLB	38	Home white	2019/04/04 clippers38 Michael Peoples",
"2019/04/04	Tim Federowicz	CLB	40	Home white	2019/04/04 clippers40 Tim Federowicz",
"2019/04/04	Trayce Thompson	CLB	24	Home white	2019/04/04 clippers24 Trayce Thompson",
"2019/04/04	Óscar Mercado	CLB	2	Home white	2019/04/04 clippers2 Óscar Mercado",
"2019/04/04	Nick Goody	CLB	65	Home white	2019/04/04 clippers65 Nick Goody",
"2019/04/04	Nick Wittgren	CLB	43	Home white	2019/04/04 clippers43 Nick Wittgren",
"2019/04/04	Cameron Maybin	CLB	1	Home white	2019/04/04 clippers1 Cameron Maybin",
"2019/04/04	Mark Mathias	CLB	23	Home white	2019/04/04 clippers23 Mark Mathias",
"2019/04/04	Mike Freeman	CLB	7	Home white	2019/04/04 clippers7 Mike Freeman",
"2019/04/04	R.C. Orlan	CLB	30	Home white	2019/04/04 clippers30 R.C. Orlan",
"2019/04/04	Ryan Flaherty	CLB	15	Home white	2019/04/04 clippers15 Ryan Flaherty",
"2019/04/04	Andrew Kittredge	DHB	39	Road blue	2019/04/04 bulls39 Andrew Kittredge",
"2019/04/04	Andrew Moore	DHB	12	Road blue	2019/04/04 bulls12 Andrew Moore",
"2019/04/04	Andrew Velazquez	DHB	11	Road blue	2019/04/04 bulls11 Andrew Velazquez",
"2019/04/04	Austin Pruitt	DHB	40	Road blue	2019/04/04 bulls40 Austin Pruitt",
"2019/04/04	Cole Sulser	DHB	16	Road blue	2019/04/04 bulls16 Cole Sulser",
"2019/04/04	Jake Faria	DHB	34	Road blue	2019/04/04 bulls34 Jake Faria",
"2019/04/04	Jake Smolinski	DHB	7	Road blue	2019/04/04 bulls7 Jake Smolinski",
"2019/04/04	Mike Franco	DHB	35	Road blue	2019/04/04 bulls35 Mike Franco",
"2019/04/04	Nick Ciuffo	DHB	19	Road blue	2019/04/04 bulls19 Nick Ciuffo",
"2019/04/04	Nick Solak	DHB	3	Road blue	2019/04/04 bulls3 Nick Solak",
"2019/04/04	Oliver Drake	DHB	14	Road blue	2019/04/04 bulls14 Oliver Drake",
"2019/04/04	Ryan Merritt	DHB	55	Road blue	2019/04/04 bulls55 Ryan Merritt",
"2019/04/04	Emilio Pagán	DHB	37	Road blue	2019/04/04 bulls37 Emilio Pagán",
"2019/04/04	Aaron Slegers	DHB	38	Road blue	2019/04/04 bulls38 Aaron Slegers",
"2019/04/04	Casey Sadler	DHB	26	Road blue	2019/04/04 bulls26 Casey Sadler",
"2019/04/04	Mike Brosseau	DHB	9	Road blue	2019/04/04 bulls9 Mike Brosseau",
"2019/04/04	Nathan Lukes	DHB	6	Road blue	2019/04/04 bulls6 Nathan Lukes",
"2019/04/04	Emilio Bonifácio	DHB	22	Road blue	2019/04/04 bulls22 Emilio Bonifácio",
"2019/04/04	Aderlin Rodríguez	ELP	46	Home white	2019/04/04 chihuahuas46 Aderlin Rodríguez",
"2019/04/04	Austin Allen	ELP	24	Home white	2019/04/04 chihuahuas24 Austin Allen",
"2019/04/04	Carlos Torres	ELP	29	Home white	2019/04/04 chihuahuas29 Carlos Torres",
"2019/04/04	Chris Stewart	ELP	11	Home white	2019/04/04 chihuahuas11 Chris Stewart",
"2019/04/04	Dietrich Enns	ELP	23	Home white	2019/04/04 chihuahuas23 Dietrich Enns",
"2019/04/04	Jacob Scavuzzo	ELP	10	Home white	2019/04/04 chihuahuas10 Jacob Scavuzzo",
"2019/04/04	Sammy Solís	ELP	25	Home white	2019/04/04 chihuahuas25 Sammy Solís",
"2019/04/04	Seth Mejias-Brean	ELP	17	Home white	2019/04/04 chihuahuas17 Seth Mejias-Brean",
"2019/04/04	Tyler Higgins	ELP	15	Home white	2019/04/04 chihuahuas15 Tyler Higgins",
"2019/04/04	Luis Perdomo	ELP	9	Home white	2019/04/04 chihuahuas9 Luis Perdomo",
"2019/04/04	Brad Wieck	ELP	45	Home white	2019/04/04 chihuahuas45 Brad Wieck",
"2019/04/04	Gerardo Reyes	ELP	30	Home white	2019/04/04 chihuahuas30 Gerardo Reyes",
"2019/04/04	Ty France	ELP	5	Home white	2019/04/04 chihuahuas5 Ty France",
"2019/04/04	José Pirela	ELP	8	Home white	2019/04/04 chihuahuas8 José Pirela",
"2019/04/04	Bryan Mitchell	ELP	12	Home white	2019/04/04 chihuahuas12 Bryan Mitchell",
"2019/04/04	Eric Yardley	ELP	32	Home white	2019/04/04 chihuahuas32 Eric Yardley",
"2019/04/04	Esteban Quiroz	ELP	4	Home white	2019/04/04 chihuahuas4 Esteban Quiroz",
"2019/04/04	Josh Naylor	ELP	27	Home white	2019/04/04 chihuahuas27 Josh Naylor",
"2019/04/04	Alex Dickerson	ELP	20	Home white	2019/04/04 chihuahuas20 Alex Dickerson",
"2019/04/04	Phil Maton	ELP	18	Home white	2019/04/04 chihuahuas18 Phil Maton",
"2019/04/04	Austin Adams	FRE	15	Home white	2019/04/04 grizzlies15 Austin Adams",
"2019/04/04	Austin Voth	FRE	16	Home white	2019/04/04 grizzlies16 Austin Voth",
"2019/04/04	Jacob Wilson	FRE	4	Home white	2019/04/04 grizzlies4 Jacob Wilson",
"2019/04/04	Jimmy Cordero	FRE	40	Home white	2019/04/04 grizzlies40 Jimmy Cordero",
"2019/04/04	José Marmolejos	FRE	29	Home white	2019/04/04 grizzlies29 José Marmolejos",
"2019/04/04	Kyle McGowin	FRE	12	Home white	2019/04/04 grizzlies12 Kyle McGowin",
"2019/04/04	Raudy Read	FRE	26	Home white	2019/04/04 grizzlies26 Raudy Read",
"2019/04/04	Tanner Rainey	FRE	14	Home white	2019/04/04 grizzlies14 Tanner Rainey",
"2019/04/04	Taylor Gushue	FRE	19	Home white	2019/04/04 grizzlies19 Taylor Gushue",
"2019/04/04	Yadiel Hernandez	FRE	13	Home white	2019/04/04 grizzlies13 Yadiel Hernandez",
"2019/04/04	Joe Ross	FRE	41	Home white	2019/04/04 grizzlies41 Joe Ross",
"2019/04/04	Adrián Sanchez	FRE	5	Home white	2019/04/04 grizzlies5 Adrián Sanchez",
"2019/04/04	Austen Williams	FRE	18	Home white	2019/04/04 grizzlies18 Austen Williams",
"2019/04/04	Brady Dragmire	FRE	17	Home white	2019/04/04 grizzlies17 Brady Dragmire",
"2019/04/04	Brandon Snyder	FRE	10	Home white	2019/04/04 grizzlies10 Brandon Snyder",
"2019/04/04	Carter Kieboom	FRE	8	Home white	2019/04/04 grizzlies8 Carter Kieboom",
"2019/04/04	Collin Cowgill	FRE	7	Home white	2019/04/04 grizzlies7 Collin Cowgill",
"2019/04/04	Derek Self	FRE	11	Home white	2019/04/04 grizzlies11 Derek Self",
"2019/04/04	Hunter Jones	FRE	22	Home white	2019/04/04 grizzlies22 Hunter Jones",
"2019/04/04	J.J. Hoover	FRE	35	Home white	2019/04/04 grizzlies35 J.J. Hoover",
"2019/04/04	Paolo Espino	FRE	32	Home white	2019/04/04 grizzlies32 Paolo Espino",
"2019/04/04	Scott Copeland	FRE	34	Home white	2019/04/04 grizzlies34 Scott Copeland",
"2019/04/04	Vidal Nuño	FRE	45	Home white	2019/04/04 grizzlies45 Vidal Nuño",
"2019/04/04	Jake Noll	FRE	24	Home white	2019/04/04 grizzlies24 Jake Noll",
"2019/04/04	Alex Jackson	GWI	25	Home white	2019/04/04 stripers25 Alex Jackson",
"2019/04/04	Andrés Blanco	GWI	13	Home white	2019/04/04 stripers13 Andrés Blanco",
"2019/04/04	Grant Dayton	GWI	54	Home white	2019/04/04 stripers54 Grant Dayton",
"2019/04/04	Jacob Webb	GWI	45	Home white	2019/04/04 stripers45 Jacob Webb",
"2019/04/04	Jose Rafael De Paula	GWI	38	Home white	2019/04/04 stripers38 Jose Rafael De Paula",
"2019/04/04	Kolby Allard	GWI	33	Home white	2019/04/04 stripers33 Kolby Allard",
"2019/04/04	Michael Soroka	GWI	40	Home white	2019/04/04 stripers40 Michael Soroka",
"2019/04/04	Pedro Florimón	GWI	18	Home white	2019/04/04 stripers18 Pedro Florimón",
"2019/04/04	Rafael Ortega	GWI	5	Home white	2019/04/04 stripers5 Rafael Ortega",
"2019/04/04	Ryan LaMarre	GWI	7	Home white	2019/04/04 stripers7 Ryan LaMarre",
"2019/04/04	Adam Duvall	GWI	14	Home white	2019/04/04 stripers14 Adam Duvall",
"2019/04/04	Touki Toussaint	GWI	34	Home white	2019/04/04 stripers34 Touki Toussaint",
"2019/04/04	Raffy Lopez	GWI	53	Home white	2019/04/04 stripers53 Raffy Lopez",
"2019/04/04	Elian Leyva	GWI	51	Home white	2019/04/04 stripers51 Elian Leyva",
"2019/04/04	Thomas Burrows	GWI	49	Home white	2019/04/04 stripers49 Thomas Burrows",
"2019/04/04	Travis Demeritte	GWI	12	Home white	2019/04/04 stripers12 Travis Demeritte",
"2019/04/04	Connor Johnstone	GWI	36	Home white	2019/04/04 stripers36 Connor Johnstone",
"2019/04/04	Jack López	GWI	1	Home white	2019/04/04 stripers1 Jack López",
"2019/04/04	Bryse Wilson	GWI	32	Home white	2019/04/04 stripers32 Bryse Wilson",
"2019/04/04	Alex McRae	INA	37	Road gray	2019/04/04 indians37 Alex McRae",
"2019/04/04	Brandon Maurer	INA	31	Road gray	2019/04/04 indians31 Brandon Maurer",
"2019/04/04	Cole Tucker	INA	3	Road gray	2019/04/04 indians3 Cole Tucker",
"2019/04/04	Jason Martin	INA	2	Road gray	2019/04/04 indians2 Jason Martin",
"2019/04/04	Jesús Liranzo	INA	19	Road gray	2019/04/04 indians19 Jesús Liranzo",
"2019/04/04	Michael Feliz	INA	45	Road gray	2019/04/04 indians45 Michael Feliz",
"2019/04/04	Mitch Keller	INA	18	Road gray	2019/04/04 indians18 Mitch Keller",
"2019/04/04	Patrick Kivlehan	INA	47	Road gray	2019/04/04 indians47 Patrick Kivlehan",
"2019/04/04	Rookie Davis	INA	23	Road gray	2019/04/04 indians23 Rookie Davis",
"2019/04/04	Steven Baron	INA	44	Road gray	2019/04/04 indians44 Steven Baron",
"2019/04/04	Tyler Lyons	INA	49	Road gray	2019/04/04 indians49 Tyler Lyons",
"2019/04/04	Bryan Reynolds	INA	12	Road gray	2019/04/04 indians12 Bryan Reynolds",
"2019/04/04	Geoff Hartlieb	INA	39	Road gray	2019/04/04 indians39 Geoff Hartlieb",
"2019/04/04	Jake Elmore	INA	13	Road gray	2019/04/04 indians13 Jake Elmore",
"2019/04/04	Ke'Bryan Hayes	INA	24	Road gray	2019/04/04 indians24 Ke'Bryan Hayes",
"2019/04/04	Sean Keselica	INA	39	Road gray	2019/04/04 indians39 Sean Keselica",
"2019/04/04	Trayvon Robinson	INA	6	Road gray	2019/04/04 indians6 Trayvon Robinson",
"2019/04/04	Will Craig	INA	25	Road gray	2019/04/04 indians25 Will Craig",
"2019/04/04	Allen Webster	IWA	21	Road blue	2019/04/04 cubs21 Allen Webster",
"2019/04/04	Colin Rea	IWA	22	Road blue	2019/04/04 cubs22 Colin Rea",
"2019/04/04	Duane Underwood Jr.	IWA	24	Road blue	2019/04/04 cubs24 Duane Underwood Jr.",
"2019/04/04	Francisco Arcia	IWA	16	Road blue	2019/04/04 cubs16 Francisco Arcia",
"2019/04/04	James Adduci	IWA	17	Road blue	2019/04/04 cubs17 James Adduci",
"2019/04/04	James Norwood	IWA	38	Road blue	2019/04/04 cubs38 James Norwood",
"2019/04/04	Johnny Field	IWA	1	Road blue	2019/04/04 cubs1 Johnny Field",
"2019/04/04	Matt Carasiti	IWA	11	Road blue	2019/04/04 cubs11 Matt Carasiti",
"2019/04/04	Phillip Evans	IWA	18	Road blue	2019/04/04 cubs18 Phillip Evans",
"2019/04/04	Rowan Wick	IWA	27	Road blue	2019/04/04 cubs27 Rowan Wick",
"2019/04/04	Zach Borenstein	IWA	13	Road blue	2019/04/04 cubs13 Zach Borenstein",
"2019/04/04	Tim Collins	IWA	9	Road blue	2019/04/04 cubs9 Tim Collins",
"2019/04/04	Brian Duensing	IWA	32	Road blue	2019/04/04 cubs32 Brian Duensing",
"2019/04/04	Cristhian Adames	IWA	29	Road blue	2019/04/04 cubs29 Cristhian Adames",
"2019/04/04	Dixon Machado	IWA	12	Road blue	2019/04/04 cubs12 Dixon Machado",
"2019/04/04	Zack Short	IWA	4	Road blue	2019/04/04 cubs4 Zack Short",
"2019/04/04	Andrew Triggs	LVG	31	Road orange	2019/04/04 aviators31 Andrew Triggs",
"2019/04/04	Beau Taylor	LVG	6	Road orange	2019/04/04 aviators6 Beau Taylor",
"2019/04/04	Brian Schlitter	LVG	47	Road orange	2019/04/04 aviators47 Brian Schlitter",
"2019/04/04	Corban Joseph	LVG	5	Road orange	2019/04/04 aviators5 Corban Joseph",
"2019/04/04	Daniel Mengden	LVG	54	Road orange	2019/04/04 aviators54 Daniel Mengden",
"2019/04/04	Dean Kiekhefer	LVG	63	Road orange	2019/04/04 aviators63 Dean Kiekhefer",
"2019/04/04	Dustin Fowler	LVG	10	Road orange	2019/04/04 aviators10 Dustin Fowler",
"2019/04/04	Eric Campbell	LVG	22	Road orange	2019/04/04 aviators22 Eric Campbell",
"2019/04/04	Ismael Aquino	LVG	17	Road orange	2019/04/04 aviators17 Ismael Aquino",
"2019/04/04	Jake Buchanan	LVG	32	Road orange	2019/04/04 aviators32 Jake Buchanan",
"2019/04/04	Jerry Blevins	LVG	13	Road orange	2019/04/04 aviators13 Jerry Blevins",
"2019/04/04	Jose Morban	LVG	21	Road orange	2019/04/04 aviators21 Jose Morban",
"2019/04/04	Kyle Lobstein	LVG	51	Road orange	2019/04/04 aviators51 Kyle Lobstein",
"2019/04/04	Mark Payton	LVG	16	Road orange	2019/04/04 aviators16 Mark Payton",
"2019/04/04	Nick Ward	LVG	5	Road orange	2019/04/04 aviators5 Nick Ward",
"2019/04/04	Parker Bridwell	LVG	67	Road orange	2019/04/04 aviators67 Parker Bridwell",
"2019/04/04	Paul Blackburn	LVG	58	Road orange	2019/04/04 aviators58 Paul Blackburn",
"2019/04/04	Sean Murphy	LVG	12	Road orange	2019/04/04 aviators12 Sean Murphy",
"2019/04/04	Sheldon Neuse	LVG	21	Road orange	2019/04/04 aviators21 Sheldon Neuse",
"2019/04/04	Skye Bolt	LVG	8	Road orange	2019/04/04 aviators8 Skye Bolt",
"2019/04/04	Tanner Anderson	LVG	20	Road orange	2019/04/04 aviators20 Tanner Anderson",
"2019/04/04	Wei-Chung Wang	LVG	25	Road orange	2019/04/04 aviators25 Wei-Chung Wang",
"2019/04/04	Ryan Dull	LVG	11	Road orange	2019/04/04 aviators11 Ryan Dull",
"2019/04/04	Franklin Barreto	LVG	1	Road orange	2019/04/04 aviators1 Franklin Barreto",
"2019/04/04	Seth Brown	LVG	9	Road orange	2019/04/04 aviators9 Seth Brown",
"2019/04/04	Tyler Alexander	LVG	33	Road orange	2019/04/04 aviators33 Tyler Alexander",
"2019/04/04	Tyler Ramirez	LVG	23	Road orange	2019/04/04 aviators23 Tyler Ramirez",
"2019/04/04	Gift Ngoepe	LHV	7	Home white	2019/04/04 ironpigs7 Gift Ngoepe",
"2019/04/04	James Pazos	LHV	35	Home white	2019/04/04 ironpigs35 James Pazos",
"2019/04/04	Josh Martin	LHV	38	Home white	2019/04/04 ironpigs38 Josh Martin",
"2019/04/04	Josh Tols	LHV	15	Home white	2019/04/04 ironpigs15 Josh Tols",
"2019/04/04	Lane Adams	LHV	9	Home white	2019/04/04 ironpigs9 Lane Adams",
"2019/04/04	Phil Gosselin	LHV	5	Home white	2019/04/04 ironpigs5 Phil Gosselin",
"2019/04/04	Ranger Suarez	LHV	57	Home white	2019/04/04 ironpigs57 Ranger Suarez",
"2019/04/04	Rob Brantly	LHV	6	Home white	2019/04/04 ironpigs6 Rob Brantly",
"2019/04/04	Sean Rodríguez	LHV	3	Home white	2019/04/04 ironpigs3 Sean Rodríguez",
"2019/04/04	Shane Robinson	LHV	2	Home white	2019/04/04 ironpigs2 Shane Robinson",
"2019/04/04	Jerad Eickhoff	LHV	19	Home white	2019/04/04 ironpigs19 Jerad Eickhoff",
"2019/04/04	Víctor Arano	LHV	45	Home white	2019/04/04 ironpigs45 Víctor Arano",
"2019/04/04	Yacksel Ríos	LHV	23	Home white	2019/04/04 ironpigs23 Yacksel Ríos",
"2019/04/04	Andrew Romine	LHV	4	Home white	2019/04/04 ironpigs4 Andrew Romine",
"2019/04/04	Damek Tomscha	LHV	13	Home white	2019/04/04 ironpigs13 Damek Tomscha",
"2019/04/04	Deivy Grullón	LHV	17	Home white	2019/04/04 ironpigs17 Deivy Grullón",
"2019/04/04	Jan Hernandez	LHV	16	Home white	2019/04/04 ironpigs16 Jan Hernandez",
"2019/04/04	JoJo Romero	LHV	25	Home white	2019/04/04 ironpigs25 JoJo Romero",
"2019/04/04	Aristides Aquino	LOU	27	Road navy red hat	2019/04/04 bats27 Aristides Aquino",
"2019/04/04	Blake Trahan	LOU	11	Road navy red hat	2019/04/04 bats11 Blake Trahan",
"2019/04/04	Christian Colón	LOU	14	Road navy red hat	2019/04/04 bats14 Christian Colón",
"2019/04/04	Cody Reed	LOU	23	Road navy red hat	2019/04/04 bats23 Cody Reed",
"2019/04/04	Jackson Stephens	LOU	20	Road navy red hat	2019/04/04 bats20 Jackson Stephens",
"2019/04/04	Jesús Reyes	LOU	16	Road navy red hat	2019/04/04 bats16 Jesús Reyes",
"2019/04/04	Jimmy Herget	LOU	49	Road navy red hat	2019/04/04 bats49 Jimmy Herget",
"2019/04/04	Juan Graterol	LOU	3	Road navy red hat	2019/04/04 bats3 Juan Graterol",
"2019/04/04	Keury Mella	LOU	34	Road navy red hat	2019/04/04 bats34 Keury Mella",
"2019/04/04	Kyle Wren	LOU	5	Road navy red hat	2019/04/04 bats5 Kyle Wren",
"2019/04/04	Lucas Sims	LOU	12	Road navy red hat	2019/04/04 bats12 Lucas Sims",
"2019/04/04	Odrisamer Despaigne	LOU	43	Road navy red hat	2019/04/04 bats43 Odrisamer Despaigne",
"2019/04/04	Phillip Ervin	LOU	6	Road navy red hat	2019/04/04 bats6 Phillip Ervin",
"2019/04/04	Rob Wooten	LOU	45	Road navy red hat	2019/04/04 bats45 Rob Wooten",
"2019/04/04	Matt Bowman	LOU	52	Road navy red hat	2019/04/04 bats52 Matt Bowman",
"2019/04/04	José López	LOU	19	Road navy red hat	2019/04/04 bats19 José López",
"2019/04/04	Vladimir Gutierrez	LOU	40	Road navy red hat	2019/04/04 bats40 Vladimir Gutierrez",
"2019/04/04	Anthony Bass	LOU	38	Road navy red hat	2019/04/04 bats38 Anthony Bass",
"2019/04/04	Chris Okey	LOU	25	Road navy red hat	2019/04/04 bats25 Chris Okey",
"2019/04/04	Sherman Johnson	LOU	32	Road navy red hat	2019/04/04 bats32 Sherman Johnson",
"2019/04/04	Taylor Sparks	LOU	26	Road navy red hat	2019/04/04 bats26 Taylor Sparks",
"2019/04/04	Adolis García	MEM	32	Home white	2019/04/04 redbirds32 Adolis García",
"2019/04/04	Alberto Triunfel	MEM	48	Home white	2019/04/04 redbirds48 Alberto Triunfel",
"2019/04/04	Austin Gomber	MEM	36	Home white	2019/04/04 redbirds36 Austin Gomber",
"2019/04/04	Daniel Ponce de Leon	MEM	27	Home white	2019/04/04 redbirds27 Daniel Ponce de Leon",
"2019/04/04	Edmundo Sosa	MEM	12	Home white	2019/04/04 redbirds12 Edmundo Sosa",
"2019/04/04	Giovanny Gallegos	MEM	65	Home white	2019/04/04 redbirds65 Giovanny Gallegos",
"2019/04/04	Génesis Cabrera	MEM	15	Home white	2019/04/04 redbirds15 Génesis Cabrera",
"2019/04/04	Joe Hudson	MEM	5	Home white	2019/04/04 redbirds5 Joe Hudson",
"2019/04/04	Lane Thomas	MEM	8	Home white	2019/04/04 redbirds8 Lane Thomas",
"2019/04/04	Ramón Urías	MEM	19	Home white	2019/04/04 redbirds19 Ramón Urías",
"2019/04/04	Ryan Helsley	MEM	26	Home white	2019/04/04 redbirds26 Ryan Helsley",
"2019/04/04	Ryan Meisinger	MEM	23	Home white	2019/04/04 redbirds23 Ryan Meisinger",
"2019/04/04	Will Latcham	MEM	13	Home white	2019/04/04 redbirds13 Will Latcham",
"2019/04/04	Brian O'Keefe	MEM	35	Home white	2019/04/04 redbirds35 Brian O'Keefe",
"2019/04/04	Elehuris Montero	MEM	39	Home white	2019/04/04 redbirds39 Elehuris Montero",
"2019/04/04	Hunter Cervenka	MEM	54	Home white	2019/04/04 redbirds54 Hunter Cervenka",
"2019/04/04	Johan Mieses	MEM	46	Home white	2019/04/04 redbirds46 Johan Mieses",
"2019/04/04	Mike Hauschild	MEM	31	Home white	2019/04/04 redbirds31 Mike Hauschild",
"2019/04/04	Scott Hurst	MEM	68	Home white	2019/04/04 redbirds68 Scott Hurst",
"2019/04/04	Dominic Leone	MEM	55	Home white	2019/04/04 redbirds55 Dominic Leone",
"2019/04/04	Evan Mendoza	MEM	48	Home white	2019/04/04 redbirds48 Evan Mendoza",
"2019/04/04	John Brebbia	MEM	60	Home white	2019/04/04 redbirds60 John Brebbia",
"2019/04/04	John Gant	MEM	53	Home white	2019/04/04 redbirds53 John Gant",
"2019/04/04	Tyler Webb	MEM	30	Home white	2019/04/04 redbirds30 Tyler Webb",
"2019/04/04	Chasen Shreve	MEM	75	Home white	2019/04/04 redbirds75 Chasen Shreve",
"2019/04/04	Andrew Knizner	MEM	7	Home white	2019/04/04 redbirds7 Andrew Knizner",
"2019/04/04	Chris Beck	MEM	55	Home white	2019/04/04 redbirds55 Chris Beck",
"2019/04/04	Tommy Edman	MEM	43	Home white	2019/04/04 redbirds43 Tommy Edman",
"2019/04/04	Ariel Hernández	NVL	23	Home white	2019/04/04 sounds23 Ariel Hernández",
"2019/04/04	Ariel Jurado	NVL	37	Home white	2019/04/04 sounds37 Ariel Jurado",
"2019/04/04	Brady Feigl	NVL	32	Home white	2019/04/04 sounds32 Brady Feigl",
"2019/04/04	CD Pelham	NVL	44	Home white	2019/04/04 sounds44 CD Pelham",
"2019/04/04	Carlos Tocci	NVL	9	Home white	2019/04/04 sounds9 Carlos Tocci",
"2019/04/04	Chase d'Arnaud	NVL	8	Home white	2019/04/04 sounds8 Chase d'Arnaud",
"2019/04/04	Danny Santana	NVL	1	Home white	2019/04/04 sounds1 Danny Santana",
"2019/04/04	Hunter Cole	NVL	14	Home white	2019/04/04 sounds14 Hunter Cole",
"2019/04/04	Jett Bandy	NVL	28	Home white	2019/04/04 sounds28 Jett Bandy",
"2019/04/04	Jose Trevino	NVL	6	Home white	2019/04/04 sounds6 Jose Trevino",
"2019/04/04	Matt Davidson	NVL	24	Home white	2019/04/04 sounds24 Matt Davidson",
"2019/04/04	Miguel Del Pozo	NVL	47	Home white	2019/04/04 sounds47 Miguel Del Pozo",
"2019/04/04	Nick Gardewine	NVL	29	Home white	2019/04/04 sounds29 Nick Gardewine",
"2019/04/04	Nolan Fontana	NVL	4	Home white	2019/04/04 sounds4 Nolan Fontana",
"2019/04/04	Patrick Wisdom	NVL	21	Home white	2019/04/04 sounds21 Patrick Wisdom",
"2019/04/04	Phillips Valdez	NVL	19	Home white	2019/04/04 sounds19 Phillips Valdez",
"2019/04/04	Taylor Guerrieri	NVL	16	Home white	2019/04/04 sounds16 Taylor Guerrieri",
"2019/04/04	Taylor Hearn	NVL	48	Home white	2019/04/04 sounds48 Taylor Hearn",
"2019/04/04	Tim Dillard	NVL	17	Home white	2019/04/04 sounds17 Tim Dillard",
"2019/04/04	Zac Curtis	NVL	51	Home white	2019/04/04 sounds51 Zac Curtis",
"2019/04/04	Alex Kowalczyk	NVL	10	Home white	2019/04/04 sounds10 Alex Kowalczyk",
"2019/04/04	Brett Martin	NVL	35	Home white	2019/04/04 sounds35 Brett Martin",
"2019/04/04	Eli White	NVL	11	Home white	2019/04/04 sounds11 Eli White",
"2019/04/04	Franklin Rollin	NVL	27	Home white	2019/04/04 sounds27 Franklin Rollin",
"2019/04/04	Josh Morgan	NVL	15	Home white	2019/04/04 sounds15 Josh Morgan",
"2019/04/04	LeDarious Clark	NVL	24	Home white	2019/04/04 sounds24 LeDarious Clark",
"2019/04/04	Preston Beck	NVL	23	Home white	2019/04/04 sounds23 Preston Beck",
"2019/04/04	Ryan Dorow	NVL	25	Home white	2019/04/04 sounds25 Ryan Dorow",
"2019/04/04	Yoel Espinal	NVL	51	Home white	2019/04/04 sounds51 Yoel Espinal",
"2019/04/04	Wes Benjamin	NVL	15	Home white	2019/04/04 sounds15 Wes Benjamin",
"2019/04/04	Zack Granite	NVL	2	Home white	2019/04/04 sounds2 Zack Granite",
"2019/04/04	Kyle Bird	NVL	33	Home white	2019/04/04 sounds33 Kyle Bird",
"2019/04/04	Anthony Santander	NFK	25	Road orange	2019/04/04 tides25 Anthony Santander",
"2019/04/04	Branden Kline	NFK	23	Road orange	2019/04/04 tides23 Branden Kline",
"2019/04/04	Carlos Pérez	NFK	12	Road orange	2019/04/04 tides12 Carlos Pérez",
"2019/04/04	Christopher Bostick	NFK	1	Road orange	2019/04/04 tides1 Christopher Bostick",
"2019/04/04	Gabriel Ynoa	NFK	46	Road orange	2019/04/04 tides46 Gabriel Ynoa",
"2019/04/04	Jace Peterson	NFK	6	Road orange	2019/04/04 tides6 Jace Peterson",
"2019/04/04	Jack Reinheimer	NFK	3	Road orange	2019/04/04 tides3 Jack Reinheimer",
"2019/04/04	Joel Polanco	NFK	56	Road orange	2019/04/04 tides56 Joel Polanco",
"2019/04/04	Josh Lucas	NFK	29	Road orange	2019/04/04 tides29 Josh Lucas",
"2019/04/04	Luis Ortiz	NFK	59	Road orange	2019/04/04 tides59 Luis Ortiz",
"2019/04/04	Evan Phillips	NFK	33	Road orange	2019/04/04 tides33 Evan Phillips",
"2019/04/04	Chance Sisco	NFK	15	Road orange	2019/04/04 tides15 Chance Sisco",
"2019/04/04	Josh Rogers	NFK	11	Road orange	2019/04/04 tides11 Josh Rogers",
"2019/04/04	Tanner Scott	NFK	66	Road orange	2019/04/04 tides66 Tanner Scott",
"2019/04/04	Keegan Akin	NFK	41	Road orange	2019/04/04 tides41 Keegan Akin",
"2019/04/04	Mason Williams	NFK	9	Road orange	2019/04/04 tides9 Mason Williams",
"2019/04/04	Ryan Mountcastle	NFK	20	Road orange	2019/04/04 tides20 Ryan Mountcastle",
"2019/04/04	Zach Vincej	NFK	5	Road orange	2019/04/04 tides5 Zach Vincej",
"2019/04/04	Matt Wotherspoon	NFK	34	Road orange	2019/04/04 tides34 Matt Wotherspoon",
"2019/04/04	Cameron Perkins	OKC	28	Home white	2019/04/04 dodgers28 Cameron Perkins",
"2019/04/04	Daniel Castro	OKC	13	Home white	2019/04/04 dodgers13 Daniel Castro",
"2019/04/04	Dennis Santana	OKC	23	Home white	2019/04/04 dodgers23 Dennis Santana",
"2019/04/04	Donnie Hart	OKC	4	Home white	2019/04/04 dodgers4 Donnie Hart",
"2019/04/04	Ezequiel Carrera	OKC	19	Home white	2019/04/04 dodgers19 Ezequiel Carrera",
"2019/04/04	JT Chargois	OKC	55	Home white	2019/04/04 dodgers55 JT Chargois",
"2019/04/04	Jaime Schultz	OKC	12	Home white	2019/04/04 dodgers12 Jaime Schultz",
"2019/04/04	Josh Sborz	OKC	27	Home white	2019/04/04 dodgers27 Josh Sborz",
"2019/04/04	Josh Smoker	OKC	39	Home white	2019/04/04 dodgers39 Josh Smoker",
"2019/04/04	Kevin Quackenbush	OKC	43	Home white	2019/04/04 dodgers43 Kevin Quackenbush",
"2019/04/04	Matt Beaty	OKC	5	Home white	2019/04/04 dodgers5 Matt Beaty",
"2019/04/04	Paulo Orlando	OKC	16	Home white	2019/04/04 dodgers16 Paulo Orlando",
"2019/04/04	Rocky Gale	OKC	9	Home white	2019/04/04 dodgers9 Rocky Gale",
"2019/04/04	Justin Grimm	OKC	25	Home white	2019/04/04 dodgers25 Justin Grimm",
"2019/04/04	Ben Holmes	OKC	33	Home white	2019/04/04 dodgers33 Ben Holmes",
"2019/04/04	Tony Gonsolin	OKC	15	Home white	2019/04/04 dodgers15 Tony Gonsolin",
"2019/04/04	Angelo Mora	OKC	18	Home white	2019/04/04 dodgers18 Angelo Mora",
"2019/04/04	Errol Robinson	OKC	6	Home white	2019/04/04 dodgers6 Errol Robinson",
"2019/04/04	Clayton Kershaw	OKC	22	Home white	2019/04/04 dodgers22 Clayton Kershaw",
"2019/04/04	Ben Lively	OMA	48	Road gray	2019/04/04 stormchasers48 Ben Lively",
"2019/04/04	Brett Phillips	OMA	14	Road gray	2019/04/04 stormchasers14 Brett Phillips",
"2019/04/04	Bubba Starling	OMA	11	Road gray	2019/04/04 stormchasers11 Bubba Starling",
"2019/04/04	Cheslor Cuthbert	OMA	24	Road gray	2019/04/04 stormchasers24 Cheslor Cuthbert",
"2019/04/04	Jake Newberry	OMA	36	Road gray	2019/04/04 stormchasers36 Jake Newberry",
"2019/04/04	Josh Staumont	OMA	35	Road gray	2019/04/04 stormchasers35 Josh Staumont",
"2019/04/04	Kelvin Gutiérrez	OMA	4	Road gray	2019/04/04 stormchasers4 Kelvin Gutiérrez",
"2019/04/04	Michael Ynoa	OMA	60	Road gray	2019/04/04 stormchasers60 Michael Ynoa",
"2019/04/04	Scott Blewett	OMA	47	Road gray	2019/04/04 stormchasers47 Scott Blewett",
"2019/04/04	Angelo Castellano	OMA	4	Road gray	2019/04/04 stormchasers4 Angelo Castellano",
"2019/04/04	D.J. Burt	OMA	8	Road gray	2019/04/04 stormchasers8 D.J. Burt",
"2019/04/04	Erick Mejia	OMA	9	Road gray	2019/04/04 stormchasers9 Erick Mejia",
"2019/04/04	Gabe Speier	OMA	43	Road gray	2019/04/04 stormchasers43 Gabe Speier",
"2019/04/04	Jecksson Flores	OMA	2	Road gray	2019/04/04 stormchasers2 Jecksson Flores",
"2019/04/04	Khalil Lee	OMA	18	Road gray	2019/04/04 stormchasers18 Khalil Lee",
"2019/04/04	Kort Peterson	OMA	21	Road gray	2019/04/04 stormchasers21 Kort Peterson",
"2019/04/04	Meibrys Viloria	OMA	17	Road gray	2019/04/04 stormchasers17 Meibrys Viloria",
"2019/04/04	Rudy Martin Jr.	OMA	0	Road gray	2019/04/04 stormchasers0 Rudy Martin Jr.",
"2019/04/04	Tad Ratliff	OMA	57	Road gray	2019/04/04 stormchasers57 Tad Ratliff",
"2019/04/04	Travis Jones	OMA	25	Road gray	2019/04/04 stormchasers25 Travis Jones",
"2019/04/04	Tyler Zuber	OMA	45	Road gray	2019/04/04 stormchasers45 Tyler Zuber",
"2019/04/04	Walker Sheller	OMA	32	Road gray	2019/04/04 stormchasers32 Walker Sheller",
"2019/04/04	Xavier Fernández	OMA	19	Road gray	2019/04/04 stormchasers19 Xavier Fernández",
"2019/04/04	Yunior Marte	OMA	36	Road gray	2019/04/04 stormchasers36 Yunior Marte",
"2019/04/04	Andrew Susac	OMA	34	Road gray	2019/04/04 stormchasers34 Andrew Susac",
"2019/04/04	Foster Griffin	OMA	17	Road gray	2019/04/04 stormchasers17 Foster Griffin",
"2019/04/04	Erasmo Ramírez	PAW	31	Road gray	2019/04/04 redsox31 Erasmo Ramírez",
"2019/04/04	Gorkys Hernández	PAW	7	Road gray	2019/04/04 redsox7 Gorkys Hernández",
"2019/04/04	Jenrry Mejia	PAW	48	Road gray	2019/04/04 redsox48 Jenrry Mejia",
"2019/04/04	Josh Taylor	PAW	20	Road gray	2019/04/04 redsox20 Josh Taylor",
"2019/04/04	Juan Centeno	PAW	2	Road gray	2019/04/04 redsox2 Juan Centeno",
"2019/04/04	Michael Chavis	PAW	12	Road gray	2019/04/04 redsox12 Michael Chavis",
"2019/04/04	Ryan Weber	PAW	24	Road gray	2019/04/04 redsox24 Ryan Weber",
"2019/04/04	Dan Runzler	PAW	29	Road gray	2019/04/04 redsox29 Dan Runzler",
"2019/04/04	Jake Romanski	PAW	16	Road gray	2019/04/04 redsox16 Jake Romanski",
"2019/04/04	Nick Lovullo	PAW	23	Road gray	2019/04/04 redsox23 Nick Lovullo",
"2019/04/04	Sam Travis	PAW	19	Road gray	2019/04/04 redsox19 Sam Travis",
"2019/04/04	Abraham Almonte	REN	7	Road navy	2019/04/04 aces7 Abraham Almonte",
"2019/04/04	Andrew Aplin	REN	9	Road navy	2019/04/04 aces9 Andrew Aplin",
"2019/04/04	Caleb Joseph	REN	14	Road navy	2019/04/04 aces14 Caleb Joseph",
"2019/04/04	Domingo Leyba	REN	26	Road navy	2019/04/04 aces26 Domingo Leyba",
"2019/04/04	Joel Payamps	REN	29	Road navy	2019/04/04 aces29 Joel Payamps",
"2019/04/04	Kelby Tomlinson	REN	10	Road navy	2019/04/04 aces10 Kelby Tomlinson",
"2019/04/04	Marc Rzepczynski	REN	30	Road navy	2019/04/04 aces30 Marc Rzepczynski",
"2019/04/04	Rob Refsnyder	REN	10	Road navy	2019/04/04 aces10 Rob Refsnyder",
"2019/04/04	Stefan Crichton	REN	46	Road navy	2019/04/04 aces46 Stefan Crichton",
"2019/04/04	Taylor Clarke	REN	32	Road navy	2019/04/04 aces32 Taylor Clarke",
"2019/04/04	Tim Locastro	REN	11	Road navy	2019/04/04 aces11 Tim Locastro",
"2019/04/04	Wyatt Mathisen	REN	21	Road navy	2019/04/04 aces21 Wyatt Mathisen",
"2019/04/04	Robby Scott	REN	36	Road navy	2019/04/04 aces36 Robby Scott",
"2019/04/04	Alberto Rosario	REN	6	Road navy	2019/04/04 aces6 Alberto Rosario",
"2019/04/04	Anthony Vasquez	REN	28	Road navy	2019/04/04 aces28 Anthony Vasquez",
"2019/04/04	Rubby De La Rosa	REN	40	Road navy	2019/04/04 aces40 Rubby De La Rosa",
"2019/04/04	Taylor Widener	REN	19	Road navy	2019/04/04 aces19 Taylor Widener",
"2019/04/04	Vinny Nittoli	REN	22	Road navy	2019/04/04 aces22 Vinny Nittoli",
"2019/04/04	DJ Baxendale	ROC	22	Road black	2019/04/04 redwings22 DJ Baxendale",
"2019/04/04	Dusten Knight	ROC	46	Road black	2019/04/04 redwings46 Dusten Knight",
"2019/04/04	Fernando Romero	ROC	31	Road black	2019/04/04 redwings31 Fernando Romero",
"2019/04/04	Jordany Valdespin	ROC	23	Road black	2019/04/04 redwings23 Jordany Valdespin",
"2019/04/04	Justin Nicolino	ROC	50	Road black	2019/04/04 redwings50 Justin Nicolino",
"2019/04/04	Kevin Comer	ROC	27	Road black	2019/04/04 redwings27 Kevin Comer",
"2019/04/04	LaMonte Wade Jr.	ROC	4	Road black	2019/04/04 redwings4 LaMonte Wade Jr.",
"2019/04/04	Mike Morin	ROC	21	Road black	2019/04/04 redwings21 Mike Morin",
"2019/04/04	Pat Dean	ROC	48	Road black	2019/04/04 redwings48 Pat Dean",
"2019/04/04	Preston Guilmet	ROC	41	Road black	2019/04/04 redwings41 Preston Guilmet",
"2019/04/04	Randy César	ROC	44	Road black	2019/04/04 redwings44 Randy César",
"2019/04/04	Stephen Gonsalves	ROC	22	Road black	2019/04/04 redwings22 Stephen Gonsalves",
"2019/04/04	Wilin Rosario	ROC	20	Road black	2019/04/04 redwings20 Wilin Rosario",
"2019/04/04	Wynston Sawyer	ROC	16	Road black	2019/04/04 redwings16 Wynston Sawyer",
"2019/04/04	Zack Weiss	ROC	43	Road black	2019/04/04 redwings43 Zack Weiss",
"2019/04/04	John Andreoli	ROC	9	Road black	2019/04/04 redwings9 John Andreoli",
"2019/04/04	Austin Adams	ROC	15	Road black	2019/04/04 redwings15 Austin Adams",
"2019/04/04	Daniel Camarena	ROC	50	Road black	2019/04/04 redwings50 Daniel Camarena",
"2019/04/04	Devin Smeltzer	ROC	26	Road black	2019/04/04 redwings26 Devin Smeltzer",
"2019/04/04	Jeff Ames	ROC	55	Road black	2019/04/04 redwings55 Jeff Ames",
"2019/04/04	Sean Poppen	ROC	45	Road black	2019/04/04 redwings45 Sean Poppen",
"2019/04/04	Anthony Marzi	ROC	61	Road black	2019/04/04 redwings61 Anthony Marzi",
"2019/04/04	Cody Stashak	ROC	75	Road black	2019/04/04 redwings75 Cody Stashak",
"2019/04/04	Luke Raley	ROC	24	Road black	2019/04/04 redwings24 Luke Raley",
"2019/04/04	Tyler Jay	ROC	65	Road black	2019/04/04 redwings65 Tyler Jay",
"2019/04/04	Williams Ramirez	ROC	72	Road black	2019/04/04 redwings72 Williams Ramirez",
"2019/04/04	Ronald Torreyes	ROC	2	Road black	2019/04/04 redwings2 Ronald Torreyes",
"2019/04/04	Adam Rosales	ROC	9	Road black	2019/04/04 redwings9 Adam Rosales",
"2019/04/04	Brent Rooker	ROC	19	Road black	2019/04/04 redwings19 Brent Rooker",
"2019/04/04	Abiatal Avelino	SAC	19	Home white	2019/04/04 rivercats19 Abiatal Avelino",
"2019/04/04	Anthony García	SAC	2	Home white	2019/04/04 rivercats2 Anthony García",
"2019/04/04	Breyvic Valera	SAC	48	Home white	2019/04/04 rivercats48 Breyvic Valera",
"2019/04/04	Chase Johnson	SAC	43	Home white	2019/04/04 rivercats43 Chase Johnson",
"2019/04/04	Donovan Solano	SAC	7	Home white	2019/04/04 rivercats7 Donovan Solano",
"2019/04/04	Henry Ramos	SAC	51	Home white	2019/04/04 rivercats51 Henry Ramos",
"2019/04/04	Levi Michael	SAC	56	Home white	2019/04/04 rivercats56 Levi Michael",
"2019/04/04	Mike Gerber	SAC	21	Home white	2019/04/04 rivercats21 Mike Gerber",
"2019/04/04	Pat Venditte	SAC	54	Home white	2019/04/04 rivercats54 Pat Venditte",
"2019/04/04	Ryder Jones	SAC	10	Home white	2019/04/04 rivercats10 Ryder Jones",
"2019/04/04	Sam Coonrod	SAC	55	Home white	2019/04/04 rivercats55 Sam Coonrod",
"2019/04/04	Tyler Beede	SAC	14	Home white	2019/04/04 rivercats14 Tyler Beede",
"2019/04/04	Zach Green	SAC	12	Home white	2019/04/04 rivercats12 Zach Green",
"2019/04/04	Mike Yastrzemski	SAC	5	Home white	2019/04/04 rivercats5 Mike Yastrzemski",
"2019/04/04	Aramis Garcia	SAC	49	Home white	2019/04/04 rivercats49 Aramis Garcia",
"2019/04/04	Williams Jerez	SAC	29	Home white	2019/04/04 rivercats29 Williams Jerez",
"2019/04/04	Carlos Navas	SAC	34	Home white	2019/04/04 rivercats34 Carlos Navas",
"2019/04/04	Mac Williamson	SAC	9	Home white	2019/04/04 rivercats9 Mac Williamson",
"2019/04/04	Dillon Peters	SLK	20	Road gray	2019/04/04 bees20 Dillon Peters",
"2019/04/04	Dustin Garneau	SLK	14	Road gray	2019/04/04 bees14 Dustin Garneau",
"2019/04/04	Forrest Snow	SLK	36	Road gray	2019/04/04 bees36 Forrest Snow",
"2019/04/04	John Curtiss	SLK	30	Road gray	2019/04/04 bees30 John Curtiss",
"2019/04/04	José Briceño	SLK	10	Road gray	2019/04/04 bees10 José Briceño",
"2019/04/04	Matt Ramsey	SLK	28	Road gray	2019/04/04 bees28 Matt Ramsey",
"2019/04/04	Ty Kelly	SLK	22	Road gray	2019/04/04 bees22 Ty Kelly",
"2019/04/04	Wilfredo Tovar	SLK	1	Road gray	2019/04/04 bees1 Wilfredo Tovar",
"2019/04/04	Alex Klonowski	SLK	15	Road gray	2019/04/04 bees15 Alex Klonowski",
"2019/04/04	Brennon Lund	SLK	9	Road gray	2019/04/04 bees9 Brennon Lund",
"2019/04/04	Matt Custred	SLK	24	Road gray	2019/04/04 bees24 Matt Custred",
"2019/04/04	Sam Freeman	SLK	7	Road gray	2019/04/04 bees7 Sam Freeman",
"2019/04/04	Aaron Wilkerson	SAN	40	Road navy	2019/04/04 missions40 Aaron Wilkerson",
"2019/04/04	Adrian Houser	SAN	12	Road navy	2019/04/04 missions12 Adrian Houser",
"2019/04/04	Burch Smith	SAN	34	Road navy	2019/04/04 missions34 Burch Smith",
"2019/04/04	Deolis Guerra	SAN	55	Road navy	2019/04/04 missions55 Deolis Guerra",
"2019/04/04	Jacob Nottingham	SAN	27	Road navy	2019/04/04 missions27 Jacob Nottingham",
"2019/04/04	Jake Hager	SAN	2	Road navy	2019/04/04 missions2 Jake Hager",
"2019/04/04	Jay Jackson	SAN	38	Road navy	2019/04/04 missions38 Jay Jackson",
"2019/04/04	Mauricio Dubón	SAN	1	Road navy	2019/04/04 missions1 Mauricio Dubón",
"2019/04/04	Michael Tonkin	SAN	32	Road navy	2019/04/04 missions32 Michael Tonkin",
"2019/04/04	Tuffy Gosewisch	SAN	3	Road navy	2019/04/04 missions3 Tuffy Gosewisch",
"2019/04/04	Tyler Saladino	SAN	13	Road navy	2019/04/04 missions13 Tyler Saladino",
"2019/04/04	Jake Petricka	SAN	55	Road navy	2019/04/04 missions55 Jake Petricka",
"2019/04/04	Brad Kuntz	SAN	22	Road navy	2019/04/04 missions22 Brad Kuntz",
"2019/04/04	Corey Ray	SAN	9	Road navy	2019/04/04 missions9 Corey Ray",
"2019/04/04	Jon Olczak	SAN	20	Road navy	2019/04/04 missions20 Jon Olczak",
"2019/04/04	Josh Fields	SAN	25	Road navy	2019/04/04 missions25 Josh Fields",
"2019/04/04	Keston Hiura	SAN	18	Road navy	2019/04/04 missions18 Keston Hiura",
"2019/04/04	Miguel Sánchez	SAN	31	Road navy	2019/04/04 missions31 Miguel Sánchez",
"2019/04/04	Skyler Ewing	SAN	47	Road navy	2019/04/04 missions47 Skyler Ewing",
"2019/04/04	Donnie Hart	SAN	7	Road navy	2019/04/04 missions7 Donnie Hart",
"2019/04/04	Billy Burns	SWB	17	Road gray	2019/04/04 railriders17 Billy Burns",
"2019/04/04	Chance Adams	SWB	26	Road gray	2019/04/04 railriders26 Chance Adams",
"2019/04/04	Danny Coulombe	SWB	54	Road gray	2019/04/04 railriders54 Danny Coulombe",
"2019/04/04	David Hale	SWB	38	Road gray	2019/04/04 railriders38 David Hale",
"2019/04/04	Drew Hutchison	SWB	39	Road gray	2019/04/04 railriders39 Drew Hutchison",
"2019/04/04	Gio Gonzalez	SWB	43	Road gray	2019/04/04 railriders43 Gio Gonzalez",
"2019/04/04	J.P. Feyereisen	SWB	18	Road gray	2019/04/04 railriders18 J.P. Feyereisen",
"2019/04/04	Kyle Higashioka	SWB	66	Road gray	2019/04/04 railriders66 Kyle Higashioka",
"2019/04/04	Matt Lipka	SWB	12	Road gray	2019/04/04 railriders12 Matt Lipka",
"2019/04/04	Phillip Diehl	SWB	39	Road gray	2019/04/04 railriders39 Phillip Diehl",
"2019/04/04	Rex Brothers	SWB	63	Road gray	2019/04/04 railriders63 Rex Brothers",
"2019/04/04	Ryan Lavarnway	SWB	30	Road gray	2019/04/04 railriders30 Ryan Lavarnway",
"2019/04/04	Thairo Estrada	SWB	3	Road gray	2019/04/04 railriders3 Thairo Estrada",
"2019/04/04	Gosuke Katoh	SWB	50	Road gray	2019/04/04 railriders50 Gosuke Katoh",
"2019/04/04	Armando Alvarez	SWB	7	Road gray	2019/04/04 railriders7 Armando Alvarez",
"2019/04/04	Jake Barrett	SWB	85	Road gray	2019/04/04 railriders85 Jake Barrett",
"2019/04/04	Trey Amburgey	SWB	29	Road gray	2019/04/04 railriders29 Trey Amburgey",
"2019/04/04	Wendell Rijo	SWB	36	Road gray	2019/04/04 railriders36 Wendell Rijo",
"2019/04/04	Adeiny Hechavarría	SYR	25	Home white	2019/04/04 mets25 Adeiny Hechavarría",
"2019/04/04	Arquimedes Caminero	SYR	47	Home white	2019/04/04 mets47 Arquimedes Caminero",
"2019/04/04	Carlos Gómez	SYR	27	Home white	2019/04/04 mets27 Carlos Gómez",
"2019/04/04	Chris Flexen	SYR	39	Home white	2019/04/04 mets39 Chris Flexen",
"2019/04/04	Colton Plaia	SYR	24	Home white	2019/04/04 mets24 Colton Plaia",
"2019/04/04	Corey Oswalt	SYR	35	Home white	2019/04/04 mets35 Corey Oswalt",
"2019/04/04	Corey Taylor	SYR	32	Home white	2019/04/04 mets32 Corey Taylor",
"2019/04/04	Daniel Zamora	SYR	40	Home white	2019/04/04 mets40 Daniel Zamora",
"2019/04/04	Danny Espinosa	SYR	18	Home white	2019/04/04 mets18 Danny Espinosa",
"2019/04/04	David Thompson	SYR	4	Home white	2019/04/04 mets4 David Thompson",
"2019/04/04	Dilson Herrera	SYR	16	Home white	2019/04/04 mets16 Dilson Herrera",
"2019/04/04	Drew Gagnon	SYR	29	Home white	2019/04/04 mets29 Drew Gagnon",
"2019/04/04	Grégor Blanco	SYR	7	Home white	2019/04/04 mets7 Grégor Blanco",
"2019/04/04	Héctor Santiago	SYR	17	Home white	2019/04/04 mets17 Héctor Santiago",
"2019/04/04	Jacob Rhame	SYR	23	Home white	2019/04/04 mets23 Jacob Rhame",
"2019/04/04	Rajai Davis	SYR	21	Home white	2019/04/04 mets21 Rajai Davis",
"2019/04/04	Rymer Liriano	SYR	28	Home white	2019/04/04 mets28 Rymer Liriano",
"2019/04/04	Tyler Bashlor	SYR	10	Home white	2019/04/04 mets10 Tyler Bashlor",
"2019/04/04	Casey Coleman	SYR	5	Home white	2019/04/04 mets5 Casey Coleman",
"2019/04/04	Ryan O'Rourke	SYR	9	Home white	2019/04/04 mets9 Ryan O'Rourke",
"2019/04/04	Tim Tebow	SYR	15	Home white	2019/04/04 mets15 Tim Tebow",
"2019/04/04	Travis Taijeron	SYR	19	Home white	2019/04/04 mets19 Travis Taijeron",
"2019/04/04	Austin Nola	TAC	14	Road navy	2019/04/04 rainiers14 Austin Nola",
"2019/04/04	Erik Swanson	TAC	37	Road navy	2019/04/04 rainiers37 Erik Swanson",
"2019/04/04	J.P. Crawford	TAC	3	Road navy	2019/04/04 rainiers3 J.P. Crawford",
"2019/04/04	Joey Curletta	TAC	44	Road navy	2019/04/04 rainiers44 Joey Curletta",
"2019/04/04	Jose Lobatón	TAC	21	Road navy	2019/04/04 rainiers21 Jose Lobatón",
"2019/04/04	Justus Sheffield	TAC	10	Road navy	2019/04/04 rainiers10 Justus Sheffield",
"2019/04/04	Kristopher Negrón	TAC	1	Road navy	2019/04/04 rainiers1 Kristopher Negrón",
"2019/04/04	Nabil Crismatt	TAC	33	Road navy	2019/04/04 rainiers33 Nabil Crismatt",
"2019/04/04	R.J. Alaniz	TAC	20	Road navy	2019/04/04 rainiers20 R.J. Alaniz",
"2019/04/04	Robinson Leyer	TAC	17	Road navy	2019/04/04 rainiers17 Robinson Leyer",
"2019/04/04	Shed Long Jr.	TAC	4	Road navy	2019/04/04 rainiers4 Shed Long Jr.",
"2019/04/04	Tayler Scott	TAC	50	Road navy	2019/04/04 rainiers50 Tayler Scott",
"2019/04/04	Tim Lopes	TAC	6	Road navy	2019/04/04 rainiers6 Tim Lopes",
"2019/04/04	Tito Polo	TAC	8	Road navy	2019/04/04 rainiers8 Tito Polo",
"2019/04/04	Tommy Milone	TAC	29	Road navy	2019/04/04 rainiers29 Tommy Milone",
"2019/04/04	Tyler Danish	TAC	18	Road navy	2019/04/04 rainiers18 Tyler Danish",
"2019/04/04	Braden Bishop	TAC	5	Road navy	2019/04/04 rainiers5 Braden Bishop",
"2019/04/04	Dan Altavilla	TAC	53	Road navy	2019/04/04 rainiers53 Dan Altavilla",
"2019/04/04	David McKay	TAC	27	Road navy	2019/04/04 rainiers27 David McKay",
"2019/04/04	Eric Young Jr.	TAC	2	Road navy	2019/04/04 rainiers2 Eric Young Jr.",
"2019/04/04	Nick Rumbelow	TAC	35	Road navy	2019/04/04 rainiers35 Nick Rumbelow",
"2019/04/04	Shawn Armstrong	TAC	47	Road navy	2019/04/04 rainiers47 Shawn Armstrong",
"2019/04/04	Brandon Dixon	TOL	4	Home white	2019/04/04 mudhens4 Brandon Dixon",
"2019/04/04	Cameron Rupp	TOL	26	Home white	2019/04/04 mudhens26 Cameron Rupp",
"2019/04/04	Dawel Lugo	TOL	34	Home white	2019/04/04 mudhens34 Dawel Lugo",
"2019/04/04	Eduardo Paredes	TOL	57	Home white	2019/04/04 mudhens57 Eduardo Paredes",
"2019/04/04	Harold Castro	TOL	3	Home white	2019/04/04 mudhens3 Harold Castro",
"2019/04/04	José Cisnero	TOL	32	Home white	2019/04/04 mudhens32 José Cisnero",
"2019/04/04	José Manuel Fernández	TOL	50	Home white	2019/04/04 mudhens50 José Manuel Fernández",
"2019/04/04	Ryan Carpenter	TOL	31	Home white	2019/04/04 mudhens31 Ryan Carpenter",
"2019/04/04	Sandy Báez	TOL	47	Home white	2019/04/04 mudhens47 Sandy Báez",
"2019/04/04	Victor Reyes	TOL	17	Home white	2019/04/04 mudhens17 Victor Reyes",
"2019/04/04	Willi Castro	TOL	5	Home white	2019/04/04 mudhens5 Willi Castro",
"2019/04/04	Bobby Wilson	TOL	37	Home white	2019/04/04 mudhens37 Bobby Wilson",
"2019/04/04	Caleb Thielbar	TOL	25	Home white	2019/04/04 mudhens25 Caleb Thielbar",
"2019/04/05	Jason Kipnis	CLB	12	Home Copa Veleros de Columbus	2019/04/05 clippers12 Jason Kipnis",
"2019/04/05	Drew Robinson	MEM	33	Home white	2019/04/05 redbirds33 Drew Robinson",
"2019/04/05	Austin Dean	NOR	9	Home white	2019/04/05 babycakes9 Austin Dean",
"2019/04/05	Brian Moran	NOR	24	Home white	2019/04/05 babycakes24 Brian Moran",
"2019/04/05	Deven Marrero	NOR	7	Home white	2019/04/05 babycakes7 Deven Marrero",
"2019/04/05	Elieser Hernández	NOR	19	Home white	2019/04/05 babycakes19 Elieser Hernández",
"2019/04/05	Gabriel Guerrero	NOR	27	Home white	2019/04/05 babycakes27 Gabriel Guerrero",
"2019/04/05	Harold Ramírez	NOR	10	Home white	2019/04/05 babycakes10 Harold Ramírez",
"2019/04/05	Hector Noesí	NOR	43	Home white	2019/04/05 babycakes43 Hector Noesí",
"2019/04/05	Isaac Galloway	NOR	4	Home white	2019/04/05 babycakes4 Isaac Galloway",
"2019/04/05	Isan Díaz	NOR	1	Home white	2019/04/05 babycakes1 Isan Díaz",
"2019/04/05	Jarlín García	NOR	22	Home white	2019/04/05 babycakes22 Jarlín García",
"2019/04/05	Jon Berti	NOR	5	Home white	2019/04/05 babycakes5 Jon Berti",
"2019/04/05	José Quijada	NOR	40	Home white	2019/04/05 babycakes40 José Quijada",
"2019/04/05	Mike Kickham	NOR	12	Home white	2019/04/05 babycakes12 Mike Kickham",
"2019/04/05	Monte Harrison	NOR	3	Home white	2019/04/05 babycakes3 Monte Harrison",
"2019/04/05	R.J. Alvarez	NOR	34	Home white	2019/04/05 babycakes34 R.J. Alvarez",
"2019/04/05	Yadiel Rivera	NOR	2	Home white	2019/04/05 babycakes2 Yadiel Rivera",
"2019/04/05	Bryan Holaday	NOR	28	Home white	2019/04/05 babycakes28 Bryan Holaday",
"2019/04/05	Nick Neidert	NOR	32	Home white	2019/04/05 babycakes32 Nick Neidert",
"2019/04/05	Tommy Eveld	NOR	37	Home white	2019/04/05 babycakes37 Tommy Eveld",
"2019/04/05	Wilkin Castillo	NOR	11	Home white	2019/04/05 babycakes11 Wilkin Castillo",
"2019/04/05	Matt Snyder	NOR	33	Home white	2019/04/05 babycakes33 Matt Snyder",
"2019/04/05	Travis Snider	REN	16	Road navy	2019/04/05 aces16 Travis Snider",
"2019/04/05	Akeem Bostick	RRK	11	Road navy	2019/04/05 express11 Akeem Bostick",
"2019/04/05	Brady Rodgers	RRK	52	Road navy	2019/04/05 express52 Brady Rodgers",
"2019/04/05	Cionel Pérez	RRK	51	Road navy	2019/04/05 express51 Cionel Pérez",
"2019/04/05	Cy Sneed	RRK	49	Road navy	2019/04/05 express49 Cy Sneed",
"2019/04/05	Dean Deetz	RRK	0	Road navy	2019/04/05 express0 Dean Deetz",
"2019/04/05	Derek Fisher	RRK	2	Road navy	2019/04/05 express2 Derek Fisher",
"2019/04/05	Jack Mayfield	RRK	8	Road navy	2019/04/05 express8 Jack Mayfield",
"2019/04/05	Kent Emanuel	RRK	41	Road navy	2019/04/05 express41 Kent Emanuel",
"2019/04/05	Kyle Tucker	RRK	30	Road navy	2019/04/05 express30 Kyle Tucker",
"2019/04/05	Myles Straw	RRK	1	Road navy	2019/04/05 express1 Myles Straw",
"2019/04/05	Ralph Garza Jr.	RRK	57	Road navy	2019/04/05 express57 Ralph Garza Jr.",
"2019/04/05	Yordan Alvarez	RRK	45	Road navy	2019/04/05 express45 Yordan Alvarez",
"2019/04/05	AJ Reed	RRK	24	Road navy	2019/04/05 express24 AJ Reed",
"2019/04/05	Corbin Martin	RRK	27	Road navy	2019/04/05 express27 Corbin Martin",
"2019/04/05	Drew Ferguson	RRK	20	Road navy	2019/04/05 express20 Drew Ferguson",
"2019/04/05	Forrest Whitley	RRK	26	Road navy	2019/04/05 express26 Forrest Whitley",
"2019/04/05	JJ Santa Cruz	SAC	46	Home orange	2019/04/05 rivercats46 JJ Santa Cruz",
"2019/04/05	Jeremy Jeffress	SAN	23	Road navy	2019/04/05 missions23 Jeremy Jeffress",
"2019/04/05	Cliff Pennington	SWB	2	Road gray	2019/04/05 railriders2 Cliff Pennington",
"2019/04/06	Matt Whitehouse	CLB	35	Home camo	2019/04/06 clippers35 Matt Whitehouse",
"2019/04/06	Eduardo Vera	INA	7	Road red	2019/04/06 indians7 Eduardo Vera",
"2019/04/06	Brad Markey	IWA	3	Road red	2019/04/06 cubs3 Brad Markey",
"2019/04/06	Carl Edwards Jr.	IWA	21	Road red	2019/04/06 cubs21 Carl Edwards Jr.",
"2019/04/06	Andy Ibáñez	NVL	7	Home navy	2019/04/06 sounds7 Andy Ibáñez",
"2019/04/07	Ryan Metzler	ABQ	12	Home white red hat	2019/04/07 isotopes12 Ryan Metzler",
"2019/04/07	Clay Buchholz	BFL	59	Home powder affiliate	2019/04/07 bisons59 Clay Buchholz",
"2019/04/07	Luis Santos	DHB	27	Road blue	2019/04/07 bulls27 Luis Santos",
"2019/04/07	Sal Giardina	GWI	24	Home throwback	2019/04/07 stripers24 Sal Giardina",
"2019/04/07	Rob Refsnyder	LOU	5	Road red	2019/04/07 bats5 Rob Refsnyder",
"2019/04/07	Alex Reyes	MEM	29	Home powder	2019/04/07 redbirds29 Alex Reyes",
"2019/04/07	Yairo Muñoz	MEM	4	Home powder	2019/04/07 redbirds4 Yairo Muñoz",
"2019/04/07	Richelson Peña	NVL	25	Home red	2019/04/07 sounds25 Richelson Peña",
"2019/04/07	Brock Stewart	OKC	29	Home white	2019/04/07 dodgers29 Brock Stewart",
"2019/04/07	Taylor Williams	SAN	21	Road navy	2019/04/07 missions21 Taylor Williams",
"2019/04/07	Tomás Nido	SYR	3	Home orange	2019/04/07 mets3 Tomás Nido",
"2019/04/08	Kenny Koplove	ABQ	43	Home white	2019/04/08 isotopes43 Kenny Koplove",
"2019/04/08	Chris Rowley	ELP	14	Home black	2019/04/08 chihuahuas14 Chris Rowley",
"2019/04/08	Matthew Batten	ELP	15	Home black	2019/04/08 chihuahuas15 Matthew Batten",
"2019/04/08	Andrew Stevenson	FRE	20	Home white	2019/04/08 grizzlies20 Andrew Stevenson",
"2019/04/08	Dakota Bacus	FRE	27	Home white	2019/04/08 grizzlies27 Dakota Bacus",
"2019/04/08	Trevor Clifton	IWA	20	Road blue	2019/04/08 cubs20 Trevor Clifton",
"2019/04/08	John Fasola	MEM	55	Home white	2019/04/08 redbirds55 John Fasola",
"2019/04/08	Adam Moore	NVL	3	Home white	2019/04/08 sounds3 Adam Moore",
"2019/04/08	Justin De Fratus	OKC	32	Home royal	2019/04/08 dodgers32 Justin De Fratus",
"2019/04/08	Layne Somsen	OKC	22	Home royal	2019/04/08 dodgers22 Layne Somsen",
"2019/04/08	Kyle Zimmer	OMA	26	Road gray	2019/04/08 stormchasers26 Kyle Zimmer",
"2019/04/08	Ryan Grotjohn	REN	10	Road navy	2019/04/08 aces10 Ryan Grotjohn",
"2019/04/08	Enderson Franco	SAC	40	Home white	2019/04/08 rivercats40 Enderson Franco",
"2019/04/08	Justin Anderson	SLK	38	Road black	2019/04/08 bees38 Justin Anderson",
"2019/04/08	Taylor Cole	SLK	27	Road black	2019/04/08 bees27 Taylor Cole",
"2019/04/09	Mylz Jones	ABQ	35	Road purple	2019/04/09 isotopes35 Mylz Jones",
"2019/04/09	Fernando Rodriguez Jr.	ELP	47	Road black	2019/04/09 chihuahuas47 Fernando Rodriguez Jr.",
"2019/04/09	Elias Díaz	INA	48	Road gray	2019/04/09 indians48 Elias Díaz",
"2019/04/09	Chris Bassitt	LVG	40	Home white	2019/04/09 aviators40 Chris Bassitt",
"2019/04/09	Valentin Martinez	LOU	9	Road gray	2019/04/09 bats9 Valentin Martinez",
"2019/04/09	Kyle Keller	NOR	20	Road gray	2019/04/09 babycakes20 Kyle Keller",
"2019/04/09	Lucas Long	NFK	18	Road orange	2019/04/09 tides18 Lucas Long",
"2019/04/09	Rob Zastryzny	OKC	30	Road royal	2019/04/09 dodgers30 Rob Zastryzny",
"2019/04/09	Tim Hill	OMA	37	Home white	2019/04/09 stormchasers37 Tim Hill",
"2019/04/09	Marty Herum	REN	28	Home white	2019/04/09 aces28 Marty Herum",
"2019/04/09	Carlos Sano	SAC	32	Road red	2019/04/09 rivercats32 Carlos Sano",
"2019/04/09	DJ Myers	SAC	50	Road red	2019/04/09 rivercats50 DJ Myers",
"2019/04/09	Billy Fleming	SWB	9	Road gray	2019/04/09 railriders9 Billy Fleming",
"2019/04/09	Zach Lee	SYR	32	Home orange	2019/04/09 mets32 Zach Lee",
"2019/04/09	Penn Murfee	TAC	19	Home white	2019/04/09 rainiers19 Penn Murfee",
"2019/04/10	Joel Seddon	LVG	30	Home white	2019/04/10 aviators30 Joel Seddon",
"2019/04/10	Roman Quinn	LHV	15	Home white	2019/04/10 ironpigs15 Roman Quinn",
"2019/04/10	Jay Flaa	NFK	30	Road gray	2019/04/10 tides30 Jay Flaa",
"2019/04/10	Jair Camargo	OKC	35	Road royal	2019/04/10 dodgers35 Jair Camargo",
"2019/04/10	Layne Somsen	OKC	4	Road royal	2019/04/10 dodgers4 Layne Somsen",
"2019/04/10	Jon Duplantier	REN	18	Home white	2019/04/10 aces18 Jon Duplantier",
"2019/04/10	Matt Jones	REN	8	Home white	2019/04/10 aces8 Matt Jones",
"2019/04/10	Sean Poppen	ROC	5	Road black	2019/04/10 redwings5 Sean Poppen",
"2019/04/10	Mike Kaelin	SLK	16	Home white	2019/04/10 bees16 Mike Kaelin",
"2019/04/10	Jarrett Parker	SLK	32	Home white	2019/04/10 bees32 Jarrett Parker",
"2019/04/10	Kaleb Cowart	SLK	24	Home white	2019/04/10 bees24 Kaleb Cowart",
"2019/04/10	Luke Bard	SLK	29	Home white	2019/04/10 bees29 Luke Bard",
"2019/04/10	Matt Ball	SLK	29	Home white	2019/04/10 bees29 Matt Ball",
"2019/04/10	Ryan Scott	SLK	6	Home white	2019/04/10 bees6 Ryan Scott",
"2019/04/10	Jonathan Loáisiga	SWB	60	Road gray	2019/04/10 railriders60 Jonathan Loáisiga",
"2019/04/10	Tim Peterson	SYR	1	Home white	2019/04/10 mets1 Tim Peterson",
"2019/04/11	Caleb Frare	CHR	19	Road black	2019/04/11 knights19 Caleb Frare",
"2019/04/11	Sean Brady	CLB	55	Road gray	2019/04/11 clippers55 Sean Brady",
"2019/04/11	Alfredo Reyes	INA	43	Home white	2019/04/11 indians43 Alfredo Reyes",
"2019/04/11	Vimael Machín	IWA	9	Home blue	2019/04/11 cubs9 Vimael Machín",
"2019/04/11	Edubray Ramos	LHV	47	Road gray	2019/04/11 ironpigs47 Edubray Ramos",
"2019/04/11	Anderson Feliz	NFK	14	Home white	2019/04/11 tides14 Anderson Feliz",
"2019/04/11	Chris Lee	NFK	63	Home white	2019/04/11 tides63 Chris Lee",
"2019/04/11	Justin Donatella	REN	56	Home white	2019/04/11 aces56 Justin Donatella",
"2019/04/11	DJ Baxendale	ROC	55	Home white	2019/04/11 redwings55 DJ Baxendale",
"2019/04/11	Framber Valdez	RRK	59	Home white	2019/04/11 express59 Framber Valdez",
"2019/04/11	Tanner Duncan	RRK	28	Home white	2019/04/11 express28 Tanner Duncan",
"2019/04/11	Erick Salcedo	SLK	3	Home Salt Lake Buzz	2019/04/11 bees3 Erick Salcedo",
"2019/04/11	Eduardo Jiménez	TOL	20	Road navy	2019/04/11 mudhens20 Eduardo Jiménez",
"2019/04/12	Craig Gentry	ABQ	34	Road black	2019/04/12 isotopes34 Craig Gentry",
"2019/04/12	Ryan Tepera	BFL	57	Road gray	2019/04/12 bisons57 Ryan Tepera",
"2019/04/12	Aaron Bummer	CHR	16	Road gray	2019/04/12 knights16 Aaron Bummer",
"2019/04/12	Kyle McGrath	ELP	3	Road black	2019/04/12 chihuahuas3 Kyle McGrath",
"2019/04/12	Alexis Rivero	LHV	18	Road gray	2019/04/12 ironpigs18 Alexis Rivero",
"2019/04/12	Courtney Hawkins	LOU	35	Home red	2019/04/12 bats35 Courtney Hawkins",
"2019/04/12	Harold Arauz	MEM	68	Road navy	2019/04/12 redbirds68 Harold Arauz",
"2019/04/12	David Carpenter	NVL	27	Road navy white panel hat	2019/04/12 sounds27 David Carpenter",
"2019/04/12	Kellin Deglan	SWB	19	Home Glow in the Park	2019/04/12 railriders19 Kellin Deglan",
"2019/04/12	Matt Festa	TAC	15	Home red	2019/04/12 rainiers15 Matt Festa",
"2019/04/13	Richard Urena	BFL	16	Road red	2019/04/13 bisons16 Richard Urena",
"2019/04/13	Jon Edwards	CLB	27	Road gray	2019/04/13 clippers27 Jon Edwards",
"2019/04/13	Jordan Luplow	CLB	8	Road gray	2019/04/13 clippers8 Jordan Luplow",
"2019/04/13	Henderson Alvarez	FRE	18	Road gray	2019/04/13 grizzlies18 Henderson Alvarez",
"2019/04/13	Kyle Wright	GWI	30	Road gray	2019/04/13 stripers30 Kyle Wright",
"2019/04/13	Gregory Polanco	INA	28	Home white	2019/04/13 indians28 Gregory Polanco",
"2019/04/13	Erick Castillo	IWA	4	Home blue	2019/04/13 cubs4 Erick Castillo",
"2019/04/13	Hunter Cole	NVL	10	Road navy	2019/04/13 sounds10 Hunter Cole",
"2019/04/13	Peter O'Brien	NOR	25	Road navy	2019/04/13 babycakes25 Peter O'Brien",
"2019/04/13	Micah Brown	NOR	15	Road navy	2019/04/13 babycakes15 Micah Brown",
"2019/04/13	Josh Thole	OKC	35	Road gray	2019/04/13 dodgers35 Josh Thole",
"2019/04/13	Drew Jackson	OKC	22	Road gray	2019/04/13 dodgers22 Drew Jackson",
"2019/04/13	Frank Schwindel	OMA	33	Home white	2019/04/13 stormchasers33 Frank Schwindel",
"2019/04/13	Ronnie Freeman	SAC	22	Road red	2019/04/13 rivercats22 Ronnie Freeman",
"2019/04/13	Mikie Mahtook	TOL	9	Road navy	2019/04/13 mudhens9 Mikie Mahtook",
"2019/04/14	Cody Tyler	ELP	13	Road black	2019/04/14 chihuahuas13 Cody Tyler",
"2019/04/14	Paco Rodríguez	ELP	21	Road black	2019/04/14 chihuahuas21 Paco Rodríguez",
"2019/04/14	Robert Stock	ELP	18	Road black	2019/04/14 chihuahuas18 Robert Stock",
"2019/04/14	Max Herrmann	SLK	26	Home white	2019/04/14 bees26 Max Herrmann",
"2019/04/14	Deivy Florido	TAC	46	Home red	2019/04/14 rainiers46 Deivy Florido",
"2019/04/14	Orlando Calixte	TAC	16	Home red	2019/04/14 rainiers16 Orlando Calixte",
"2019/04/15	Chris Rabago	ABQ	4	Road purple	2019/04/15 isotopes4 Chris Rabago",
"2019/04/16	Lourdes Gurriel Jr.	BFL	29	Road gray	2019/04/16 bisons29 Lourdes Gurriel Jr.",
"2019/04/16	Eric Stamets	CLB	7	Road red	2019/04/16 clippers7 Eric Stamets",
"2019/04/16	Ben Rowen	GWI	22	Home green	2019/04/16 stripers22 Ben Rowen",
"2019/04/16	Walter Borkovich	GWI	58	Home green	2019/04/16 stripers58 Walter Borkovich",
"2019/04/16	Jarret Martin	NVL	55	Home white	2019/04/16 sounds55 Jarret Martin",
"2019/04/16	Blake Gailen	OKC	2	Home white	2019/04/16 dodgers2 Blake Gailen",
"2019/04/16	Connor Joe	OKC	34	Home white	2019/04/16 dodgers34 Connor Joe",
"2019/04/16	Brock Holt	PAW	12	Home navy	2019/04/16 redsox12 Brock Holt",
"2019/04/16	Juniel Querecuto	REN	10	Road gray	2019/04/16 aces10 Juniel Querecuto",
"2019/04/16	Drew Maggi	ROC	5	Home red	2019/04/16 redwings5 Drew Maggi",
"2019/04/16	Matt Magill	ROC	48	Home red	2019/04/16 redwings48 Matt Magill",
"2019/04/16	Fernando Abad	SAC	58	Home black	2019/04/16 rivercats58 Fernando Abad",
"2019/04/16	Tristan Archer	SAN	30	Road navy	2019/04/16 missions30 Tristan Archer",
"2019/04/16	Luis Guillorme	SYR	13	Road gray	2019/04/16 mets13 Luis Guillorme",
"2019/04/17	Alec Mills	IWA	29	Road red	2019/04/17 cubs29 Alec Mills",
"2019/04/17	Ian Rice	IWA	19	Road red	2019/04/17 cubs19 Ian Rice",
"2019/04/17	Nick Pivetta	LHV	61	Road gray	2019/04/17 ironpigs61 Nick Pivetta",
"2019/04/17	Francisco Peña	MEM	28	Home white	2019/04/17 redbirds28 Francisco Peña",
"2019/04/17	JT Riddle	NOR	17	Home navy	2019/04/17 babycakes17 JT Riddle",
"2019/04/17	Austin Wynns	NFK	19	Home white	2019/04/17 tides19 Austin Wynns",
"2019/04/17	Louis Head	OKC	32	Home white	2019/04/17 dodgers32 Louis Head",
"2019/04/17	David Freitas	SAN	23	Road navy	2019/04/17 missions23 David Freitas",
"2019/04/17	Omar Carrizales	SWB	25	Home white	2019/04/17 railriders25 Omar Carrizales",
"2019/04/17	Chris Mazza	SYR	2	Road orange	2019/04/17 mets2 Chris Mazza",
"2019/04/18	Daniel Palka	CHR	7	Road black	2019/04/18 knights7 Daniel Palka",
"2019/04/18	Mike Papi	CLB	12	Road gray	2019/04/18 clippers12 Mike Papi",
"2019/04/18	Tyler Clippard	CLB	35	Road gray	2019/04/18 clippers35 Tyler Clippard",
"2019/04/18	Peter Van Gansen	ELP	9	Home white	2019/04/18 chihuahuas9 Peter Van Gansen",
"2019/04/18	Jason Creasy	GWI	58	Home throwback	2019/04/18 stripers58 Jason Creasy",
"2019/04/18	Shane Carle	GWI	57	Home throwback	2019/04/18 stripers57 Shane Carle",
"2019/04/18	Cody Stull	LVG	45	Road gray	2019/04/18 aviators45 Cody Stull",
"2019/04/18	Jake Kalish	OMA	46	Road gray	2019/04/18 stormchasers46 Jake Kalish",
"2019/04/18	Kevin McCanna	REN	34	Road navy	2019/04/18 aces34 Kevin McCanna",
"2019/04/18	T.J. McFarland	REN	22	Road navy	2019/04/18 aces22 T.J. McFarland",
"2019/04/18	Jose Altuve	RRK	1	Road navy	2019/04/18 express1 Jose Altuve",
"2019/04/19	Connor Panas	ELP	13	Home black	2019/04/19 chihuahuas13 Connor Panas",
"2019/04/19	Lonnie Chisenhall	INA	43	Home red	2019/04/19 indians43 Lonnie Chisenhall",
"2019/04/19	Cory Taylor	SAC	47	Home orange	2019/04/19 rivercats47 Cory Taylor",
"2019/04/19	Sam Moll	SAC	46	Home orange	2019/04/19 rivercats46 Sam Moll",
"2019/04/19	Aaron Northcraft	TAC	47	Road gray	2019/04/19 rainiers47 Aaron Northcraft",
"2019/04/19	Parker Markel	TAC	41	Road gray	2019/04/19 rainiers41 Parker Markel",
"2019/04/19	Josh Lester	TOL	23	Home white	2019/04/19 mudhens23 Josh Lester",
"2019/04/20	Daniel Murphy	ABQ	8	Road black black pants	2019/04/20 isotopes8 Daniel Murphy",
"2019/04/20	Dashenko Ricardo	DHB	30	Home white white panel hat	2019/04/20 bulls30 Dashenko Ricardo",
"2019/04/20	Alfredo Reyes	INA	3	Home Prospect's Weekend	2019/04/20 indians3 Alfredo Reyes",
"2019/04/20	Stuart Turner	LOU	37	Road navy	2019/04/20 bats37 Stuart Turner",
"2019/04/20	Luke Gregerson	MEM	47	Home white	2019/04/20 redbirds47 Luke Gregerson",
"2019/04/20	Dustin Beggs	NOR	15	Home white	2019/04/20 babycakes15 Dustin Beggs",
"2019/04/20	Nate Karns	NFK	31	Home white	2019/04/20 tides31 Nate Karns",
"2019/04/20	Josh Tobias	PAW	15	Road red	2019/04/20 redsox15 Josh Tobias",
"2019/04/20	Tyler Heineman	REN	22	Road gray	2019/04/20 aces22 Tyler Heineman",
"2019/04/20	Sam Selman	SAC	43	Home throwback	2019/04/20 rivercats43 Sam Selman",
"2019/04/20	Parker Bridwell	SLK	23	Road black	2019/04/20 bees23 Parker Bridwell",
"2019/04/20	Corbin Burnes	SAN	19	Road navy	2019/04/20 missions19 Corbin Burnes",
"2019/04/20	Jake Petricka	SAN	26	Road navy	2019/04/20 missions26 Jake Petricka",
"2019/04/20	Thomas Jankins	SAN	24	Road navy	2019/04/20 missions24 Thomas Jankins",
"2019/04/20	Todd Frazier	SYR	20	Home orange	2019/04/20 mets20 Todd Frazier",
"2019/04/21	Jon Edwards	CLB	50	Road gray	2019/04/21 clippers50 Jon Edwards",
"2019/04/21	Phil Maton	ELP	21	Home red	2019/04/21 chihuahuas21 Phil Maton",
"2019/04/21	Cristhian Adames	IWA	37	Road red	2019/04/21 cubs37 Cristhian Adames",
"2019/04/21	Tony Barnette	IWA	29	Road red	2019/04/21 cubs29 Tony Barnette",
"2019/04/21	Tanner Chleborad	NFK	40	Home orange	2019/04/21 tides40 Tanner Chleborad",
"2019/04/22	Alen Hanson	BFL	31	Road gray	2019/04/22 bisons31 Alen Hanson",
"2019/04/22	Billy McKinney	BFL	11	Road gray	2019/04/22 bisons11 Billy McKinney",
"2019/04/22	Patrick Kivlehan	BFL	14	Road gray	2019/04/22 bisons14 Patrick Kivlehan",
"2019/04/22	Teoscar Hernández	BFL	19	Road gray	2019/04/22 bisons19 Teoscar Hernández",
"2019/04/22	Zach Logue	BFL	29	Road gray	2019/04/22 bisons29 Zach Logue",
"2019/04/22	Javy Guerra	BFL	59	Road gray	2019/04/22 bisons59 Javy Guerra",
"2019/04/22	Jonathan Davis	BFL	1	Road gray	2019/04/22 bisons1 Jonathan Davis",
"2019/04/22	Tyler Higgins	ELP	13	Home white	2019/04/22 chihuahuas13 Tyler Higgins",
"2019/04/22	Jordan Mills	FRE	25	Home white	2019/04/22 grizzlies25 Jordan Mills",
"2019/04/22	Ryan Buchter	LVG	52	Road gray	2019/04/22 aviators52 Ryan Buchter",
"2019/04/22	Chris Beck	MEM	47	Home white	2019/04/22 redbirds47 Chris Beck",
"2019/04/22	Anthony Vasquez	REN	33	Road navy	2019/04/22 aces33 Anthony Vasquez",
"2019/04/22	Gabriel Moya	ROC	53	Home red	2019/04/22 redwings53 Gabriel Moya",
"2019/04/22	Brad Miller	SWB	4	Road gray	2019/04/22 railriders4 Brad Miller",
"2019/04/22	Breyvic Valera	SWB	7	Road gray	2019/04/22 railriders7 Breyvic Valera",
"2019/04/22	Mike Ford	SWB	36	Road gray	2019/04/22 railriders36 Mike Ford",
"2019/04/22	Mike Tauchman	SWB	12	Road gray	2019/04/22 railriders12 Mike Tauchman",
"2019/04/23	Nate Nolan	CHR	9	Home white	2019/04/23 knights9 Nate Nolan",
"2019/04/23	Kevin Newman	INA	2	Road red	2019/04/23 indians2 Kevin Newman",
"2019/04/23	Nick Franklin	INA	12	Road red	2019/04/23 indians12 Nick Franklin",
"2019/04/23	Brian O'Grady	LOU	21	Home red	2019/04/23 bats21 Brian O'Grady",
"2019/04/23	Nick Senzel	LOU	9	Home red	2019/04/23 bats9 Nick Senzel",
"2019/04/23	Cedric Mullins	NFK	38	Road orange	2019/04/23 tides38 Cedric Mullins",
"2019/04/23	Jeremy Bleich	PAW	37	Home Copa Osos Polares de Pawtucket	2019/04/23 redsox37 Jeremy Bleich",
"2019/04/24	Pat Valaika	ABQ	8	Road black	2019/04/24 isotopes8 Pat Valaika",
"2019/04/24	Jake Paulson	CLB	49	Home Columbus Jets	2019/04/24 clippers49 Jake Paulson",
"2019/04/24	Addison Russell	IWA	3	Home blue	2019/04/24 cubs3 Addison Russell",
"2019/04/24	Alec Mills	IWA	9	Home blue	2019/04/24 cubs9 Alec Mills",
"2019/04/24	Yoel Espinal	NVL	39	Road red	2019/04/24 sounds39 Yoel Espinal",
"2019/04/24	Rougned Odor	NVL	1	Road red	2019/04/24 sounds1 Rougned Odor",
"2019/04/24	Brian Flynn	OMA	49	Home white	2019/04/24 stormchasers49 Brian Flynn",
"2019/04/24	Teddy Stankiewicz	PAW	36	Home red	2019/04/24 redsox36 Teddy Stankiewicz",
"2019/04/24	Óscar Hernández	PAW	16	Home red	2019/04/24 redsox16 Óscar Hernández",
"2019/04/24	Daniel Camarena	ROC	59	Home white	2019/04/24 redwings59 Daniel Camarena",
"2019/04/24	Gabriel Moya	ROC	11	Home white	2019/04/24 redwings11 Gabriel Moya",
"2019/04/24	Chad Green	SWB	25	Road gray	2019/04/24 railriders25 Chad Green",
"2019/04/24	Tyler Cloyd	TAC	22	Home white	2019/04/24 rainiers22 Tyler Cloyd",
"2019/04/24	John Schreiber	TOL	28	Road navy	2019/04/24 mudhens28 John Schreiber",
"2019/04/25	Brett Nicholas	CHR	24	Home white	2019/04/25 knights24 Brett Nicholas",
"2019/04/25	Jonny Venters	GWI	26	Home throwback	2019/04/25 stripers26 Jonny Venters",
"2019/04/25	Tim Collins	IWA	4	Home white	2019/04/25 cubs4 Tim Collins",
"2019/04/25	Grenny Cumana	LHV	5	Road gray	2019/04/25 ironpigs5 Grenny Cumana",
"2019/04/25	Kyle Dohy	LHV	45	Road gray	2019/04/25 ironpigs45 Kyle Dohy",
"2019/04/25	Ronald Herrera	NVL	22	Road navy white panel hat	2019/04/25 sounds22 Ronald Herrera",
"2019/04/25	Daniel Álvarez	SWB	32	Road gray	2019/04/25 railriders32 Daniel Álvarez",
"2019/04/25	Nick Ramirez	TOL	19	Road navy	2019/04/25 mudhens19 Nick Ramirez",
"2019/04/26	Alfredo González	CHR	24	Home Queen City Knights	2019/04/26 knights24 Alfredo González",
"2019/04/26	Jake Noll	FRE	5	Road red	2019/04/26 grizzlies5 Jake Noll",
"2019/04/26	Randy Rosario	IWA	13	Home white	2019/04/26 cubs13 Randy Rosario",
"2019/04/26	Lane Thomas	MEM	38	Road navy	2019/04/26 redbirds38 Lane Thomas",
"2019/04/26	Jeffrey Springs	NVL	46	Road navy white panel hat	2019/04/26 sounds46 Jeffrey Springs",
"2019/04/26	Joe Kuzia	NVL	30	Road navy white panel hat	2019/04/26 sounds30 Joe Kuzia",
"2019/04/26	Yoanys Quiala	SAC	39	Road black	2019/04/26 rivercats39 Yoanys Quiala",
"2019/04/26	Brody Koerner	SWB	24	Home white	2019/04/26 railriders24 Brody Koerner",
"2019/04/26	Reggie McClain	TAC	18	Home red	2019/04/26 rainiers18 Reggie McClain",
"2019/04/26	Chace Numata	TOL	12	Road navy	2019/04/26 mudhens12 Chace Numata",
"2019/04/27	Eduardo Del Rosario	SLK	2	Home white	2019/04/27 bees2 Eduardo Del Rosario",
"2019/04/27	Nick Tropeano	SLK	43	Home white	2019/04/27 bees43 Nick Tropeano",
"2019/04/28	James Pazos	ABQ	48	Road black	2019/04/28 isotopes48 James Pazos",
"2019/04/28	Tayler Saucedo	BFL	39	Road gray	2019/04/28 bisons39 Tayler Saucedo",
"2019/04/28	Joel Booker	CHR	26	Home white	2019/04/28 knights26 Joel Booker",
"2019/04/28	Austin Pruitt	DHB	23	Road blue	2019/04/28 bulls23 Austin Pruitt",
"2019/04/28	Dario Agrazal	INA	22	Road red	2019/04/28 indians22 Dario Agrazal",
"2019/04/28	Mike Montgomery	IWA	39	Home white	2019/04/28 cubs39 Mike Montgomery",
"2019/04/28	Jimmy Yacabonis	NFK	44	Road green	2019/04/28 tides44 Jimmy Yacabonis",
"2019/04/28	Tyler Herb	NFK	47	Road green	2019/04/28 tides47 Tyler Herb",
"2019/04/28	Erick Salcedo	SLK	5	Home black	2019/04/28 bees5 Erick Salcedo",
"2019/04/28	Jaime Barria	SLK	26	Home black	2019/04/28 bees26 Jaime Barria",
"2019/04/28	Simon Mathews	SLK	16	Home black	2019/04/28 bees16 Simon Mathews",
"2019/04/28	Anthony Misiewicz	TAC	18	Home Tacoma Giants	2019/04/28 rainiers18 Anthony Misiewicz",
"2019/04/28	Jonathon Niese	TAC	32	Home Tacoma Giants	2019/04/28 rainiers32 Jonathon Niese",
"2019/04/29	William Ouellette	BFL	58	Home white red hat	2019/04/29 bisons58 William Ouellette",
"2019/04/29	Matt Foster	CHR	22	Home white	2019/04/29 knights22 Matt Foster",
"2019/04/29	Anthony Bemboom	DHB	15	Home blue	2019/04/29 bulls15 Anthony Bemboom",
"2019/04/29	Christian Arroyo	DHB	24	Home blue	2019/04/29 bulls24 Christian Arroyo",
"2019/04/29	Edwin Jackson	LVG	37	Road navy	2019/04/29 aviators37 Edwin Jackson",
"2019/04/29	Norge Ruiz	LVG	41	Road navy	2019/04/29 aviators41 Norge Ruiz",
"2019/04/29	Ali Castillo	LHV	3	Home white	2019/04/29 ironpigs3 Ali Castillo",
"2019/04/29	Anthony Shew	MEM	55	Road navy	2019/04/29 redbirds55 Anthony Shew",
"2019/04/29	Eduardo Núñez	PAW	22	Road navy	2019/04/29 redsox22 Eduardo Núñez",
"2019/04/29	Carlos Sano	SAC	59	Road red	2019/04/29 rivercats59 Carlos Sano",
"2019/04/29	Olbis Parra	SAC	22	Road red	2019/04/29 rivercats22 Olbis Parra",
"2019/04/29	Blake Allemand	SAN	7	Road gray	2019/04/29 missions7 Blake Allemand",
"2019/04/29	Dustin Peterson	TOL	23	Home white	2019/04/29 mudhens23 Dustin Peterson",
"2019/04/29	Spenser Watkins	TOL	43	Home white	2019/04/29 mudhens43 Spenser Watkins",
"2019/04/30	Connor Walsh	CHR	16	Home white	2019/04/30 knights16 Connor Walsh",
"2019/04/30	Jose Nin	CHR	20	Home white	2019/04/30 knights20 Jose Nin",
"2019/04/30	Tyler Krieger	CLB	8	Road gray	2019/04/30 clippers8 Tyler Krieger",
"2019/04/30	Boog Powell	ELP	2	Road black	2019/04/30 chihuahuas2 Boog Powell",
"2019/04/30	Dillon Overton	ELP	8	Road black	2019/04/30 chihuahuas8 Dillon Overton",
"2019/04/30	José Osuna	INA	43	Home white	2019/04/30 indians43 José Osuna",
"2019/04/30	Lewis Brinson	NOR	6	Home white	2019/04/30 babycakes6 Lewis Brinson",
"2019/04/30	Jesús Sucre	NFK	40	Road orange	2019/04/30 tides40 Jesús Sucre",
"2019/04/30	Johnny Slater	TAC	19	Road navy	2019/04/30 rainiers19 Johnny Slater",
"2019/04/30	Mallex Smith	TAC	8	Road navy	2019/04/30 rainiers8 Mallex Smith",
"2019/05/01	Daniel Gonzalez	CHR	9	Home black	2019/05/01 knights9 Daniel Gonzalez",
"2019/05/01	Matt Reistetter	FRE	2	Home red	2019/05/01 grizzlies2 Matt Reistetter",
"2019/05/01	Zack Soria	GWI	2	Road gray	2019/05/01 stripers2 Zack Soria",
"2019/05/01	Matt Olson	LVG	29	Road gray	2019/05/01 aviators29 Matt Olson",
"2019/05/01	Logan Bawcom	OKC	32	Home white	2019/05/01 dodgers32 Logan Bawcom",
"2019/05/01	Michael Bowden	OKC	4	Home white	2019/05/01 dodgers4 Michael Bowden",
"2019/05/01	Justin De Fratus	OKC	35	Home white	2019/05/01 dodgers35 Justin De Fratus",
"2019/05/01	Ben Taylor	REN	27	Home navy	2019/05/01 aces27 Ben Taylor",
"2019/05/01	Angel Perdomo	SAN	40	Road navy	2019/05/01 missions40 Angel Perdomo",
"2019/05/01	Alex Wilson	SAN	19	Road navy	2019/05/01 missions19 Alex Wilson",
"2019/05/01	Kaleb Ort	SWB	90	Home white	2019/05/01 railriders90 Kaleb Ort",
"2019/05/01	Josh Lester	TOL	21	Home red	2019/05/01 mudhens21 Josh Lester",
"2019/05/02	Hidekel Gonzalez	ABQ	9	Home white red hat	2019/05/02 isotopes9 Hidekel Gonzalez",
"2019/05/02	Ryan Feierabend	BFL	32	Home white red hat	2019/05/02 bisons32 Ryan Feierabend",
"2019/05/02	Ricardo Pinto	DHB	26	Home blue	2019/05/02 bulls26 Ricardo Pinto",
"2019/05/02	Jordan Harrison	GWI	59	Road gray	2019/05/02 stripers59 Jordan Harrison",
"2019/05/02	Seth McGarry	LHV	47	Home white	2019/05/02 ironpigs47 Seth McGarry",
"2019/05/02	Luis Gonzalez	LOU	31	Road gray	2019/05/02 bats31 Luis Gonzalez",
"2019/05/02	Seth Maness	NVL	49	Home throwback	2019/05/02 sounds49 Seth Maness",
"2019/05/02	Louis Head	OKC	26	Home white	2019/05/02 dodgers26 Louis Head",
"2019/05/02	Shane Peterson	OKC	35	Home white	2019/05/02 dodgers35 Shane Peterson",
"2019/05/02	Devin Smeltzer	ROC	21	Road black	2019/05/02 redwings21 Devin Smeltzer",
"2019/05/02	Caleb Baragar	SAC	56	Road black	2019/05/02 rivercats56 Caleb Baragar",
"2019/05/02	Francisco Peña	SAC	23	Road black	2019/05/02 rivercats23 Francisco Peña",
"2019/05/02	Donnie Hart	SAN	14	Road navy	2019/05/02 missions14 Donnie Hart",
"2019/05/02	Jacob Barnes	SAN	25	Road navy	2019/05/02 missions25 Jacob Barnes",
"2019/05/02	Sean Burnett	SYR	22	Road gray	2019/05/02 mets22 Sean Burnett",
"2019/05/02	Nolan Blackwood	TOL	29	Home white	2019/05/02 mudhens29 Nolan Blackwood",
"2019/05/03	Matt Tomshaw	CHR	28	Road black	2019/05/03 knights28 Matt Tomshaw",
"2019/05/03	James Karinchak	CLB	35	Road navy	2019/05/03 clippers35 James Karinchak",
"2019/05/03	Luis Perdomo	ELP	5	Home white	2019/05/03 chihuahuas5 Luis Perdomo",
"2019/05/03	Paco Rodríguez	ELP	20	Home white	2019/05/03 chihuahuas20 Paco Rodríguez",
"2019/05/03	Mario Sanchez	FRE	20	Road gray	2019/05/03 grizzlies20 Mario Sanchez",
"2019/05/03	Nick Lovullo	PAW	3	Home white	2019/05/03 redsox3 Nick Lovullo",
"2019/05/03	Stephen Wrenn	RRK	5	Road Copa Chupacabras de Round Rock	2019/05/03 express5 Stephen Wrenn",
"2019/05/03	Brandon Van Horn	SAC	15	Home orange	2019/05/03 rivercats15 Brandon Van Horn",
"2019/05/03	John Curtiss	SLK	29	Road black	2019/05/03 bees29 John Curtiss",
"2019/05/03	Dominic Smith	SYR	3	Home orange	2019/05/03 mets3 Dominic Smith",
"2019/05/04	Phillip Diehl	ABQ	46	Road black	2019/05/04 isotopes46 Phillip Diehl",
"2019/05/04	Kirby Snead	BFL	52	Home white blue hat	2019/05/04 bisons52 Kirby Snead",
"2019/05/04	Arturo Reyes	DHB	11	Home white	2019/05/04 bulls11 Arturo Reyes",
"2019/05/04	Connor Panas	ELP	40	Home black	2019/05/04 chihuahuas40 Connor Panas",
"2019/05/04	Jesse Biddle	GWI	19	Road gray	2019/05/04 stripers19 Jesse Biddle",
"2019/05/04	Pablo Reyes	INA	3	Home white	2019/05/04 indians3 Pablo Reyes",
"2019/05/04	Sean Keselica	INA	31	Home white	2019/05/04 indians31 Sean Keselica",
"2019/05/04	Xavier Cedeño	IWA	29	Road red	2019/05/04 cubs29 Xavier Cedeño",
"2019/05/04	Collin Theroux	LVG	18	Home navy	2019/05/04 aviators18 Collin Theroux",
"2019/05/04	Scott Schebler	LOU	15	Road red	2019/05/04 bats15 Scott Schebler",
"2019/05/04	Pedro Perez	NFK	53	Home Copa Pajaritos de Norfolk	2019/05/04 tides53 Pedro Perez",
"2019/05/04	Justin De Fratus	OKC	32	Road royal	2019/05/04 dodgers32 Justin De Fratus",
"2019/05/04	Olbis Parra	SAC	54	Home alt white	2019/05/04 rivercats54 Olbis Parra",
"2019/05/04	Patrick Sandoval	SLK	30	Road gray	2019/05/04 bees30 Patrick Sandoval",
"2019/05/04	Jed Lowrie	SYR	2	Home white	2019/05/04 mets2 Jed Lowrie",
"2019/05/04	Mickey Jannis	SYR	9	Home white	2019/05/04 mets9 Mickey Jannis",
"2019/05/04	P.J. Conlon	SYR	29	Home white	2019/05/04 mets29 P.J. Conlon",
"2019/05/04	Austin Adams	TAC	19	Home white	2019/05/04 rainiers19 Austin Adams",
"2019/05/04	Joe Navilhon	TOL	11	Home white	2019/05/04 mudhens11 Joe Navilhon",
"2019/05/05	Chris Rusin	ABQ	50	Road Copa Mariachis de Nuevo Mexico	2019/05/05 isotopes50 Chris Rusin",
"2019/05/05	Ben Revere	BFL	11	Home powder affiliate	2019/05/05 bisons11 Ben Revere",
"2019/05/05	José Ruiz	CHR	36	Road black	2019/05/05 knights36 José Ruiz",
"2019/05/05	Justin Nicolino	CHR	30	Road black	2019/05/05 knights30 Justin Nicolino",
"2019/05/05	Adam Rosales	CLB	27	Road navy	2019/05/05 clippers27 Adam Rosales",
"2019/05/05	Evan Mitchell	CLB	43	Road navy	2019/05/05 clippers43 Evan Mitchell",
"2019/05/05	Chris Dominguez	FRE	48	Road gray	2019/05/05 grizzlies48 Chris Dominguez",
"2019/05/05	JJ Santa Cruz	SAC	26	Home Copa Dorados de Sacramento	2019/05/05 rivercats26 JJ Santa Cruz",
"2019/05/05	José Suarez	SLK	17	Road Copa Abejas de Salt Lake	2019/05/05 bees17 José Suarez",
"2019/05/05	Jimmy Nelson	SAN	28	Home Copa blue Flying Chanclas de San Antonio	2019/05/05 missions28 Jimmy Nelson",
"2019/05/05	J.R. Davis	TAC	9	Home Copa La Familia de Tacoma	2019/05/05 rainiers9 J.R. Davis",
"2019/05/05	Will Vest	TOL	14	Home red	2019/05/05 mudhens14 Will Vest",
"2019/05/06	Jacob Hannemann	IWA	21	Road red	2019/05/06 cubs21 Jacob Hannemann",
"2019/05/06	Jose Bravo	RRK	5	Road gray	2019/05/06 express5 Jose Bravo",
"2019/05/06	Levi Michael	SAC	5	Home white	2019/05/06 rivercats5 Levi Michael",
"2019/05/06	Olbis Parra	SAC	47	Home white	2019/05/06 rivercats47 Olbis Parra",
"2019/05/06	Adrian De Horta	SLK	33	Road black	2019/05/06 bees33 Adrian De Horta",
"2019/05/07	Francisco Rios	BFL	45	Road gray	2019/05/07 bisons45 Francisco Rios",
"2019/05/07	Adam Engel	CHR	11	Road black	2019/05/07 knights11 Adam Engel",
"2019/05/07	Iván De Jesús Jr.	CHR	12	Road black	2019/05/07 knights12 Iván De Jesús Jr.",
"2019/05/07	Jake Brentz	INA	47	Road gray	2019/05/07 indians47 Jake Brentz",
"2019/05/07	Narciso Crook	LOU	25	Home white	2019/05/07 bats25 Narciso Crook",
"2019/05/07	Tony Cingrani	OKC	32	Home white	2019/05/07 dodgers32 Tony Cingrani",
"2019/05/07	Matthew Kent	PAW	22	Road navy	2019/05/07 redsox22 Matthew Kent",
"2019/05/07	Addison Reed	ROC	48	Home white	2019/05/07 redwings48 Addison Reed",
"2019/05/07	Aaron Wilkerson	SAN	29	Home navy	2019/05/07 missions29 Aaron Wilkerson",
"2019/05/07	Logan Morrison	SWB	5	Home white	2019/05/07 railriders5 Logan Morrison",
"2019/05/07	Chris Mazza	SYR	10	Road orange	2019/05/07 mets10 Chris Mazza",
"2019/05/07	Stephen Villines	SYR	40	Road orange	2019/05/07 mets40 Stephen Villines",
"2019/05/07	Ryan Court	TAC	18	Home white	2019/05/07 rainiers18 Ryan Court",
"2019/05/08	Kyle McGrath	ELP	30	Home El Paso Diablos	2019/05/08 chihuahuas30 Kyle McGrath",
"2019/05/08	JB Shuck	INA	15	Road gray	2019/05/08 indians15 JB Shuck",
"2019/05/08	Nick Martini	LVG	38	Home white	2019/05/08 aviators38 Nick Martini",
"2019/05/08	Carlos Martinez	MEM	18	Home white	2019/05/08 redbirds18 Carlos Martinez",
"2019/05/08	Jordan Milbrath	NOR	36	Road gray	2019/05/08 babycakes36 Jordan Milbrath",
"2019/05/08	Samir Dueñez	OMA	39	Home royal	2019/05/08 stormchasers39 Samir Dueñez",
"2019/05/08	Michael Kohn	REN	44	Road navy	2019/05/08 aces44 Michael Kohn",
"2019/05/08	Daniel Camarena	SWB	19	Home white	2019/05/08 railriders19 Daniel Camarena",
"2019/05/08	Tyler Wade	SWB	9	Home white	2019/05/08 railriders9 Tyler Wade",
"2019/05/09	Pat Dean	ABQ	53	Road red	2019/05/09 isotopes53 Pat Dean",
"2019/05/09	Luis Escobar	INA	16	Road red	2019/05/09 indians16 Luis Escobar",
"2019/05/09	Matt Eckelman	INA	35	Road red	2019/05/09 indians35 Matt Eckelman",
"2019/05/09	Robel García	IWA	3	Road blue	2019/05/09 cubs3 Robel García",
"2019/05/09	Alexis Rivero	LHV	35	Home white	2019/05/09 ironpigs35 Alexis Rivero",
"2019/05/09	Luke Leftwich	LHV	15	Home white	2019/05/09 ironpigs15 Luke Leftwich",
"2019/05/09	Kramer Robertson	MEM	56	Home throwback	2019/05/09 redbirds56 Kramer Robertson",
"2019/05/09	Delino DeShields	NVL	1	Road red white panel hat	2019/05/09 sounds1 Delino DeShields",
"2019/05/09	Jake Lemoine	NVL	55	Road red white panel hat	2019/05/09 sounds55 Jake Lemoine",
"2019/05/09	Luis Vasquez	OKC	19	Home royal	2019/05/09 dodgers19 Luis Vasquez",
"2019/05/09	Kevin Ginkel	REN	43	Road gray	2019/05/09 aces43 Kevin Ginkel",
"2019/05/09	Vinny Nittoli	REN	20	Road gray	2019/05/09 aces20 Vinny Nittoli",
"2019/05/09	Gio Brusa	SAC	6	Home black	2019/05/09 rivercats6 Gio Brusa",
"2019/05/09	Ryan Howard	SAC	15	Home black	2019/05/09 rivercats15 Ryan Howard",
"2019/05/10	Tim Melville	ABQ	38	Road purple	2019/05/10 isotopes38 Tim Melville",
"2019/05/10	Ross Detwiler	CHR	9	Home white	2019/05/10 knights9 Ross Detwiler",
"2019/05/10	Paulo Orlando	CHR	16	Home white	2019/05/10 knights16 Paulo Orlando",
"2019/05/10	A.J. Minter	GWI	59	Home green	2019/05/10 stripers59 A.J. Minter",
"2019/05/10	Mark Canha	LVG	2	Home white	2019/05/10 aviators2 Mark Canha",
"2019/05/10	Miguel Sanó	ROC	32	Home white	2019/05/10 redwings32 Miguel Sanó",
"2019/05/10	Brock Stassi	SAC	7	Home orange	2019/05/10 rivercats7 Brock Stassi",
"2019/05/10	Dillon McNamara	SAC	26	Home orange	2019/05/10 rivercats26 Dillon McNamara",
"2019/05/10	Jandel Gustave	SAC	47	Home orange	2019/05/10 rivercats47 Jandel Gustave",
"2019/05/10	Billy Cooke	TAC	46	Home red	2019/05/10 rainiers46 Billy Cooke",
"2019/05/10	Chasen Bradford	TAC	25	Home red	2019/05/10 rainiers25 Chasen Bradford",
"2019/05/10	Connor Kopach	TAC	12	Home red	2019/05/10 rainiers12 Connor Kopach",
"2019/05/10	David Sheaffer	TAC	23	Home red	2019/05/10 rainiers23 David Sheaffer",
"2019/05/10	Zac Reininger	TOL	35	Road navy	2019/05/10 mudhens35 Zac Reininger",
"2019/05/11	Max Moroff	CLB	8	Home navy	2019/05/11 clippers8 Max Moroff",
"2019/05/11	Zach Plesac	CLB	30	Home navy	2019/05/11 clippers30 Zach Plesac",
"2019/05/11	A.J. Kennedy	ELP	12	Road black	2019/05/11 chihuahuas12 A.J. Kennedy",
"2019/05/11	Victor Caratini	IWA	34	Home white	2019/05/11 cubs34 Victor Caratini",
"2019/05/11	Josh Fields	NVL	14	Road red white panel hat	2019/05/11 sounds14 Josh Fields",
"2019/05/11	Josh Roeder	NOR	14	Home white	2019/05/11 babycakes14 Josh Roeder",
"2019/05/11	Josh Thole	OKC	18	Road royal	2019/05/11 dodgers18 Josh Thole",
"2019/05/11	Ronel Blanco	RRK	58	Home rainbow affiliate	2019/05/11 express58 Ronel Blanco",
"2019/05/11	Drew VerHagen	TOL	36	Road navy	2019/05/11 mudhens36 Drew VerHagen",
"2019/05/11	Eduardo Jiménez	TOL	29	Road navy	2019/05/11 mudhens29 Eduardo Jiménez",
"2019/05/12	Andrew Sopko	BFL	36	Road gray	2019/05/12 bisons36 Andrew Sopko",
"2019/05/12	Junichi Tazawa	IWA	39	Home blue	2019/05/12 cubs39 Junichi Tazawa",
"2019/05/12	J.B. Wendelken	LVG	57	Home navy	2019/05/12 aviators57 J.B. Wendelken",
"2019/05/12	Ryan Atkinson	REN	29	Home white	2019/05/12 aces29 Ryan Atkinson",
"2019/05/12	Zack Weiss	ROC	50	Home white	2019/05/12 redwings50 Zack Weiss",
"2019/05/13	Garrett Hampson	ABQ	4	Road black	2019/05/13 isotopes4 Garrett Hampson",
"2019/05/13	Michael Cantu	ELP	24	Road black	2019/05/13 chihuahuas24 Michael Cantu",
"2019/05/13	Michael Blazek	FRE	24	Home white	2019/05/13 grizzlies24 Michael Blazek",
"2019/05/13	Parker Dunshee	LVG	29	Home white	2019/05/13 aviators29 Parker Dunshee",
"2019/05/13	Caleb Ferguson	OKC	9	Road royal	2019/05/13 dodgers9 Caleb Ferguson",
"2019/05/13	Justin Vernia	REN	44	Home navy	2019/05/13 aces44 Justin Vernia",
"2019/05/13	Chase Anderson	SAN	12	Road gray	2019/05/13 missions12 Chase Anderson",
"2019/05/13	Wade LeBlanc	TAC	28	Road red	2019/05/13 rainiers28 Wade LeBlanc",
"2019/05/14	Eloy Jiménez	CHR	20	Home white	2019/05/14 knights20 Eloy Jiménez",
"2019/05/14	Huascar Ynoa	GWI	20	Road green	2019/05/14 stripers20 Huascar Ynoa",
"2019/05/14	Patrick Weigel	GWI	50	Road green	2019/05/14 stripers50 Patrick Weigel",
"2019/05/14	Lonnie Chisenhall	INA	13	Home white	2019/05/14 indians13 Lonnie Chisenhall",
"2019/05/14	Mitch White	OKC	16	Road royal	2019/05/14 dodgers16 Mitch White",
"2019/05/14	Jake Cave	ROC	15	Road black	2019/05/14 redwings15 Jake Cave",
"2019/05/14	Luis Arraez	ROC	9	Road black	2019/05/14 redwings9 Luis Arraez",
"2019/05/14	Brody Koerner	SWB	90	Road gray	2019/05/14 railriders90 Brody Koerner",
"2019/05/14	Kyle Seager	TAC	3	Road navy	2019/05/14 rainiers3 Kyle Seager",
"2019/05/14	Jake Rogers	TOL	12	Home white	2019/05/14 mudhens12 Jake Rogers",
"2019/05/14	Tim Adleman	TOL	39	Home white	2019/05/14 mudhens39 Tim Adleman",
"2019/05/15	Jimmy Cordero	BFL	28	Home white blue hat	2019/05/15 bisons28 Jimmy Cordero",
"2019/05/15	Thomas Pannone	BFL	48	Home white blue hat	2019/05/15 bisons48 Thomas Pannone",
"2019/05/15	José De León	DHB	37	Home white	2019/05/15 bulls37 José De León",
"2019/05/15	Brian Johnson	PAW	61	Home white	2019/05/15 redsox61 Brian Johnson",
"2019/05/15	Joe Harvey	SWB	35	Road gray	2019/05/15 railriders35 Joe Harvey",
"2019/05/16	Sócrates Brito	BFL	51	Home white blue hat	2019/05/16 bisons51 Sócrates Brito",
"2019/05/16	Adbert Alzolay	IWA	29	Home blue	2019/05/16 cubs29 Adbert Alzolay",
"2019/05/16	Wei-Chieh Huang	NVL	5	Road red white panel hat	2019/05/16 sounds5 Wei-Chieh Huang",
"2019/05/16	Adam McCreery	OKC	36	Home white	2019/05/16 dodgers36 Adam McCreery",
"2019/05/16	Zach Reks	OKC	4	Home white	2019/05/16 dodgers4 Zach Reks",
"2019/05/16	Matt Szczur	REN	8	Home navy	2019/05/16 aces8 Matt Szczur",
"2019/05/16	José Urquidy	RRK	39	Home white	2019/05/16 express39 José Urquidy",
"2019/05/17	Matt Whitehouse	CLB	43	Road gray	2019/05/17 clippers43 Matt Whitehouse",
"2019/05/17	Cody Tyler	ELP	14	Road black	2019/05/17 chihuahuas14 Cody Tyler",
"2019/05/17	Wilmer Difo	FRE	15	Home white	2019/05/17 grizzlies15 Wilmer Difo",
"2019/05/17	Richard Rodríguez	INA	48	Home red	2019/05/17 indians48 Richard Rodríguez",
"2019/05/17	Abdallah Aris	LHV	22	Road navy	2019/05/17 ironpigs22 Abdallah Aris",
"2019/05/17	Kyle Arjona	LHV	62	Road navy	2019/05/17 ironpigs62 Kyle Arjona",
"2019/05/17	Dominic Leone	MEM	46	Road gray	2019/05/17 redbirds46 Dominic Leone",
"2019/05/17	Evan Kruczynski	MEM	35	Road gray	2019/05/17 redbirds35 Evan Kruczynski",
"2019/05/17	Carlos Hernandez	TAC	28	Road navy	2019/05/17 rainiers28 Carlos Hernandez",
"2019/05/17	Christian Pedrol	TAC	8	Road navy	2019/05/17 rainiers8 Christian Pedrol",
"2019/05/17	Tyler Danish	TAC	19	Road navy	2019/05/17 rainiers19 Tyler Danish",
"2019/05/18	Clayton Richard	BFL	46	Home red	2019/05/18 bisons46 Clayton Richard",
"2019/05/18	Cameron Rupp	LVG	37	Road navy	2019/05/18 aviators37 Cameron Rupp",
"2019/05/18	Thomas Eshelman	LHV	37	Road gray	2019/05/18 ironpigs37 Thomas Eshelman",
"2019/05/18	Marco Hernández	PAW	3	Home red	2019/05/18 redsox3 Marco Hernández",
"2019/05/18	Victor Tademo	ROC	9	Road gray	2019/05/18 redwings9 Victor Tademo",
"2019/05/18	Justin Bour	SLK	37	Home white	2019/05/18 bees37 Justin Bour",
"2019/05/18	José Rodríguez	SLK	16	Home white	2019/05/18 bees16 José Rodríguez",
"2019/05/18	Cory Spangenberg	SAN	5	Home navy	2019/05/18 missions5 Cory Spangenberg",
"2019/05/18	Sam Tuivailala	TAC	35	Road red	2019/05/18 rainiers35 Sam Tuivailala",
"2019/05/18	Trent Szkutnik	TOL	35	Home red	2019/05/18 mudhens35 Trent Szkutnik",
"2019/05/19	Odrisamer Despaigne	CHR	19	Home white	2019/05/19 knights19 Odrisamer Despaigne",
"2019/05/19	Gerardo Reyes	ELP	29	Road black	2019/05/19 chihuahuas29 Gerardo Reyes",
"2019/05/19	Logan Ondrusek	FRE	50	Home red	2019/05/19 grizzlies50 Logan Ondrusek",
"2019/05/19	Jose Antequera	LHV	33	Road gray	2019/05/19 ironpigs33 Jose Antequera",
"2019/05/19	Nick Williams	LHV	25	Road gray	2019/05/19 ironpigs25 Nick Williams",
"2019/05/19	Tanner English	ROC	8	Road red	2019/05/19 redwings8 Tanner English",
"2019/05/19	Mario Sanjur	SLK	6	Home black	2019/05/19 bees6 Mario Sanjur",
"2019/05/20	Andrew Stevenson	FRE	6	Home white	2019/05/20 grizzlies6 Andrew Stevenson",
"2019/05/20	Kit Scheetz	RRK	40	Home white	2019/05/20 express40 Kit Scheetz",
"2019/05/20	Andrew Heaney	SLK	2	Home Salt Lake Golden Spikes	2019/05/20 bees2 Andrew Heaney",
"2019/05/20	Roberto Peña	SLK	31	Home Salt Lake Golden Spikes	2019/05/20 bees31 Roberto Peña",
"2019/05/20	Zac Ryan	SLK	28	Home Salt Lake Golden Spikes	2019/05/20 bees28 Zac Ryan",
"2019/05/21	Nicky Delmonico	CHR	4	Road black	2019/05/21 knights4 Nicky Delmonico",
"2019/05/21	Matt Duffy	DHB	13	Road blue	2019/05/21 bulls13 Matt Duffy",
"2019/05/21	Andrés Muñoz	ELP	40	Home black	2019/05/21 chihuahuas40 Andrés Muñoz",
"2019/05/21	Francisco Mejía	ELP	14	Home black	2019/05/21 chihuahuas14 Francisco Mejía",
"2019/05/21	Kevin McGowan	FRE	12	Road red	2019/05/21 grizzlies12 Kevin McGowan",
"2019/05/21	JD Hammer	LHV	31	Home white	2019/05/21 ironpigs31 JD Hammer",
"2019/05/21	Alberti Chavez	LOU	29	Home white	2019/05/21 bats29 Alberti Chavez",
"2019/05/21	Alex Powers	LOU	38	Home white	2019/05/21 bats38 Alex Powers",
"2019/05/21	Scott Heineman	NVL	44	Home navy	2019/05/21 sounds44 Scott Heineman",
"2019/05/21	Stephen Gonsalves	ROC	53	Home black	2019/05/21 redwings53 Stephen Gonsalves",
"2019/05/21	Gabriel Valdez	RRK	53	Home white	2019/05/21 express53 Gabriel Valdez",
"2019/05/21	Kaleb Ort	SWB	37	Home white	2019/05/21 railriders37 Kaleb Ort",
"2019/05/21	Arismendy Alcántara	SYR	10	Road orange	2019/05/21 mets10 Arismendy Alcántara",
"2019/05/22	Buddy Boshers	BFL	50	Road gray	2019/05/22 bisons50 Buddy Boshers",
"2019/05/22	Connor Walsh	CHR	4	Road black	2019/05/22 knights4 Connor Walsh",
"2019/05/22	Dioner Navarro	CLB	17	Road navy	2019/05/22 clippers17 Dioner Navarro",
"2019/05/22	Riley Ferrell	NOR	35	Home navy	2019/05/22 babycakes35 Riley Ferrell",
"2019/05/22	Chandler Shepherd	NFK	37	Home white	2019/05/22 tides37 Chandler Shepherd",
"2019/05/22	Offerman Collado	OMA	44	Home white	2019/05/22 stormchasers44 Offerman Collado",
"2019/05/22	Travis Shaw	SAN	18	Road navy	2019/05/22 missions18 Travis Shaw",
"2019/05/22	Mike Wright Jr.	TAC	12	Home navy	2019/05/22 rainiers12 Mike Wright Jr.",
"2019/05/23	Noel Cuevas	ABQ	34	Road purple	2019/05/23 isotopes34 Noel Cuevas",
"2019/05/23	Neil Ramírez	CLB	36	Home navy	2019/05/23 clippers36 Neil Ramírez",
"2019/05/23	Chad Sobotka	GWI	40	Home Copa Xolos de Gwinnett	2019/05/23 stripers40 Chad Sobotka",
"2019/05/23	Reed Garrett	NVL	43	Home throwback	2019/05/23 sounds43 Reed Garrett",
"2019/05/23	Micah Brown	NOR	14	Home 1942 Pelicans throwback	2019/05/23 babycakes14 Micah Brown",
"2019/05/23	Braxton Lee	SYR	17	Road orange	2019/05/23 mets17 Braxton Lee",
"2019/05/23	Rubén Tejada	SYR	1	Road orange	2019/05/23 mets1 Rubén Tejada",
"2019/05/24	Turner Larkins	BFL	68	Road gray	2019/05/24 bisons68 Turner Larkins",
"2019/05/24	Connor Panas	ELP	21	Home black	2019/05/24 chihuahuas21 Connor Panas",
"2019/05/24	Corey Dickerson	INA	27	Road gray	2019/05/24 indians27 Corey Dickerson",
"2019/05/24	Jose Antequera	LHV	18	Home black	2019/05/24 ironpigs18 Jose Antequera",
"2019/05/24	Johendí Jiminian	LOU	44	Home white	2019/05/24 bats44 Johendí Jiminian",
"2019/05/24	Rodrigo Vigil	NOR	13	Home navy	2019/05/24 babycakes13 Rodrigo Vigil",
"2019/05/24	Francisco Jimenez	NFK	26	Road gray	2019/05/24 tides26 Francisco Jimenez",
"2019/05/24	Joey Rickard	NFK	4	Road gray	2019/05/24 tides4 Joey Rickard",
"2019/05/24	Justin De Fratus	OKC	33	Road gray	2019/05/24 dodgers33 Justin De Fratus",
"2019/05/24	Adam Lau	PAW	49	Road navy	2019/05/24 redsox49 Adam Lau",
"2019/05/24	Bradin Hagens	REN	47	Road gray	2019/05/24 aces47 Bradin Hagens",
"2019/05/24	Chris Mazza	SYR	2	Home white	2019/05/24 mets2 Chris Mazza",
"2019/05/24	Joe Zanghi	SYR	25	Home white	2019/05/24 mets25 Joe Zanghi",
"2019/05/24	Stephen Nogosek	SYR	22	Home white	2019/05/24 mets22 Stephen Nogosek",
"2019/05/24	Robert Perez Jr.	TAC	4	Home red	2019/05/24 rainiers4 Robert Perez Jr.",
"2019/05/25	Daniel Gonzalez	CHR	29	Home white	2019/05/25 knights29 Daniel Gonzalez",
"2019/05/25	Daniel Johnson	CLB	2	Home white	2019/05/25 clippers2 Daniel Johnson",
"2019/05/25	George Kontos	FRE	49	Home black	2019/05/25 grizzlies49 George Kontos",
"2019/05/25	Keone Kela	INA	13	Road gray	2019/05/25 indians13 Keone Kela",
"2019/05/25	Pedro Vasquez	INA	35	Road gray	2019/05/25 indians35 Pedro Vasquez",
"2019/05/25	Mark Zagunis	IWA	4	Road blue	2019/05/25 cubs4 Mark Zagunis",
"2019/05/25	Josh Tols	LHV	31	Home white	2019/05/25 ironpigs31 Josh Tols",
"2019/05/25	Randy Dobnak	ROC	53	Home white	2019/05/25 redwings53 Randy Dobnak",
"2019/05/25	Brandon Bielak	RRK	12	Road navy	2019/05/25 express12 Brandon Bielak",
"2019/05/25	Dalton Combs	SAC	35	Road red	2019/05/25 rivercats35 Dalton Combs",
"2019/05/25	Luke Bard	SLK	2	Home Military Appreciation	2019/05/25 bees2 Luke Bard",
"2019/05/25	Shawn Semple	SWB	60	Road gray	2019/05/25 railriders60 Shawn Semple",
"2019/05/25	Dylan Moore	TAC	12	Road navy	2019/05/25 rainiers12 Dylan Moore",
"2019/05/25	Luis Liberato	TAC	53	Road navy	2019/05/25 rainiers53 Luis Liberato",
"2019/05/25	Ethan DeCaster	TOL	41	Road red	2019/05/25 mudhens41 Ethan DeCaster",
"2019/05/25	Jordy Mercer	TOL	14	Road red	2019/05/25 mudhens14 Jordy Mercer",
"2019/05/26	Brendan McKay	DHB	33	Road gray	2019/05/26 bulls33 Brendan McKay",
"2019/05/26	Casey Sadler	DHB	12	Road gray	2019/05/26 bulls12 Casey Sadler",
"2019/05/26	Jonathan Aro	GWI	60	Home throwback	2019/05/26 stripers60 Jonathan Aro",
"2019/05/26	Wendolyn Bautista	LOU	47	Home red	2019/05/26 bats47 Wendolyn Bautista",
"2019/05/26	Sean Poppen	ROC	59	Home white	2019/05/26 redwings59 Sean Poppen",
"2019/05/26	Lorenzo Quintana	RRK	10	Road navy	2019/05/26 express10 Lorenzo Quintana",
"2019/05/26	Michael O'Neill	SAN	12	Road gray	2019/05/26 missions12 Michael O'Neill",
"2019/05/26	Brady Lail	SWB	25	Road gray	2019/05/26 railriders25 Brady Lail",
"2019/05/26	Joe Shaw	SYR	36	Home orange	2019/05/26 mets36 Joe Shaw",
"2019/05/26	Tim Peterson	SYR	17	Home orange	2019/05/26 mets17 Tim Peterson",
"2019/05/26	Gregory Soto	TOL	54	Road red	2019/05/26 mudhens54 Gregory Soto",
"2019/05/27	Noel Cuevas	ABQ	15	Home white	2019/05/27 isotopes15 Noel Cuevas",
"2019/05/27	Jonathan Cheshire	BFL	57	Road red	2019/05/27 bisons57 Jonathan Cheshire",
"2019/05/27	William Ouellette	BFL	64	Road red	2019/05/27 bisons64 William Ouellette",
"2019/05/27	Cal Quantrill	ELP	25	Road black	2019/05/27 chihuahuas25 Cal Quantrill",
"2019/05/27	Trevor Megill	ELP	24	Road black	2019/05/27 chihuahuas24 Trevor Megill",
"2019/05/27	Cam Vieaux	INA	39	Road gray	2019/05/27 indians39 Cam Vieaux",
"2019/05/27	Jung Ho Kang	INA	13	Road gray	2019/05/27 indians13 Jung Ho Kang",
"2019/05/27	Montana DuRapau	INA	43	Road gray	2019/05/27 indians43 Montana DuRapau",
"2019/05/27	Michael Rucker	IWA	17	Road blue	2019/05/27 cubs17 Michael Rucker",
"2019/05/27	Tim Collins	IWA	11	Road blue	2019/05/27 cubs11 Tim Collins",
"2019/05/27	Trey McNutt	LVG	34	Road gray	2019/05/27 aviators34 Trey McNutt",
"2019/05/27	Parker Bugg	NOR	38	Home white	2019/05/27 babycakes38 Parker Bugg",
"2019/05/27	Tyler Kinley	NOR	10	Home white	2019/05/27 babycakes10 Tyler Kinley",
"2019/05/27	Caleb Ferguson	OKC	32	Road gray	2019/05/27 dodgers32 Caleb Ferguson",
"2019/05/27	Sebastián Rivero	OMA	22	Home white	2019/05/27 stormchasers22 Sebastián Rivero",
"2019/05/27	Anibal Sierra	RRK	14	Road navy	2019/05/27 express14 Anibal Sierra",
"2019/05/27	Randall Delgado	SWB	38	Road gray	2019/05/27 railriders38 Randall Delgado",
"2019/05/28	Chris Rusin	ABQ	52	Home purple	2019/05/28 isotopes52 Chris Rusin",
"2019/05/28	Tanner Banks	CHR	20	Road black	2019/05/28 knights20 Tanner Banks",
"2019/05/28	Argenis Angulo	CLB	26	Road gray	2019/05/28 clippers26 Argenis Angulo",
"2019/05/28	Luis Vázquez	IWA	28	Road blue	2019/05/28 cubs28 Luis Vázquez",
"2019/05/28	Pedro Strop	IWA	25	Road blue	2019/05/28 cubs25 Pedro Strop",
"2019/05/28	Tristan Archer	LOU	44	Road red	2019/05/28 bats44 Tristan Archer",
"2019/05/28	Bud Jeter	REN	45	Home navy	2019/05/28 aces45 Bud Jeter",
"2019/05/29	Tyler Krieger	CLB	2	Road gray	2019/05/29 clippers2 Tyler Krieger",
"2019/05/29	James Bourque	FRE	22	Home red	2019/05/29 grizzlies22 James Bourque",
"2019/05/29	Adam Haseley	LHV	61	Road gray	2019/05/29 ironpigs61 Adam Haseley",
"2019/05/29	Pedro Payano	NVL	39	Home navy	2019/05/29 sounds39 Pedro Payano",
"2019/05/29	Pete Fairbanks	NVL	46	Home navy	2019/05/29 sounds46 Pete Fairbanks",
"2019/05/29	Tyler Depreta-Johnson	NVL	22	Home navy	2019/05/29 sounds22 Tyler Depreta-Johnson",
"2019/05/29	Tyler Pill	NVL	25	Home navy	2019/05/29 sounds25 Tyler Pill",
"2019/05/29	Justin De Fratus	OKC	45	Road royal gray panel hat	2019/05/29 dodgers45 Justin De Fratus",
"2019/05/29	Kyle Hart	PAW	17	Home red	2019/05/29 redsox17 Kyle Hart",
"2019/05/29	Joe Robbins	REN	9	Road gray	2019/05/29 aces9 Joe Robbins",
"2019/05/29	Josh Rojas	RRK	5	Road gray	2019/05/29 express5 Josh Rojas",
"2019/05/29	Didi Gregorius	SWB	18	Home white	2019/05/29 railriders18 Didi Gregorius",
"2019/05/29	Bryan Garcia	TOL	11	Home red	2019/05/29 mudhens11 Bryan Garcia",
"2019/05/29	Daniel Pinero	TOL	26	Home red	2019/05/29 mudhens26 Daniel Pinero",
"2019/05/30	Andrew Velazquez	DHB	44	Home blue	2019/05/30 bulls44 Andrew Velazquez",
"2019/05/30	José Pirela	ELP	5	Home black	2019/05/30 chihuahuas5 José Pirela",
"2019/05/30	Magneuris Sierra	NOR	5	Road navy	2019/05/30 babycakes5 Magneuris Sierra",
"2019/05/30	Gabe Speier	OMA	18	Road gray	2019/05/30 stormchasers18 Gabe Speier",
"2019/05/30	Chris Shaw	SAC	18	Home black	2019/05/30 rivercats18 Chris Shaw",
"2019/05/30	Reggie McClain	TAC	10	Road red	2019/05/30 rainiers10 Reggie McClain",
"2019/05/30	Carlos Torres	TOL	20	Home white	2019/05/30 mudhens20 Carlos Torres",
"2019/05/31	Kyle Freeland	ABQ	12	Home purple	2019/05/31 isotopes12 Kyle Freeland",
"2019/05/31	Franchy Cordero	ELP	27	Home white	2019/05/31 chihuahuas27 Franchy Cordero",
"2019/05/31	Yefry Ramírez	INA	48	Home red	2019/05/31 indians48 Yefry Ramírez",
"2019/05/31	R.J. Alaniz	LOU	51	Road Copa Murcielagos de Louisville	2019/05/31 bats51 R.J. Alaniz",
"2019/05/31	Hector Mendoza	MEM	28	Home white	2019/05/31 redbirds28 Hector Mendoza",
"2019/05/31	José Godoy	MEM	30	Home white	2019/05/31 redbirds30 José Godoy",
"2019/05/31	Angelo Mora	OKC	33	Road royal	2019/05/31 dodgers33 Angelo Mora",
"2019/05/31	Humberto Castellanos	RRK	38	Home white	2019/05/31 express38 Humberto Castellanos",
"2019/05/31	Daniel Zamora	SYR	3	Road orange	2019/05/31 mets3 Daniel Zamora",
"2019/05/31	Matt Kemp	SYR	27	Road orange	2019/05/31 mets27 Matt Kemp",
"2019/06/01	Joey Pulido	BFL	67	Road gray	2019/06/01 bisons67 Joey Pulido",
"2019/06/01	David Speer	CLB	35	Road red	2019/06/01 clippers35 David Speer",
"2019/06/01	Evan Mitchell	CLB	30	Road red	2019/06/01 clippers30 Evan Mitchell",
"2019/06/01	Jared Robinson	CLB	49	Road red	2019/06/01 clippers49 Jared Robinson",
"2019/06/01	Francisco Mejía	ELP	11	Home white	2019/06/01 chihuahuas11 Francisco Mejía",
"2019/06/01	Phil Maton	ELP	14	Home white	2019/06/01 chihuahuas14 Phil Maton",
"2019/06/01	Carlos González	IWA	9	Road blue	2019/06/01 cubs9 Carlos González",
"2019/06/01	Tony Barnette	IWA	11	Road blue	2019/06/01 cubs11 Tony Barnette",
"2019/06/01	Eric Stout	LOU	26	Road red	2019/06/01 bats26 Eric Stout",
"2019/06/01	Dedgar Jimenez	PAW	47	Home navy	2019/06/01 redsox47 Dedgar Jimenez",
"2019/06/01	John Ryan Murphy	REN	9	Road gray	2019/06/01 aces9 John Ryan Murphy",
"2019/06/01	Lucas Luetge	REN	57	Road gray	2019/06/01 aces57 Lucas Luetge",
"2019/06/01	Jake Haberer	TAC	36	Road navy	2019/06/01 rainiers36 Jake Haberer",
"2019/06/01	Jaycob Brugman	TAC	15	Road navy	2019/06/01 rainiers15 Jaycob Brugman",
"2019/06/01	Kelby Tomlinson	TAC	20	Road navy	2019/06/01 rainiers20 Kelby Tomlinson",
"2019/06/02	Matt Dermody	BFL	45	Road gray	2019/06/02 bisons45 Matt Dermody",
"2019/06/02	Caleb Frare	CHR	13	Road gray	2019/06/02 knights13 Caleb Frare",
"2019/06/02	Rob Kaminsky	CLB	30	Road gray	2019/06/02 clippers30 Rob Kaminsky",
"2019/06/02	Alex Dickerson	ELP	21	Home red	2019/06/02 chihuahuas21 Alex Dickerson",
"2019/06/02	Scott Kapers	NVL	48	Home red	2019/06/02 sounds48 Scott Kapers",
"2019/06/02	Louis Coleman	SYR	25	Road orange	2019/06/02 mets25 Louis Coleman",
"2019/06/03	Matt Whitehouse	CLB	35	Home white	2019/06/03 clippers35 Matt Whitehouse",
"2019/06/03	Alex Blandino	LOU	2	Home white	2019/06/03 bats2 Alex Blandino",
"2019/06/03	Brad Markey	LOU	31	Home white	2019/06/03 bats31 Brad Markey",
"2019/06/03	Stuart Levy	NFK	10	Road orange	2019/06/03 tides10 Stuart Levy",
"2019/06/03	Kody Eaves	TOL	45	Road red	2019/06/03 mudhens45 Kody Eaves",
"2019/06/04	Connor Marabell	CLB	1	Home camo	2019/06/04 clippers1 Connor Marabell",
"2019/06/04	Fernando Rodney	FRE	56	Road red	2019/06/04 grizzlies56 Fernando Rodney",
"2019/06/04	Justin Ferrell	RRK	38	Road Copa Chupacabras de Round Rock	2019/06/04 express38 Justin Ferrell",
"2019/06/04	Michael Hermosillo	SLK	5	Home white	2019/06/04 bees5 Michael Hermosillo",
"2019/06/04	Tyler Bashlor	SYR	49	Home white	2019/06/04 mets49 Tyler Bashlor",
"2019/06/05	Nelson Molina	ABQ	34	Road purple	2019/06/05 isotopes34 Nelson Molina",
"2019/06/05	Nick Sandlin	CLB	65	Home Columbus Jets	2019/06/05 clippers65 Nick Sandlin",
"2019/06/05	Brad Wieck	ELP	34	Road black	2019/06/05 chihuahuas34 Brad Wieck",
"2019/06/05	Jonathan Morales	GWI	2	Road green	2019/06/05 stripers2 Jonathan Morales",
"2019/06/05	Billy Fleming	NOR	26	Home navy	2019/06/05 babycakes26 Billy Fleming",
"2019/06/05	Tyler Heineman	NOR	17	Home navy	2019/06/05 babycakes17 Tyler Heineman",
"2019/06/05	JC Ramírez	SLK	35	Home white	2019/06/05 bees35 JC Ramírez",
"2019/06/06	Graham Spraker	BFL	12	Home white blue hat	2019/06/06 bisons12 Graham Spraker",
"2019/06/06	Aaron Civale	CLB	39	Home white	2019/06/06 clippers39 Aaron Civale",
"2019/06/06	Mike Clevinger	CLB	27	Home white	2019/06/06 clippers27 Mike Clevinger",
"2019/06/06	Mitch Talbot	CLB	41	Home white	2019/06/06 clippers41 Mitch Talbot",
"2019/06/06	Valentin Martinez	LOU	28	Road red	2019/06/06 bats28 Valentin Martinez",
"2019/06/06	Esmerling Vasquez	NVL	30	Road navy	2019/06/06 sounds30 Esmerling Vasquez",
"2019/06/06	Locke St. John	NVL	22	Road navy	2019/06/06 sounds22 Locke St. John",
"2019/06/06	Oscar Campos	RRK	60	Road gray	2019/06/06 express60 Oscar Campos",
"2019/06/07	David Phelps	BFL	48	Home white blue hat	2019/06/07 bisons48 David Phelps",
"2019/06/07	Jimmy Cordero	CHR	47	Home black	2019/06/07 knights47 Jimmy Cordero",
"2019/06/07	Jon Jay	CHR	3	Home black	2019/06/07 knights3 Jon Jay",
"2019/06/07	Hunter Wood	DHB	13	Road blue	2019/06/07 bulls13 Hunter Wood",
"2019/06/07	Michael Pérez	DHB	14	Road blue	2019/06/07 bulls14 Michael Pérez",
"2019/06/07	Vidal Nuño	DHB	24	Road blue	2019/06/07 bulls24 Vidal Nuño",
"2019/06/07	Dallas Keuchel	GWI	60	Home green	2019/06/07 stripers60 Dallas Keuchel",
"2019/06/07	Kyle Finnegan	LVG	46	Home navy	2019/06/07 aviators46 Kyle Finnegan",
"2019/06/07	Franklin Rollin	NVL	1	Road red white panel hat	2019/06/07 sounds1 Franklin Rollin",
"2019/06/07	Dylan Hardy	PAW	12	Home red	2019/06/07 redsox12 Dylan Hardy",
"2019/06/07	Dee Strange-Gordon	TAC	9	Home Copa La Familia de Tacoma	2019/06/07 rainiers9 Dee Strange-Gordon",
"2019/06/07	Matt Carasiti	TAC	25	Home Copa La Familia de Tacoma	2019/06/07 rainiers25 Matt Carasiti",
"2019/06/08	Cole Tucker	INA	27	Road red	2019/06/08 indians27 Cole Tucker",
"2019/06/08	Kramer Robertson	MEM	8	Road gray	2019/06/08 redbirds8 Kramer Robertson",
"2019/06/08	Werner Leal	NVL	31	Road red	2019/06/08 sounds31 Werner Leal",
"2019/06/08	Josh Roeder	NOR	18	Home white	2019/06/08 babycakes18 Josh Roeder",
"2019/06/08	Austin Hays	NFK	18	Road green	2019/06/08 tides18 Austin Hays",
"2019/06/08	Brian Ellington	PAW	12	Home navy	2019/06/08 redsox12 Brian Ellington",
"2019/06/08	Matthew Kent	PAW	31	Home navy	2019/06/08 redsox31 Matthew Kent",
"2019/06/08	Jake Lamb	REN	22	Home navy	2019/06/08 aces22 Jake Lamb",
"2019/06/08	Willians Astudillo	ROC	48	Road gray	2019/06/08 redwings48 Willians Astudillo",
"2019/06/08	Conner Menez	SAC	48	Road red	2019/06/08 rivercats48 Conner Menez",
"2019/06/08	Matt Harvey	SLK	14	Home yellow	2019/06/08 bees14 Matt Harvey",
"2019/06/08	Max Herrmann	SLK	18	Home yellow	2019/06/08 bees18 Max Herrmann",
"2019/06/08	Erik Kratz	SWB	5	Home white	2019/06/08 railriders5 Erik Kratz",
"2019/06/09	Joey Wendle	DHB	15	Road blue	2019/06/09 bulls15 Joey Wendle",
"2019/06/09	Xavier Cedeño	IWA	25	Home red	2019/06/09 cubs25 Xavier Cedeño",
"2019/06/09	Jonah Heim	LVG	13	Home navy	2019/06/09 aviators13 Jonah Heim",
"2019/06/09	Seth Martinez	LVG	56	Home navy	2019/06/09 aviators56 Seth Martinez",
"2019/06/09	Evan Mendoza	MEM	71	Road gray	2019/06/09 redbirds71 Evan Mendoza",
"2019/06/09	Steven Wright	PAW	35	Home white	2019/06/09 redsox35 Steven Wright",
"2019/06/09	Tyler Thornburg	PAW	60	Home white	2019/06/09 redsox60 Tyler Thornburg",
"2019/06/09	Cody Stashak	ROC	53	Road black	2019/06/09 redwings53 Cody Stashak",
"2019/06/09	Austin Dennis	RRK	61	Road gray	2019/06/09 express61 Austin Dennis",
"2019/06/09	Simon Mathews	SLK	10	Home black	2019/06/09 bees10 Simon Mathews",
"2019/06/09	Aaron Altherr	SYR	43	Road orange	2019/06/09 mets43 Aaron Altherr",
"2019/06/09	Zac Reininger	TOL	18	Home red	2019/06/09 mudhens18 Zac Reininger",
"2019/06/10	Michael Pérez	DHB	7	Road blue	2019/06/10 bulls7 Michael Pérez",
"2019/06/10	Alex Dickerson	SAC	32	Road red	2019/06/10 rivercats32 Alex Dickerson",
"2019/06/11	Connor Lien	GWI	8	Road green	2019/06/11 stripers8 Connor Lien",
"2019/06/11	Alex McRae	INA	34	Home white	2019/06/11 indians34 Alex McRae",
"2019/06/11	Chris Stratton	INA	37	Home white	2019/06/11 indians37 Chris Stratton",
"2019/06/11	Robert Stephenson	LOU	48	Home white	2019/06/11 bats48 Robert Stephenson",
"2019/06/11	Thomas Eshelman	NFK	43	Home white	2019/06/11 tides43 Thomas Eshelman",
"2019/06/11	Danny Farquhar	SWB	60	Road gray	2019/06/11 railriders60 Danny Farquhar",
"2019/06/11	Brandon Nimmo	SYR	23	Home orange	2019/06/11 mets23 Brandon Nimmo",
"2019/06/11	Justin Wilson	SYR	29	Home orange	2019/06/11 mets29 Justin Wilson",
"2019/06/11	Robinson Canó	SYR	4	Home orange	2019/06/11 mets4 Robinson Canó",
"2019/06/11	Ryley Gilliam	SYR	17	Home orange	2019/06/11 mets17 Ryley Gilliam",
"2019/06/12	Ian Gibaut	DHB	32	Home white	2019/06/12 bulls32 Ian Gibaut",
"2019/06/12	Dinelson Lamet	ELP	21	Home El Paso Diablos	2019/06/12 chihuahuas21 Dinelson Lamet",
"2019/06/12	José Castillo	ELP	48	Home El Paso Diablos	2019/06/12 chihuahuas48 José Castillo",
"2019/06/12	Montana DuRapau	INA	19	Home white	2019/06/12 indians19 Montana DuRapau",
"2019/06/12	Erick Castillo	IWA	33	Road blue	2019/06/12 cubs33 Erick Castillo",
"2019/06/12	Randy Arozarena	MEM	23	Home white	2019/06/12 redbirds23 Randy Arozarena",
"2019/06/12	Zac Rosscup	OKC	18	Road royal	2019/06/12 dodgers18 Zac Rosscup",
"2019/06/12	Chas McCormick	RRK	10	Home white	2019/06/12 express10 Chas McCormick",
"2019/06/12	Travis Bergen	SAC	46	Home white	2019/06/12 rivercats46 Travis Bergen",
"2019/06/12	Sean Nolin	TAC	39	Road navy	2019/06/12 rainiers39 Sean Nolin",
"2019/06/13	Ty Tice	BFL	44	Road gray	2019/06/13 bisons44 Ty Tice",
"2019/06/13	Connor Johnstone	GWI	51	Road green	2019/06/13 stripers51 Connor Johnstone",
"2019/06/13	Logan Hill	INA	34	Home Circle City	2019/06/13 indians34 Logan Hill",
"2019/06/13	Trevor Williams	INA	43	Home Circle City	2019/06/13 indians43 Trevor Williams",
"2019/06/13	Chris Herrmann	LVG	4	Road orange	2019/06/13 aviators4 Chris Herrmann",
"2019/06/13	Fernando Salas	LHV	61	Home white	2019/06/13 ironpigs61 Fernando Salas",
"2019/06/13	John Curtiss	LHV	22	Home white	2019/06/13 ironpigs22 John Curtiss",
"2019/06/13	Eddy Alvarez	NOR	2	Road gray	2019/06/13 babycakes2 Eddy Alvarez",
"2019/06/13	Max Stassi	RRK	3	Home white	2019/06/13 express3 Max Stassi",
"2019/06/13	Jordan Zimmermann	TOL	17	Road red	2019/06/13 mudhens17 Jordan Zimmermann",
"2019/06/14	William Ouellette	BFL	67	Road gray	2019/06/14 bisons67 William Ouellette",
"2019/06/14	Conner Capel	MEM	70	Home white blue hat	2019/06/14 redbirds70 Conner Capel",
"2019/06/14	Edgar Gonzalez	MEM	39	Home white blue hat	2019/06/14 redbirds39 Edgar Gonzalez",
"2019/06/14	Irving Lopez	MEM	73	Home white blue hat	2019/06/14 redbirds73 Irving Lopez",
"2019/06/14	Jake Petricka	NVL	23	Home white	2019/06/14 sounds23 Jake Petricka",
"2019/06/14	Pedro Araújo	NFK	54	Home white	2019/06/14 tides54 Pedro Araújo",
"2019/06/14	Ryan O'Hearn	OMA	21	Road gray	2019/06/14 stormchasers21 Ryan O'Hearn",
"2019/06/14	Daniel McGrath	PAW	62	Road navy	2019/06/14 redsox62 Daniel McGrath",
"2019/06/14	Collin McHugh	RRK	51	Home white	2019/06/14 express51 Collin McHugh",
"2019/06/14	Hunter Martin	RRK	33	Home white	2019/06/14 express33 Hunter Martin",
"2019/06/14	Giancarlo Stanton	SWB	27	Road gray	2019/06/14 railriders27 Giancarlo Stanton",
"2019/06/14	Anthony Kay	SYR	27	Home orange	2019/06/14 mets27 Anthony Kay",
"2019/06/14	Kyle Funkhouser	TOL	58	Road navy	2019/06/14 mudhens58 Kyle Funkhouser",
"2019/06/15	Thomas Pannone	BFL	47	Road gray	2019/06/15 bisons47 Thomas Pannone",
"2019/06/15	Miguel Díaz	ELP	14	Home black	2019/06/15 chihuahuas14 Miguel Díaz",
"2019/06/15	José Taveras	LHV	34	Home red	2019/06/15 ironpigs34 José Taveras",
"2019/06/15	Yariel Gonzalez	MEM	71	Home white	2019/06/15 redbirds71 Yariel Gonzalez",
"2019/06/15	Yangervis Solarte	NOR	19	Road gray	2019/06/15 babycakes19 Yangervis Solarte",
"2019/06/15	Tim Peterson	SYR	23	Home white	2019/06/15 mets23 Tim Peterson",
"2019/06/15	Kade Scivicque	TOL	4	Road navy	2019/06/15 mudhens4 Kade Scivicque",
"2019/06/16	Robbie Erlin	ELP	11	Home red	2019/06/16 chihuahuas11 Robbie Erlin",
"2019/06/16	Darnell Sweeney	INA	43	Home red	2019/06/16 indians43 Darnell Sweeney",
"2019/06/16	Craig Brooks	IWA	32	Road blue	2019/06/16 cubs32 Craig Brooks",
"2019/06/16	Danny Hultzen	IWA	46	Road blue	2019/06/16 cubs46 Danny Hultzen",
"2019/06/16	Nick Matera	LHV	19	Home maroon affiliate	2019/06/16 ironpigs19 Nick Matera",
"2019/06/16	Logan Landon	OKC	26	Road royal	2019/06/16 dodgers26 Logan Landon",
"2019/06/16	Darwinzon Hernández	PAW	22	Road navy	2019/06/16 redsox22 Darwinzon Hernández",
"2019/06/16	Andrew Young	REN	11	Road gray	2019/06/16 aces11 Andrew Young",
"2019/06/16	Ervin Santana	SYR	29	Home white	2019/06/16 mets29 Ervin Santana",
"2019/06/16	Brennon Kaleiwahea	TAC	16	Road red	2019/06/16 rainiers16 Brennon Kaleiwahea",
"2019/06/17	Austin Allen	ELP	27	Home white	2019/06/17 chihuahuas27 Austin Allen",
"2019/06/17	Steven Wilson	ELP	47	Home white	2019/06/17 chihuahuas47 Steven Wilson",
"2019/06/17	Travis Radke	ELP	25	Home white	2019/06/17 chihuahuas25 Travis Radke",
"2019/06/17	Chris Chinea	MEM	39	Home Copa Musica de Memphis	2019/06/17 redbirds39 Chris Chinea",
"2019/06/18	Blake Weiman	INA	38	Road gray	2019/06/18 indians38 Blake Weiman",
"2019/06/18	Craig Kimbrel	IWA	1	Road blue	2019/06/18 cubs1 Craig Kimbrel",
"2019/06/18	Joe Mantiply	LOU	43	Road red	2019/06/18 bats43 Joe Mantiply",
"2019/06/18	Jose Siri	LOU	17	Road red	2019/06/18 bats17 Jose Siri",
"2019/06/18	Tejay Antone	LOU	48	Road red	2019/06/18 bats48 Tejay Antone",
"2019/06/18	David Hess	NFK	39	Road green	2019/06/18 tides39 David Hess",
"2019/06/18	Dwight Smith Jr.	NFK	10	Road green	2019/06/18 tides10 Dwight Smith Jr.",
"2019/06/18	Ian Krol	ROC	46	Road black	2019/06/18 redwings46 Ian Krol",
"2019/06/18	Jimmy Kerrigan	ROC	8	Road black	2019/06/18 redwings8 Jimmy Kerrigan",
"2019/06/18	Drew Gagnon	SYR	40	Road orange	2019/06/18 mets40 Drew Gagnon",
"2019/06/19	Jacob Scavuzzo	CHR	20	Home white	2019/06/19 knights20 Jacob Scavuzzo",
"2019/06/19	Steve Pearce	PAW	28	Home red	2019/06/19 redsox28 Steve Pearce",
"2019/06/19	Adam Bray	ROC	48	Road gray	2019/06/19 redwings48 Adam Bray",
"2019/06/19	Brian Schales	ROC	13	Road gray	2019/06/19 redwings13 Brian Schales",
"2019/06/19	Jaylin Davis	ROC	9	Road gray	2019/06/19 redwings9 Jaylin Davis",
"2019/06/19	David Sosebee	SWB	85	Home white	2019/06/19 railriders85 David Sosebee",
"2019/06/19	David Roseboom	SYR	20	Road orange	2019/06/19 mets20 David Roseboom",
"2019/06/20	Ben Bowden	ABQ	35	Road Copa Mariachis de Nuevo Mexico	2019/06/20 isotopes35 Ben Bowden",
"2019/06/20	Rico Garcia	ABQ	39	Road Copa Mariachis de Nuevo Mexico	2019/06/20 isotopes39 Rico Garcia",
"2019/06/20	Yermín Mercedes	CHR	27	Home white	2019/06/20 knights27 Yermín Mercedes",
"2019/06/20	Hunter Owen	INA	2	Road black	2019/06/20 indians2 Hunter Owen",
"2019/06/20	Joel Kuhnel	LOU	18	Road red	2019/06/20 bats18 Joel Kuhnel",
"2019/06/20	Scott Schebler	LOU	25	Road red	2019/06/20 bats25 Scott Schebler",
"2019/06/20	Joe Palumbo	NVL	29	Road navy white panel hat	2019/06/20 sounds29 Joe Palumbo",
"2019/06/20	Jeff Kinley	NOR	13	Home white	2019/06/20 babycakes13 Jeff Kinley",
"2019/06/20	Robert Dugger	NOR	14	Home white	2019/06/20 babycakes14 Robert Dugger",
"2019/06/20	Ademar Rifaela	NFK	2	Road green	2019/06/20 tides2 Ademar Rifaela",
"2019/06/20	Shea Spitzbarth	OKC	5	Home Copa Cielo Azul de Oklahoma City	2019/06/20 dodgers5 Shea Spitzbarth",
"2019/06/20	Chris Owings	PAW	3	Home Pawtucket Hot Wieners	2019/06/20 redsox3 Chris Owings",
"2019/06/20	Jordan Weems	PAW	18	Home Pawtucket Hot Wieners	2019/06/20 redsox18 Jordan Weems",
"2019/06/20	Austin Dennis	RRK	3	Road gray	2019/06/20 express3 Austin Dennis",
"2019/06/20	Luke Barker	SAN	32	Road gray	2019/06/20 missions32 Luke Barker",
"2019/06/20	Trent Grisham	SAN	12	Road gray	2019/06/20 missions12 Trent Grisham",
"2019/06/20	Jake Fraley	TAC	9	Home white	2019/06/20 rainiers9 Jake Fraley",
"2019/06/21	Evan Mitchell	CLB	43	Home Copa Veleros de Columbus	2019/06/21 clippers43 Evan Mitchell",
"2019/06/21	Austin Listi	LHV	19	Road navy	2019/06/21 ironpigs19 Austin Listi",
"2019/06/21	Rodrigo Vigil	NOR	8	Home navy	2019/06/21 babycakes8 Rodrigo Vigil",
"2019/06/21	Paul Fry	NFK	52	Road orange	2019/06/21 tides52 Paul Fry",
"2019/06/21	Zach Muckenhirn	NFK	52	Road orange	2019/06/21 tides52 Zach Muckenhirn",
"2019/06/21	Chase d'Arnaud	OMA	22	Home white	2019/06/21 stormchasers22 Chase d'Arnaud",
"2019/06/21	Carlos Asuaje	REN	1	Home navy	2019/06/21 aces1 Carlos Asuaje",
"2019/06/21	Andro Cutura	ROC	27	Road gray	2019/06/21 redwings27 Andro Cutura",
"2019/06/21	Drew Hutchison	ROC	15	Road gray	2019/06/21 redwings15 Drew Hutchison",
"2019/06/21	Joey Rickard	SAC	2	Road red	2019/06/21 rivercats2 Joey Rickard",
"2019/06/21	Max Herrmann	SLK	14	Home white	2019/06/21 bees14 Max Herrmann",
"2019/06/21	Trevor Cahill	SLK	39	Home white	2019/06/21 bees39 Trevor Cahill",
"2019/06/21	Jordan Pacheco	TAC	35	Home red	2019/06/21 rainiers35 Jordan Pacheco",
"2019/06/22	LJ Hatch	ABQ	9	Road purple	2019/06/22 isotopes9 LJ Hatch",
"2019/06/22	T.J. Zeuch	BFL	28	Home red	2019/06/22 bisons28 T.J. Zeuch",
"2019/06/22	Bryan Bonnell	FRE	39	Road red	2019/06/22 grizzlies39 Bryan Bonnell",
"2019/06/22	Jesús Luzardo	LVG	44	Home white	2019/06/22 aviators44 Jesús Luzardo",
"2019/06/22	Kevin Mendoza	NVL	48	Road red white panel hat	2019/06/22 sounds48 Kevin Mendoza",
"2019/06/22	Rosell Herrera	NOR	23	Home navy	2019/06/22 babycakes23 Rosell Herrera",
"2019/06/22	Engelb Vielma	NFK	7	Road green	2019/06/22 tides7 Engelb Vielma",
"2019/06/22	Ben Lively	REN	40	Home navy	2019/06/22 aces40 Ben Lively",
"2019/06/22	Corbin Burnes	SAN	26	Road navy	2019/06/22 missions26 Corbin Burnes",
"2019/06/22	Adonis Rosa	SWB	60	Home Copa Vejigantes de Scranton/Wilkes-Barre	2019/06/22 railriders60 Adonis Rosa",
"2019/06/23	Jesus Azuaje	ABQ	26	Road red	2019/06/23 isotopes26 Jesus Azuaje",
"2019/06/23	Josh D. Smith	CLB	30	Home powder throwback	2019/06/23 clippers30 Josh D. Smith",
"2019/06/23	Joan Baez	FRE	39	Road red	2019/06/23 grizzlies39 Joan Baez",
"2019/06/23	Jordan Lyles	INA	19	Road gray	2019/06/23 indians19 Jordan Lyles",
"2019/06/23	Dan Straily	NFK	51	Road orange	2019/06/23 tides51 Dan Straily",
"2019/06/23	Ben Moore	OKC	20	Home Copa Cielo Azul de Oklahoma City	2019/06/23 dodgers20 Ben Moore",
"2019/06/23	Felipe Paulino	RRK	63	Road gray	2019/06/23 express63 Felipe Paulino",
"2019/06/23	Gerson Bautista	TAC	46	Home white	2019/06/23 rainiers46 Gerson Bautista",
"2019/06/23	Ljay Newsome	TAC	12	Home white	2019/06/23 rainiers12 Ljay Newsome",
"2019/06/24	Todd Isaacs	ABQ	22	Road red	2019/06/24 isotopes22 Todd Isaacs",
"2019/06/24	Héctor Santiago	CHR	24	Road gray	2019/06/24 knights24 Héctor Santiago",
"2019/06/24	Erick Fedde	FRE	17	Road red	2019/06/24 grizzlies17 Erick Fedde",
"2019/06/24	Scooter Gennett	LOU	52	Road red	2019/06/24 bats52 Scooter Gennett",
"2019/06/24	Erick Salcedo	SLK	1	Home white	2019/06/24 bees1 Erick Salcedo",
"2019/06/24	Jacob Rhame	SYR	22	Home white	2019/06/24 mets22 Jacob Rhame",
"2019/06/25	Randy Valladares	CLB	12	Home camo	2019/06/25 clippers12 Randy Valladares",
"2019/06/25	Cassidy Brown	LOU	9	Road gray	2019/06/25 bats9 Cassidy Brown",
"2019/06/25	Junior Fernández	MEM	4	Home white	2019/06/25 redbirds4 Junior Fernández",
"2019/06/25	Christian Lopes	NVL	1	Road navy white panel hat	2019/06/25 sounds1 Christian Lopes",
"2019/06/25	Juremi Profar	NVL	22	Road navy white panel hat	2019/06/25 sounds22 Juremi Profar",
"2019/06/25	Tayler Scott	NFK	31	Home white	2019/06/25 tides31 Tayler Scott",
"2019/06/25	J.D. Martin	OKC	15	Home royal	2019/06/25 dodgers15 J.D. Martin",
"2019/06/25	Joe Smith	RRK	38	Road gray	2019/06/25 express38 Joe Smith",
"2019/06/25	Andrew Moore	TAC	16	Road Copa La Familia de Tacoma	2019/06/25 rainiers16 Andrew Moore",
"2019/06/26	David Garner	BFL	57	Road gray	2019/06/26 bisons57 David Garner",
"2019/06/26	Dylan Covey	CHR	18	Home fauxback	2019/06/26 knights18 Dylan Covey",
"2019/06/26	Rob Kaminsky	CLB	65	Road gray	2019/06/26 clippers65 Rob Kaminsky",
"2019/06/26	Ben Braymer	FRE	20	Home red	2019/06/26 grizzlies20 Ben Braymer",
"2019/06/26	Jason Martin	INA	12	Home white	2019/06/26 indians12 Jason Martin",
"2019/06/26	Mike Mayers	MEM	35	Home white	2019/06/26 redbirds35 Mike Mayers",
"2019/06/26	Eric Skoglund	OMA	54	Road gray	2019/06/26 stormchasers54 Eric Skoglund",
"2019/06/26	Nate Esposito	OMA	13	Road gray	2019/06/26 stormchasers13 Nate Esposito",
"2019/06/26	Carlos Torres	ROC	48	Road gray	2019/06/26 redwings48 Carlos Torres",
"2019/06/26	Jason Alexander	SLK	10	Home black	2019/06/26 bees10 Jason Alexander",
"2019/06/26	Ryan Lidge	SWB	39	Home white	2019/06/26 railriders39 Ryan Lidge",
"2019/06/26	Harol González	SYR	2	Home white	2019/06/26 mets2 Harol González",
"2019/06/26	Walker Lockett	SYR	20	Home white	2019/06/26 mets20 Walker Lockett",
"2019/06/27	Jeffrey Passantino	IWA	28	Home blue	2019/06/27 cubs28 Jeffrey Passantino",
"2019/06/27	DJ Peters	OKC	44	Home white	2019/06/27 dodgers44 DJ Peters",
"2019/06/27	Dustin May	OKC	37	Home white	2019/06/27 dodgers37 Dustin May",
"2019/06/27	Gavin Lux	OKC	55	Home white	2019/06/27 dodgers55 Gavin Lux",
"2019/06/27	Jon Kemmer	OKC	18	Home white	2019/06/27 dodgers18 Jon Kemmer",
"2019/06/27	Andrew Vasquez	ROC	50	Road black	2019/06/27 redwings50 Andrew Vasquez",
"2019/06/27	Adonis Rosa	SWB	4	Home white	2019/06/27 railriders4 Adonis Rosa",
"2019/06/27	Armando Alvarez	SWB	3	Home white	2019/06/27 railriders3 Armando Alvarez",
"2019/06/27	Wendell Rijo	SWB	2	Home white	2019/06/27 railriders2 Wendell Rijo",
"2019/06/27	Luis Avilán	SYR	33	Home orange	2019/06/27 mets33 Luis Avilán",
"2019/06/27	Beau Burrows	TOL	33	Road navy	2019/06/27 mudhens33 Beau Burrows",
"2019/06/28	Odrisamer Despaigne	CHR	26	Road Copa Caballeros de Charlotte	2019/06/28 knights26 Odrisamer Despaigne",
"2019/06/28	Trey Michalczewski	CHR	18	Road Copa Caballeros de Charlotte	2019/06/28 knights18 Trey Michalczewski",
"2019/06/28	Luke Wakamatsu	CLB	12	Road Copa Veleros de Columbus	2019/06/28 clippers12 Luke Wakamatsu",
"2019/06/28	Jalen Beeks	DHB	12	Road blue	2019/06/28 bulls12 Jalen Beeks",
"2019/06/28	Erik González	INA	37	Road red	2019/06/28 indians37 Erik González",
"2019/06/28	Adam Haseley	LHV	7	Home black	2019/06/28 ironpigs7 Adam Haseley",
"2019/06/28	Connor Brogdon	LHV	13	Home black	2019/06/28 ironpigs13 Connor Brogdon",
"2019/06/28	Chris Nunn	OKC	6	Home white	2019/06/28 dodgers6 Chris Nunn",
"2019/06/28	Josh Thole	OKC	26	Home white	2019/06/28 dodgers26 Josh Thole",
"2019/06/28	Domingo Acevedo	SWB	55	Road gray	2019/06/28 railriders55 Domingo Acevedo",
"2019/06/29	Logan Cozart	ABQ	51	Road purple	2019/06/29 isotopes51 Logan Cozart",
"2019/06/29	Trent Fennell	ABQ	4	Road purple	2019/06/29 isotopes4 Trent Fennell",
"2019/06/29	Trevor Story	ABQ	8	Road purple	2019/06/29 isotopes8 Trevor Story",
"2019/06/29	Tyler Zombro	DHB	12	Road blue	2019/06/29 bulls12 Tyler Zombro",
"2019/06/29	Geoff Hartlieb	INA	50	Road red	2019/06/29 indians50 Geoff Hartlieb",
"2019/06/29	Austin Warner	MEM	43	Home white	2019/06/29 redbirds43 Austin Warner",
"2019/06/29	Austin Bibens-Dirkx	NVL	46	Home white	2019/06/29 sounds46 Austin Bibens-Dirkx",
"2019/06/29	Kyle Dowdy	NVL	35	Home white	2019/06/29 sounds35 Kyle Dowdy",
"2019/06/29	Jon Berti	NOR	35	Road navy	2019/06/29 babycakes35 Jon Berti",
"2019/06/29	Hunter Harvey	NFK	28	Home green	2019/06/29 tides28 Hunter Harvey",
"2019/06/29	Riley Smith	REN	33	Road gray	2019/06/29 aces33 Riley Smith",
"2019/06/29	Jake Cave	ROC	8	Home black	2019/06/29 redwings8 Jake Cave",
"2019/06/29	Steven Duggar	SAC	15	Home alt white	2019/06/29 rivercats15 Steven Duggar",
"2019/06/29	Johan Belisario	SAN	13	Home navy	2019/06/29 missions13 Johan Belisario",
"2019/06/30	Justin Williams	MEM	13	Home powder	2019/06/30 redbirds13 Justin Williams",
"2019/06/30	Cody Poteet	NOR	19	Road gray	2019/06/30 babycakes19 Cody Poteet",
"2019/06/30	Ben Heller	SWB	32	Road gray	2019/06/30 railriders32 Ben Heller",
"2019/06/30	Jeurys Familia	SYR	48	Road orange	2019/06/30 mets48 Jeurys Familia",
"2019/06/30	Trevor Rosenthal	TOL	43	Home red	2019/06/30 mudhens43 Trevor Rosenthal",
"2019/07/01	Cam Hill	CLB	12	Road gray	2019/07/01 clippers12 Cam Hill",
"2019/07/01	Tanner Tully	CLB	43	Road gray	2019/07/01 clippers43 Tanner Tully",
"2019/07/01	James Marvel	INA	46	Road gray	2019/07/01 indians46 James Marvel",
"2019/07/01	Carl Edwards Jr.	IWA	2	Road blue	2019/07/01 cubs2 Carl Edwards Jr.",
"2019/07/01	Blake Treinen	LVG	36	Home white	2019/07/01 aviators36 Blake Treinen",
"2019/07/01	Isiah Kiner-Falefa	NVL	4	Home navy	2019/07/01 sounds4 Isiah Kiner-Falefa",
"2019/07/02	Kazuhisa Makita	ELP	11	Home white	2019/07/02 chihuahuas11 Kazuhisa Makita",
"2019/07/02	Travis Jankowski	ELP	9	Home white	2019/07/02 chihuahuas9 Travis Jankowski",
"2019/07/02	Scott Barlow	OMA	44	Road royal	2019/07/02 stormchasers44 Scott Barlow",
"2019/07/02	Heath Hembree	PAW	37	Home white	2019/07/02 redsox37 Heath Hembree",
"2019/07/02	Andrew Bellatti	SWB	54	Road gray	2019/07/02 railriders54 Andrew Bellatti",
"2019/07/02	Brooks Pounders	SYR	46	Road orange	2019/07/02 mets46 Brooks Pounders",
"2019/07/02	Stephen Nogosek	SYR	13	Road orange	2019/07/02 mets13 Stephen Nogosek",
"2019/07/03	Edwin Jackson	BFL	27	Home red	2019/07/03 bisons27 Edwin Jackson",
"2019/07/03	Jakob Hernandez	LHV	45	Road gray	2019/07/03 ironpigs45 Jakob Hernandez",
"2019/07/03	Casey Sadler	OKC	17	Road royal	2019/07/03 dodgers17 Casey Sadler",
"2019/07/03	Connor Grey	REN	18	Road gray	2019/07/03 aces18 Connor Grey",
"2019/07/03	Justin Ferrell	RRK	22	Home navy	2019/07/03 express22 Justin Ferrell",
"2019/07/03	Hernán Pérez	SAN	26	Home white	2019/07/03 missions26 Hernán Pérez",
"2019/07/04	Carson Fulmer	CHR	28	Home white	2019/07/04 knights28 Carson Fulmer",
"2019/07/04	Miles Mastrobuoni	DHB	44	Road gray	2019/07/04 bulls44 Miles Mastrobuoni",
"2019/07/04	Brad Wieck	ELP	33	Road black	2019/07/04 chihuahuas33 Brad Wieck",
"2019/07/04	Gregory Polanco	INA	45	Home white	2019/07/04 indians45 Gregory Polanco",
"2019/07/04	Tyson Miller	IWA	25	Home white	2019/07/04 cubs25 Tyson Miller",
"2019/07/04	Zack Short	IWA	3	Home white	2019/07/04 cubs3 Zack Short",
"2019/07/04	Chris Clare	NFK	4	Road orange	2019/07/04 tides4 Chris Clare",
"2019/07/04	Brandon Montgomery	OKC	25	Home white	2019/07/04 dodgers25 Brandon Montgomery",
"2019/07/04	Konner Wade	PAW	61	Home white	2019/07/04 redsox61 Konner Wade",
"2019/07/04	Ben DeLuzio	REN	45	Home white	2019/07/04 aces45 Ben DeLuzio",
"2019/07/04	Carson LaRue	RRK	61	Road gray	2019/07/04 express61 Carson LaRue",
"2019/07/04	Aaron Wilkerson	SAN	30	Road navy	2019/07/04 missions30 Aaron Wilkerson",
"2019/07/04	Collin Kober	TAC	10	Road red	2019/07/04 rainiers10 Collin Kober",
"2019/07/05	Ka'ai Tom	CLB	27	Home Copa Veleros de Columbus	2019/07/05 clippers27 Ka'ai Tom",
"2019/07/05	Tyler Zombro	DHB	40	Road blue	2019/07/05 bulls40 Tyler Zombro",
"2019/07/05	Jeremy Walker	GWI	48	Home green	2019/07/05 stripers48 Jeremy Walker",
"2019/07/05	James Naile	LVG	26	Road orange	2019/07/05 aviators26 James Naile",
"2019/07/05	Chris Chinea	MEM	70	Road navy	2019/07/05 redbirds70 Chris Chinea",
"2019/07/05	Jose Martinez	MEM	56	Road navy	2019/07/05 redbirds56 Jose Martinez",
"2019/07/05	J.D. Martin	OKC	24	Home white	2019/07/05 dodgers24 J.D. Martin",
"2019/07/05	Colin McKee	RRK	50	Road gray	2019/07/05 express50 Colin McKee",
"2019/07/05	Leovanny Rodriguez	RRK	23	Road gray	2019/07/05 express23 Leovanny Rodriguez",
"2019/07/05	Francisco Medina	SAC	13	Road red	2019/07/05 rivercats13 Francisco Medina",
"2019/07/05	Nick Franklin	SLK	14	Home black	2019/07/05 bees14 Nick Franklin",
"2019/07/06	Zach Plesac	CLB	29	Home Copa Veleros de Columbus	2019/07/06 clippers29 Zach Plesac",
"2019/07/06	Dovydas Neverauskas	INA	28	Home red	2019/07/06 indians28 Dovydas Neverauskas",
"2019/07/06	Alex Wood	LOU	6	Road Copa Murcielagos de Louisville	2019/07/06 bats6 Alex Wood",
"2019/07/06	Locke St. John	NVL	35	Road navy white panel hat	2019/07/06 sounds35 Locke St. John",
"2019/07/06	Kevin Lachance	REN	54	Home white	2019/07/06 aces54 Kevin Lachance",
"2019/07/06	Drew Smyly	SAN	29	Road gray	2019/07/06 missions29 Drew Smyly",
"2019/07/06	Connor Kopach	TAC	50	Road gray	2019/07/06 rainiers50 Connor Kopach",
"2019/07/06	Ray Kerr	TAC	53	Road gray	2019/07/06 rainiers53 Ray Kerr",
"2019/07/06	Chace Numata	TOL	20	Road navy	2019/07/06 mudhens20 Chace Numata",
"2019/07/07	Dalbert Siri	CLB	45	Home navy	2019/07/07 clippers45 Dalbert Siri",
"2019/07/07	Jimmy Kerrigan	ROC	4	Road red	2019/07/07 redwings4 Jimmy Kerrigan",
"2019/07/07	Yeltsin Encarnacion	ROC	13	Road red	2019/07/07 redwings13 Yeltsin Encarnacion",
"2019/07/07	Matt Harvey	SLK	17	Home white	2019/07/07 bees17 Matt Harvey",
"2019/07/07	Will Carter	SWB	60	Home white	2019/07/07 railriders60 Will Carter",
"2019/07/11	Yonder Alonso	ABQ	17	Road purple	2019/07/11 isotopes17 Yonder Alonso",
"2019/07/11	Ryan Borucki	BFL	59	Road gray	2019/07/11 bisons59 Ryan Borucki",
"2019/07/11	Luis Robert Jr.	CHR	9	Home white	2019/07/11 knights9 Luis Robert Jr.",
"2019/07/11	Welington Castillo	CHR	25	Home white	2019/07/11 knights25 Welington Castillo",
"2019/07/11	Jesús Sánchez	DHB	32	Home white	2019/07/11 bulls32 Jesús Sánchez",
"2019/07/11	Emmanuel Ramirez	ELP	40	Home white	2019/07/11 chihuahuas40 Emmanuel Ramirez",
"2019/07/11	Michael Cantu	ELP	22	Home white	2019/07/11 chihuahuas22 Michael Cantu",
"2019/07/11	Chuck Taylor	FRE	16	Road red	2019/07/11 grizzlies16 Chuck Taylor",
"2019/07/11	Ronald Peña	FRE	21	Road red	2019/07/11 grizzlies21 Ronald Peña",
"2019/07/11	Taylor Guilbeau	FRE	14	Road red	2019/07/11 grizzlies14 Taylor Guilbeau",
"2019/07/11	Wil Crowe	FRE	31	Road red	2019/07/11 grizzlies31 Wil Crowe",
"2019/07/11	Ender Inciarte	GWI	11	Road green	2019/07/11 stripers11 Ender Inciarte",
"2019/07/11	Brandon Maurer	INA	23	Road red	2019/07/11 indians23 Brandon Maurer",
"2019/07/11	Jharel Cotton	LVG	45	Home white	2019/07/11 aviators45 Jharel Cotton",
"2019/07/11	Damon Jones	LHV	48	Road navy	2019/07/11 ironpigs48 Damon Jones",
"2019/07/11	Kyle Dowdy	NVL	32	Home throwback	2019/07/11 sounds32 Kyle Dowdy",
"2019/07/11	Chad Wallach	NOR	35	Road gray	2019/07/11 babycakes35 Chad Wallach",
"2019/07/11	Dustin May	OKC	11	Road royal	2019/07/11 dodgers11 Dustin May",
"2019/07/11	Mitch Moreland	PAW	18	Home navy	2019/07/11 redsox18 Mitch Moreland",
"2019/07/11	Evan Marzilli	REN	22	Road navy	2019/07/11 aces22 Evan Marzilli",
"2019/07/11	Josh Prince	REN	28	Road navy	2019/07/11 aces28 Josh Prince",
"2019/07/11	Brian Schales	ROC	8	Home Rochester Plates	2019/07/11 redwings8 Brian Schales",
"2019/07/11	Cody Allen	ROC	50	Home Rochester Plates	2019/07/11 redwings50 Cody Allen",
"2019/07/11	Deivi García	SWB	4	Road gray	2019/07/11 railriders4 Deivi García",
"2019/07/11	Austin Adams	TOL	14	Road red	2019/07/11 mudhens14 Austin Adams",
"2019/07/12	T.J. Zeuch	BFL	27	Road gray	2019/07/12 bisons27 T.J. Zeuch",
"2019/07/12	Phil Maton	CLB	43	Home Copa Veleros de Columbus	2019/07/12 clippers43 Phil Maton",
"2019/07/12	Bryan Mitchell	ELP	14	Home Copa Margaritas de El Paso	2019/07/12 chihuahuas14 Bryan Mitchell",
"2019/07/12	Cristhian Adames	SAC	9	Home orange	2019/07/12 rivercats9 Cristhian Adames",
"2019/07/12	Eric Young Jr.	TAC	8	Home red	2019/07/12 rainiers8 Eric Young Jr.",
"2019/07/12	Sam Tuivailala	TAC	50	Home red	2019/07/12 rainiers50 Sam Tuivailala",
"2019/07/13	Pete Fairbanks	DHB	29	Home Durham Tobacconists	2019/07/13 bulls29 Pete Fairbanks",
"2019/07/13	Kyle Lloyd	ELP	21	Home black	2019/07/13 chihuahuas21 Kyle Lloyd",
"2019/07/13	Keone Kela	INA	35	Road gray	2019/07/13 indians35 Keone Kela",
"2019/07/13	Nick Solak	NVL	8	Home red	2019/07/13 sounds8 Nick Solak",
"2019/07/13	Tanner Houck	PAW	60	Home white	2019/07/13 redsox60 Tanner Houck",
"2019/07/13	Josh Thole	SLK	21	Road gray	2019/07/13 bees21 Josh Thole",
"2019/07/14	Bryan Baker	BFL	46	Road gray	2019/07/14 bisons46 Bryan Baker",
"2019/07/14	Anthony Banda	DHB	14	Home white white panel hat	2019/07/14 bulls14 Anthony Banda",
"2019/07/14	Xavier Cedeño	IWA	2	Road Copa Demonios de Des Moines	2019/07/14 cubs2 Xavier Cedeño",
"2019/07/14	Zach Muckenhirn	NFK	63	Road orange	2019/07/14 tides63 Zach Muckenhirn",
"2019/07/14	Nate Fisher	TAC	28	Home red	2019/07/14 rainiers28 Nate Fisher",
"2019/07/15	Dalton Pompey	BFL	8	Home white blue hat	2019/07/15 bisons8 Dalton Pompey",
"2019/07/15	Logan Morrison	LHV	28	Road gray	2019/07/15 ironpigs28 Logan Morrison",
"2019/07/15	Wei-Chieh Huang	NVL	51	Road red white panel hat	2019/07/15 sounds51 Wei-Chieh Huang",
"2019/07/15	Hector Velázquez	PAW	28	Home white	2019/07/15 redsox28 Hector Velázquez",
"2019/07/15	Wilmer Flores	REN	18	Home white	2019/07/15 aces18 Wilmer Flores",
"2019/07/15	Aledmys Díaz	RRK	1	Home white	2019/07/15 express1 Aledmys Díaz",
"2019/07/15	Carlos Correa	RRK	10	Home white	2019/07/15 express10 Carlos Correa",
"2019/07/15	Riley Ferrell	RRK	38	Home white	2019/07/15 express38 Riley Ferrell",
"2019/07/15	Casey Meisner	SAC	10	Road black	2019/07/15 rivercats10 Casey Meisner",
"2019/07/15	Adam McCreery	SLK	34	Home black	2019/07/15 bees34 Adam McCreery",
"2019/07/15	Bo Way	SLK	6	Home black	2019/07/15 bees6 Bo Way",
"2019/07/15	Keynan Middleton	SLK	27	Home black	2019/07/15 bees27 Keynan Middleton",
"2019/07/15	Gio Gonzalez	SAN	34	Home white	2019/07/15 missions34 Gio Gonzalez",
"2019/07/15	Brandon Brennan	TAC	50	Home white	2019/07/15 rainiers50 Brandon Brennan",
"2019/07/15	Nabil Crismatt	TAC	8	Home white	2019/07/15 rainiers8 Nabil Crismatt",
"2019/07/15	JaCoby Jones	TOL	20	Home white	2019/07/15 mudhens20 JaCoby Jones",
"2019/07/16	Eli Morgan	CLB	35	Road gray	2019/07/16 clippers35 Eli Morgan",
"2019/07/16	Kevin Gausman	GWI	45	Home green	2019/07/16 stripers45 Kevin Gausman",
"2019/07/16	Kurt Hoekstra	GWI	59	Home green	2019/07/16 stripers59 Kurt Hoekstra",
"2019/07/16	Bryan Brickhouse	OMA	25	Home powder	2019/07/16 stormchasers25 Bryan Brickhouse",
"2019/07/16	Matthew Kent	PAW	15	Home Copa Osos Polares de Pawtucket	2019/07/16 redsox15 Matthew Kent",
"2019/07/16	Ryan Brasier	PAW	29	Home Copa Osos Polares de Pawtucket	2019/07/16 redsox29 Ryan Brasier",
"2019/07/17	Kevin Padlo	DHB	15	Road blue	2019/07/17 bulls15 Kevin Padlo",
"2019/07/17	Lucius Fox	DHB	3	Road blue	2019/07/17 bulls3 Lucius Fox",
"2019/07/17	Robbie Erlin	ELP	18	Road gray	2019/07/17 chihuahuas18 Robbie Erlin",
"2019/07/17	Chadwick Tromp	LOU	15	Road gray	2019/07/17 bats15 Chadwick Tromp",
"2019/07/17	Alejandro De Aza	ROC	22	Road black	2019/07/17 redwings22 Alejandro De Aza",
"2019/07/17	Anthony Bemboom	SLK	2	Home white	2019/07/17 bees2 Anthony Bemboom",
"2019/07/17	Dan Jennings	SWB	30	Home navy	2019/07/17 railriders30 Dan Jennings",
"2019/07/17	Braxton Lee	SYR	25	Road orange	2019/07/17 mets25 Braxton Lee",
"2019/07/18	Nathan Eovaldi	PAW	17	Home red	2019/07/18 redsox17 Nathan Eovaldi",
"2019/07/18	Brandon Beachy	SAC	13	Road red	2019/07/18 rivercats13 Brandon Beachy",
"2019/07/18	Luke Bard	SLK	27	Home white	2019/07/18 bees27 Luke Bard",
"2019/07/18	Terrance Gore	SWB	28	Home white	2019/07/18 railriders28 Terrance Gore",
"2019/07/18	Mickey Jannis	SYR	25	Road orange	2019/07/18 mets25 Mickey Jannis",
"2019/07/19	Charlie Tilson	CHR	1	Road gray	2019/07/19 knights1 Charlie Tilson",
"2019/07/19	Guillermo Heredia	DHB	12	Road blue	2019/07/19 bulls12 Guillermo Heredia",
"2019/07/19	Riley Unroe	GWI	19	Home green	2019/07/19 stripers19 Riley Unroe",
"2019/07/19	Justin Grimm	LOU	6	Road red	2019/07/19 bats6 Justin Grimm",
"2019/07/19	Rafael Montero	NVL	19	Home white	2019/07/19 sounds19 Rafael Montero",
"2019/07/19	Martin Cervenka	NFK	17	Home green	2019/07/19 tides17 Martin Cervenka",
"2019/07/19	Aaron Phillips	SAC	35	Road black	2019/07/19 rivercats35 Aaron Phillips",
"2019/07/19	Danny Coulombe	SAN	12	Road Copa white Flying Chanclas de San Antonio	2019/07/19 missions12 Danny Coulombe",
"2019/07/20	JD Hammer	LHV	40	Road gray	2019/07/20 ironpigs40 JD Hammer",
"2019/07/20	Zac Rosscup	OKC	26	Home Copa Cielo Azul de Oklahoma City	2019/07/20 dodgers26 Zac Rosscup",
"2019/07/20	Hunter Strickland	TAC	43	Home white	2019/07/20 rainiers43 Hunter Strickland",
"2019/07/21	Nick Kingham	BFL	48	Home powder affiliate	2019/07/21 bisons48 Nick Kingham",
"2019/07/21	Danny Salazar	CLB	40	Road red	2019/07/21 clippers40 Danny Salazar",
"2019/07/21	Josh Naylor	ELP	26	Road gray	2019/07/21 chihuahuas26 Josh Naylor",
"2019/07/21	Trey Wingenter	ELP	20	Road gray	2019/07/21 chihuahuas20 Trey Wingenter",
"2019/07/21	Dominic Leone	MEM	55	Road Copa Musica de Memphis	2019/07/21 redbirds55 Dominic Leone",
"2019/07/21	Keibert Ruiz	OKC	33	Home Copa Cielo Azul de Oklahoma City	2019/07/21 dodgers33 Keibert Ruiz",
"2019/07/21	Edwin Jackson	TOL	36	Home navy	2019/07/21 mudhens36 Edwin Jackson",
"2019/07/23	Hunter Schryver	CHR	34	Home Copa Caballeros de Charlotte	2019/07/23 knights34 Hunter Schryver",
"2019/07/23	Dan Otero	CLB	29	Home camo	2019/07/23 clippers29 Dan Otero",
"2019/07/23	Justin Miller	FRE	40	Home Fresno Tacos	2019/07/23 grizzlies40 Justin Miller",
"2019/07/23	Cole Hamels	IWA	16	Road blue	2019/07/23 cubs16 Cole Hamels",
"2019/07/23	A.J. Puk	LVG	50	Home Copa Reyes de Plata	2019/07/23 aviators50 A.J. Puk",
"2019/07/23	Sean Manaea	LVG	55	Home Copa Reyes de Plata	2019/07/23 aviators55 Sean Manaea",
"2019/07/23	Mitch Nay	LOU	29	Home white	2019/07/23 bats29 Mitch Nay",
"2019/07/23	Matt Carpenter	MEM	13	Home white	2019/07/23 redbirds13 Matt Carpenter",
"2019/07/23	Ronald Guzmán	NVL	31	Home white 	2019/07/23 sounds31 Ronald Guzmán",
"2019/07/23	Jon Berti	NOR	3	Road navy	2019/07/23 babycakes3 Jon Berti",
"2019/07/23	Marco Hernández	PAW	37	Road red	2019/07/23 redsox37 Marco Hernández",
"2019/07/23	Randy Dobnak	ROC	19	Home white	2019/07/23 redwings19 Randy Dobnak",
"2019/07/23	Caleb Hamilton	ROC	23	Home white	2019/07/23 redwings23 Caleb Hamilton",
"2019/07/23	Nick Vincent	SAC	12	Road red	2019/07/23 rivercats12 Nick Vincent",
"2019/07/23	Brady Lail	SWB	39	Road gray	2019/07/23 railriders39 Brady Lail",
"2019/07/23	Cameron Maybin	SWB	12	Road gray	2019/07/23 railriders12 Cameron Maybin",
"2019/07/23	Matt Festa	TAC	23	Road gray	2019/07/23 rainiers23 Matt Festa",
"2019/07/23	Connor Kopach	TAC	23	Road gray	2019/07/23 rainiers23 Connor Kopach",
"2019/07/23	Kevin Santa	TAC	14	Road gray	2019/07/23 rainiers14 Kevin Santa",
"2019/07/24	Addison Russell	IWA	8	Road red	2019/07/24 cubs8 Addison Russell",
"2019/07/24	Brian Howard	LVG	36	Home white	2019/07/24 aviators36 Brian Howard",
"2019/07/24	Brett Graves	NOR	13	Road navy	2019/07/24 babycakes13 Brett Graves",
"2019/07/24	Blake Swihart	REN	22	Home navy	2019/07/24 aces22 Blake Swihart",
"2019/07/24	Ildemaro Vargas	REN	13	Home navy	2019/07/24 aces13 Ildemaro Vargas",
"2019/07/24	Adonis Rosa	SWB	23	Road gray	2019/07/24 railriders23 Adonis Rosa",
"2019/07/24	Francisco Arcia	SWB	30	Road gray	2019/07/24 railriders30 Francisco Arcia",
"2019/07/25	Brandon Finnegan	LOU	47	Home white	2019/07/25 bats47 Brandon Finnegan",
"2019/07/25	Shane Carle	NVL	55	Home throwback	2019/07/25 sounds55 Shane Carle",
"2019/07/25	Daniel Stumpf	TOL	20	Road navy	2019/07/25 mudhens20 Daniel Stumpf",
"2019/07/26	Tyler Ladendorf	DHB	7	Home Copa Mal de Ojo de Durham	2019/07/26 bulls7 Tyler Ladendorf",
"2019/07/26	JoJo Romero	LHV	24	Home white	2019/07/26 ironpigs24 JoJo Romero",
"2019/07/26	Victor González	OKC	32	Home white	2019/07/26 dodgers32 Victor González",
"2019/07/26	Jeremy Bleich	ROC	24	Home white	2019/07/26 redwings24 Jeremy Bleich",
"2019/07/26	Devin Williams	SAN	18	Road navy	2019/07/26 missions18 Devin Williams",
"2019/07/26	Trey Supak	SAN	50	Road navy	2019/07/26 missions50 Trey Supak",
"2019/07/27	Daniel Robertson	DHB	48	Home Copa Mal de Ojo de Durham	2019/07/27 bulls48 Daniel Robertson",
"2019/07/27	Stephen Piscotty	LVG	25	Road orange	2019/07/27 aviators25 Stephen Piscotty",
"2019/07/27	Kyle Farmer	LOU	17	Home Louisville Mashers	2019/07/27 bats17 Kyle Farmer",
"2019/07/27	Nick Heath	OMA	32	Home white	2019/07/27 stormchasers32 Nick Heath",
"2019/07/27	Austin Dennis	RRK	19	Road gray	2019/07/27 express19 Austin Dennis",
"2019/07/28	Hunter Wood	CLB	29	Home navy	2019/07/28 clippers29 Hunter Wood",
"2019/07/28	Michael Pérez	DHB	12	Home Copa Mal de Ojo de Durham	2019/07/28 bulls12 Michael Pérez",
"2019/07/28	Bruce Zimmermann	NFK	63	Road gray	2019/07/28 tides63 Bruce Zimmermann",
"2019/07/29	Dylan Covey	CHR	25	Road black	2019/07/29 knights25 Dylan Covey",
"2019/07/29	Tyler Zombro	DHB	36	Road blue	2019/07/29 bulls36 Tyler Zombro",
"2019/07/29	Parker Markel	INA	45	Home white	2019/07/29 indians45 Parker Markel",
"2019/07/29	José Pirela	LHV	38	Home white	2019/07/29 ironpigs38 José Pirela",
"2019/07/30	Daniel Robertson	DHB	13	Road blue	2019/07/30 bulls13 Daniel Robertson",
"2019/07/30	Drew Ward	FRE	25	Road gray	2019/07/30 grizzlies25 Drew Ward",
"2019/07/30	Alex McRae	INA	43	Home white	2019/07/30 indians43 Alex McRae",
"2019/07/30	Ryan Lavarnway	LOU	46	Road red	2019/07/30 bats46 Ryan Lavarnway",
"2019/07/30	Harrison Bader	MEM	47	Home white	2019/07/30 redbirds47 Harrison Bader",
"2019/07/30	Zac Rosscup	MEM	46	Home white	2019/07/30 redbirds46 Zac Rosscup",
"2019/07/30	Ian Gibaut	NVL	37	Home navy	2019/07/30 sounds37 Ian Gibaut",
"2019/07/30	Tyler Stevens	NOR	37	Road gray	2019/07/30 babycakes37 Tyler Stevens",
"2019/07/30	Tyler Erwin	NFK	48	Home white	2019/07/30 tides48 Tyler Erwin",
"2019/07/30	Tyler Thornburg	OKC	25	Road royal	2019/07/30 dodgers25 Tyler Thornburg",
"2019/07/30	Erich Weiss	OMA	13	Road royal	2019/07/30 stormchasers13 Erich Weiss",
"2019/07/30	Casey Meisner	SAC	35	Road red	2019/07/30 rivercats35 Casey Meisner",
"2019/07/30	Harol González	SYR	5	Road orange	2019/07/30 mets5 Harol González",
"2019/07/30	Daniel Castro	TAC	1	Home white	2019/07/30 rainiers1 Daniel Castro",
"2019/07/30	Jon Rosoff	TOL	46	Home white	2019/07/30 mudhens46 Jon Rosoff",
"2019/07/30	Spencer Turnbull	TOL	59	Home white	2019/07/30 mudhens59 Spencer Turnbull",
"2019/07/31	Joe Harvey	ABQ	55	Road black	2019/07/31 isotopes55 Joe Harvey",
"2019/07/31	Anthony Kay	BFL	59	Road gray	2019/07/31 bisons59 Anthony Kay",
"2019/07/31	Brock Stewart	BFL	19	Road gray	2019/07/31 bisons19 Brock Stewart",
"2019/07/31	Nick Madrigal	CHR	3	Home white	2019/07/31 knights3 Nick Madrigal",
"2019/07/31	Ryan Cordell	CHR	12	Home white	2019/07/31 knights12 Ryan Cordell",
"2019/07/31	Trevor Richards	DHB	34	Road blue	2019/07/31 bulls34 Trevor Richards",
"2019/07/31	Robbie Erlin	ELP	12	Road gray	2019/07/31 chihuahuas12 Robbie Erlin",
"2019/07/31	Rodrigo Orozco	ELP	11	Road gray	2019/07/31 chihuahuas11 Rodrigo Orozco",
"2019/07/31	Jordan Devencenzi	LVG	18	Home white	2019/07/31 aviators18 Jordan Devencenzi",
"2019/07/31	Jesús Sánchez	NOR	3	Road navy	2019/07/31 babycakes3 Jesús Sánchez",
"2019/07/31	Humberto Castellanos	RRK	44	Home white	2019/07/31 express44 Humberto Castellanos",
"2019/07/31	Mauricio Dubón	SAC	56	Road red	2019/07/31 rivercats56 Mauricio Dubón",
"2019/07/31	Peter Maris	SAC	32	Road red	2019/07/31 rivercats32 Peter Maris",
"2019/07/31	Corbin Burnes	SAN	29	Home white	2019/07/31 missions29 Corbin Burnes",
"2019/07/31	Ray Black	SAN	20	Home white	2019/07/31 missions20 Ray Black",
"2019/07/31	Ali Sánchez	SYR	27	Home white	2019/07/31 mets27 Ali Sánchez",
"2019/08/01	Jackson McClelland	BFL	41	Road gray	2019/08/01 bisons41 Jackson McClelland",
"2019/08/01	Ramón Torres	CHR	12	Home white	2019/08/01 knights12 Ramón Torres",
"2019/08/01	Jake Bauers	CLB	1	Home navy	2019/08/01 clippers1 Jake Bauers",
"2019/08/01	Jordan Stephens	CLB	40	Home navy	2019/08/01 clippers40 Jordan Stephens",
"2019/08/01	Kyle Nelson	CLB	34	Home navy	2019/08/01 clippers34 Kyle Nelson",
"2019/08/01	Nathaniel Lowe	DHB	41	Road blue	2019/08/01 bulls41 Nathaniel Lowe",
"2019/08/01	Carl Edwards Jr.	ELP	26	Road red	2019/08/01 chihuahuas26 Carl Edwards Jr.",
"2019/08/01	Justin Miller	FRE	12	Road red	2019/08/01 grizzlies12 Justin Miller",
"2019/08/01	A.J. Minter	GWI	33	Home Copa Xolos de Gwinnett	2019/08/01 stripers33 A.J. Minter",
"2019/08/01	John Ryan Murphy	GWI	12	Home Copa Xolos de Gwinnett	2019/08/01 stripers12 John Ryan Murphy",
"2019/08/01	Steven Brault	INA	37	Road gray	2019/08/01 indians37 Steven Brault",
"2019/08/01	Robel García	IWA	16	Road red	2019/08/01 cubs16 Robel García",
"2019/08/01	Trace Loehr	LVG	7	Home white	2019/08/01 aviators7 Trace Loehr",
"2019/08/01	Dan Straily	LHV	57	Home Copa Coquis de Lehigh Valley	2019/08/01 ironpigs57 Dan Straily",
"2019/08/01	Matt Carpenter	MEM	73	Home throwback	2019/08/01 redbirds73 Matt Carpenter",
"2019/08/01	Caleb Ferguson	OKC	9	Road royal	2019/08/01 dodgers9 Caleb Ferguson",
"2019/08/01	Jamie Westbrook	REN	9	Home navy	2019/08/01 aces9 Jamie Westbrook",
"2019/08/01	Josh Rojas	REN	15	Home navy	2019/08/01 aces15 Josh Rojas",
"2019/08/01	Lucas Herbert	REN	37	Home navy	2019/08/01 aces37 Lucas Herbert",
"2019/08/01	Jake Hirabayashi	ROC	11	Home Rochester Plates	2019/08/01 redwings11 Jake Hirabayashi",
"2019/08/01	Abraham Toro	RRK	2	Home white	2019/08/01 express2 Abraham Toro",
"2019/08/01	Lorenzo Quintana	RRK	19	Home white	2019/08/01 express19 Lorenzo Quintana",
"2019/08/01	Jaylin Davis	SAC	32	Road red	2019/08/01 rivercats32 Jaylin Davis",
"2019/08/01	Jo Adell	SLK	26	Home Utah Jazz Night	2019/08/01 bees26 Jo Adell",
"2019/08/01	Corey Ray	SAN	1	Home Copa white Flying Chanclas de San Antonio	2019/08/01 missions1 Corey Ray",
"2019/08/01	Brian Ellington	TAC	41	Home white	2019/08/01 rainiers41 Brian Ellington",
"2019/08/01	Josh Harrison	TOL	35	Home white	2019/08/01 mudhens35 Josh Harrison",
"2019/08/01	Trent Szkutnik	TOL	53	Home white	2019/08/01 mudhens53 Trent Szkutnik",
"2019/08/02	AJ Reed	CHR	47	Road gray	2019/08/02 knights47 AJ Reed",
"2019/08/02	Kelvin Herrera	CHR	21	Road gray	2019/08/02 knights21 Kelvin Herrera",
"2019/08/02	Andrew Velazquez	CLB	9	Road gray	2019/08/02 clippers9 Andrew Velazquez",
"2019/08/02	Jared Robinson	CLB	39	Road gray	2019/08/02 clippers39 Jared Robinson",
"2019/08/02	Logan Allen	CLB	26	Road gray	2019/08/02 clippers26 Logan Allen",
"2019/08/02	Mike Franco	DHB	36	Road gray	2019/08/02 bulls36 Mike Franco",
"2019/08/02	Rocky Gale	DHB	32	Road gray	2019/08/02 bulls32 Rocky Gale",
"2019/08/02	Luis Sardinas	FRE	14	Road gray	2019/08/02 grizzlies14 Luis Sardinas",
"2019/08/02	Brad Wieck	IWA	34	Road blue	2019/08/02 cubs34 Brad Wieck",
"2019/08/02	Yadier Molina	MEM	4	Home white	2019/08/02 redbirds4 Yadier Molina",
"2019/08/02	Rio Ruiz	NFK	4	Home green	2019/08/02 tides4 Rio Ruiz",
"2019/08/02	Dylan Floro	OKC	19	Road gray	2019/08/02 dodgers19 Dylan Floro",
"2019/08/02	J.D. Martin	OKC	26	Road gray	2019/08/02 dodgers26 J.D. Martin",
"2019/08/02	Michael Kohn	REN	32	Home navy	2019/08/02 aces32 Michael Kohn",
"2019/08/02	Brandon Barnes	ROC	4	Road red	2019/08/02 redwings4 Brandon Barnes",
"2019/08/02	Jamie Callahan	SAC	38	Road red	2019/08/02 rivercats38 Jamie Callahan",
"2019/08/02	Melvin Adón	SAC	50	Road red	2019/08/02 rivercats50 Melvin Adón",
"2019/08/02	Daniel Bies	SWB	35	Home Glow in the Park	2019/08/02 railriders35 Daniel Bies",
"2019/08/02	Janson Junk	SWB	54	Home Glow in the Park	2019/08/02 railriders54 Janson Junk",
"2019/08/02	Stephen Nogosek	SYR	22	Road gray	2019/08/02 mets22 Stephen Nogosek",
"2019/08/02	Taylor Guilbeau	TAC	53	Home Paint the Park Purple	2019/08/02 rainiers53 Taylor Guilbeau",
"2019/08/02	Tim Lopes	TAC	4	Home Paint the Park Purple	2019/08/02 rainiers4 Tim Lopes",
"2019/08/02	Victor Alcántara	TOL	46	Road navy	2019/08/02 mudhens46 Victor Alcántara",
"2019/08/03	Santiago Espinal	BFL	2	Home white blue hat	2019/08/03 bisons2 Santiago Espinal",
"2019/08/03	Yacksel Ríos	INA	37	Home black	2019/08/03 indians37 Yacksel Ríos",
"2019/08/03	Kolby Allard	NVL	35	Home white	2019/08/03 sounds35 Kolby Allard",
"2019/08/03	Tim Federowicz	NVL	5	Home white	2019/08/03 sounds5 Tim Federowicz",
"2019/08/03	Brian Gonzalez	NFK	46	Home white	2019/08/03 tides46 Brian Gonzalez",
"2019/08/03	Ty Blach	NFK	48	Home white	2019/08/03 tides48 Ty Blach",
"2019/08/03	Zach McKinstry	OKC	13	Road royal	2019/08/03 dodgers13 Zach McKinstry",
"2019/08/03	Conner Greene	OMA	47	Road gray	2019/08/03 stormchasers47 Conner Greene",
"2019/08/03	Jacob Barnes	OMA	24	Road gray	2019/08/03 stormchasers24 Jacob Barnes",
"2019/08/03	Bobby Dalbec	PAW	15	Home red	2019/08/03 redsox15 Bobby Dalbec",
"2019/08/03	Mike Miller	ROC	8	Road gray	2019/08/03 redwings8 Mike Miller",
"2019/08/03	Brad Peacock	RRK	46	Home rainbow affiliate	2019/08/03 express46 Brad Peacock",
"2019/08/03	Dan Winkler	SAC	13	Road red	2019/08/03 rivercats13 Dan Winkler",
"2019/08/03	Joe McCarthy	SAC	51	Road red	2019/08/03 rivercats51 Joe McCarthy",
"2019/08/03	Ryan Halstead	SAC	15	Road red	2019/08/03 rivercats15 Ryan Halstead",
"2019/08/03	Austin Krzeminski	SLK	17	Home Copa Abejas de Salt Lake	2019/08/03 bees17 Austin Krzeminski",
"2019/08/03	Kyle Funkhouser	TOL	32	Road red	2019/08/03 mudhens32 Kyle Funkhouser",
"2019/08/04	Maikel Franco	LHV	7	Road gray	2019/08/04 ironpigs7 Maikel Franco",
"2019/08/04	Tim Collins	LOU	32	Home white	2019/08/04 bats32 Tim Collins",
"2019/08/04	Logan Bawcom	OKC	29	Road royal	2019/08/04 dodgers29 Logan Bawcom",
"2019/08/04	Colten Brewer	PAW	22	Home white	2019/08/04 redsox22 Colten Brewer",
"2019/08/04	Adam Hofacket	SLK	20	Home white	2019/08/04 bees20 Adam Hofacket",
"2019/08/04	Erick Salcedo	SLK	6	Home white	2019/08/04 bees6 Erick Salcedo",
"2019/08/04	Jonathan Loáisiga	SWB	34	Home Copa Vejigantes de Scranton/Wilkes-Barre	2019/08/04 railriders34 Jonathan Loáisiga",
"2019/08/05	Matteo Bocchi	IWA	27	Road red	2019/08/05 cubs27 Matteo Bocchi",
"2019/08/05	J.C. Millan	NOR	8	Road gray	2019/08/05 babycakes8 J.C. Millan",
"2019/08/05	Kolton Mahoney	NOR	15	Road gray	2019/08/05 babycakes15 Kolton Mahoney",
"2019/08/05	Ryan Dull	SAC	14	Road red	2019/08/05 rivercats14 Ryan Dull",
"2019/08/05	Drew Hutchison	SLK	11	Home white	2019/08/05 bees11 Drew Hutchison",
"2019/08/06	José Alvarado	DHB	31	Home blue	2019/08/06 bulls31 José Alvarado",
"2019/08/06	Cristian Pache	GWI	15	Road green	2019/08/06 stripers15 Cristian Pache",
"2019/08/06	Drew Waters	GWI	11	Road green	2019/08/06 stripers11 Drew Waters",
"2019/08/06	Ian Anderson	GWI	51	Road green	2019/08/06 stripers51 Ian Anderson",
"2019/08/06	Tucker Davidson	GWI	56	Road green	2019/08/06 stripers56 Tucker Davidson",
"2019/08/06	Brad Boxberger	LOU	27	Road red	2019/08/06 bats27 Brad Boxberger",
"2019/08/06	Wandy Peralta	LOU	43	Road red	2019/08/06 bats43 Wandy Peralta",
"2019/08/06	Dillon Tate	NFK	52	Home white	2019/08/06 tides52 Dillon Tate",
"2019/08/06	Iván De Jesús Jr.	ROC	15	Home white	2019/08/06 redwings15 Iván De Jesús Jr.",
"2019/08/06	Griffin Jax	ROC	38	Home white	2019/08/06 redwings38 Griffin Jax",
"2019/08/06	Jason Krizan	SYR	43	Road orange	2019/08/06 mets43 Jason Krizan",
"2019/08/06	Christin Stewart	TOL	12	Home white	2019/08/06 mudhens12 Christin Stewart",
"2019/08/06	David McKay	TOL	13	Home white	2019/08/06 mudhens13 David McKay",
"2019/08/07	Dylan Covey	CHR	20	Road black	2019/08/07 knights20 Dylan Covey",
"2019/08/07	Hector Hernandez	CLB	36	Home Columbus Jets	2019/08/07 clippers36 Hector Hernandez",
"2019/08/07	Phoenix Sanders	DHB	33	Home white	2019/08/07 bulls33 Phoenix Sanders",
"2019/08/07	Lucas Duda	GWI	52	Road gray	2019/08/07 stripers52 Lucas Duda",
"2019/08/07	Alex Wilson	IWA	28	Home blue	2019/08/07 cubs28 Alex Wilson",
"2019/08/07	Mike Mayers	MEM	11	Road gray	2019/08/07 redbirds11 Mike Mayers",
"2019/08/07	Brock Burke	NVL	22	Road navy white panel hat	2019/08/07 sounds22 Brock Burke",
"2019/08/07	Jedd Gyorko	OKC	9	Home royal	2019/08/07 dodgers9 Jedd Gyorko",
"2019/08/07	Brian Keller	SWB	30	Home white	2019/08/07 railriders30 Brian Keller",
"2019/08/07	Connor Hoover	TAC	28	Road red	2019/08/07 rainiers28 Connor Hoover",
"2019/08/08	Corey Kluber	CLB	43	Home white	2019/08/08 clippers43 Corey Kluber",
"2019/08/08	Phil Maton	CLB	45	Home white	2019/08/08 clippers45 Phil Maton",
"2019/08/08	Chih-Wei Hu	IWA	2	Home white	2019/08/08 cubs2 Chih-Wei Hu",
"2019/08/08	Yadiel Rivera	NOR	1	Home 1942 Pelicans throwback	2019/08/08 babycakes1 Yadiel Rivera",
"2019/08/08	Adam Moore	OMA	28	Home royal	2019/08/08 stormchasers28 Adam Moore",
"2019/08/08	Connor Grey	REN	56	Road navy	2019/08/08 aces56 Connor Grey",
"2019/08/08	Justin Haley	SAC	48	Home alt white	2019/08/08 rivercats48 Justin Haley",
"2019/08/08	Donnie Hart	SYR	13	Road orange	2019/08/08 mets13 Donnie Hart",
"2019/08/09	Neil Ramírez	BFL	50	Road gray	2019/08/09 bisons50 Neil Ramírez",
"2019/08/09	Jose Lobatón	OKC	10	Home white	2019/08/09 dodgers10 Jose Lobatón",
"2019/08/09	Charlie Barnes	ROC	46	Home white	2019/08/09 redwings46 Charlie Barnes",
"2019/08/09	Kyle Barraclough	SAC	46	Home orange	2019/08/09 rivercats46 Kyle Barraclough",
"2019/08/09	Miguel Del Pozo	SLK	16	Road gray	2019/08/09 bees16 Miguel Del Pozo",
"2019/08/09	Travis Shaw	SAN	14	Road gray	2019/08/09 missions14 Travis Shaw",
"2019/08/09	Joe Mantiply	SWB	35	Home Glow in the Park	2019/08/09 railriders35 Joe Mantiply",
"2019/08/09	Cole Peterson	TOL	45	Home Toledo Mud Crawlers	2019/08/09 mudhens45 Cole Peterson",
"2019/08/10	Nick Vincent	LHV	47	Home white	2019/08/10 ironpigs47 Nick Vincent",
"2019/08/10	Jenrry Mejia	PAW	28	Road gray	2019/08/10 redsox28 Jenrry Mejia",
"2019/08/10	Ricky Nolasco	REN	55	Road navy	2019/08/10 aces55 Ricky Nolasco",
"2019/08/10	Ian Miller	ROC	11	Home red	2019/08/10 redwings11 Ian Miller",
"2019/08/10	Ryan O'Rourke	ROC	50	Home red	2019/08/10 redwings50 Ryan O'Rourke",
"2019/08/10	Logan Webb	SAC	26	Home alt white	2019/08/10 rivercats26 Logan Webb",
"2019/08/10	Josh Maciejewski	SWB	21	Home white	2019/08/10 railriders21 Josh Maciejewski",
"2019/08/10	Aaron Knapp	TAC	4	Road navy	2019/08/10 rainiers4 Aaron Knapp",
"2019/08/11	Cody Ponce	INA	35	Road red	2019/08/11 indians35 Cody Ponce",
"2019/08/11	Rookie Davis	INA	32	Road red	2019/08/11 indians32 Rookie Davis",
"2019/08/11	Josh Phegley	LVG	11	Road Copa black Reyes de Plata	2019/08/11 aviators11 Josh Phegley",
"2019/08/11	Casey Sadler	OKC	11	Home royal	2019/08/11 dodgers11 Casey Sadler",
"2019/08/11	Justin De Fratus	OKC	33	Home royal	2019/08/11 dodgers33 Justin De Fratus",
"2019/08/11	Carlos Torres	SAC	48	Home Copa Dorados de Sacramento	2019/08/11 rivercats48 Carlos Torres",
"2019/08/11	Brent Suter	SAN	25	Road gray	2019/08/11 missions25 Brent Suter",
"2019/08/11	Shelby Miller	SAN	22	Road gray	2019/08/11 missions22 Shelby Miller",
"2019/08/11	Trevor Lane	SWB	43	Home navy	2019/08/11 railriders43 Trevor Lane",
"2019/08/11	Chad Sedio	TOL	22	Home Toledo Mud Crawlers	2019/08/11 mudhens22 Chad Sedio",
"2019/08/12	Conner Menez	SAC	29	Home alt white	2019/08/12 rivercats29 Conner Menez",
"2019/08/13	Josh Fleming	DHB	34	Road blue	2019/08/13 bulls34 Josh Fleming",
"2019/08/13	Francisco Cervelli	INA	3	Home white	2019/08/13 indians3 Francisco Cervelli",
"2019/08/13	Rookie Davis	INA	23	Home white	2019/08/13 indians23 Rookie Davis",
"2019/08/13	Jerad Eickhoff	LHV	23	Road gray	2019/08/13 ironpigs23 Jerad Eickhoff",
"2019/08/13	Nick Hundley	LHV	15	Road gray	2019/08/13 ironpigs15 Nick Hundley",
"2019/08/13	Rylan Bannon	NFK	14	Road gray	2019/08/13 tides14 Rylan Bannon",
"2019/08/13	C.J. Chatham	PAW	10	Home Copa Osos Polares de Pawtucket	2019/08/13 redsox10 C.J. Chatham",
"2019/08/13	Deiner Lopez	PAW	18	Home Copa Osos Polares de Pawtucket	2019/08/13 redsox18 Deiner Lopez",
"2019/08/13	Alex Dickerson	SAC	29	Home white	2019/08/13 rivercats29 Alex Dickerson",
"2019/08/13	Tyler Carpenter	SLK	30	Road black	2019/08/13 bees30 Tyler Carpenter",
"2019/08/13	Nick Nelson	SWB	12	Road gray	2019/08/13 railriders12 Nick Nelson",
"2019/08/14	Ryan Eades	NFK	10	Road orange	2019/08/14 tides10 Ryan Eades",
"2019/08/14	David Hernandez	SWB	36	Road gray	2019/08/14 railriders36 David Hernandez",
"2019/08/14	Jason Krizan	SYR	9	Home orange	2019/08/14 mets9 Jason Krizan",
"2019/08/14	Christin Stewart	TOL	21	Road navy	2019/08/14 mudhens21 Christin Stewart",
"2019/08/14	Joey Morgan	TOL	12	Road navy	2019/08/14 mudhens12 Joey Morgan",
"2019/08/15	Peter Van Gansen	ELP	12	Road black	2019/08/15 chihuahuas12 Peter Van Gansen",
"2019/08/15	Ben Zobrist	IWA	27	Road blue	2019/08/15 cubs27 Ben Zobrist",
"2019/08/15	Eric Stout	LOU	45	Home red	2019/08/15 bats45 Eric Stout",
"2019/08/15	Tim Locastro	REN	19	Home Copa Corazones de Reno	2019/08/15 aces19 Tim Locastro",
"2019/08/15	Joe Biagini	RRK	27	Home white	2019/08/15 express27 Joe Biagini",
"2019/08/15	Burch Smith	SAC	34	Road Copa Dorados de Sacramento	2019/08/15 rivercats34 Burch Smith",
"2019/08/15	Matt Malkin	SAC	55	Road Copa Dorados de Sacramento	2019/08/15 rivercats55 Matt Malkin",
"2019/08/15	Williams Jerez	SAC	39	Road Copa Dorados de Sacramento	2019/08/15 rivercats39 Williams Jerez",
"2019/08/15	Jake Faria	SAN	20	Home Copa white Flying Chanclas de San Antonio	2019/08/15 missions20 Jake Faria",
"2019/08/15	Tyler Lyons	SWB	25	Road gray	2019/08/15 railriders25 Tyler Lyons",
"2019/08/16	Beau Taylor	BFL	37	Home Buffalo Sabres	2019/08/16 bisons37 Beau Taylor",
"2019/08/16	Yoán Moncada	CHR	2	Home white	2019/08/16 knights2 Yoán Moncada",
"2019/08/16	Tyler Olson	CLB	24	Road gray	2019/08/16 clippers24 Tyler Olson",
"2019/08/16	Darnell Sweeney	INA	39	Home white	2019/08/16 indians39 Darnell Sweeney",
"2019/08/16	Albert Almora Jr.	IWA	3	Road blue	2019/08/16 cubs3 Albert Almora Jr.",
"2019/08/16	Marco Estrada	LVG	11	Home navy	2019/08/16 aviators11 Marco Estrada",
"2019/08/16	Tyler Mahle	LOU	12	Home navy	2019/08/16 bats12 Tyler Mahle",
"2019/08/16	James Jones	NVL	25	Home red	2019/08/16 sounds25 James Jones",
"2019/08/16	Pablo López	NOR	15	Road gray	2019/08/16 babycakes15 Pablo López",
"2019/08/16	JT Chargois	OKC	11	Road royal	2019/08/16 dodgers11 JT Chargois",
"2019/08/16	Taylor Featherston	OMA	43	Road royal	2019/08/16 stormchasers43 Taylor Featherston",
"2019/08/16	Luke Bard	SLK	1	Home white	2019/08/16 bees1 Luke Bard",
"2019/08/16	Tyler Austin	SAN	19	Home white	2019/08/16 missions19 Tyler Austin",
"2019/08/16	Tyler Alexander	TOL	36	Road navy	2019/08/16 mudhens36 Tyler Alexander",
"2019/08/17	Andres Sotillo	BFL	43	Home white red hat	2019/08/17 bisons43 Andres Sotillo",
"2019/08/17	Connor Marabell	CLB	24	Road gray	2019/08/17 clippers24 Connor Marabell",
"2019/08/17	Taylor Kohlwey	ELP	3	Road black	2019/08/17 chihuahuas3 Taylor Kohlwey",
"2019/08/17	Tom Colletti	ELP	20	Road black	2019/08/17 chihuahuas20 Tom Colletti",
"2019/08/17	Daniel Descalso	IWA	24	Road blue	2019/08/17 cubs24 Daniel Descalso",
"2019/08/17	Matt Harvey	LVG	33	Home white	2019/08/17 aviators33 Matt Harvey",
"2019/08/17	Dean Kremer	NFK	53	Road gray	2019/08/17 tides53 Dean Kremer",
"2019/08/17	Ryan Dull	SWB	60	Road gray	2019/08/17 railriders60 Ryan Dull",
"2019/08/17	Grayson Greiner	TOL	13	Road navy	2019/08/17 mudhens13 Grayson Greiner",
"2019/08/18	Forrest Wall	BFL	5	Home powder affiliate	2019/08/18 bisons5 Forrest Wall",
"2019/08/18	Duane Underwood Jr.	IWA	8	Road red	2019/08/18 cubs8 Duane Underwood Jr.",
"2019/08/18	Justin Haley	SAC	31	Road red	2019/08/18 rivercats31 Justin Haley",
"2019/08/18	Freddy Peralta	SAN	18	Home navy	2019/08/18 missions18 Freddy Peralta",
"2019/08/19	Jacob Nix	ELP	21	Home white	2019/08/19 chihuahuas21 Jacob Nix",
"2019/08/19	Kazuhisa Makita	ELP	21	Home white	2019/08/19 chihuahuas21 Kazuhisa Makita",
"2019/08/19	David Bote	IWA	2	Home white	2019/08/19 cubs2 David Bote",
"2019/08/19	Dustin Garneau	LVG	18	Home white	2019/08/19 aviators18 Dustin Garneau",
"2019/08/19	Curt Casali	LOU	12	Road red	2019/08/19 bats12 Curt Casali",
"2019/08/19	Derek Dietrich	LOU	3	Road red	2019/08/19 bats3 Derek Dietrich",
"2019/08/19	Dwight Smith Jr.	NFK	4	Home Norfolk Tars	2019/08/19 tides4 Dwight Smith Jr.",
"2019/08/19	Brusdar Graterol	ROC	37	Home black	2019/08/19 redwings37 Brusdar Graterol",
"2019/08/19	Jorge Alcala	ROC	23	Home black	2019/08/19 redwings23 Jorge Alcala",
"2019/08/19	Zack Littell	ROC	38	Home black	2019/08/19 redwings38 Zack Littell",
"2019/08/19	Chase Johnson	SAC	26	Home white	2019/08/19 rivercats26 Chase Johnson",
"2019/08/19	Brennon Lund	SLK	16	Road black	2019/08/19 bees16 Brennon Lund",
"2019/08/19	Isaac Mattson	SLK	38	Road black	2019/08/19 bees38 Isaac Mattson",
"2019/08/19	Jeremy Beasley	SLK	27	Road black	2019/08/19 bees27 Jeremy Beasley",
"2019/08/19	Aaron Wilkerson	SAN	22	Road gray	2019/08/19 missions22 Aaron Wilkerson",
"2019/08/19	Sam Haggerty	SYR	1	Road orange	2019/08/19 mets1 Sam Haggerty",
"2019/08/20	Nate Pearson	BFL	28	Road Buffalo Wings	2019/08/20 bisons28 Nate Pearson",
"2019/08/20	Brandon Lowe	DHB	3	Home blue	2019/08/20 bulls3 Brandon Lowe",
"2019/08/20	Brendan McKay	DHB	36	Home blue	2019/08/20 bulls36 Brendan McKay",
"2019/08/20	Joey Wendle	DHB	9	Home blue	2019/08/20 bulls9 Joey Wendle",
"2019/08/20	Preston Beck	NVL	9	Road navy white panel hat	2019/08/20 sounds9 Preston Beck",
"2019/08/20	JT Riddle	NOR	4	Home white	2019/08/20 babycakes4 JT Riddle",
"2019/08/20	Adalberto Mondesi	OMA	14	Road gray	2019/08/20 stormchasers14 Adalberto Mondesi",
"2019/08/20	Rudy Martin Jr.	OMA	3	Road gray	2019/08/20 stormchasers3 Rudy Martin Jr.",
"2019/08/20	Travis Lakins	PAW	22	Road navy	2019/08/20 redsox22 Travis Lakins",
"2019/08/20	Trevor Hildenberger	ROC	27	Home red	2019/08/20 redwings27 Trevor Hildenberger",
"2019/08/20	Breyvic Valera	SWB	9	Home white	2019/08/20 railriders9 Breyvic Valera",
"2019/08/20	Brandon Nimmo	SYR	21	Road orange	2019/08/20 mets21 Brandon Nimmo",
"2019/08/20	Kevin Santa	TAC	7	Home white	2019/08/20 rainiers7 Kevin Santa",
"2019/08/20	Mitch Haniger	TAC	14	Home white	2019/08/20 rainiers14 Mitch Haniger",
"2019/08/21	Kevin Vicuña	BFL	67	Road gray	2019/08/21 bisons67 Kevin Vicuña",
"2019/08/21	Nash Knight	BFL	8	Road gray	2019/08/21 bisons8 Nash Knight",
"2019/08/21	Sam Freeman	FRE	4	Road gray	2019/08/21 grizzlies4 Sam Freeman",
"2019/08/21	Tyler Matzek	GWI	59	Road green	2019/08/21 stripers59 Tyler Matzek",
"2019/08/21	Tyler O'Neill	MEM	26	Home white	2019/08/21 redbirds26 Tyler O'Neill",
"2019/08/21	Yohander Méndez	NVL	6	Road red	2019/08/21 sounds6 Yohander Méndez",
"2019/08/21	Chad Wallach	NOR	30	Home navy	2019/08/21 babycakes30 Chad Wallach",
"2019/08/21	Brandon Van Horn	SAC	14	Home white	2019/08/21 rivercats14 Brandon Van Horn",
"2019/08/22	Ben Meyer	ABQ	36	Home white	2019/08/22 isotopes36 Ben Meyer",
"2019/08/22	Avisaíl García	DHB	31	Home blue	2019/08/22 bulls31 Avisaíl García",
"2019/08/22	Kenny Rosenberg	DHB	3	Home blue	2019/08/22 bulls3 Kenny Rosenberg",
"2019/08/22	Blake Cederlind	INA	3	Road red	2019/08/22 indians3 Blake Cederlind",
"2019/08/22	Tyler Mahle	LOU	18	Road navy	2019/08/22 bats18 Tyler Mahle",
"2019/08/22	Junior Fernández	MEM	47	Home Memphis Grizzlies	2019/08/22 redbirds47 Junior Fernández",
"2019/08/22	Josh James	RRK	28	Road gray	2019/08/22 express28 Josh James",
"2019/08/22	Peter Maris	SAC	10	Road red	2019/08/22 rivercats10 Peter Maris",
"2019/08/22	Sam Wolff	SAC	38	Road red	2019/08/22 rivercats38 Sam Wolff",
"2019/08/22	Ryan Clark	SLK	36	Home black	2019/08/22 bees36 Ryan Clark",
"2019/08/22	Luke Bard	SLK	7	Road black	2019/08/22 bees7 Luke Bard",
"2019/08/22	Jeff McNeil	SYR	4	Road orange	2019/08/22 mets4 Jeff McNeil",
"2019/08/22	Austin Adams	TAC	21	Home navy	2019/08/22 rainiers21 Austin Adams",
"2019/08/23	Travis Bergen	BFL	12	Home white blue hat	2019/08/23 bisons12 Travis Bergen",
"2019/08/23	Jake Buchanan	FRE	54	Road red	2019/08/23 grizzlies54 Jake Buchanan",
"2019/08/23	Nick Ciuffo	LOU	12	Home navy	2019/08/23 bats12 Nick Ciuffo",
"2019/08/23	Michael Chavis	PAW	3	Home white	2019/08/23 redsox3 Michael Chavis",
"2019/08/23	Justin Donatella	REN	55	Home navy	2019/08/23 aces55 Justin Donatella",
"2019/08/23	Cristian Javier	RRK	48	Home white	2019/08/23 express48 Cristian Javier",
"2019/08/23	Andrew Suárez	SAC	19	Road red	2019/08/23 rivercats19 Andrew Suárez",
"2019/08/23	Luke Voit	SWB	45	Road gray	2019/08/23 railriders45 Luke Voit",
"2019/08/23	Jeimer Candelario	TOL	45	Road navy	2019/08/23 mudhens45 Jeimer Candelario",
"2019/08/24	Guillermo Heredia	DHB	31	Home white	2019/08/24 bulls31 Guillermo Heredia",
"2019/08/24	Evan Miller	ELP	18	Home black	2019/08/24 chihuahuas18 Evan Miller",
"2019/08/24	Nick Pivetta	LHV	10	Home red	2019/08/24 ironpigs10 Nick Pivetta",
"2019/08/24	César Puello	NOR	6	Road gray	2019/08/24 babycakes6 César Puello",
"2019/08/24	Jhonny Santos	NOR	8	Road gray	2019/08/24 babycakes8 Jhonny Santos",
"2019/08/24	Edwar Colina	ROC	44	Road black	2019/08/24 redwings44 Edwar Colina",
"2019/08/24	Ryne Harper	ROC	53	Road black	2019/08/24 redwings53 Ryne Harper",
"2019/08/24	Aledmys Díaz	RRK	11	Home rainbow affiliate	2019/08/24 express11 Aledmys Díaz",
"2019/08/24	Ben Gamel	SAN	5	Home navy	2019/08/24 missions5 Ben Gamel",
"2019/08/24	Brian Keller	SWB	25	Road gray	2019/08/24 railriders25 Brian Keller",
"2019/08/24	Jonathan Loáisiga	SWB	24	Road gray	2019/08/24 railriders24 Jonathan Loáisiga",
"2019/08/24	Zac Grotz	TAC	43	Home white	2019/08/24 rainiers43 Zac Grotz",
"2019/08/24	Matt Wotherspoon	TOL	35	Road red	2019/08/24 mudhens35 Matt Wotherspoon",
"2019/08/25	Adam Rosales	CLB	28	Home navy	2019/08/25 clippers28 Adam Rosales",
"2019/08/25	Carlos Carrasco	CLB	52	Home navy	2019/08/25 clippers52 Carlos Carrasco",
"2019/08/26	Bradley Zimmer	CLB	6	Road gray	2019/08/26 clippers6 Bradley Zimmer",
"2019/08/26	Jefry Rodriguez	CLB	43	Road gray	2019/08/26 clippers43 Jefry Rodriguez",
"2019/08/26	Josh Lucas	FRE	45	Home white	2019/08/26 grizzlies45 Josh Lucas",
"2019/08/26	Alfonso Rivas III	LVG	17	Road orange	2019/08/26 aviators17 Alfonso Rivas III",
"2019/08/27	Todd Czinege	ABQ	28	Home purple	2019/08/27 isotopes28 Todd Czinege",
"2019/08/27	Manny Banuelos	CHR	16	Home white	2019/08/27 knights16 Manny Banuelos",
"2019/08/27	Jordan Luplow	CLB	45	Road gray	2019/08/27 clippers45 Jordan Luplow",
"2019/08/27	Zack Short	IWA	2	Road blue	2019/08/27 cubs2 Zack Short",
"2019/08/27	José Peraza	LOU	5	Home red	2019/08/27 bats5 José Peraza",
"2019/08/27	Hasuan Viera	NVL	10	Road navy	2019/08/27 sounds10 Hasuan Viera",
"2019/08/27	José Ureña	NOR	35	Home white	2019/08/27 babycakes35 José Ureña",
"2019/08/27	Kolton Mahoney	NOR	20	Home white	2019/08/27 babycakes20 Kolton Mahoney",
"2019/08/27	Miguel Rojas	NOR	10	Home white	2019/08/27 babycakes10 Miguel Rojas",
"2019/08/28	Carson Fulmer	CHR	21	Home white	2019/08/28 knights21 Carson Fulmer",
"2019/08/28	Bryan Dobzanski	MEM	39	Road gray	2019/08/28 redbirds39 Bryan Dobzanski",
"2019/08/28	Josh Roeder	NOR	9	Home navy	2019/08/28 babycakes9 Josh Roeder",
"2019/08/28	Monte Harrison	NOR	8	Home navy	2019/08/28 babycakes8 Monte Harrison",
"2019/08/28	Tyron Guerrero	NOR	28	Home navy	2019/08/28 babycakes28 Tyron Guerrero",
"2019/08/28	Jed Lowrie	SYR	15	Home orange	2019/08/28 mets15 Jed Lowrie",
"2019/08/28	Brandon Brennan	TAC	44	Road navy	2019/08/28 rainiers44 Brandon Brennan",
"2019/08/29	Matt Eckelman	INA	52	Home Circle City	2019/08/29 indians52 Matt Eckelman",
"2019/08/29	Edwin Díaz	LVG	6	Road orange	2019/08/29 aviators6 Edwin Díaz",
"2019/08/29	Jeffrey Springs	NVL	47	Road red	2019/08/29 sounds47 Jeffrey Springs",
"2019/08/29	Chase Bushor	OMA	11	Home Omaha Sizzle	2019/08/29 stormchasers11 Chase Bushor",
"2019/08/29	Tate Matheny	PAW	35	Home red	2019/08/29 redsox35 Tate Matheny",
"2019/08/30	Damek Tomscha	CHR	24	Road black	2019/08/30 knights24 Damek Tomscha",
"2019/08/30	Ryan Lavarnway	CLB	29	Road gray	2019/08/30 clippers29 Ryan Lavarnway",
"2019/08/30	Tyler Glasnow	DHB	30	Home blue	2019/08/30 bulls30 Tyler Glasnow",
"2019/08/30	Jacob Nix	ELP	22	Road gray	2019/08/30 chihuahuas22 Jacob Nix",
"2019/08/30	Willson Contreras	IWA	19	Home Iowa Caucuses	2019/08/30 cubs19 Willson Contreras",
"2019/08/30	Tommy Parsons	MEM	27	Road navy	2019/08/30 redbirds27 Tommy Parsons",
"2019/08/30	Jordan Montgomery	SWB	47	Home Glow in the Park	2019/08/30 railriders47 Jordan Montgomery",
"2019/08/30	Shed Long Jr.	TAC	14	Road gray	2019/08/30 rainiers14 Shed Long Jr.",
"2019/08/31	Clayton Richard	BFL	68	Road gray	2019/08/31 bisons68 Clayton Richard",
"2019/08/31	Ernie Clement	CLB	1	Road gray	2019/08/31 clippers1 Ernie Clement",
"2019/08/31	Cristopher Sánchez	DHB	16	Home Durham Tobacconists	2019/08/31 bulls16 Cristopher Sánchez",
"2019/08/31	Ryan Sherriff	DHB	13	Home Durham Tobacconists	2019/08/31 bulls13 Ryan Sherriff",
"2019/08/31	Caleb Thielbar	GWI	45	Road green	2019/08/31 stripers45 Caleb Thielbar",
"2019/08/31	Elvis Escobar	INA	47	Home white	2019/08/31 indians47 Elvis Escobar",
"2019/08/31	Jesús Liranzo	INA	48	Home white	2019/08/31 indians48 Jesús Liranzo",
"2019/08/31	Zack Short	IWA	4	Home white	2019/08/31 cubs4 Zack Short",
"2019/08/31	Grant Holmes	LVG	11	Home navy	2019/08/31 aviators11 Grant Holmes",
"2019/08/31	James Kaprielian	LVG	49	Home navy	2019/08/31 aviators49 James Kaprielian",
"2019/08/31	Mikey White	LVG	4	Home navy	2019/08/31 aviators4 Mikey White",
"2019/08/31	Junichi Tazawa	LOU	46	Road navy	2019/08/31 bats46 Junichi Tazawa",
"2019/08/31	Sam Moll	SAC	55	Home white	2019/08/31 rivercats55 Sam Moll",
"2019/08/31	Carlos Luna	SAN	23	Road navy	2019/08/31 missions23 Carlos Luna",
"2019/08/31	Jess Williams	SAN	19	Road navy	2019/08/31 missions19 Jess Williams",
"2019/08/31	Karsen Lindell	SAN	18	Road navy	2019/08/31 missions18 Karsen Lindell",
"2019/08/31	Mike Wilson	SAN	5	Road navy	2019/08/31 missions5 Mike Wilson",
"2019/08/31	Will Vest	TOL	41	Home red	2019/08/31 mudhens41 Will Vest",
"2019/09/01	Argenis Angulo	CLB	49	Road gray	2019/09/01 clippers49 Argenis Angulo",
"2019/09/01	Henry Martinez	CLB	15	Road gray	2019/09/01 clippers15 Henry Martinez",
"2019/09/01	Charcer Burks	IWA	2	Home red	2019/09/01 cubs2 Charcer Burks",
"2019/09/01	Kendall Graveman	IWA	8	Home red	2019/09/01 cubs8 Kendall Graveman",
"2019/09/01	Michael Rucker	IWA	27	Home red	2019/09/01 cubs27 Michael Rucker",
"2019/09/01	Aaron Fossas	LOU	31	Home Louisville Mashers	2019/09/01 bats31 Aaron Fossas",
"2019/09/01	Brian O'Keefe	MEM	11	Road navy	2019/09/01 redbirds11 Brian O'Keefe",
"2019/09/01	Michael Osinski	PAW	31	Home red	2019/09/01 redsox31 Michael Osinski",
"2019/09/01	Jacob Heyward	SAC	34	Home black	2019/09/01 rivercats34 Jacob Heyward",
"2019/09/01	Ryan Howard	SAC	18	Home black	2019/09/01 rivercats18 Ryan Howard",
"2019/09/01	Zach Houchins	SAC	29	Home black	2019/09/01 rivercats29 Zach Houchins",
"2019/09/01	Brandon Wagner	SWB	77	Home navy	2019/09/01 railriders77 Brandon Wagner",
"2019/09/01	Edwin Encarnación	SWB	55	Home navy	2019/09/01 railriders55 Edwin Encarnación",
"2019/09/01	Luis Severino	SWB	40	Home navy	2019/09/01 railriders40 Luis Severino",
"2019/09/01	Trevor Rosenthal	SWB	98	Home navy	2019/09/01 railriders98 Trevor Rosenthal",
"2019/09/01	Adonis Uceta	SYR	20	Road gray	2019/09/01 mets20 Adonis Uceta",
"2019/09/01	Blake Taylor	SYR	32	Road gray	2019/09/01 mets32 Blake Taylor",
"2019/09/02	Michael Plassmeyer	DHB	12	Home blue	2019/09/02 bulls12 Michael Plassmeyer",
"2019/09/02	Brendan Donovan	MEM	5	Road gray	2019/09/02 redbirds5 Brendan Donovan",
"2019/09/02	Tyler Flores	SAC	49	Home red	2019/09/02 rivercats49 Tyler Flores",
"2019/09/02	Josh Maciejewski	SWB	25	Home navy	2019/09/02 railriders25 Josh Maciejewski",
"2019/09/02	Trevor Lane	SWB	9	Home navy	2019/09/02 railriders9 Trevor Lane",
"2019/09/03	Danny Coulombe	SWB	21	Home white	2019/09/03 railriders21 Danny Coulombe",
"2019/09/04	Jason García	DHB	26	Road blue	2019/09/04 bulls26 Jason García",
"2019/09/04	Johnny Davis	DHB	50	Road blue	2019/09/04 bulls50 Johnny Davis",
"2019/09/04	Connor Myers	IWA	16	Road blue	2019/09/04 cubs16 Connor Myers",
"2019/09/04	Jhonny Pereda	IWA	19	Road blue	2019/09/04 cubs19 Jhonny Pereda",
"2019/09/04	Bryan Abreu	RRK	16	Home white	2019/09/04 express16 Bryan Abreu",
"2019/09/04	Brandon Lawson	SAC	46	Home white	2019/09/04 rivercats46 Brandon Lawson",
"2019/09/04	Ryan Halstead	SAC	33	Home white	2019/09/04 rivercats33 Ryan Halstead",
"2019/09/04	Angel Aguilar	SWB	6	Home white	2019/09/04 railriders6 Angel Aguilar",
"2019/09/04	Francisco Arcia	SWB	38	Home white	2019/09/04 railriders38 Francisco Arcia",
"2019/09/04	Greg Weissert	SWB	10	Home white	2019/09/04 railriders10 Greg Weissert",
"2019/09/05	Ray-Patrick Didder	GWI	53	Home throwback	2019/09/05 stripers53 Ray-Patrick Didder",
"2019/09/05	Osvaldo Duarte	RRK	11	Home white	2019/09/05 express11 Osvaldo Duarte",
"2019/09/06	Jack Labosky	DHB	29	Home white	2019/09/06 bulls29 Jack Labosky",
"2019/09/06	Carlos Martínez	GWI	17	Road green	2019/09/06 stripers17 Carlos Martínez",
"2019/09/06	Caleb Baragar	SAC	58	Road red	2019/09/06 rivercats58 Caleb Baragar",
"2019/09/06	Ricardo Pinto	SAC	43	Road red	2019/09/06 rivercats43 Ricardo Pinto",
];

// BACK-OF-JERSEY NAME OVERRIDES
// Left side  = player's full name exactly as it appears in your list.
// Right side = the text in quotes is what gets printed on the back of the jersey.
// Matching ignores capitalization, accents and extra spaces.
// Anyone NOT listed here falls back to "everything after the first space".
// To change what prints, edit the quoted text on the right. To add a player, copy a line.
var BACK_NAME_OVERRIDES = {
    // --- Multi-word last names (particles: De, Del, De La, Van, St., etc.) ---
    "Adrian De Horta":          "DE HORTA",
    "Alejandro De Aza":         "DE AZA",
    "Brandon Van Horn":         "VAN HORN",
    "Daniel Ponce de Leon":     "PONCE DE LEON",
    "Eduardo Del Rosario":      "DEL ROSARIO",
    "JJ Santa Cruz":            "SANTA CRUZ",
    "Jose De Leon":             "DE LEON",
    "Jose Rafael De Paula":     "DE PAULA",
    "Justin De Fratus":         "DE FRATUS",
    "Locke St. John":           "ST. JOHN",
    "Miguel Del Pozo":          "DEL POZO",
    "Peter Van Gansen":         "VAN GANSEN",
    "Rubby De La Rosa":         "DE LA ROSA",

    // --- Two-word FIRST names (default rule would grab part of the first name) ---
    "Chi Chi Gonzalez":         "GONZALEZ",
    "John Ryan Murphy":         "MURPHY",
    "Jose Manuel Fernandez":    "FERNANDEZ",
    "Jung Ho Kang":             "KANG",

    // --- Middle initials (default rule would print "D. SMITH" etc.) ---
    "Josh D. Smith":            "SMITH",

    // --- Suffixes (Jr. / II / III / IV) ---
    "Albert Almora Jr.":        "ALMORA",
    "Alfonso Rivas III":        "RIVAS III",
    "Carl Edwards Jr.":         "EDWARDS JR.",
    "Duane Underwood Jr.":      "UNDERWOOD JR.",
    "Dwight Smith Jr.":         "SMITH JR.",
    "Eric Young Jr.":           "YOUNG JR.",
    "Fernando Rodriguez Jr.":   "RODRIGUEZ JR.",
    "Ivan De Jesus Jr.":        "DE JESUS JR.",
    "LaMonte Wade Jr.":         "WADE JR.",
    "Lourdes Gurriel Jr.":      "GURRIEL JR.",
    "Luis Robert Jr.":          "ROBERT JR.",
    "Mike Wright Jr.":          "WRIGHT",
    "Ralph Garza Jr.":          "GARZA JR.",
    "Robert Perez Jr.":         "PEREZ JR.",
    "Rudy Martin Jr.":          "MARTIN JR.",
    "Shed Long Jr.":            "LONG JR."
};

if (!exportFolder.exists) {
    exportFolder.create();
}

// --- PROGRESS LOG ---
// Every jersey that exports successfully is written to PROGRESS_FILE right away.
// If Photoshop errors or crashes partway through, just run the script again with
// the same list: anything already in the progress file is skipped.
// Jerseys that fail are written to ERRORS_FILE (with the reason) and the batch
// keeps going. When a run finishes with NO errors, the progress file is deleted
// so your next batch starts fresh.
var PROGRESS_FILE = Folder.desktop.fsName + "/milb_jersey_numbers_progress.txt";
var ERRORS_FILE   = Folder.desktop.fsName + "/milb_jersey_numbers_errors.txt";

// Photoshop doesn't always read this script file in the right text encoding, and when
// it doesn't, accented letters turn into "?". So the list above is read again straight
// from this file's raw bytes, which works whether the file is saved as UTF-8 or as
// Mac Roman. If that doesn't work, the list as Photoshop read it is used instead.
var RELOAD_STATUS = "not run";
lines = reloadPastedLines(lines);

var completedJerseys = loadJerseyProgress();
var doneCount = 0, skippedCount = 0, errorCount = 0;

for (var i = 0; i < lines.length; i++) {
    if (!lines[i] || lines[i].replace(/\s/g, "") === "") {
        continue;
    }

    // Photoshop can read this script file as Mac Roman instead of UTF-8, which turns
    // accents into junk ("Lo\u00E1isiga" becomes "Lo\u221A\u00B0isiga"). This puts them back.
    var fixedLine = fixMojibake(lines[i]);

    // The pasted line itself (trimmed) identifies the jersey in the log files
    var progressKey = fixedLine.replace(/^\s+|\s+$/g, "");
    if (completedJerseys[progressKey]) {
        $.writeln("Skipping (already done): " + progressKey);
        skippedCount++;
        continue;
    }

    var doc = null;
    try {

        // AUTO-CONVERT LOOSE SPACES TO TABS IF NO TABS DETECTED
        var rawLine = fixedLine;
        if (rawLine.indexOf("\t") === -1) {
            rawLine = rawLine.replace(/^([^\s]+)\s+([^\s]+\s+[^\s]+)\s+([A-Z]{3})\s+(\d+)\s+(.+?)\s+((?:\d{4}[-\/]\d{2}[-\/]\d{2}|\d{1,2}\/\d{1,2})\s+.+)$/, "$1\t$2\t$3\t$4\t$5\t$6");
        }
    
        var columns = rawLine.split("\t");
        for (var ci = 0; ci < columns.length; ci++) {
            columns[ci] = columns[ci].replace(/^\s+|\s+$/g, "");   // drop stray spaces
        }
        var playerName = columns[1];
        var teamAbbr   = columns[2];
        var jerseyNum  = columns[3];
        var jerseyName = columns[4];
        var saveName   = columns[5];
    
        // TYPE GUARD: Only attempt to replace text characters if the variable is defined cleanly
        if (typeof saveName !== "undefined" && saveName !== null) {
            // macOS can't store "/" inside a filename at the system level, but a ":"
            // in the system path is shown as "/" in Finder. So "2019/04/06 isotopes5"
            // is written as "2019:04:06 isotopes5" and Finder displays "2019/04/06 isotopes5".
            saveName = saveName.toString().replace(/\//g, ":");
        } else {
            saveName = "Emergency_Export_" + i;
        }
    
        // If an accented letter still couldn't be read, it shows up as "?". Don't
        // export a jersey with "?" on it: log it instead so it can be fixed.
        // (Some broken letters show up as odd symbols instead of "?", e.g. the A in
        // Alvarez with an accent becomes a code in the FF00-FFFF range. Catch those too.)
        if (/[?\uFF00-\uFFFF]/.test(playerName || "") || /[?\uFF00-\uFFFF]/.test(saveName)) {
            throw new Error("accented letter couldn't be read (shows as ?). In VS Code: Save with Encoding > UTF-8 with BOM, then run again");
        }

        // Uses the override list first, then falls back to everything after the first space
        var lastName = getBackName(playerName);
        var cleanLastName = stripAccents(lastName.toUpperCase());
    
        var psdFileName = teamAbbr + " " + jerseyName + ".psd";
        var psdFile = findTemplate(psdFileName);
    
        if (psdFile) {
            var originalRulerUnits = app.preferences.rulerUnits;
            app.preferences.rulerUnits = Units.PIXELS;

            doc = openWithRetry(psdFile);
        
            // CHECK FOR JACKIE ROBINSON DAY EXCEPTION
            var isJackieDay = false;
            if (jerseyName) {
                isJackieDay = (jerseyName.toUpperCase().indexOf("JACKIE ROBINSON DAY") !== -1);
            }
        
            if (isJackieDay) {
                $.writeln("Jackie Robinson Day template detected: Exporting " + psdFileName + " without edits.");
            } else {
                // Use unified search engine to gather layers safely
                var nameLayers = searchLayers(doc, "NAME", false);
                var backNumLayers = searchLayers(doc, "00", false);
            
                // 1. Process Name Layer (Preserving Visibility and Forcing Injection)
                // MiLB rule: only replace the name if the template still shows the
                // placeholder "NAME" (any capitalization). If the template already has a
                // real name typed in, leave it alone.
                if (nameLayers.length > 0) {
                    var nameLayer = nameLayers[0];
                    if (isNamePlaceholder(nameLayer)) {
                        var originalVisibility = nameLayer.visible;
                        doc.activeLayer = nameLayer;
                        changeTextViaActionManager(nameLayer, cleanLastName);
                        nameLayer.visible = originalVisibility;
                    } else {
                        $.writeln("Template already has a name, left unchanged: " + psdFileName);
                    }
                }
            
                // 2. Process Back Numbers
                if (backNumLayers.length > 0) {
                    var backNumLayer = backNumLayers[0];
                    var originalBackVisibility = backNumLayer.visible;
                    doc.activeLayer = backNumLayer;
                    changeTextViaActionManager(backNumLayer, jerseyNum);
                    applyDirectNudge(jerseyNum);
                    backNumLayer.visible = originalBackVisibility;
                }
            
                // 3. Process Front / Sleeve Numbers
                var isPhilliesSleeveTemplate = (teamAbbr && teamAbbr.toUpperCase() === "PHI" && jerseyName && 
                    (jerseyName.toUpperCase().indexOf("HOME WHITE") !== -1 || jerseyName.toUpperCase().indexOf("ROAD GRAY") !== -1));

                if (isPhilliesSleeveTemplate) {
                    var philliesLayers = searchLayers(doc, "12", true);
                    for (var k = 0; k < philliesLayers.length; k++) {
                        var currentNumLayer = philliesLayers[k];
                        doc.activeLayer = currentNumLayer;
                        changeTextViaActionManager(currentNumLayer, jerseyNum);
                        applyDirectNudge(jerseyNum);
                    }
                } else {
                    var standardFrontLayers = searchLayers(doc, "12", false);
                    if (standardFrontLayers.length > 0) {
                        var frontNumLayer = standardFrontLayers[0];
                        if (frontNumLayer.visible) {
                            doc.activeLayer = frontNumLayer;
                            changeTextViaActionManager(frontNumLayer, jerseyNum);
                            applyDirectNudge(jerseyNum);
                        }
                    }
                }
            }
        
            // Final Document Rasterization Export
            var jpgFile = new File(exportFolder + "/" + saveName + ".jpg");
            var jpgOptions = new JPEGSaveOptions();
            jpgOptions.embedColorProfile = true;
            jpgOptions.formatOptions = FormatOptions.STANDARDBASELINE;
            jpgOptions.quality = 10; 
        
            doc.saveAs(jpgFile, jpgOptions, true, Extension.LOWERCASE);
            doc.close(SaveOptions.DONOTSAVECHANGES);

            app.preferences.rulerUnits = originalRulerUnits;

            // Record this jersey as finished so a re-run skips it
            markJerseyDone(progressKey);
            doneCount++;
        } else {
            logJerseyError(progressKey, templateMissingReason(psdFileName));
            errorCount++;
            continue;
        }
    } catch (err) {
        // Log the failure, close the document without saving, and keep going
        logJerseyError(progressKey, (err && err.message) ? err.message : String(err));
        errorCount++;
        try { if (doc) doc.close(SaveOptions.DONOTSAVECHANGES); } catch (closeErr) {}
        try { if (typeof originalRulerUnits !== "undefined") app.preferences.rulerUnits = originalRulerUnits; } catch (unitErr) {}
    }
}

if (errorCount === 0) {
    var pf = new File(PROGRESS_FILE);
    if (pf.exists) pf.remove();
    alert("MiLB batch complete!\n\n" + doneCount + " exported, " + skippedCount + " skipped (already done).\nProgress file cleared.");
} else {
    alert("Batch finished with " + errorCount + " error(s).\n\n" + doneCount + " exported, " + skippedCount + " skipped (already done).\n\nSee milb_jersey_numbers_errors.txt on your Desktop.\nFix the problem and run the script again with the same list - finished jerseys will be skipped.\n\nAccent check: " + RELOAD_STATUS);
}

// --- HELPER FUNCTIONS ---

// Reads the "var lines = [ ... ];" list straight out of this script file's raw bytes.
// If the bytes are valid UTF-8 they're read as UTF-8, otherwise as Mac Roman, so
// accented names come through correctly however the file was saved.
// Returns the original list if anything doesn't look right.
function reloadPastedLines(fallback) {
    try {
        var f = new File($.fileName);
        RELOAD_STATUS = "script file not found at " + $.fileName;
        if (!f.exists) return fallback;
        f.encoding = "BINARY";
        if (!f.open("r")) return fallback;
        var bin = f.read();
        f.close();

        // Find the list using plain-ASCII markers, then decode just that part
        var startMark = bin.search(/(^|[\r\n])var lines\s*=\s*\[/);
        if (startMark === -1) { RELOAD_STATUS = "couldn't find the list in the file"; return fallback; }
        var openBracket = bin.indexOf("[", startMark);
        var endMatch = bin.substring(openBracket).search(/[\r\n]\s*\];/);
        if (endMatch === -1) { RELOAD_STATUS = "couldn't find the end of the list"; return fallback; }
        var block = decodeBytes(bin.substring(openBracket + 1, openBracket + endMatch));

        var out = [];
        var rows = block.split(/\r\n|\r|\n/);
        for (var r = 0; r < rows.length; r++) {
            var row = rows[r].replace(/^\s+|\s+$/g, "");
            if (row === "" || row.indexOf("//") === 0) continue;
            var q = row.charAt(0);
            if (q !== '"' && q !== "'") continue;
            var end = row.lastIndexOf(q);
            if (end <= 0) continue;
            var text = row.substring(1, end).replace(/\\(.)/g, function (all, c) {
                if (c === "t") return "\t";
                if (c === "n") return "\n";
                return c;
            });
            out.push(text);
        }

        // Only use the re-read list if it has the same number of jerseys
        var expected = 0;
        for (var k = 0; k < fallback.length; k++) {
            if (fallback[k] && fallback[k].replace(/\s/g, "") !== "") expected++;
        }
        var got = 0;
        for (var g = 0; g < out.length; g++) {
            if (out[g].replace(/\s/g, "") !== "") got++;
        }
        if (got !== expected) {
            RELOAD_STATUS = "re-read found " + got + " jerseys but Photoshop found " + expected;
            $.writeln("Re-read found " + got + " jerseys, expected " + expected + ": using list as Photoshop read it");
            return fallback;
        }
        RELOAD_STATUS = "OK (file read as " + LAST_DECODE + ")";
        return out;
    } catch (e) {
        RELOAD_STATUS = "failed: " + e.message;
        $.writeln("Re-read failed: " + e.message);
        return fallback;
    }
}

// Turns raw bytes (a string of char codes 0-255) into text: UTF-8 if the bytes are
// valid UTF-8, otherwise Mac Roman.
var LAST_DECODE = "";
function decodeBytes(bin) {
    var MAC_ROMAN_HIGH = "\u00C4\u00C5\u00C7\u00C9\u00D1\u00D6\u00DC\u00E1\u00E0\u00E2\u00E4\u00E3\u00E5\u00E7\u00E9\u00E8\u00EA\u00EB\u00ED\u00EC\u00EE\u00EF\u00F1\u00F3\u00F2\u00F4\u00F6\u00F5\u00FA\u00F9\u00FB\u00FC\u2020\u00B0\u00A2\u00A3\u00A7\u2022\u00B6\u00DF\u00AE\u00A9\u2122\u00B4\u00A8\u2260\u00C6\u00D8\u221E\u00B1\u2264\u2265\u00A5\u00B5\u2202\u2211\u220F\u03C0\u222B\u00AA\u00BA\u03A9\u00E6\u00F8\u00BF\u00A1\u00AC\u221A\u0192\u2248\u2206\u00AB\u00BB\u2026\u00A0\u00C0\u00C3\u00D5\u0152\u0153\u2013\u2014\u201C\u201D\u2018\u2019\u00F7\u25CA\u00FF\u0178\u2044\u20AC\u2039\u203A\uFB01\uFB02\u2021\u00B7\u201A\u201E\u2030\u00C2\u00CA\u00C1\u00CB\u00C8\u00CD\u00CE\u00CF\u00CC\u00D3\u00D4\uF8FF\u00D2\u00DA\u00DB\u00D9\u0131\u02C6\u02DC\u00AF\u02D8\u02D9\u02DA\u00B8\u02DD\u02DB\u02C7";
    var n = bin.length, i = 0, out = [], ok = true;

    // Try UTF-8
    while (i < n) {
        var c = bin.charCodeAt(i);
        if (c < 0x80) { out.push(bin.charAt(i)); i++; continue; }
        var len = 0, code = 0;
        if (c >= 0xC2 && c <= 0xDF) { len = 2; code = c & 0x1F; }
        else if (c >= 0xE0 && c <= 0xEF) { len = 3; code = c & 0x0F; }
        else if (c >= 0xF0 && c <= 0xF4) { len = 4; code = c & 0x07; }
        else { ok = false; break; }
        if (i + len > n) { ok = false; break; }
        for (var j = 1; j < len; j++) {
            var cc = bin.charCodeAt(i + j);
            if (cc < 0x80 || cc > 0xBF) { ok = false; break; }
            code = (code << 6) | (cc & 0x3F);
        }
        if (!ok) break;
        if (code > 0xFFFF) {
            code -= 0x10000;
            out.push(String.fromCharCode(0xD800 + (code >> 10), 0xDC00 + (code & 0x3FF)));
        } else {
            out.push(String.fromCharCode(code));
        }
        i += len;
    }
    if (ok) { LAST_DECODE = "UTF-8"; return out.join(""); }

    // Not UTF-8: read as Mac Roman
    LAST_DECODE = "Mac Roman";
    out = [];
    for (i = 0; i < n; i++) {
        var b = bin.charCodeAt(i);
        out.push(b < 0x80 ? bin.charAt(i) : MAC_ROMAN_HIGH.charAt(b - 0x80));
    }
    return out.join("");
}

// Finds a template, allowing for "/" in the name (stored as ":" on a Mac),
// differences in capitals and extra spaces. Returns null if it isn't there.
var TEMPLATE_INDEX = null;
function templateKey(name) {
    return name.replace(/[\/:]/g, ":").replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "").toLowerCase();
}
function findTemplate(psdFileName) {
    var exact = new File(sourceFolder + "/" + psdFileName.replace(/\//g, ":"));
    if (exact.exists) return exact;
    if (!TEMPLATE_INDEX) {
        TEMPLATE_INDEX = {};
        var files = sourceFolder.getFiles();
        for (var t = 0; t < files.length; t++) {
            if (files[t] instanceof File) {
                TEMPLATE_INDEX[templateKey(decodeURI(files[t].name))] = files[t];
            }
        }
    }
    var hit = TEMPLATE_INDEX[templateKey(psdFileName)];
    return (hit && hit.exists) ? hit : null;
}

// Explains why a template is missing: not downloaded from iCloud yet, or not there at all
function templateMissingReason(psdFileName) {
    var stored = psdFileName.replace(/\//g, ":");
    var placeholder = new File(sourceFolder + "/." + stored + ".icloud");
    if (placeholder.exists) {
        return "template is in iCloud but not downloaded yet: " + psdFileName +
               " (in Finder, right-click the templates folder > Download Now)";
    }
    return "template not found: " + psdFileName;
}

// Opens a template, trying again a couple of times if Photoshop refuses (this
// happens when iCloud is still finishing a download)
function openWithRetry(file) {
    var lastErr = null;
    for (var attempt = 1; attempt <= 3; attempt++) {
        try {
            return app.open(file);
        } catch (e) {
            lastErr = e;
            if (String(e.message).toLowerCase().indexOf("cancel") !== -1) throw e;  // you pressed Esc
            $.writeln("Open failed (attempt " + attempt + "), retrying: " + e.message);
            $.sleep(5000);
        }
    }
    throw lastErr;
}

// Reads the progress file into a lookup of finished jerseys
function loadJerseyProgress() {
    var done = {};
    var f = new File(PROGRESS_FILE);
    if (!f.exists) return done;
    f.encoding = "UTF-8";
    f.open("r");
    while (!f.eof) {
        var line = f.readln();
        if (line.length > 0) done[line] = true;
    }
    f.close();
    return done;
}

// Appends one finished jersey to the progress file
function markJerseyDone(key) {
    var f = new File(PROGRESS_FILE);
    f.encoding = "UTF-8";
    f.lineFeed = "Unix";
    f.open("a");
    f.writeln(key);
    f.close();
}

// Appends a failed jersey and the reason to the errors file
function logJerseyError(key, reason) {
    var f = new File(ERRORS_FILE);
    f.encoding = "UTF-8";
    f.lineFeed = "Unix";
    f.open("a");
    f.writeln(new Date().toLocaleString() + "\t" + key + "\t[" + reason + "]");
    f.close();
    $.writeln("ERROR: " + key + " [" + reason + "]");
}


// True if the layer's text is the placeholder "NAME" / "Name" / "name" (spaces ignored).
// If the text can't be read, it counts as a placeholder so the name still gets filled in.
function isNamePlaceholder(layer) {
    try {
        if (layer.kind !== LayerKind.TEXT) return true;
        var current = String(layer.textItem.contents).replace(/\s/g, "").toUpperCase();
        return current === "NAME";
    } catch (e) {
        return true;
    }
}

function changeTextViaActionManager(layer, newString) {
    try {
        var targetID = stringIDToTypeID("textLayer");
        var propertyID = stringIDToTypeID("textKey");
        
        var actionRef = new ActionReference();
        actionRef.putProperty(stringIDToTypeID("property"), propertyID);
        actionRef.putEnumerated(targetID, stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
        
        var layerDescriptor = executeActionGet(actionRef);
        if (layerDescriptor.hasKey(propertyID)) {
            var textKeyDescriptor = layerDescriptor.getObjectValue(propertyID);
            textKeyDescriptor.putString(stringIDToTypeID("textKey"), newString);
            
            var baseDescriptor = new ActionDescriptor();
            var targetRef = new ActionReference();
            targetRef.putEnumerated(targetID, stringIDToTypeID("ordinal"), stringIDToTypeID("targetEnum"));
            
            baseDescriptor.putReference(stringIDToTypeID("null"), targetRef);
            baseDescriptor.putObject(stringIDToTypeID("to"), targetID, textKeyDescriptor);
            
            executeAction(stringIDToTypeID("set"), baseDescriptor, DialogModes.NO);
        }
    } catch (e) {
        if (layer && layer.kind === LayerKind.TEXT) {
            layer.textItem.contents = newString;
        }
    }
}

function applyDirectNudge(numberStr) {
    try {
        var shiftAmount = 0;
        var num = parseInt(numberStr, 10);

        if (numberStr === "41") { 
            shiftAmount = -13; 
        } else if (numberStr === "4") {
            shiftAmount = -7;
        } else if (num >= 40 && num <= 49) { 
            shiftAmount = -7;
        } else if (numberStr.slice(-1) === "1") { 
            shiftAmount = -7; 
        }

        if (shiftAmount !== 0) {
            var descMove = new ActionDescriptor();
            var refLayer = new ActionReference();
            refLayer.putEnumerated(charIDToTypeID("Lyr "), charIDToTypeID("Ordn"), charIDToTypeID("Trgt"));
            descMove.putReference(charIDToTypeID("null"), refLayer);
            
            var descOffset = new ActionDescriptor();
            descOffset.putUnitDouble(charIDToTypeID("Hrzn"), charIDToTypeID("#Pxl"), shiftAmount);
            descOffset.putUnitDouble(charIDToTypeID("Vrtc"), charIDToTypeID("#Pxl"), 0.0);
            
            descMove.putObject(charIDToTypeID("T   "), charIDToTypeID("Ofst"), descOffset);
            executeAction(charIDToTypeID("move"), descMove, DialogModes.NO);
        }
    } catch(e) {
        $.writeln("Nudge adjustment failed: " + e.message);
    }
}

// Removes accents (expects upper case). Written with \u codes only, so it works
// however Photoshop reads this file.
// (The tables live inside the functions: the jersey loop runs before the bottom of the
// file is reached, so tables set up down here wouldn't exist yet.)
function stripAccents(str) {
    if (!str) return "";
    var ACCENTED = "\u00C0\u00C1\u00C2\u00C3\u00C4\u00C5\u00C7\u00C8\u00C9\u00CA\u00CB\u00CC\u00CD\u00CE\u00CF\u00D1\u00D2\u00D3\u00D4\u00D5\u00D6\u00D9\u00DA\u00DB\u00DC\u00DD\u0178\u0100\u0102\u0104\u0106\u0108\u010A\u010C\u010E\u0112\u0114\u0116\u0118\u011A\u011C\u011E\u0120\u0122\u0124\u0128\u012A\u012C\u012E\u0130\u0134\u0136\u0139\u013B\u013D\u0143\u0145\u0147\u014C\u014E\u0150\u0154\u0156\u0158\u015A\u015C\u015E\u0160\u0162\u0164\u0168\u016A\u016C\u016E\u0170\u0172\u0174\u0176\u0179\u017B\u017D\u01A0\u01AF\u01CD\u01CF\u01D1\u01D3\u01D5\u01D7\u01D9\u01DB\u01DE\u01E0\u01E6\u01E8\u01EA\u01EC\u01F4\u01F8\u01FA\u0200\u0202\u0204\u0206\u0208\u020A\u020C\u020E\u0210\u0212\u0214\u0216\u0218\u021A\u021E\u0226\u0228\u022A\u022C\u022E\u0230\u0232\u00D8\u0141\u0110";
    var PLAIN    = "AAAAAACEEEEIIIINOOOOOUUUUYYAAACCCCDEEEEEGGGGHIIIIIJKLLLNNNOOORRRSSSSTTUUUUUUWYZZZOUAIOUUUUUAAGKOOGNAAAEEIIOORRUUSTHAEOOOOYOLD";
    var converted = "";
    for (var i = 0; i < str.length; i++) {
        var c = str.charAt(i);
        var index = ACCENTED.indexOf(c);
        if (index !== -1) {
            converted += PLAIN.charAt(index);
        } else if (c === "\u00C6") {
            converted += "AE";
        } else {
            converted += c;
        }
    }
    return converted;
}

// Undoes UTF-8 text that was read as Mac Roman ("\u221A\u00B0" back to "\u00E1").
// Text that was read correctly is returned unchanged.
function fixMojibake(str) {
    if (!str) return str;
    var MAC_ROMAN_HIGH = "\u00C4\u00C5\u00C7\u00C9\u00D1\u00D6\u00DC\u00E1\u00E0\u00E2\u00E4\u00E3\u00E5\u00E7\u00E9\u00E8\u00EA\u00EB\u00ED\u00EC\u00EE\u00EF\u00F1\u00F3\u00F2\u00F4\u00F6\u00F5\u00FA\u00F9\u00FB\u00FC\u2020\u00B0\u00A2\u00A3\u00A7\u2022\u00B6\u00DF\u00AE\u00A9\u2122\u00B4\u00A8\u2260\u00C6\u00D8\u221E\u00B1\u2264\u2265\u00A5\u00B5\u2202\u2211\u220F\u03C0\u222B\u00AA\u00BA\u03A9\u00E6\u00F8\u00BF\u00A1\u00AC\u221A\u0192\u2248\u2206\u00AB\u00BB\u2026\u00A0\u00C0\u00C3\u00D5\u0152\u0153\u2013\u2014\u201C\u201D\u2018\u2019\u00F7\u25CA\u00FF\u0178\u2044\u20AC\u2039\u203A\uFB01\uFB02\u2021\u00B7\u201A\u201E\u2030\u00C2\u00CA\u00C1\u00CB\u00C8\u00CD\u00CE\u00CF\u00CC\u00D3\u00D4\uF8FF\u00D2\u00DA\u00DB\u00D9\u0131\u02C6\u02DC\u00AF\u02D8\u02D9\u02DA\u00B8\u02DD\u02DB\u02C7";
    var s = str.toString();
    if (!/[\u0080-\uFFFF]/.test(s)) return s;   // plain ASCII: nothing to fix
    var encoded = "";
    for (var i = 0; i < s.length; i++) {
        var c = s.charAt(i);
        var code = c.charCodeAt(0);
        if (code < 128) {
            encoded += (c === "%") ? "%25" : c;
        } else {
            var b = MAC_ROMAN_HIGH.indexOf(c);
            if (b === -1) return s;                // not Mac Roman junk: leave it alone
            var hex = (b + 128).toString(16).toUpperCase();
            encoded += "%" + hex;
        }
    }
    // Check the bytes really are UTF-8 before decoding. Photoshop's decodeURIComponent
    // doesn't fail on bad input: it swaps in "?", which turned correct names like
    // "Est\u00E9vez" into "Est?vez". So only decode when the bytes are valid.
    var bytes = encoded.replace(/%25/g, "\u0000").split("%");
    var bin = bytes[0];
    for (var p = 1; p < bytes.length; p++) {
        bin += String.fromCharCode(parseInt(bytes[p].substring(0, 2), 16)) + bytes[p].substring(2);
    }
    bin = bin.replace(/\u0000/g, "%");
    var fixed = strictUtf8(bin);
    return (fixed === null) ? s : fixed;          // not valid UTF-8: leave it alone
}

// Decodes a string of bytes as UTF-8. Returns null if they aren't valid UTF-8.
function strictUtf8(bin) {
    var out = "", i = 0, n = bin.length;
    while (i < n) {
        var c = bin.charCodeAt(i);
        if (c < 0x80) { out += bin.charAt(i); i++; continue; }
        var len = 0, code = 0;
        if (c >= 0xC2 && c <= 0xDF) { len = 2; code = c & 0x1F; }
        else if (c >= 0xE0 && c <= 0xEF) { len = 3; code = c & 0x0F; }
        else if (c >= 0xF0 && c <= 0xF4) { len = 4; code = c & 0x07; }
        else return null;
        if (i + len > n) return null;
        for (var j = 1; j < len; j++) {
            var cc = bin.charCodeAt(i + j);
            if (cc < 0x80 || cc > 0xBF) return null;
            code = (code << 6) | (cc & 0x3F);
        }
        if (code > 0xFFFF) {
            code -= 0x10000;
            out += String.fromCharCode(0xD800 + (code >> 10), 0xDC00 + (code & 0x3FF));
        } else {
            out += String.fromCharCode(code);
        }
        i += len;
    }
    return out;
}

// Normalizes a name for lookup: trims, collapses spaces, uppercases, strips accents
function normalizeNameKey(name) {
    if (!name) return "";
    var s = name.toString().replace(/^\s+|\s+$/g, "").replace(/\s+/g, " ");
    return stripAccents(s.toUpperCase());
}

// Normalized copy of the override table, built on first use so lookups ignore case/accents/spacing
var NORMALIZED_OVERRIDES = null;

// Returns the back-of-jersey text: override if listed, otherwise the default rule
function getBackName(fullName) {
    if (!NORMALIZED_OVERRIDES) {
        NORMALIZED_OVERRIDES = {};
        for (var k in BACK_NAME_OVERRIDES) {
            if (BACK_NAME_OVERRIDES.hasOwnProperty(k)) {
                NORMALIZED_OVERRIDES[normalizeNameKey(k)] = BACK_NAME_OVERRIDES[k];
            }
        }
    }
    var key = normalizeNameKey(fullName);
    if (NORMALIZED_OVERRIDES.hasOwnProperty(key)) {
        return NORMALIZED_OVERRIDES[key];
    }
    return parseLastName(fullName);
}

// NEW FUNCTION LOGIC: Captures everything directly following the very first blank space character
function parseLastName(fullName) {
    if (!fullName) return "";
    
    // Finds the index of the first space character
    var firstSpaceIdx = fullName.indexOf(" ");
    
    // If no space exists, fallback to using the original full text string
    if (firstSpaceIdx === -1) {
        return fullName;
    }
    
    // Slices out everything after that space and trims loose trailing edges
    return fullName.substring(firstSpaceIdx + 1).replace(/^\s+|\s+$/g, "");
}

function searchLayers(container, targetName, returnAllMatches) {
    var foundLayers = [];
    
    if (container.typename === "LayerSet" && !container.visible) {
        return foundLayers;
    }
    
    for (var m = 0; m < container.artLayers.length; m++) {
        var cleanLayerName = container.artLayers[m].name.replace(/\s/g, "").toUpperCase();
        if (cleanLayerName === targetName.toUpperCase()) { 
            foundLayers.push(container.artLayers[m]);
            if (!returnAllMatches) {
                return foundLayers;
            }
        }
    }
    
    for (var g = 0; g < container.layerSets.length; g++) {
        var childResults = searchLayers(container.layerSets[g], targetName, returnAllMatches);
        if (childResults.length > 0) {
            foundLayers = foundLayers.concat(childResults);
            if (!returnAllMatches) {
                return foundLayers;
            }
        }
    }

    return foundLayers;
}