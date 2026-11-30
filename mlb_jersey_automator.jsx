// --- CONFIGURATION ---
var userHome = Folder.myDocuments.parent.fsName; 
var icloudRoot = userHome + "/Library/Mobile Documents/com~apple~CloudDocs/Sports/Jerseys/MLB";

var sourceFolder = new Folder(icloudRoot + "/MLB Templates/2026 MLB Full jerseys");
var exportFolder = new Folder(icloudRoot + "/MLB Jersey Numbers/MLB Jersey numbers 2026");

// --- TIMING SETTINGS (raise these if you still get errors) ---
// All times are in milliseconds: 1000 = 1 second.
var DOWNLOAD_TIMEOUT_MS     = 300000; // max wait for an iCloud template to download (5 min)
var OPEN_ATTEMPTS           = 7;      // how many times to try opening a template
var SAVE_ATTEMPTS           = 3;      // how many times to try saving the JPG
var RETRY_DELAY_MS          = 20000;   // wait between retries (5 sec)
var SETTLE_AFTER_OPEN_MS    = 1000;   // pause after a template opens, before editing (1 sec)
var PAUSE_BETWEEN_JERSEYS_MS = 2000;  // breather between jerseys (1.5 sec)
var PURGE_EVERY             = 10;     // clear Photoshop's memory caches every N jerseys (0 = never)

