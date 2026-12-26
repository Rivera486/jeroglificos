// Contenido de la app. Los códigos (A1, N5...) son los de la lista de Gardiner.
// SIGNOS: código | categoría | qué se ve | sonido | significado o uso
window.SIGNOS = `
A1|persona|Hombre sentado|-|Hombre; acompaña a nombres y oficios masculinos
A2|persona|Hombre con la mano en la boca|-|Comer, beber, hablar, pensar
A40|persona|Dios sentado con barba|-|Señala que la palabra anterior es un dios
A51|persona|Noble sentado en silla con látigo|sheps|Noble, venerable
B1|persona|Mujer sentada|-|Mujer; acompaña a nombres femeninos
C2|persona|Dios sentado con cabeza de halcón y sol|ra|El dios Ra
C7|persona|Dios sentado con cabeza de Seth, hocico curvo|-|El dios Seth
C10|persona|Diosa sentada con pluma en la cabeza|maat|La diosa Maat: verdad y justicia
C12|persona|Dios sentado con dos plumas altas|-|El dios Amón
D1|cuerpo|Cabeza de perfil|tep|Cabeza, el que está encima
D2|cuerpo|Cara de frente|her|Cara; sobre, encima de
D4|cuerpo|Ojo|ir|Ojo; hacer
D10|cuerpo|Ojo de Horus (udyat)|udyat|Protección y salud
D21|cuerpo|Boca|r|Boca; letra R
D28|cuerpo|Dos brazos levantados|ka|El ka, fuerza vital
D36|cuerpo|Antebrazo con mano|a|Brazo; sonido gutural transcrito como "a"
D37|cuerpo|Antebrazo ofreciendo un pan|di|Dar
D40|cuerpo|Antebrazo con un palo|najt|Fuerza, victoria
D45|cuerpo|Antebrazo con cetro|dyeser|Sagrado, espléndido
D46|cuerpo|Mano|d|Mano; letra D
D54|cuerpo|Piernas andando|-|Movimiento, ir, venir
D58|cuerpo|Pierna con pie|b|Pie; letra B
E1|animal|Toro|ka|Toro; ganado
E10|animal|Carnero|ba|El dios Jnum; carnero
E11|animal|Carnero con cuernos enroscados|ba|Carnero; alma (ba)
E15|animal|Chacal tumbado|-|El dios Anubis
E20|animal|Animal de Seth sentado, orejas cuadradas|-|El dios Seth; desorden, tormenta
E23|animal|León tumbado|l / r|Letra L o RU; muy típico de Ptolomeo y Cleopatra
E34|animal|Liebre|un|Ser, existir
F1|animal|Cabeza de buey|-|Bueyes en las ofrendas
F4|animal|Parte delantera de un león|hat|Delante, el primero
F9|animal|Cabeza de leopardo|pehty|Fuerza (a menudo repetida)
F12|animal|Cabeza y cuello de chacal|user|Poderoso, rico
F31|animal|Tres pieles de zorro atadas|mes|Nacer, dar a luz: "nacido de"
F32|animal|Vientre de animal con cola|j suave|Cuerpo, vientre
F34|animal|Corazón (parece una vasija)|ib|Corazón, mente
F35|animal|Corazón y tráquea (laúd vertical)|nefer|Bello, bueno, perfecto
F36|animal|Pulmones y tráquea|sema|Unir: la unión de las Dos Tierras
F39|animal|Espina dorsal con médula|imaj|Venerado (difunto)
G1|ave|Buitre, cabeza lisa y perfil recto|a|Letra A
G5|ave|Halcón de pie|hor|El dios Horus
G7|ave|Halcón sobre estandarte|-|Señala dioses y reyes
G8|ave|Halcón sobre collar de oro|-|"Horus de oro", título del rey
G9|ave|Halcón con disco solar|-|Ra-Horajty
G14|ave|Buitre grande de cuello curvo|mut|Madre; la diosa Mut
G15|ave|Buitre con látigo|mut|La diosa Mut
G16|ave|Buitre y cobra sobre cestos|nebty|"Las Dos Señoras", título del rey
G17|ave|Búho (cara de frente)|m|En, con, desde; letra M
G25|ave|Ibis con cresta|aj|Espíritu luminoso, ser útil
G26|ave|Ibis sobre estandarte|dyehuty|El dios Thot
G36|ave|Golondrina de cola abierta|ur|Grande, importante
G39|ave|Pato o ánade|sa|Hijo
G43|ave|Pollito de codorniz|u / w|Letra U o W; plural
H1|ave|Cabeza de pato|-|Aves en las ofrendas
H6|ave|Pluma de avestruz|maat / shu|Verdad y justicia (Maat); dios Shu
H8|ave|Huevo|-|Acompaña nombres de diosas y reinas
I3|reptil|Cocodrilo|-|Cocodrilo; el dios Sobek
I4|reptil|Cocodrilo sobre capilla|sobek|El dios Sobek
I6|reptil|Piel de cocodrilo con púas|kem|Negro; Kemet, "Egipto"
I9|reptil|Víbora con cuernos|f|Él, suyo; letra F
I10|reptil|Cobra en reposo, cuerpo largo|dy|Eternidad; sonido DY
I12|reptil|Cobra erguida|-|Ureo: cobra protectora, diosas
L1|reptil|Escarabajo|jeper|Llegar a ser, transformarse
L2|reptil|Abeja|bity|Rey del Bajo Egipto
M2|planta|Planta con hojas|hen|Hierba, planta
M3|planta|Rama|jet|Madera; parte de "fuerte"
M8|planta|Estanque con lotos|sha|Estación de la inundación; sonido SHA
M12|planta|Planta de loto|ja|Mil
M16|planta|Mata de papiros|ha|Bajo Egipto, papiro
M17|planta|Hoja de caña|i|Letra I; dos juntas suenan Y
M18|planta|Hoja de caña con piernas|i|Venir, llegar
M23|planta|Junco con hojas|su|Rey del Alto Egipto
M26|planta|Planta con flores|shema|Alto Egipto
M29|planta|Vaina|nedyem|Dulce, agradable
N1|cielo|Cielo (barra con puntas hacia abajo)|pet|Cielo
N5|cielo|Sol: círculo con punto|ra|El dios Ra; sol, día
N8|cielo|Sol con rayos|-|Brillar, luz
N11|cielo|Luna creciente|iah|Luna
N14|cielo|Estrella de cinco puntas|seba|Estrella; decora techos
N16|cielo|Franja de tierra con granos|ta|Tierra
N17|cielo|Franja de tierra lisa|ta|Tierra; repetida, "las Dos Tierras"
N25|cielo|Tres colinas|jaset|Desierto, país extranjero
N26|cielo|Dos montañas con valle|dyu|Montaña
N27|cielo|Sol entre dos montañas|ajet|Horizonte
N28|cielo|Colina con rayos de sol|ja|Aparecer en gloria, coronarse
N29|cielo|Ladera (triángulo inclinado)|q|Letra Q
N35|agua|Línea ondulada de agua|n|De, para; letra N
N36|agua|Canal de agua (rectángulo largo)|mer|Amado de
N37|agua|Estanque rectangular|sh|Letra SH; lago
N41|agua|Pozo con agua|hem|Mujer, esposa
O1|edificio|Planta de una casa|per|Casa
O4|edificio|Patio en espiral cuadrada|h|Letra H suave
O9|edificio|Casa con cesto encima|-|La diosa Neftis
O10|edificio|Halcón dentro de un edificio|-|La diosa Hathor
O23|edificio|Pabellón doble con tronos|heb-sed|Jubileo del rey
O28|edificio|Pilar|iunu|Columna; ciudad de Heliópolis
O29|edificio|Columna tumbada|aa|Grande
O33|edificio|Fachada de palacio (serej)|-|Contiene el nombre de Horus del rey
O34|edificio|Cerrojo|s / z|Letra S
O49|edificio|Círculo con cruce de calles|niut|Ciudad
P8|objeto|Remo|jeru|Voz; "justo de voz" = difunto
Q1|objeto|Trono|set|Trono; Isis y Osiris
Q3|objeto|Taburete cuadrado|p|Letra P
R4|objeto|Pan sobre estera|hotep|Ofrenda, paz, estar satisfecho
R7|objeto|Cuenco con incienso|-|Alma (ba)
R8|objeto|Bandera de templo|necher|Dios
R11|objeto|Pilar dyed (columna con barras)|dyed|Estabilidad; Osiris
R14|objeto|Emblema del Occidente con pluma|imentet|Oeste, el más allá
R15|objeto|Emblema del Oriente|iabet|Este
R19|objeto|Cetro was con cinta y pluma|uaset|Tebas (Luxor)
R22|objeto|Emblema del dios Min|-|El dios Min
S1|objeto|Corona blanca|-|Alto Egipto (sur)
S3|objeto|Corona roja|n|Bajo Egipto (norte); a veces letra N
S5|objeto|Doble corona|-|Rey de todo Egipto
S29|objeto|Tela doblada (bastón curvo)|s|Letra S
S34|objeto|Anj, cruz con asa|anj|Vida, vivir
S38|objeto|Cayado|heqa|Gobernante
S40|objeto|Cetro was|uas|Poder, dominio
S42|objeto|Cetro ancho|sejem|Poder, control
S43|objeto|Bastón recto|medu|Palabras
T21|objeto|Arpón de una punta|ua|Uno, único
U1|objeto|Hoz|ma|Parte de "verdad" (maat)
U6|objeto|Azada|mer|Amar, amado
U7|objeto|Azada tumbada|mer|Amar, amado
U15|objeto|Trineo|tem|Completo; el dios Atum
U21|objeto|Azuela sobre bloque|setep|Elegido
U28|objeto|Taladro de fuego|udya|Próspero, sano
U36|objeto|Maza de batán|hem|Servidor, sacerdote; majestad
V4|cuerda|Lazo de cuerda|ua|Sonido UA u O; típico de Ptolomeo
V10|cuerda|Cartucho (óvalo con cuerda)|-|Rodea el nombre de un rey o reina
V13|cuerda|Cuerda para atar animales|ch|Sonido CH
V20|cuerda|Traba en forma de arco|medy|Número 10
V28|cuerda|Mecha trenzada|h|Letra H fuerte
V30|cuerda|Cesto|neb|Señor, todo
V31|cuerda|Cesto con asa|k|Tú; letra K
W3|vasija|Cuenco de alabastro|heb|Fiesta
W2|vasija|Jarra de perfume sellada|bas|La diosa Bastet
W4|vasija|Pabellón de fiesta sobre cuenco|heb|Fiesta
W9|vasija|Jarra con asa|jnum|El dios Jnum; unirse
W19|vasija|Jarra de leche en red|mi|Como, igual que
W22|vasija|Jarra de cerveza|-|Cerveza, bebidas
W24|vasija|Vasija redonda|nu|Sonido NU
X1|pan|Pan pequeño, media luna|t|Letra T; femenino
X2|pan|Pan alto|-|Pan, comida
X8|pan|Pan cónico|di|Dar
Y3|escritura|Paleta y útiles de escriba|sesh|Escribir, escriba
Y5|escritura|Tablero de juego con fichas|men|Duradero, estable
Z1|trazo|Un trazo vertical|-|Uno; indica que el signo es lo que dibuja
Z2|trazo|Tres trazos|-|Plural
Z4|trazo|Dos trazos inclinados|y|Dos; sonido Y
Z7|trazo|Espiral|u / w|Variante del pollito: U o W
Aa1|trazo|Círculo con rayas|j|Letra J (como en "jamón")
Aa11|trazo|Pedestal o regla|maa|Verdad, verdadero
Aa13|trazo|Forma alargada redondeada|m|En; letra M
Aa15|trazo|Forma alargada fina|m|En; letra M
Aa18|trazo|Pieza rectangular con lados curvos|sa|Espalda, detrás; sonido S en nombres griegos
`.trim().split('\n').map(l => { const [c, cat, ve, son, sig] = l.split('|'); return { c, cat, ve, son, sig }; });