// PASTE DATA HERE: Wrap each copied spreadsheet line in single quotes, ending with a comma.
var lines = [
// var lines = [ ... ]; of jersey_numbers_fixed.jsx to redo just these.
"2026/03/26	Jonathan Loáisiga	ARI	43	Road gray black hat Avnet ad patch	2026/03/26 dbacks43 Jonathan Loáisiga",
"2026/03/26	Christian Vázquez	HOU	2	Home white Oxy ad patch	2026/03/26 astros2 Christian Vázquez",
"2026/03/26	Walbert Ureña	LAA	57	Road red FBM ad patch	2026/03/26 angels57 Walbert Ureña",
"2026/03/26	Ramón Urías	STL	29	Home white Stifel ad patch	2026/03/26 cardinals29 Ramón Urías",
"2026/03/26	Cionel Pérez	WSN	51	Road gray AARP ad patch	2026/03/26 nationals51 Cionel Pérez",
"2026/03/30	Martín Pérez	ATL	33	Home white Quikrete ad patch	2026/03/30 braves33 Martín Pérez",
"2026/03/30	Leo Jiménez	MIA	19	Home white ADT ad patch	2026/03/30 marlins19 Leo Jiménez",
"2026/04/12	Eloy Jiménez	TOR	74	Home royal throwback hat 50th season patch TD ad patch	2026/04/12 bluejays74 Eloy Jiménez",
"2026/04/12	Johnathan Rodríguez	BAL	62	Home white T. Rowe Price ad patch	2026/04/12 orioles62 Johnathan Rodríguez",
"2026/04/19	Elias Díaz	KCR	43	Road royal QuikTrip ad patch	2026/04/19 royals43 Elias Díaz",
"2026/04/25	Yohendrick Piñango	TOR	24	Home royal throwback hat 50th season patch TD ad patch	2026/04/25 bluejays24 Yohendrick Piñango",
"2026/04/26	Blas Castaño	COL	63	Road purple York Space Systems ad patch	2026/04/26 rockies63 Blas Castaño",
"2026/04/26	Yacksel Ríos	CHC	57	Road gray 150th season patch Motorola ad patch	2026/04/26 cubs57 Yacksel Ríos",
"2026/04/28	Luis García	MIN	40	Home white Securian Financial ad patch	2026/04/28 twins40 Luis García",
"2026/04/29	Elmer Rodríguez	NYY	71	Road gray Starr ad patch	2026/04/29 yankees71 Elmer Rodríguez",
"2026/05/01	Andy Ibáñez	NYM	77	Road gray Davey Johnson DAVEY memorial patch New York-Presbyterian ad patch	2026/05/01 mets77 Andy Ibáñez",
"2026/05/03	José Azocar	ATL	38	Road gray Quikrete ad patch	2026/05/03 braves38 José Azocar",
"2026/05/04	José Suarez	SEA	62	Home white 50th season patch Nintendo ad patch	2026/05/04 mariners62 José Suarez",
"2026/05/04	Jesús Rodríguez	SFG	79	Home cream Airwallex ad patch	2026/05/04 giants79 Jesús Rodríguez",
"2026/05/07	Rodolfo Durán	SDP	48	Home white Randy Jones 35 memorial patch Motorola ad patch	2026/05/07 padres48 Rodolfo Durán",
"2026/05/08	Yoendrys Gómez	MIN	94	Road gray Securian Financial ad patch	2026/05/08 twins94 Yoendrys Gómez",
"2026/05/08	Omar Martínez	LAA	66	Road red Garret Anderson GA memorial patch FBM ad patch	2026/05/08 angels66 Omar Martínez",
"2026/05/11	Domingo González	SEA	46	Road navy 50th season patch Nintendo ad patch	2026/05/11 mariners46 Domingo González",
"2026/05/12	Sandy León	ATL	9	Home white Quikrete ad patch	2026/05/12 braves9 Sandy León",
"2026/05/15	José Suarez	ATH	54	Home white Armed Forces hat 125th season patch Las Vegas ad patch	2026/05/15 athletics54 José Suarez",
"2026/05/18	Jonathan Hernández	LAD	29	Road royal Guggenheim ad patch	2026/05/18 dodgers29 Jonathan Hernández",
"2026/05/22	Pedro Ramírez	CHC	75	Home powder Motorola ad patch	2026/05/22 cubs75 Pedro Ramírez",
"2026/05/29	Nelson Velázquez	STL	38	City connect Stifel ad patch	2026/05/29 cardinals38 Nelson Velázquez",
"2026/05/30	Cionel Pérez	NYM	52	City connect Davey Johnson DAVEY memorial patch New York-Presbyterian ad patch	2026/05/30 mets52 Cionel Pérez",
"2026/06/06	Elias Díaz	TEX	35	Home white blue hat Energy Transfer ad patch	2026/06/06 rangers35 Elias Díaz",
"2026/06/06	Ali Sánchez	NYY	39	Home white John Sterling memorial patch Starr ad patch	2026/06/06 yankees39 Ali Sánchez",
"2026/06/22	Luis Urías	TOR	48	Home white throwback hat 50th season patch TD ad patch	2026/06/22 bluejays48 Luis Urías",
"2026/07/05	Guillo Zuñiga	NYM	46	Road royal Davey Johnson DAVEY memorial patch New York-Presbyterian ad patch	2026/07/05 mets46 Guillo Zuñiga",
"2026/07/19	Elieser Hernández	ATL	57	Home white Quikrete ad patch	2026/07/19 braves57 Elieser Hernández",
"2026/08/03	Jonathan Hernández	LAD	26	Road gray Dodgers Guggenheim ad patch	2026/08/03 dodgers26 Jonathan Hernández",
"2026/08/03	Luis García Jr.	NYY	26	Home white John Sterling memorial patch Starr ad patch	2026/08/03 yankees26 Luis García Jr.",
"2026/08/04	Carlos Narváez	BAL	75	Home white T. Rowe Price ad patch	2026/08/04 orioles75 Carlos Narváez",
"2026/08/04	Huascar Brazobán	CHW	50	Road black CME Group ad patch	2026/08/04 whitesox50 Huascar Brazobán",
"2026/08/04	Héctor Rodríguez	CIN	43	Home white Kroger ad patch	2026/08/04 reds43 Héctor Rodríguez",
"2026/08/04	Yilber Díaz	DET	62	Road gray Meijer ad patch	2026/08/04 tigers62 Yilber Díaz",
"2026/08/04	Moisés Ballesteros	LAA	13	Road red Garret Anderson GA memorial patch FBM ad patch	2026/08/04 angels13 Moisés Ballesteros",
"2026/08/04	Seranthony Domínguez	SEA	58	Home white 50th season patch Nintendo ad patch	2026/08/04 mariners58 Seranthony Domínguez",
"2026/08/04	José Soriano	TOR	40	Road gray 50th season patch TD ad patch	2026/08/04 bluejays40 José Soriano",
"2026/08/11	Nelson Velázquez	HOU	30	Road gray Oxy ad patch	2026/08/11 astros30 Nelson Velázquez",
"2026/08/14	José Urquidy	CHW	70	Road black CME Group ad patch	2026/08/14 whitesox70 José Urquidy",
"2026/08/15	Joshua Báez	STL	22	Road powder Stifel ad patch	2026/08/15 cardinals22 Joshua Báez",
"2026/08/29	Wikelman González	MIA	67	Road black ADT ad patch	2026/08/29 marlins67 Wikelman González",
"2026/09/01	Luis De León	BAL	81	Road orange T. Rowe Price ad patch	2026/09/01 orioles81 Luis De León",
"2026/09/05	Vimael Machín	COL	25	Home white York Space Systems ad patch	2026/09/05 rockies25 Vimael Machín",
"2026/09/15	Jesús Sánchez	ARI	18	Home cream Roberto Clemente Day patch Avnet ad patch	2026/09/15 dbacks18 Jesús Sánchez",
"2026/09/16	José Barrero	BAL	54	Road black B hat T. Rowe Price ad patch	2026/09/16 orioles54 José Barrero",
"2026/09/18	José Rodríguez	TOR	64	Road gray 50th season patch TD ad patch	2026/09/18 bluejays64 José Rodríguez",
"2026/09/18	José Urquidy	PHI	70	Road gray IBX ad patch	2026/09/18 phillies70 José Urquidy",
"2026/09/18	Michel Otañez	TEX	58	City connect Energy Transfer ad patch	2026/09/18 rangers58 Michel Otañez",
];