// Signos que se escriben de varias formas: al buscar cuentan como el mismo.
window.EQUIVALENTES = { O34: 'S29', U6: 'N36', U7: 'N36', H6: 'C10', N16: 'N17', Aa13: 'Aa15', Z7: 'G43', D37: 'X8', E10: 'E11' };

// Textos reconocibles. s = una o varias escrituras posibles, en signos sueltos.
// REYES: id | nombre | época | escrituras con etiqueta | traducción | historia
const R = (n, f, s, tr, h, l) => ({ tipo: 'rey', n, f, s, tr, h, l: l || [] });
const T = 'trono', N = 'nacimiento';
window.REYES = [
R('Keops (Jufu)','hacia 2570 a. C.',[[N,'Aa1 G43 I9 G43']],'"Él me protege"','Mandó construir la Gran Pirámide de Guiza.',['giza']),
R('Kefrén (Jafra)','hacia 2540 a. C.',[[N,'N5 N28 I9']],'"Ra aparece en gloria"','Segunda pirámide de Guiza. La Esfinge se le suele atribuir.',['giza']),
R('Micerino (Menkaura)','hacia 2510 a. C.',[[N,'N5 Y5 D28 D28 D28']],'"Duraderos son los kas de Ra"','La menor de las tres grandes pirámides de Guiza.',['giza']),
R('Seneferu','hacia 2600 a. C.',[[N,'S29 F35 D21 G43']],'"El que hace bello"','Padre de Keops. Levantó la pirámide Acodada y la Roja, en Dahshur.',['saqqara']),
R('Unas','hacia 2350 a. C.',[[N,'E34 N35 M17 S29']],'Significado discutido','Su pirámide de Saqqara contiene los Textos de las Pirámides más antiguos.',['saqqara']),
R('Teti','hacia 2340 a. C.',[[N,'X1 X1 M17']],'Nombre propio','Primer rey de la Dinastía VI. Su pirámide de Saqqara tiene textos en las paredes.',['saqqara']),
R('Pepi II','hacia 2250 a. C.',[[T,'N5 F35 D28'],[N,'Q3 Q3 M17 M17']],'"Bello es el ka de Ra"','La tradición le atribuye un reinado larguísimo. El cartucho Pepi también lo usó Pepi I.',['saqqara']),
R('Mentuhotep II','hacia 2050 a. C.',[[T,'N5 V30 P8'],[N,'Y5 N35 V13 G43 R4 X1 Q3']],'"Montu está satisfecho"','Reunificó Egipto. Su templo está junto al de Hatshepsut.',['hatshepsut']),
R('Senusret I (Sesostris)','hacia 1950 a. C.',[[T,'N5 L1 D28'],[N,'F12 S29 D21 X1 O34 N35']],'"El ka de Ra llega a ser"','Suya es la Capilla Blanca de Karnak. Ojo: Nectanebo I usó el mismo nombre de trono.',['karnak']),
R('Amenemhat III','hacia 1850 a. C.',[[T,'N5 N35 C10'],[N,'M17 Y5 N35 G17 F4 X1']],'"El que pertenece a la Maat de Ra"','Gran impulsor del Fayum. Pirámides en Dahshur y Hawara.',['saqqara','museocairo']),
R('Ahmose I','hacia 1550 a. C.',[[T,'N5 V30 F9 F9 X1 X1'],[N,'N11 F31 S29']],'"Nacido de la Luna"','Expulsó a los hicsos, reyes de origen extranjero, y abrió el Imperio Nuevo.',['museoluxor']),
R('Amenhotep I','hacia 1520 a. C.',[[T,'N5 D45 D28'],[N,'M17 Y5 N35 R4 X1 Q3']],'"Sagrado es el ka de Ra"','Patrón venerado por los artesanos de Deir el-Medina.',['karnak','nobles']),
R('Thutmose I','hacia 1500 a. C.',[[T,'N5 O29 L1 D28'],[N,'G26 F31 S29']],'"Grande es la forma del ka de Ra"','Uno de sus obeliscos sigue en pie en Karnak. El cartucho Thutmose lo comparten cuatro reyes.',['karnak','reyes']),
R('Thutmose II','hacia 1490 a. C.',[[T,'N5 O29 L1 N35'],[N,'G26 F31 S29']],'"Grande es la forma de Ra"','Esposo de Hatshepsut. En su templo, ella aparece a veces sustituida por él.',['hatshepsut']),
R('Hatshepsut','hacia 1470 a. C.',[[T,'N5 C10 D28'],[N,'M17 Y5 N35 W9 X1 F4 A51']],'"Maat es el ka de Ra"','Mujer que reinó como faraón. Muchos de sus nombres fueron borrados.',['hatshepsut','karnak']),
R('Thutmose III','hacia 1450 a. C.',[[T,'N5 Y5 L1'],[N,'G26 F31 S29'],[N,'G26 F31 F35 L1']],'"Duradera es la forma de Ra"','Gran conquistador. Su nombre de trono se copió en miles de amuletos.',['karnak','reyes']),
R('Amenhotep II','hacia 1420 a. C.',[[T,'N5 O29 L1 Z2'],[N,'M17 Y5 N35 R4 X1 Q3 S38 O28']],'"Grandes son las formas de Ra"','Famoso como atleta y arquero.',['reyes','karnak']),
R('Thutmose IV','hacia 1400 a. C.',[[T,'N5 Y5 L1 Z2'],[N,'G26 F31 S29']],'"Duraderas son las formas de Ra"','Su Estela del Sueño está entre las patas de la Esfinge. Se diferencia de Thutmose III por los tres trazos.',['giza','reyes']),
R('Amenhotep III','hacia 1370 a. C.',[[T,'N5 C10 V30'],[N,'M17 Y5 N35 R4 S38 R19']],'"Ra es señor de la Maat"','Levantó buena parte del templo de Luxor y los Colosos de Memnón.',['luxor','colosos']),
R('Akenatón','hacia 1345 a. C.',[[T,'N5 F35 L1 Z2 T21 N35'],[N,'M17 X1 N35 N5 G25 Aa1 N35']],'"El que es útil para Atón"','Impuso el culto al disco solar. Después borraron su memoria.',['museocairo','museoluxor']),
R('Nefertiti (reina)','hacia 1345 a. C.',[['reina','M17 X1 N35 N5 F35 M18 X1 Z4 B1']],'"La bella ha llegado"','Gran esposa real de Akenatón.',['museocairo']),
R('Tutankamón','hacia 1330 a. C.',[[T,'N5 L1 Z2 V30'],[N,'M17 Y5 N35 X1 G43 X1 S34 S38 O28 M26']],'"Imagen viva de Amón"','Tumba en el Valle de los Reyes; tesoro en El Cairo.',['reyes','museocairo','luxor']),
R('Ay','hacia 1323 a. C.',[[T,'N5 L1 L1 Z2 D4 Aa11 X1'],[N,'R8 M17 X1 I9 A2 M17 M17']],'"Padre divino, Ay"','Sucedió a Tutankamón. Aparece pintado en la tumba del joven rey.',['reyes']),
R('Horemheb','hacia 1310 a. C.',[[T,'N5 D45 L1 Z2 N5 U21 N35'],[N,'M17 Y5 N35 U6 G5 Aa15 W3'],[N,'M17 Y5 N35 U6 G5 S3 Aa15 W3']],'"Horus está en fiesta"','General que llegó a rey. Grabó su nombre sobre el de Tutankamón en Luxor.',['karnak','reyes','luxor']),
R('Ramsés I','hacia 1292 a. C.',[[T,'N5 Y5 F9 F9 X1 X1'],[N,'N5 F31 S29 S29 M23 G43']],'"Ra lo ha engendrado"','Fundó la Dinastía XIX. Reinó muy poco.',['reyes']),
R('Seti I','hacia 1285 a. C.',[[T,'N5 C10 Y5'],[N,'Q3 X1 V28 C7 M17 M17 N36 M17 M17 N35'],[N,'M17 Y5 N35 U7 C7 M17 M17 N35']],'"Estable es la Maat de Ra"','Relieves de enorme calidad. Gran parte de la gran sala de columnas de Karnak es suya.',['karnak','reyes']),
R('Ramsés II','hacia 1250 a. C.',[[T,'N5 F12 C10 N5 U21 N35'],[N,'M17 Y5 N35 N36 N5 F31 S29 M23'],[N,'C12 N36 C2 F31 S29 M23']],'"Poderosa es la Maat de Ra, elegido de Ra"','El nombre que más vas a ver en el viaje. También lo grabó sobre obras de otros reyes.',['abusimbel','luxor','karnak','ramesseum','museocairo']),
R('Nefertari (reina)','hacia 1250 a. C.',[['reina','G15 X1 F35 M17 X1 D21 N35 N36 X1']],'"La más bella, amada de Mut"','Gran esposa de Ramsés II. Suyos son el templo pequeño de Abu Simbel y una tumba célebre.',['abusimbel','reinas']),
R('Merneptah','hacia 1210 a. C.',[[T,'N5 E11 N35 N36 R8 R8 R8'],[N,'Q3 X1 V28 N36 N35 R4 X1 Q3 D2 C10']],'"Amado de Ptah"','Hijo de Ramsés II. Su estela contiene la mención egipcia más antigua conocida de Israel.',['reyes','museocairo']),
R('Seti II','hacia 1200 a. C.',[[T,'N5 F12 L1 Z2 N5 U21 N35'],[N,'Q3 X1 V28 U6 C7 M17 M17 N35']],'"Poderosas son las formas de Ra"','Su capilla de las barcas está en el primer patio de Karnak.',['karnak','reyes']),
R('Tausert (reina-faraón)','hacia 1188 a. C.',[[N,'X1 G1 F12 S29 D21 X1']],'"La poderosa"','Última soberana de la Dinastía XIX. Setnajt se quedó con su tumba.',['reyes']),
R('Setnajt','hacia 1187 a. C.',[[T,'N5 F12 N28 Z2 N5 U21 N35'],[N,'N5 C12 C7 D40 N36 D21 D21']],'"Poderosas son las apariciones de Ra"','Fundó la Dinastía XX. Padre de Ramsés III.',['reyes']),
R('Ramsés III','hacia 1170 a. C.',[[T,'N5 F12 C10 N36 M17 Y5 N35'],[N,'N5 F31 S29 S29 S38 N29 O28']],'"Ra lo ha engendrado, señor de Heliópolis"','Templo de Medinet Habu, con sus nombres grabados muy hondos.',['habu','karnak','reyes']),
R('Ramsés IV','hacia 1150 a. C.',[[T,'N5 S38 C10 U21 N35 M17 Y5 N35'],[T,'N5 F12 C10 C12 U21 N35'],[N,'N36 C12 C2 F31 S29 S29 S38 C10']],'"Gobernante de la Maat de Ra"','Cambió su nombre de trono en su segundo año.',['reyes','habu']),
R('Ramsés VI','hacia 1140 a. C.',[[T,'N5 C12 C10 N36 V30'],[N,'N5 C12 F31 S29 S29 R8 S38 O28']],'"Ra es señor de la Maat, amado de Amón"','Tumba con espectaculares techos astronómicos.',['reyes']),
R('Ramsés IX','hacia 1115 a. C.',[[T,'N5 F35 D28 N5 U21 N35'],[N,'N28 C2 R19 C12 N36 M23 F31 S29 D21 D21']],'"Bello es el ka de Ra"','Su tumba está cerca de la entrada del Valle de los Reyes.',['reyes']),
R('Sheshonq I','hacia 940 a. C.',[[N,'M17 Y5 N35 N36 M8 M8 N35 N29']],'Nombre de origen libio','Sus relieves de victoria están en Karnak. Suele identificarse con el Sisac bíblico.',['karnak']),
R('Taharqa','hacia 680 a. C.',[[T,'N5 F35 U15 Aa1 G43'],[N,'N17 O4 E23 N29']],'Nombre nubio','Faraón nubio. Suya es la gran columna del primer patio de Karnak.',['karnak']),
R('Nectanebo I','hacia 370 a. C.',[[T,'N5 L1 D28'],[N,'N35 M3 Aa1 X1 D40 V30 I9']],'"El fuerte de su señor"','Pórtico más antiguo visible en Filé y avenida de esfinges de Luxor.',['file','luxor','karnak']),
R('Nectanebo II','hacia 350 a. C.',[[T,'S29 M29 F34 N5 U21 N35']],'"El que alegra el corazón de Ra"','Último faraón nativo de Egipto.',['museocairo','edfu']),
R('Alejandro Magno','332-323 a. C.',[[N,'G1 E23 V31 S29 M17 N35 D46 D21 S29']],'Aleksandros, escrito por sonidos','Fundó Alejandría. Aparece como faraón en la capilla de la barca del templo de Luxor.',['luxor','museoalejandria']),
R('Filipo Arrideo','323-317 a. C.',[[N,'Q3 E23 Q3 G43 M17 M17 Aa18']],'Filipo, escrito por sonidos','Medio hermano de Alejandro. Santuario de granito de Karnak.',['karnak']),
R('Ptolomeo (I a XV)','305-30 a. C.',[[N,'Q3 X1 V4 E23 Aa15 M17 M17 S29'],[N,'Q3 X1 V4 E23 Aa15 M17 M17 S29 S34 I10 X1 N17 Q3 X1 V28 N36']],'P-T-O-L-M-Y-S; a menudo sigue "que viva eternamente, amado de Ptah"','Todos los Ptolomeos se llamaban igual. Para saber cuál es hace falta el otro cartucho, muy largo y variable: guárdalo en Dudas.',['file','edfu','komombo','museoalejandria']),
R('Cleopatra','51-30 a. C. (Cleopatra VII)',[[N,'N29 E23 M17 V4 Q3 G1 D46 D21 X1 G1 H8']],'Q-L-I-O-P-A-D-R-A, escrito por sonidos','Hubo siete reinas con este nombre. El cartucho suelto no basta para saber cuál es.',['file','edfu','komombo','museoalejandria']),
R('César (emperador romano)','desde 30 a. C.',[[N,'V31 M17 M17 S29 D21 S29']],'K-Y-S-R-S, "Kaisaros"','Título de muchos emperadores. La escritura cambia bastante: tómalo como una pista.',['file','komombo','kalabsha'])
];

// Reyes con dos cartuchos cuya traducción corresponde al nombre de nacimiento (en el resto, al de trono).
const DE_NACIMIENTO = ['Mentuhotep II', 'Ahmose I', 'Akenatón', 'Tutankamón', 'Ay', 'Horemheb', 'Ramsés I', 'Merneptah', 'Ramsés III', 'Taharqa', 'Nectanebo I'];
for (const r of REYES) if (new Set(r.s.map(x => x[0])).size > 1) r.trDe = DE_NACIMIENTO.includes(r.n) ? N : T;

const F = (n, s, son, tr, h) => ({ tipo: 'frase', n, s: s.split('/').map(x => ['', x.trim()]), son, tr, h });
window.FRASES = [
F('Rey del Alto y Bajo Egipto','M23 X1 L2 X1','nesut-bity','"El del junco y la abeja"','Va justo antes del nombre de trono del faraón.'),
F('Hijo de Ra','G39 N5','sa Ra','"Hijo de Ra"','Va justo antes del nombre de nacimiento del faraón.'),
F('Señor de las Dos Tierras','V30 N17 N17','neb tauy','"Señor de las Dos Tierras"','Título del rey: el Alto y el Bajo Egipto.'),
F('Señor de las coronas','V30 N28 Z2/V30 N28','neb jau','"Señor de las apariciones"','Título del rey, sobre todo junto a su segundo cartucho.'),
F('Dotado de vida','X8 S34','di anj','"A quien se da vida"','Suele ir detrás del nombre del rey.'),
F('Que viva eternamente','S34 I10 X1 N17','anj dyet','"Que viva para siempre"','Detrás de nombres reales, muy frecuente en época ptolemaica.'),
F('Como Ra, eternamente','W19 N5 I10 X1 N17','mi Ra dyet','"Como Ra para siempre"','Remata las frases sobre el rey.'),
F('Vida, prosperidad, salud','S34 U28 S29','anj udya seneb','"¡Que viva, prospere y tenga salud!"','Deseo que sigue al nombre del rey.'),
F('Vida, estabilidad, poder','S34 R11 S40','anj dyed uas','"Vida, estabilidad y poder"','Se repite en frisos y en los dones que los dioses dan al rey.'),
F('El dios perfecto','R8 F35','necher nefer','"El dios perfecto" o "buen dios"','Título del rey vivo.'),
F('Gran dios','R8 O29','necher aa','"Gran dios"','Título de dioses como Osiris o Horus.'),
F('Señor del cielo','V30 N1/V30 X1 N1','neb pet','"Señor del cielo"','Título de Horus, Amón y otros dioses.'),
F('Ofrenda que da el rey','M23 X1 R4 X8','hotep di nesut','"Una ofrenda que da el rey"','Comienzo clásico de estelas y tumbas. Después vienen un dios y la lista de regalos.'),
F('Pan, cerveza, bueyes y aves','X2 W22 F1 H1','ta, henqet, kau, apedu','"Pan y cerveza, bueyes y aves"','La comida que se desea al difunto. Con un loto (M12), "mil de...".'),
F('Faraón','O1 O29','per aa','"Casa grande"','De aquí viene la palabra faraón. Primero significaba palacio.'),
F('Justo de voz (difunto)','Aa11 P8/U1 Aa11 P8','maa jeru','"Justo de voz"','Va tras el nombre de un difunto: ha superado el juicio de Osiris.'),
F('Venerado','F39','imaju','"El venerado"','Muy frecuente en tumbas, referido al difunto.'),
F('Palabras dichas por','I10 S43','dyed medu in','"Palabras dichas por..."','Abre el discurso de un dios. Busca al personaje que está al lado: es quien habla.'),
F('Amado de Amón','M17 Y5 N35 N36/C12 N36','mery Imen','"Amado de Amón"','Título que va dentro de muchos cartuchos, como el de Ramsés II.'),
F('Elegido de Ra','N5 U21 N35','setep en Ra','"Elegido de Ra"','Va dentro de cartuchos, sobre todo de los reyes llamados Ramsés.'),
F('Toro poderoso','E1 D40','ka najt','"Toro poderoso"','Inicio habitual del nombre de Horus del rey, en un rectángulo.'),
F('Las Dos Señoras','G16','nebty','"Las Dos Señoras"','Título del rey, bajo la protección de Nejbet y Uadyet.'),
F('Horus de oro','G8','Hor nebu','"Horus de oro"','Otro de los cinco títulos del rey.'),
F('Gran esposa real','M23 N41 X1 G36 X1','hemet nesut uret','"Gran esposa del rey"','Título de la reina principal, como Nefertari.'),
F('Unión de las Dos Tierras','F36','sema tauy','"Unir las Dos Tierras"','Mira los lados de los tronos: dos figuras atan plantas alrededor de este signo.'),
F('Servidor del dios','R8 U36','hem necher','"Servidor del dios"','Sacerdote.'),
F('Escriba','Y3 A1/Y3','sesh','"Escriba" o "escribir"','Oficio muy valorado, frecuente en las tumbas de nobles.'),
F('Jubileo real','O23/W4','heb sed','"Fiesta Sed"','Fiesta de renovación del poder del rey.'),
F('Eternidad','V28 N5 V28','neheh','"Eternidad"','Tiempo cíclico que se renueva, como el sol.'),
F('Egipto','I6 G17 X1 O49','Kemet','"La (tierra) negra"','Nombre egipcio de Egipto.'),
F('Tebas (Luxor)','R19 X1 O49/R19','Uaset','"La ciudad del cetro uas"','Nombre antiguo de Luxor.'),
F('Heliópolis','O28 W24 O49','Iunu','"La ciudad del pilar"','Ciudad del dios Ra, en la zona de El Cairo.'),
F('El Occidente','R14','imentet','"El Occidente"','El mundo de los muertos, por donde se pone el sol.')
];