// BACK-OF-JERSEY NAME OVERRIDES
// Left side  = player's full name exactly as it appears in your list.
// Right side = the text in quotes is what gets printed on the back of the jersey.
// Matching ignores capitalization, accents and extra spaces.
// Anyone NOT listed here falls back to "everything after the first space".
// To change what prints, edit the quoted text on the right. To add a player, copy a line.
var BACK_NAME_OVERRIDES = {
    // --- Multi-word last names (particles: De, Del, De La, De Los, Van, La, St., etc.) ---
    "Abel De Los Santos":       "DE LOS SANTOS",
    "Adrian Del Castillo":      "DEL CASTILLO",
    "Alejandro De Aza":         "DE AZA",
    "Alex De Goti":             "DE GOTI",
    "Angel De Jesus":           "DE JESUS",
    "Brett de Geus":            "DE GEUS",
    "Brian Van Belle":          "VAN BELLE",
    "Bryan De La Cruz":         "DE LA CRUZ",
    "Bryce Montes de Oca":      "MONTES DE OCA",
    "Chase De Jong":            "DE JONG",
    "Christian Montes De Oca":  "MONTES DE OCA",
    "Cole De Vries":            "DE VRIES",
    "Dane De La Rosa":          "DE LA ROSA",
    "Daniel Ponce de Leon":     "PONCE DE LEON",
    "Elly De La Cruz":          "DE LA CRUZ",
    "Enmanuel De Jesus":        "DE JESUS",
    "Enyel De Los Santos":      "DE LOS SANTOS",
    "Eury De La Rosa":          "DE LA ROSA",
    "Frank De Los Santos":      "DE LOS SANTOS",
    "Jasseel De La Cruz":       "DE LA CRUZ",
    "Joe La Sorsa":             "LA SORSA",
    "Joel De La Cruz":          "DE LA CRUZ",
    "Jorge De La Rosa":         "DE LA ROSA",
    "Jorge De Leon":            "DE LEON",
    "Jose De La Torre":         "DE LA TORRE",
    "Jose De Leon":             "DE LEON",
    "Jose De Paula":            "DE PAULA",
    "Justin De Fratus":         "DE FRATUS",
    "Locke St. John":           "ST. JOHN",
    "Luis De Los Santos":       "DE LOS SANTOS",
    "Matt den Dekker":          "DEN DEKKER",
    "Miguel Del Pozo":          "DEL POZO",
    "Rick Van Den Hurk":        "VAN DEN HURK",
    "Scott Van Slyke":          "VAN SLYKE",
    "Simeon Woods Richardson":  "WOODS RICHARDSON",
    "Tommy La Stella":          "LA STELLA",
    "Yerry De los Santos":      "DE LOS SANTOS",

    // --- Two-word FIRST names (default rule would grab part of the first name) ---
    "Chi Chi Gonzalez":         "GONZALEZ",
    "Hoy Jun Park":             "PARK",
    "Hyun Soo Kim":             "KIM",
    "Jean Carlos Mejia":        "MEJIA",
    "Ji Hwan Bae":              "BAE",
    "Ji Man Choi":              "CHOI",
    "John Ryan Murphy":         "MURPHY",
    "Jose Manuel Fernandez":    "FERNANDEZ",
    "Jose Miguel Fernandez":    "FERNANDEZ",
    "Juan Carlos Oviedo":       "OVIEDO",
    "Luis Alexander Basabe":    "BASABE",
    "Sugar Ray Marimon":        "MARIMON",

    // --- Middle initials (default rule would print "A. TAYLOR" etc.) ---
    "Diego A. Castillo":        "CASTILLO",
    "Jose A. Ferrer":           "FERRER",
    "Josh A. Smith":            "SMITH",
    "Josh D. Smith":            "SMITH",
    "Luis F. Castillo":         "CASTILLO",
    "Michael A. Taylor":        "TAYLOR",

    // --- Suffixes (Jr. / II / III / IV) ---
    "Albert Almora Jr.":        "ALMORA",
    "Bernardo Flores Jr.":      "FLORES JR.",
    "Bobby Witt Jr.":           "WITT JR.",
    "Brent Honeywell Jr.":      "HONEYWELL",
    "Carl Edwards Jr.":         "EDWARDS JR.",
    "DaShawn Keirsey Jr.":      "KEIRSEY JR.",
    "Daniel Lynch IV":          "LYNCH IV",
    "Delino DeShields Jr.":     "DESHIELDS JR.",
    "Duane Underwood Jr.":      "UNDERWOOD JR.",
    "Dwight Smith Jr.":         "SMITH JR.",
    "Eric Young Jr.":           "YOUNG JR.",
    "Fernando Tatis Jr.":       "TATIS JR.",
    "Ivan De Jesus Jr.":        "DE JESUS JR.",
    "Jackie Bradley Jr.":       "BRADLEY JR.",
    "Jazz Chisholm Jr.":        "CHISHOLM JR.",
    "John Mayberry Jr.":        "MAYBERRY",
    "LaMonte Wade Jr.":         "WADE JR.",
    "Lance McCullers Jr.":      "MCCULLERS",
    "Lourdes Gurriel Jr.":      "GURRIEL JR.",
    "Mark Leiter Jr.":          "LEITER",
    "Melvin Upton Jr.":         "UPTON JR.",
    "Michael Harris II":        "HARRIS II",
    "Mike Wright Jr.":          "WRIGHT",
    "Nacho Alvarez Jr.":        "ALVAREZ",
    "Nestor Cortes Jr.":        "CORTES",
    "Ralph Garza Jr.":          "GARZA JR.",
    "Richie Martin Jr.":        "MARTIN",
    "Rickie Weeks Jr.":         "WEEKS",
    "Robbie Ross Jr.":          "ROSS",
    "Robert Hassell III":       "HASSELL III",
    "Ronald Acuna Jr.":         "ACUNA JR.",
    "Sean Kazmar Jr.":          "KAZMAR",
    "Steve Lombardozzi Jr.":    "LOMBARDOZZI",
    "Steven Souza Jr.":         "SOUZA",
    "Tony Gwynn Jr.":           "GWYNN",
    "Troy Stokes Jr.":          "STOKES JR.",
    "Victor Mesa Jr.":          "MESA JR.",
    "Victor Scott II":          "SCOTT II",
    "Vladimir Guerrero Jr.":    "GUERRERO JR."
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
var PROGRESS_FILE = Folder.desktop.fsName + "/jersey_numbers_progress.txt";
var ERRORS_FILE   = Folder.desktop.fsName + "/jersey_numbers_errors.txt";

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
            rawLine = rawLine.replace(/^([^\s]+)\s+([^\s]+\s+[^\s]+)\s+([A-Z]{3})\s+(\d+)\s+(.+?)\s+((?:\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2})\s+.+)$/, "$1\t$2\t$3\t$4\t$5\t$6");
        }
    
        var columns = rawLine.split("\t"); 
        var playerName = columns[1];
        var teamAbbr   = columns[2];
        var jerseyNum  = columns[3];
        var jerseyName = columns[4];
        var saveName   = columns[5];
    
        // TYPE GUARD: Only attempt to replace text characters if the variable is defined cleanly
        if (typeof saveName !== "undefined" && saveName !== null) {
            // macOS can't store "/" inside a filename at the system level, but a ":"
            // in the system path is shown as "/" in Finder. So "2012/10/03 bluejays13"
            // is written as "2012:10:03 bluejays13" and Finder displays "2012/10/03 bluejays13".
            saveName = saveName.toString().replace(/\//g, ":");
        } else {
            saveName = "Emergency_Export_" + i;
        }
    
        // Uses the override list first, then falls back to everything after the first space
        var lastName = getBackName(playerName);
        var cleanLastName = stripAccents(lastName.toUpperCase());
    
        var psdFileName = teamAbbr + " " + jerseyName + ".psd";
        var psdFile = new File(sourceFolder + "/" + psdFileName);
    
        if (psdFile.exists) {
            var originalRulerUnits = app.preferences.rulerUnits;
            app.preferences.rulerUnits = Units.PIXELS;

            doc = app.open(psdFile);
        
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
                if (nameLayers.length > 0) {
                    var nameLayer = nameLayers[0];
                    var originalVisibility = nameLayer.visible; 
                    doc.activeLayer = nameLayer;
                    changeTextViaActionManager(nameLayer, cleanLastName);
                    nameLayer.visible = originalVisibility; 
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
            jpgOptions.quality = 12; 
        
            doc.saveAs(jpgFile, jpgOptions, true, Extension.LOWERCASE);
            doc.close(SaveOptions.DONOTSAVECHANGES);

            app.preferences.rulerUnits = originalRulerUnits;

            // Record this jersey as finished so a re-run skips it
            markJerseyDone(progressKey);
            doneCount++;
        } else {
            logJerseyError(progressKey, "template not found: " + psdFileName);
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
    alert("Batch processing complete!\n\n" + doneCount + " exported, " + skippedCount + " skipped (already done).\nProgress file cleared.");
} else {
    alert("Batch finished with " + errorCount + " error(s).\n\n" + doneCount + " exported, " + skippedCount + " skipped (already done).\n\nSee jersey_numbers_errors.txt on your Desktop.\nFix the problem and run the script again with the same list - finished jerseys will be skipped.");
}

// --- HELPER FUNCTIONS ---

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
    f.open("a");
    f.writeln(key);
    f.close();
}

// Appends a failed jersey and the reason to the errors file
function logJerseyError(key, reason) {
    var f = new File(ERRORS_FILE);
    f.encoding = "UTF-8";
    f.open("a");
    f.writeln(new Date().toLocaleString() + "\t" + key + "\t[" + reason + "]");
    f.close();
    $.writeln("ERROR: " + key + " [" + reason + "]");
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
    try {
        return decodeURIComponent(encoded);
    } catch (e) {
        return s;                                  // wasn't UTF-8 after all: leave it alone
    }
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
if (!returnAllMatches) 
{return foundLayers;}}}
return foundLayers;
}