const G = (n, s, v, h) => ({ tipo: 'dios', n, s: s.split('/').map(x => ['', x.trim()]), v, h });
window.DIOSES = [
G('Amón','M17 Y5 N35 C12/M17 Y5 N35/C12','Hombre con dos plumas muy altas, a veces azul','Gran dios de Tebas. Karnak y Luxor son sus templos.'),
G('Amón-Ra','M17 Y5 N35 N5','Igual que Amón, a veces con disco solar','Amón unido al dios del sol.'),
G('Ra','N5 Z1 C2/N5 Z1/C2','Hombre con cabeza de halcón y disco solar','El sol, creador.'),
G('Ra-Horajty','G9 N27 N27/G5 N27 N27','Halcón con disco solar y cobra','Ra como Horus de los dos horizontes. Preside la fachada de Abu Simbel.'),
G('Atón','M17 X1 N35 N5','Disco solar cuyos rayos acaban en manos','El dios de Akenatón.'),
G('Horus','G5','Halcón u hombre con cabeza de halcón y doble corona','Dios de la realeza. Edfu es su gran templo.'),
G('Osiris','Q1 D4 A40/Q1 D4','Momia con piel verde o negra, corona alta, cayado y látigo','Rey del más allá; juzga a los muertos.'),
G('Isis','Q1 X1 H8 B1/Q1 X1 H8/Q1 X1','Mujer con un trono en la cabeza o cuernos y disco','Madre de Horus y gran maga. Filé es su templo.'),
G('Neftis','O9 X1 H8/O9','Mujer con una casa y un cesto en la cabeza','Hermana de Isis; protege a los difuntos.'),
G('Hathor','O10','Mujer con cuernos de vaca y disco, o cara con orejas de vaca','Amor, música y alegría. Capiteles con su cara en Filé y Deir el-Bahari.'),
G('Anubis','M17 N35 Q3 G43 E15/E15','Chacal negro u hombre con cabeza de chacal','Embalsamador y guardián de las tumbas.'),
G('Thot','G26 X1 Z4 A40/G26','Ibis, hombre con cabeza de ibis, o babuino','Escritura y sabiduría. Anota el juicio del alma.'),
G('Ptah','Q3 X1 V28','Hombre envuelto como una momia, con casquete azul','Dios de Menfis y de los artesanos.'),
G('Mut','G14 X1/G15','Mujer con tocado de buitre y doble corona','Esposa de Amón.'),
G('Jonsu','Aa1 N35 M23 G43','Joven con trenza y luna, o cabeza de halcón con luna','Hijo de Amón y Mut. Tiene templo en Karnak.'),
G('Sobek','I4/S29 D58 V31 I3','Cocodrilo u hombre con cabeza de cocodrilo','Comparte el templo de Kom Ombo con Horus el Viejo.'),
G('Jnum','W9 E11/W9','Hombre con cabeza de carnero','Modela a las personas en un torno. Dios de Elefantina, en Asuán.'),
G('Maat','U1 Aa11 X1 C10/C10','Mujer con una pluma en la cabeza','Verdad y orden. Su pluma pesa contra el corazón.'),
G('Seth','E20/C7','Animal de hocico curvo y orejas cuadradas','Caos y fuerza; asesino de Osiris. Protector de los reyes llamados Seti.'),
G('Sejmet','S42 Aa1 X1 B1/S42 Aa1 X1','Mujer con cabeza de leona y disco solar','Guerra y enfermedad, pero también curación.'),
G('Bastet','W2 X1 X1/W2 X1','Gata o mujer con cabeza de gata','Hogar y protección.'),
G('Min','R22','Hombre envuelto como una momia, con falo erecto y un brazo en alto','Fertilidad. Muy visible en Karnak y Luxor.'),
G('Montu','Y5 N35 V13 G43','Cabeza de halcón, disco y dos plumas altas','Guerra; dios antiguo de la región tebana.'),
G('Atum','X1 U15 A40/X1 U15','Hombre con doble corona','Creador, sol del atardecer.')
];

// LUGARES: qué mirar. b = nombres para mostrar como accesos (reyes, dioses, frases).
const L = (id, ciudad, n, res, mirar, b) => ({ id, ciudad, n, res, mirar, b: b.split(',').map(x => x.trim()) });
window.LUGARES = [
L('karnak','Luxor','Templo de Karnak','Gran santuario de Amón, ampliado durante unos dos mil años.',['Sala hipóstila (la de las columnas): los nombres de Ramsés II suelen estar tallados en hueco y más hondos; los de Seti I, en relieve fino en la mitad norte.','Obelisco de Hatshepsut: sus cartuchos y la dedicatoria a Amón-Ra.','Muros exteriores: batallas de Seti I al norte y de Ramsés II al sur.','Santuario de granito de Filipo Arrideo.'],'Ramsés II,Seti I,Hatshepsut,Thutmose III,Taharqa,Filipo Arrideo,Amón-Ra,Mut,Jonsu,Señor de las Dos Tierras'),
L('luxor','Luxor','Templo de Luxor','Templo de Amón, construido sobre todo por Amenhotep III y Ramsés II.',['Fachada y primer patio: Ramsés II por todas partes.','Obelisco de la entrada: busca el junco y la abeja sobre los cartuchos. Su gemelo está en París.','Gran columnata: fiesta de Opet, de Tutankamón, con nombres cambiados por Horemheb.','Capilla de la barca: Alejandro Magno vestido de faraón.'],'Ramsés II,Amenhotep III,Tutankamón,Horemheb,Alejandro Magno,Amón,Min,Rey del Alto y Bajo Egipto'),
L('reyes','Luxor','Valle de los Reyes','Tumbas reales del Imperio Nuevo.',['Junto a la entrada: cartuchos del rey y el sol con un escarabajo y un dios con cabeza de carnero.','Largos textos en las paredes: libros del más allá, como la Letanía de Ra o el Libro de las Puertas. No esperes traducirlos signo a signo.','Techos con estrellas o con la diosa Nut.'],'Tutankamón,Ramsés VI,Ramsés III,Ramsés IV,Ramsés IX,Seti I,Merneptah,Osiris,Ra,Anubis,Justo de voz (difunto)'),
L('reinas','Luxor','Valle de las Reinas','Tumbas de reinas y príncipes, entre ellas la de Nefertari.',['Cartucho de Nefertari: busca el buitre y el signo nefer.','Títulos de la reina: "gran esposa real".','Dioses con su nombre escrito delante de la cara.'],'Nefertari (reina),Gran esposa real,Osiris,Isis,Hathor,Maat,Jnum'),
L('hatshepsut','Luxor','Templo de Hatshepsut (Deir el-Bahari)','Templo funerario en terrazas.',['Segunda terraza: expedición a Punt y nacimiento divino de la reina.','Zonas picadas: su figura y su nombre fueron borrados tras su muerte.','Capillas de Hathor y de Anubis.'],'Hatshepsut,Thutmose II,Thutmose III,Mentuhotep II,Hathor,Anubis,Amón-Ra'),
L('habu','Luxor','Medinet Habu','Templo funerario de Ramsés III, con mucho color conservado.',['Jeroglíficos muy profundos: son ideales para practicar.','Muro norte exterior: batalla contra los Pueblos del Mar.','Techos y dinteles con pintura original.'],'Ramsés III,Ramsés IV,Amón-Ra,Ptah,Señor de las coronas,Dotado de vida'),
L('ramesseum','Luxor','Ramesseum','Templo funerario de Ramsés II.',['Coloso caído: el cartucho está en el hombro y el brazo.','Escenas de la batalla de Qadesh.','Techo astronómico en una de las salas.'],'Ramsés II,Amón-Ra,Thot,Atum'),
L('colosos','Luxor','Colosos de Memnón','Dos estatuas de Amenhotep III, restos de su templo.',['Lados del trono: la unión de las Dos Tierras.','Las inscripciones griegas y latinas de las piernas son de visitantes antiguos.'],'Amenhotep III,Unión de las Dos Tierras'),
L('seti','Luxor','Templo de Seti I (Gurna)','Templo funerario de Seti I, tranquilo y con relieves muy finos.',['Compara la talla fina de Seti I con la de Ramsés II, más honda.','Capilla de Ramsés I, padre de Seti.','Busca los dos cartuchos de Seti I por las columnas.'],'Seti I,Ramsés II,Ramsés I,Amón-Ra,Osiris'),
L('nobles','Luxor','Tumbas de los Nobles y Deir el-Medina','Tumbas de funcionarios y de los artesanos del Valle de los Reyes.',['Fórmula de ofrenda: "ofrenda que da el rey".','Escenas de vida diaria con textos cortos encima.','El nombre del difunto suele acabar en "justo de voz".'],'Ofrenda que da el rey,Justo de voz (difunto),Escriba,Venerado,Osiris,Anubis,Amenhotep I'),
L('museoluxor','Luxor','Museo de Luxor','Colección pequeña y muy bien iluminada.',['Es de los mejores sitios para practicar: signos nítidos y a la altura de los ojos.','Estatuas con cartuchos en cinturón, base y pilar de la espalda.'],'Thutmose III,Amenhotep III,Akenatón,Sobek,Ahmose I'),
L('esna','Luxor','Esna (entre Luxor y Edfu)','Sala romana del templo de Jnum, con los colores recuperados.',['Techo astronómico: zodiaco, estrellas y constelaciones.','Los 24 capiteles (la parte alta de las columnas) son todos distintos.','Cartuchos de emperadores romanos, escritos por sonidos.'],'Jnum,César (emperador romano),Ptolomeo (I a XV),Señor de las coronas'),
L('dendera','Luxor','Dendera (al norte de Luxor)','Templo de Hathor, casi completo y con mucho color.',['Columnas con la cara de Hathor, con orejas de vaca.','Muro trasero exterior: Cleopatra VII y Cesarión.','Techo de la entrada: barcas, estrellas y la diosa Nut.','Muchos cartuchos vacíos: no se decidió qué nombre poner.'],'Hathor,Isis,Horus,Cleopatra,Ptolomeo (I a XV),César (emperador romano)'),
L('abidos','Luxor','Abidos (al norte de Luxor)','Templo de Seti I, con los relieves más finos de Egipto.',['Lista real: 76 cartuchos de reyes antiguos en filas, un sitio perfecto para practicar.','Las siete capillas, con el color original.','Zonas de Ramsés II: signos más hondos.'],'Seti I,Ramsés II,Osiris,Isis,Horus,Ptah,Amón-Ra,Seneferu,Keops (Jufu)'),
L('file','Asuán','Templo de Filé','Santuario de Isis, trasladado a la isla de Agilkia.',['Fachada: un Ptolomeo golpea a sus enemigos ante Isis, Horus y Hathor.','Cartuchos vacíos: es normal en época ptolemaica y romana.','Aquí está la última inscripción jeroglífica fechada que se conoce, del año 394.','El quiosco de Trajano, junto al agua.'],'Ptolomeo (I a XV),Cleopatra,Nectanebo I,César (emperador romano),Isis,Hathor,Horus,Osiris'),
L('abusimbel','Asuán','Abu Simbel','Dos templos de Ramsés II tallados en la roca y trasladados en los años sesenta.',['Fachada: Ra-Horajty sobre la puerta, con un cetro user y una Maat que forman el nombre del rey.','Interior: batalla de Qadesh.','Santuario: Ptah, Amón, Ramsés divinizado y Ra-Horajty.','Templo pequeño: Nefertari y Hathor.'],'Ramsés II,Nefertari (reina),Ra-Horajty,Amón-Ra,Ptah,Hathor,Gran esposa real'),
L('kalabsha','Asuán','Kalabsha','Templo de Mandulis, de época romana, junto a la presa.',['Cartuchos de emperadores romanos y muchos sin rellenar.','Cerca está el pequeño templo de Beit el-Wali, de Ramsés II.'],'César (emperador romano),Ramsés II,Isis,Horus,Osiris'),
L('elefantina','Asuán','Elefantina y tumbas de nobles','Isla de Jnum y tumbas de gobernadores en la orilla oeste.',['Tumbas de Qubbet el-Hawa: autobiografías de exploradores como Harjuf.','Rocas con inscripciones de viajeros antiguos.'],'Jnum,Ofrenda que da el rey,Venerado,Osiris'),
L('obelisco','Asuán','Obelisco inacabado','Cantera de granito de donde salían los obeliscos.',['No tiene jeroglíficos: se agrietó y se abandonó. Fíjate en las marcas de trabajo.'],'Hatshepsut'),
L('komombo','Asuán','Kom Ombo (entre Asuán y Luxor)','Templo doble de Sobek y Horus el Viejo.',['Mitad derecha según entras: Sobek. Mitad izquierda: Horus el Viejo.','Muro trasero: relieve con posibles instrumentos médicos.','Calendario de fiestas y ofrendas con números.'],'Sobek,Horus,Ptolomeo (I a XV),Cleopatra,Hathor,Jonsu'),
L('edfu','Asuán','Edfu (entre Asuán y Luxor)','Templo de Horus, uno de los mejor conservados.',['Los textos ptolemaicos usan cientos de signos extra y juegos de escritura: aquí la app reconocerá menos.','Corredor exterior: Horus arponea a Seth, representado como hipopótamo.','Busca el disco solar alado sobre las puertas.'],'Horus,Hathor,Ptolomeo (I a XV),Cleopatra,Seth,Señor del cielo,Gran dios'),
L('giza','El Cairo','Pirámides de Guiza','Pirámides de Keops, Kefrén y Micerino, y la Esfinge.',['Las grandes pirámides no tienen textos decorativos dentro.','Estela del Sueño, entre las patas de la Esfinge: es de Thutmose IV.','Tumbas de alrededor: nombres, títulos y ofrendas.'],'Keops (Jufu),Kefrén (Jafra),Micerino (Menkaura),Thutmose IV,Ofrenda que da el rey'),
L('saqqara','El Cairo','Saqqara, Dahshur y Menfis','Cementerio de la antigua Menfis, con la pirámide escalonada de Dyeser.',['Pirámides de Unas y Teti: columnas de los Textos de las Pirámides. Busca el cartucho repetido.','Mastabas (tumbas bajas y rectangulares): escenas de vida diaria y listas de ofrendas.','Serapeum: enterramientos de los toros Apis.','Menfis: coloso de Ramsés II.'],'Unas,Teti,Seneferu,Pepi II,Ramsés II,Ptah,Ofrenda que da el rey,Venerado'),
L('heliopolis','El Cairo','Heliópolis: obelisco de Senusret I','Lo que queda en pie de la ciudad sagrada de Ra.',['Una columna de signos grandes en cada cara, casi igual en las cuatro.','Arriba, el nombre de Horus del rey. Más abajo, el cartucho con sol, escarabajo y dos brazos.'],'Senusret I (Sesostris),Ra,Atum,Rey del Alto y Bajo Egipto,Hijo de Ra,Heliópolis,Dotado de vida'),
L('museocairo','El Cairo','Gran Museo Egipcio','El museo más grande del país, junto a las pirámides, con el tesoro de Tutankamón.',['Mira en las estatuas: cinturón, base, hombros y pilar de la espalda.','Tesoro de Tutankamón: practica sus dos cartuchos.','Sarcófagos: columnas que empiezan por "ofrenda que da el rey" o "palabras dichas por".','Pregunta allí dónde está cada pieza: ha habido muchos traslados.'],'Tutankamón,Ramsés II,Akenatón,Amenemhat III,Merneptah,Keops (Jufu),Osiris,Anubis,Palabras dichas por'),
L('civilizacion','El Cairo','Museo de la Civilización Egipcia','Aquí están las momias de los faraones, entre ellas la de Ramsés II.',['Ataúdes de Sennedjem: columnas de texto muy claras, buenas para practicar.','Busca "justo de voz" detrás del nombre del difunto.','En la sala de las momias, los carteles dan el nombre de cada rey: compáralo con sus cartuchos en la app.'],'Ramsés II,Seti I,Hatshepsut,Thutmose III,Justo de voz (difunto),Osiris'),
L('tahrir','El Cairo','Museo Egipcio de la plaza Tahrir','El museo clásico, de 1902. Sigue abierto, con grandes obras del Reino Antiguo y el tesoro de Tanis.',['Es un buen sitio para practicar: hay estatuas y sarcófagos con texto por todas partes.','Mira los nombres en cinturones, bases y tronos.','Paleta de Narmer: arriba, su nombre es un pez gato y un cincel.'],'Kefrén (Jafra),Micerino (Menkaura),Keops (Jufu),Seneferu,Amenhotep III,Akenatón'),
L('ciudadela','El Cairo','Ciudadela de Saladino','Fortaleza medieval con mezquitas y las mejores vistas de El Cairo.',['No es un lugar de jeroglíficos: los textos son árabes.','Algunos muros aprovechan piedras faraónicas. Si ves un signo suelto, prueba a buscarlo.'],'Heliópolis'),
L('jalili','El Cairo','Bazar Jan el-Jalili y calle al-Muizz','El bazar histórico, rodeado de mezquitas y palacios medievales.',['Venden cartuchos de metal con tu nombre. Antes de comprar, comprueba los signos uno a uno con la app.','Muchos papiros de los puestos son hoja de plátano impresa: el bueno se puede doblar sin que se rompa.'],'Dotado de vida'),
L('museoalejandria','Alejandría','Museo Grecorromano y museos de Alejandría','Mezcla de arte egipcio, griego y romano.',['Habrá mucho griego: esta app solo ayuda con los jeroglíficos.','Busca Serapis, dios creado en época ptolemaica: barba y un cesto en la cabeza.'],'Ptolomeo (I a XV),Cleopatra,Alejandro Magno,Isis,Osiris'),
L('kom','Alejandría','Catacumbas de Kom el Shoqafa','Tumba romana con dioses egipcios vestidos a la romana.',['Anubis aparece con armadura de soldado romano.','Los jeroglíficos de aquí son a menudo decorativos o están mal escritos: que no salga una lectura es normal.'],'Anubis,Osiris,Thot,Horus,Ptah'),
L('serapeum','Alejandría','Columna de Pompeyo y Serapeum','Columna dedicada al emperador Diocleciano, sobre el templo de Serapis.',['La inscripción de la columna está en griego.','Alrededor hay esfinges y piezas faraónicas más antiguas, algunas con cartuchos.'],'Ramsés II,Horemheb,Ptolomeo (I a XV)'),
L('qaitbay','Alejandría','Fuerte de Qaitbay','Fortaleza del siglo XV en el lugar del antiguo Faro.',['No es un lugar de jeroglíficos. Los monumentos hundidos cercanos se ven en museos y al bucear.'],'Ptolomeo (I a XV)'),
L('biblioteca','Alejandría','Biblioteca de Alejandría','La gran biblioteca moderna, abierta en 2002 en recuerdo de la antigua.',['En el muro de granito de fuera hay signos de 120 escrituras. Busca los jeroglíficos.','Dentro hay un museo con piezas faraónicas, griegas y romanas.'],'Ptolomeo (I a XV),Cleopatra,Thot,Escriba'),
L('taposiris','Alejandría','Taposiris Magna (al oeste de Alejandría)','Templo ptolemaico dedicado a Osiris e Isis.',['Queda poco texto en los muros. Fíjate en el recinto y en la torre con forma de faro.','Pregunta antes de ir si se puede visitar.'],'Osiris,Isis,Ptolomeo (I a XV),Cleopatra')
];

// MI VIAJE: d = día de la semana, n = día del mes, v = lugares de la app. Sin nombres, reservas ni teléfonos: esta página es pública.
window.VIAJE = [
{ d: 'Viernes', n: 1, t: 'De Madrid a Asuán', p: ['12:45. Sale el vuelo. Hay que estar tres horas antes en la Terminal 1.', '19:05. Llegada a Asuán, traslado al barco y cena ligera.'], v: [] },
{ d: 'Sábado', n: 2, t: 'Abu Simbel y Filé', p: ['04:00, más o menos. Salida por carretera a Abu Simbel, con desayuno tipo pícnic. Vuelta a Asuán hacia las 13:00.', 'Templo de Filé. Pregunta al guía la hora: el plan lo pone por la mañana, igual que Abu Simbel.', 'El barco navega hacia Kom Ombo.'], v: ['abusimbel', 'file'] },
{ d: 'Domingo', n: 3, t: 'Kom Ombo y Edfu', p: ['Templo de Kom Ombo, dedicado a Sobek y a Horus el Viejo.', 'Templo de Horus en Edfu.', 'Paso por la esclusa de Esna: sal a cubierta para verlo. El plan no incluye visitar el templo de Esna.', 'El barco sigue hacia Luxor.'], v: ['komombo', 'edfu'] },
{ d: 'Lunes', n: 4, t: 'Luxor', p: ['Por la mañana: Valle de los Reyes, templo de Hatshepsut y Colosos de Memnón.', 'Comida en el barco. Después, templos de Karnak y de Luxor.', 'Por la noche, traslado al aeropuerto de Luxor. El vuelo a El Cairo sale a las 00:10, ya martes 5.'], v: ['reyes', 'hatshepsut', 'colosos', 'karnak', 'luxor'] },
{ d: 'Martes', n: 5, t: 'Pirámides y Gran Museo Egipcio', p: ['00:10. Vuelo de Luxor a El Cairo. Llegada a la 01:10 y traslado al hotel.', 'Pirámides de Guiza, Esfinge y templo del Valle de Kefrén.', 'Gran Museo Egipcio, unas cuatro horas con la comida incluida.'], v: ['giza', 'museocairo'] },
{ d: 'Miércoles', n: 6, t: 'Día libre en El Cairo', p: ['Opcional, no aparece reservado: Saqqara, museo de la Civilización Egipcia, Ciudadela de Saladino y bazar Jan el-Jalili.', 'No da tiempo a todo en un día. El museo de la plaza Tahrir no está en vuestro plan: lo añado por si os apetece.', 'Un día que encaja: museo de la Civilización a las 9:00, Ciudadela a las 11:30, comer, Jan el-Jalili desde las 15:00 y los palomares de la calle al-Muizz al atardecer.', 'Saqqara ocupa la mañana entera: si la eliges, deja solo Jan el-Jalili y los palomares para la tarde.'], v: ['saqqara', 'civilizacion', 'ciudadela', 'jalili', 'tahrir'] },
{ d: 'Jueves', n: 7, t: 'Alejandría', p: ['Excursión de unas 11 horas, con la comida incluida.', 'Catacumbas de Kom el Shoqafa, fuerte de Qaitbay, Columna de Pompeyo y Biblioteca de Alejandría.'], v: ['kom', 'qaitbay', 'serapeum', 'biblioteca'] },
{ d: 'Viernes', n: 8, t: 'Vuelta a Madrid', p: ['08:55. Sale el vuelo. Pregunta la noche antes a qué hora os recogen en el hotel.', '13:05. Llegada a Madrid.'], v: [] }
];

// Día libre: tiempos orientativos. Horarios y precios de adulto extranjero, mirados el 26 de diciembre de 2026.
window.DIA_LIBRE = {
  saqqara: 'Visita: 3 o 4 horas; con Dahshur y Menfis, casi todo el día. Desde vuestro hotel: unos 31 km, entre 45 minutos y 1 hora y cuarto en coche. Abre de 8:00 a 16:00. Entrada por persona: unos 10,50 € (600 libras egipcias), o unos 24,50 € (1.400) con las tumbas principales.',
  civilizacion: 'Visita: 1 hora y media o 2. Desde vuestro hotel: unos 10 km, entre 20 y 35 minutos en coche. Abre de 9:00 a 17:00; última entrada a las 16:00. Entrada por persona: unos 9,50 € (550 libras egipcias).',
  ciudadela: 'Visita: unas 2 horas. Desde vuestro hotel: unos 7 km, entre 15 y 30 minutos en coche. Abre de 8:00 a 17:00; llega antes de las 16:00. Entrada por persona: unos 9,50 € (550 libras egipcias).',
  jalili: 'Visita: 1 o 2 horas; una más si paseas por la calle al-Muizz. Desde vuestro hotel: unos 6 km, entre 15 y 30 minutos en coche. Pasear es gratis; los monumentos se pagan.',
  tahrir: 'Visita: 2 o 3 horas. Desde vuestro hotel: 1 km, unos 15 minutos andando. Abre de 8:00 a 17:00; última entrada a las 16:00. Entrada por persona: unos 9,50 € (550 libras egipcias).'
};

// Distancia por carretera desde el hotel. Sin nombre ni dirección: esta página es pública.
window.DESDE_HOTEL = { saqqara: 'unos 31 km en coche', civilizacion: 'unos 10 km en coche', ciudadela: 'unos 7 km en coche', jalili: 'unos 6 km en coche', tahrir: '1 km andando, unos 15 minutos', 'p-calle': 'unos 6 km en coche, o 3,7 km andando (unos 50 minutos)' };

// Palomares que se ven desde la calle al-Muizz. Fuentes: guías de viaje, Southworld y la Enciclopedia del Islam.
window.PALOMAS = [
  { id: 'p-calle', n: 'Palomares de la calle al-Muizz', gps: [30.0495, 31.2608], punto: 'Calle al-Muizz',
    que: 'En las azoteas de El Cairo viejo hay torres de madera para criar palomas. Se llaman gheyya. Desde la calle al-Muizz se ven algunas, mirando hacia arriba, entre mezquitas de hace siglos.',
    d: [['Tiempo', '1 hora o 1 hora y media, paseando.'], ['Desde vuestro hotel', 'Unos 6 km en coche, entre 15 y 30 minutos. Andando son 3,7 km, unos 50 minutos.'], ['Cuándo ir', 'Hacia las 15:45. Lo mejor es la última hora de luz: el 6 de enero el sol se pone hacia las 17:10.'], ['Precio', 'Gratis. La calle está siempre abierta.'], ['Dónde', 'La calle va de la puerta Bab Zuweila, al sur, a Bab al-Futuh, al norte. Está junto a Jan el-Jalili: se hace en el mismo paseo. El mapa te lleva al complejo de Qalawun, más o menos en el centro.']],
    ver: [['Las torres', 'Un armazón de palos de madera que puede llegar a 7 u 8 metros sobre la azotea. Parece frágil y por eso llama la atención.'], ['Los colores', 'Muchas tienen vallas de listones pintadas de colores vivos, como azul y rojo, con dibujos geométricos.'], ['La red y las jaulas', 'Dentro hay jaulas alrededor y escaleras de mano. Una red hace de techo contra los depredadores y las bandadas rivales.'], ['Las bandadas', 'Al caer la tarde las palomas salen juntas, dan vueltas sobre los tejados y vuelven antes de que oscurezca.'], ['El dueño', 'Busca a alguien en lo alto moviendo una bandera, a veces roja, o un palo largo. Así llama a las palomas para que vuelvan. También se oyen silbidos.']],
    his: [['Hace unos mil años', 'En la época de los fatimíes, que fundaron El Cairo y esta calle, ya se usaban palomas como mensajeras y como animales de compañía.'], ['El correo del sultán', 'El sultán Baybars, que gobernó de 1260 a 1277, hizo de El Cairo un gran centro de palomas mensajeras. Los mensajes solo los abría el sultán.'], ['1.900 palomas en la Ciudadela', 'Un escritor de aquella época contó que en los palomares de la Ciudadela solía haber unas 1.900. Es la misma Ciudadela que podéis visitar ese día.'], ['El final del correo', 'Este correo se fue perdiendo en el siglo XV, pero la afición siguió.'], ['Hoy', 'Sigue siendo una pasión de barrio. Los criadores reconocen a sus palomas por el plumaje y compiten por atraer a las de otras bandadas. También se crían para vender y para comer.']] }
];
window.GUIA = [
['¿Por dónde empiezo a leer?','Mira hacia dónde miran las personas y los animales: se lee yendo hacia sus caras. Si miran a la izquierda, lee de izquierda a derecha. Lo de arriba va antes que lo de abajo.'],
['Busca primero los óvalos','El óvalo con una línea en un extremo es un cartucho: dentro hay un nombre real. Es lo más fácil de identificar. Cada faraón suele tener dos.'],
['¿Cuál de los dos nombres es?','Junco y abeja delante: nombre de trono, el mejor para saber qué rey es. Pato y sol delante: nombre de nacimiento, que comparten varios reyes.'],
['El orden engaña','El sol de Ra y los nombres de dioses se escriben primero por respeto, aunque se lean después. Por eso el buscador no tiene en cuenta el orden.'],
['Tres tipos de signos','Unos son sonidos, otros son palabras enteras y otros solo aclaran el tema y no se leen. Casi nunca se escribían las vocales; la pronunciación actual es una convención.'],
['Quién es quién','El texto que hay justo delante de una figura suele ser su nombre. Suele mirar en la misma dirección que ella.'],
['Los números','Trazo = 1, traba en arco = 10, cuerda enrollada = 100, loto = 1.000, dedo = 10.000. Se suman todos.'],
['Hacer buenas fotos','De frente, sin flash y con luz lateral si puedes. Haz una foto general y otra de cerca. Respeta las normas de cada lugar y no toques las paredes.']
];
