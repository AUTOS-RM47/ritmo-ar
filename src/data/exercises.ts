import type { ExerciseDefinition } from '../types/domain';

export const EXERCISES: ExerciseDefinition[] = [
  // EMPUJE HORIZONTAL (PECHO)
  {
    id: 'press_banca_barra',
    name: 'Press de banca plano con barra',
    muscleGroup: 'Pectoral mayor, deltoides anterior y tríceps',
    movementPattern: 'empuje_horizontal',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_bench_press.jpg',
    animationType: 'bench',
    cues: [
      'Juntá y bajá las escápulas contra el banco formando un arco torácico cómodo.',
      'Bajá la barra controlada hasta tocar suavemente la línea media del pecho.',
      'Empujá firme manteniendo los pies bien apoyados en el piso.'
    ],
    commonMistakes: [
      'Abrir los codos a 90° generando estrés en el hombro (mantenelos a ~45-60°).',
      'Rebotar la barra en el esternón o despegar la cola del banco.'
    ],
    alternatives: ['press_banca_mancuernas', 'press_pecho_maquina', 'flexiones_brazos'],
    baseLoadFactor: 0.7
  },
  {
    id: 'press_banca_mancuernas',
    name: 'Press plano con mancuernas',
    muscleGroup: 'Pectoral mayor, deltoides anterior y tríceps',
    movementPattern: 'empuje_horizontal',
    equipmentList: ['gimnasio', 'mancuernas'],
    imageUrl: './exercises/ex_bench_press.jpg',
    animationType: 'bench',
    cues: [
      'Llevá las mancuernas con neutro o leve rotación (45°), bajando profundo hasta estirar el pectoral.',
      'Subí acercando las mancuernas sin chocarlas arriba.'
    ],
    commonMistakes: [
      'Acortar el recorrido por usar demasiado peso.',
      'Dejar caer los codos muy atrás sin control escapular.'
    ],
    alternatives: ['press_banca_barra', 'press_inclinado_mancuernas', 'flexiones_brazos'],
    baseLoadFactor: 0.45
  },
  {
    id: 'press_inclinado_mancuernas',
    name: 'Press inclinado con mancuernas (30°)',
    muscleGroup: 'Pectoral superior y deltoides anterior',
    movementPattern: 'empuje_horizontal',
    equipmentList: ['gimnasio', 'mancuernas'],
    imageUrl: './exercises/ex_bench_press.jpg',
    animationType: 'bench',
    cues: [
      'Regulá el banco a 30° (no más de 45° para no pasar todo al hombro).',
      'Descendé hasta la parte alta del pecho manteniendo antebrazos verticales.'
    ],
    commonMistakes: [
      'Poner el banco demasiado vertical.',
      'Despegar los hombros del respaldo al empujar.'
    ],
    alternatives: ['press_inclinado_barra', 'press_banca_mancuernas', 'flexiones_declinadas'],
    baseLoadFactor: 0.4
  },
  {
    id: 'press_inclinado_barra',
    name: 'Press inclinado en multipower / barra',
    muscleGroup: 'Pectoral superior y tríceps',
    movementPattern: 'empuje_horizontal',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_bench_press.jpg',
    animationType: 'bench',
    cues: [
      'Alineá la barra a la altura de las clavículas.',
      'Bajá en 2 segundos y empujá explosivo sin bloquear bruscamente los codos.'
    ],
    commonMistakes: [
      'Bajar la barra hacia el cuello o demasiado abajo hacia el abdomen.'
    ],
    alternatives: ['press_inclinado_mancuernas', 'press_banca_barra', 'fondos_paralelas'],
    baseLoadFactor: 0.6
  },
  {
    id: 'cruces_polea',
    name: 'Aperturas / Cruces en polea alta',
    muscleGroup: 'Pectoral (porción media e inferior)',
    movementPattern: 'empuje_horizontal',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_bench_press.jpg',
    animationType: 'bench',
    cues: [
      'Incliná levemente el torso adelante con un pie adelantado para estabilizar.',
      'Mantené una leve flexión fija de codos y juntá las manos delante del ombligo.'
    ],
    commonMistakes: [
      'Doblar y estirar los codos convirtiéndolo en un press.',
      'Balancear la cintura para mover la carga.'
    ],
    alternatives: ['aperturas_mancuernas', 'press_pecho_maquina', 'flexiones_brazos'],
    baseLoadFactor: 0.25
  },
  {
    id: 'aperturas_mancuernas',
    name: 'Aperturas planas con mancuernas',
    muscleGroup: 'Pectoral mayor',
    movementPattern: 'empuje_horizontal',
    equipmentList: ['gimnasio', 'mancuernas'],
    imageUrl: './exercises/ex_bench_press.jpg',
    animationType: 'bench',
    cues: [
      'Abrí los brazos en arco amplio sintiendo el estiramiento del pecho.',
      'Volvé abrazando un árbol imaginario sin perder la retracción escapular.'
    ],
    commonMistakes: [
      'Bajar por debajo de la línea de los hombros con cargas pesadas.'
    ],
    alternatives: ['cruces_polea', 'press_banca_mancuernas', 'flexiones_brazos'],
    baseLoadFactor: 0.25
  },
  {
    id: 'press_pecho_maquina',
    name: 'Press de pecho en máquina convergente',
    muscleGroup: 'Pectoral mayor y tríceps',
    movementPattern: 'empuje_horizontal',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_bench_press.jpg',
    animationType: 'bench',
    cues: [
      'Ajustá el asiento para que los agarres queden a la altura del pecho medio.',
      'Controlá el retorno sin que las placas choquen entre repeticiones.'
    ],
    commonMistakes: [
      'Adelantar los hombros al final del empuje.'
    ],
    alternatives: ['press_banca_barra', 'press_banca_mancuernas', 'cruces_polea'],
    baseLoadFactor: 0.65
  },
  {
    id: 'flexiones_brazos',
    name: 'Flexiones de brazos',
    muscleGroup: 'Pectoral, deltoides anterior y tríceps',
    movementPattern: 'empuje_horizontal',
    equipmentList: ['gimnasio', 'mancuernas', 'corporal'],
    imageUrl: './exercises/ex_core_plank.jpg',
    animationType: 'plank',
    cues: [
      'Mantené el cuerpo en tabla rígida activando abdomen y glúteos.',
      'Bajá hasta que el pecho roce el piso con codos a 45° del torso.'
    ],
    commonMistakes: [
      'Dejar caer la cadera o abrir demasiado los codos.'
    ],
    alternatives: ['flexiones_declinadas', 'fondos_paralelas', 'press_banca_mancuernas'],
    baseLoadFactor: 0
  },
  {
    id: 'flexiones_declinadas',
    name: 'Flexiones declinadas (pies elevados)',
    muscleGroup: 'Pectoral superior y hombros',
    movementPattern: 'empuje_horizontal',
    equipmentList: ['mancuernas', 'corporal'],
    imageUrl: './exercises/ex_core_plank.jpg',
    animationType: 'plank',
    cues: [
      'Apoyá los pies sobre un banco o silla firme y bajá el pecho hacia las manos.',
      'Controlá la bajada en 2 segundos.'
    ],
    commonMistakes: [
      'Quebrar la zona lumbar.'
    ],
    alternatives: ['flexiones_brazos', 'press_inclinado_mancuernas', 'flexiones_diamante'],
    baseLoadFactor: 0
  },
  {
    id: 'fondos_paralelas',
    name: 'Fondos en paralelas (dips)',
    muscleGroup: 'Pectoral inferior y tríceps',
    movementPattern: 'empuje_horizontal',
    equipmentList: ['gimnasio', 'corporal'],
    imageUrl: './exercises/ex_bench_press.jpg',
    animationType: 'bench',
    cues: [
      'Incliná levemente el torso adelante para enfatizar el pecho.',
      'Bajá hasta que el hombro quede apenas por debajo del codo.'
    ],
    commonMistakes: [
      'Encoger los hombros hacia las orejas.'
    ],
    alternatives: ['press_pecho_maquina', 'flexiones_brazos', 'fondos_bancos'],
    baseLoadFactor: 0
  },

  // TRACCION VERTICAL Y HORIZONTAL (ESPALDA)
  {
    id: 'jalon_pecho_prono',
    name: 'Jalón al pecho en polea (agarre prono ancho)',
    muscleGroup: 'Dorsal ancho, redondo mayor y bíceps',
    movementPattern: 'traccion_vertical',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_pull_row.jpg',
    animationType: 'pull',
    cues: [
      'Iniciá bajando los hombros (depresión escapular) antes de doblar los codos.',
      'Llevá la barra hacia la parte alta del pecho sacando pecho hacia arriba.'
    ],
    commonMistakes: [
      'Tirar demasiado el torso hacia atrás usando inercia lumbar.',
      'Bajar la barra detrás de la nuca.'
    ],
    alternatives: ['jalon_pecho_neutro', 'dominadas_pronas', 'remo_polea_baja'],
    baseLoadFactor: 0.6
  },
  {
    id: 'jalon_pecho_neutro',
    name: 'Jalón al pecho agarre neutro estrecho',
    muscleGroup: 'Dorsal ancho y romboides',
    movementPattern: 'traccion_vertical',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_pull_row.jpg',
    animationType: 'pull',
    cues: [
      'Usá el triángulo o barra paralela llevando los codos bien pegados al costado del cuerpo.',
      'Mantené 1 segundo de pausa abajo apretando los dorsales.'
    ],
    commonMistakes: [
      'Encorvar los hombros hacia adelante al final del tirón.'
    ],
    alternatives: ['jalon_pecho_prono', 'dominadas_supinas', 'remo_mancuerna'],
    baseLoadFactor: 0.62
  },
  {
    id: 'dominadas_pronas',
    name: 'Dominadas pronas (o asistidas)',
    muscleGroup: 'Dorsal ancho, trapecio medio y bíceps',
    movementPattern: 'traccion_vertical',
    equipmentList: ['gimnasio', 'corporal'],
    imageUrl: './exercises/ex_pull_row.jpg',
    animationType: 'pull',
    cues: [
      'Colgate con agarre un poco más ancho que los hombros.',
      'Subí llevando el pecho hacia la barra y bajá con extensión completa.'
    ],
    commonMistakes: [
      'Patear o balancearse (kipping) y cortar el recorrido a la mitad.'
    ],
    alternatives: ['dominadas_supinas', 'jalon_pecho_prono', 'remo_invertido'],
    baseLoadFactor: 0
  },
  {
    id: 'dominadas_supinas',
    name: 'Dominadas supinas (chin-ups)',
    muscleGroup: 'Dorsal ancho y bíceps braquial',
    movementPattern: 'traccion_vertical',
    equipmentList: ['gimnasio', 'corporal'],
    imageUrl: './exercises/ex_pull_row.jpg',
    animationType: 'pull',
    cues: [
      'Palmas mirando hacia vos al ancho de hombros.',
      'Tironeá con los codos hacia las costillas hasta pasar el mentón.'
    ],
    commonMistakes: [
      'Dejar los hombros adelantados arriba.'
    ],
    alternatives: ['dominadas_pronas', 'jalon_pecho_neutro', 'remo_invertido'],
    baseLoadFactor: 0
  },
  {
    id: 'remo_polea_baja',
    name: 'Remo sentado en polea baja (agarre V)',
    muscleGroup: 'Espalda media, dorsal ancho y romboides',
    movementPattern: 'traccion_horizontal',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_pull_row.jpg',
    animationType: 'pull',
    cues: [
      'Mantené la columna erguida y las rodillas semiflexionadas.',
      'Llevá el agarre hacia el ombligo juntando los omóplatos.'
    ],
    commonMistakes: [
      'Balancear la espalda hacia adelante y atrás en exceso.'
    ],
    alternatives: ['remo_barra', 'remo_mancuerna', 'remo_maquina_pecho_apoyado'],
    baseLoadFactor: 0.65
  },
  {
    id: 'remo_barra',
    name: 'Remo con barra inclinado (Pendlay / 45°)',
    muscleGroup: 'Espalda completa, dorsal y erectores espinales',
    movementPattern: 'traccion_horizontal',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_deadlift_hinge.jpg',
    animationType: 'hinge',
    cues: [
      'Bisagra de cadera firme con torso a ~45° y espalda completamente neutra.',
      'Tironeá la barra hacia la boca del estómago o ombligo.'
    ],
    commonMistakes: [
      'Redondear la espalda baja o pararse demasiado vertical.'
    ],
    alternatives: ['remo_polea_baja', 'remo_mancuerna', 'remo_maquina_pecho_apoyado'],
    baseLoadFactor: 0.65
  },
  {
    id: 'remo_mancuerna',
    name: 'Remo con mancuerna a un brazo (serrucho)',
    muscleGroup: 'Dorsal ancho y espalda media',
    movementPattern: 'traccion_horizontal',
    equipmentList: ['gimnasio', 'mancuernas'],
    imageUrl: './exercises/ex_pull_row.jpg',
    animationType: 'pull',
    cues: [
      'Apoyá mano y rodilla firme en el banco.',
      'Llevá la mancuerna en arco hacia la cadera (no hacia el hombro) para activar el dorsal.'
    ],
    commonMistakes: [
      'Rotar todo el tronco para subir el peso.'
    ],
    alternatives: ['remo_dos_mancuernas', 'remo_polea_baja', 'remo_invertido'],
    baseLoadFactor: 0.35
  },
  {
    id: 'remo_dos_mancuernas',
    name: 'Remo inclinado con dos mancuernas',
    muscleGroup: 'Dorsal ancho, romboides y trapecio medio',
    movementPattern: 'traccion_horizontal',
    equipmentList: ['gimnasio', 'mancuernas'],
    imageUrl: './exercises/ex_deadlift_hinge.jpg',
    animationType: 'hinge',
    cues: [
      'Incliná el torso desde la cadera manteniendo abdomen trabado.',
      'Subí ambas mancuernas hacia las caderas haciendo pausa arriba.'
    ],
    commonMistakes: [
      'Tirar con los trapecios superiores encogiendo el cuello.'
    ],
    alternatives: ['remo_mancuerna', 'remo_barra', 'remo_invertido'],
    baseLoadFactor: 0.25
  },
  {
    id: 'remo_maquina_pecho_apoyado',
    name: 'Remo en máquina con apoyo pectoral',
    muscleGroup: 'Espalda alta, romboides y dorsal',
    movementPattern: 'traccion_horizontal',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_pull_row.jpg',
    animationType: 'pull',
    cues: [
      'Apoyá bien el pecho en la almohadilla para eliminar el impulso.',
      'Extendé los brazos completos adelante y retraé escápulas al tirar.'
    ],
    commonMistakes: [
      'Despegar el pecho del apoyo.'
    ],
    alternatives: ['remo_polea_baja', 'remo_mancuerna', 'remo_barra'],
    baseLoadFactor: 0.6
  },
  {
    id: 'remo_invertido',
    name: 'Remo invertido en barra baja o mesa firme',
    muscleGroup: 'Espalda media, dorsal y bíceps',
    movementPattern: 'traccion_horizontal',
    equipmentList: ['gimnasio', 'corporal'],
    imageUrl: './exercises/ex_core_plank.jpg',
    animationType: 'pull',
    cues: [
      'Cuerpo recto colgando debajo de una barra fija o mesa robusta.',
      'Llevá el pecho hasta tocar la barra apretando los omóplatos.'
    ],
    commonMistakes: [
      'Dejar caer la cadera o mirar hacia los pies.'
    ],
    alternatives: ['superman_suelo', 'dominadas_pronas', 'remo_mancuerna'],
    baseLoadFactor: 0
  },
  {
    id: 'superman_suelo',
    name: 'Tracciones en suelo / Y-T-W escapular',
    muscleGroup: 'Espalda alta, trapecio medio y erectores',
    movementPattern: 'traccion_horizontal',
    equipmentList: ['corporal'],
    imageUrl: './exercises/ex_core_plank.jpg',
    animationType: 'plank',
    cues: [
      'Acostado boca abajo, despegá el pecho levemente y deslizá los codos hacia atrás apretando la espalda.',
      'Mantené 2 segundos de contracción máxima en cada repetición.'
    ],
    commonMistakes: [
      'Hiperextender el cuello mirando hacia adelante.'
    ],
    alternatives: ['remo_invertido', 'dominadas_pronas'],
    baseLoadFactor: 0
  },

  // PIERNAS: RODILLA DOMINANTE (CUADRICEPS)
  {
    id: 'sentadilla_libre',
    name: 'Sentadilla libre con barra',
    muscleGroup: 'Cuádriceps, glúteo mayor y core',
    movementPattern: 'rodilla_dominante',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_squat.jpg',
    animationType: 'squat',
    cues: [
      'Respirá profundo (maniobra de Valsalva) trabando el abdomen antes de bajar.',
      'Bajá rompiendo el paralelo mientras las rodillas siguen la línea de las puntas de los pies.'
    ],
    commonMistakes: [
      'Metida de rodillas hacia adentro (valgo) al subir.',
      'Levantar los talones del piso.'
    ],
    alternatives: ['prensa_45', 'sentadilla_multipower', 'sentadilla_goblet'],
    baseLoadFactor: 0.9
  },
  {
    id: 'prensa_45',
    name: 'Prensa de piernas a 45°',
    muscleGroup: 'Cuádriceps y glúteos',
    movementPattern: 'rodilla_dominante',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_squat.jpg',
    animationType: 'squat',
    cues: [
      'Apoyá toda la planta del pie al ancho de hombros.',
      'Bajá profundo sin que el sacro/cola se despegue del respaldo.'
    ],
    commonMistakes: [
      'Bloquear por completo las rodillas arriba.',
      'Despegar la espalda baja en el fondo del recorrido.'
    ],
    alternatives: ['sentadilla_libre', 'sentadilla_hack', 'camilla_cuadriceps'],
    baseLoadFactor: 1.5
  },
  {
    id: 'sentadilla_hack',
    name: 'Sentadilla Hack en máquina',
    muscleGroup: 'Cuádriceps (enfoque vasto medial)',
    movementPattern: 'rodilla_dominante',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_squat.jpg',
    animationType: 'squat',
    cues: [
      'Pies en la parte media-baja de la plataforma para mayor flexión de rodilla.',
      'Mantené la espalda y cabeza pegadas al respaldo todo el tiempo.'
    ],
    commonMistakes: [
      'Despegar los talones o apurar la bajada.'
    ],
    alternatives: ['prensa_45', 'sentadilla_libre', 'sentadilla_goblet'],
    baseLoadFactor: 1.0
  },
  {
    id: 'sentadilla_goblet',
    name: 'Sentadilla Goblet con mancuerna',
    muscleGroup: 'Cuádriceps, glúteos y abdomen',
    movementPattern: 'rodilla_dominante',
    equipmentList: ['gimnasio', 'mancuernas'],
    imageUrl: './exercises/ex_squat.jpg',
    animationType: 'squat',
    cues: [
      'Sostené la mancuerna pegada al pecho con codos apuntando abajo.',
      'Bajá vertical metiendo el torso cómodo entre las rodillas.'
    ],
    commonMistakes: [
      'Dejar caer los codos adelante y encorvar la espalda alta.'
    ],
    alternatives: ['estocadas_bulgaras', 'sentadilla_mancuernas', 'sentadilla_libre'],
    baseLoadFactor: 0.35
  },
  {
    id: 'sentadilla_mancuernas',
    name: 'Sentadilla con dos mancuernas a los lados',
    muscleGroup: 'Cuádriceps y glúteos',
    movementPattern: 'rodilla_dominante',
    equipmentList: ['mancuernas'],
    imageUrl: './exercises/ex_squat.jpg',
    animationType: 'squat',
    cues: [
      'Mancuernas al costado del cuerpo, pecho erguido.',
      'Bajá controlado hasta que los muslos queden paralelos al piso.'
    ],
    commonMistakes: [
      'Inclinar demasiado el pecho hacia adelante.'
    ],
    alternatives: ['sentadilla_goblet', 'estocadas_bulgaras', 'sentadilla_corporal'],
    baseLoadFactor: 0.4
  },
  {
    id: 'estocadas_bulgaras',
    name: 'Sentadilla búlgara con mancuernas',
    muscleGroup: 'Cuádriceps y glúteo mayor (unilateral)',
    movementPattern: 'rodilla_dominante',
    equipmentList: ['gimnasio', 'mancuernas', 'corporal'],
    imageUrl: './exercises/ex_squat.jpg',
    animationType: 'squat',
    cues: [
      'Apoyá el empeine trasero en un banco a la altura de la rodilla.',
      'Bajá en diagonal hacia atrás cargando el 85% del peso en la pierna delantera.'
    ],
    commonMistakes: [
      'Apoyar los pies en la misma línea (cuerda floja) perdiendo equilibrio.'
    ],
    alternatives: ['estocadas_caminando', 'sentadilla_goblet', 'prensa_45'],
    baseLoadFactor: 0.3
  },
  {
    id: 'estocadas_caminando',
    name: 'Estocadas alternadas (con o sin mancuernas)',
    muscleGroup: 'Cuádriceps y glúteos',
    movementPattern: 'rodilla_dominante',
    equipmentList: ['gimnasio', 'mancuernas', 'corporal'],
    imageUrl: './exercises/ex_squat.jpg',
    animationType: 'squat',
    cues: [
      'Paso largo controlado bajando la rodilla trasera cerca del suelo.',
      'Empujá firme con el talón delantero para avanzar o volver.'
    ],
    commonMistakes: [
      'Golpear la rodilla trasera contra el piso.'
    ],
    alternatives: ['estocadas_bulgaras', 'sentadilla_corporal'],
    baseLoadFactor: 0.25
  },
  {
    id: 'camilla_cuadriceps',
    name: 'Camilla de cuádriceps (extensión sentado)',
    muscleGroup: 'Cuádriceps (recto femoral y vastos)',
    movementPattern: 'rodilla_dominante',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_squat.jpg',
    animationType: 'squat',
    cues: [
      'Alineá el eje de la máquina con tus rodillas y agarrate firme de las manijas.',
      'Extendé por completo sosteniendo 1 segundo arriba y bajá en 2-3 segundos.'
    ],
    commonMistakes: [
      'Patear con impulso despegando la cola del asiento.'
    ],
    alternatives: ['sentadilla_hack', 'prensa_45', 'estocadas_bulgaras'],
    baseLoadFactor: 0.55
  },
  {
    id: 'sentadilla_corporal',
    name: 'Sentadilla tempo / con salto controlado',
    muscleGroup: 'Cuádriceps y glúteos',
    movementPattern: 'rodilla_dominante',
    equipmentList: ['corporal'],
    imageUrl: './exercises/ex_squat.jpg',
    animationType: 'squat',
    cues: [
      'Bajá lento en 3 segundos, hacé 1 segundo de pausa abajo y subí explosivo.',
      'Mantené toda la planta apoyada.'
    ],
    commonMistakes: [
      'Apurar el descenso perdiendo tensión muscular.'
    ],
    alternatives: ['estocadas_bulgaras', 'estocadas_caminando'],
    baseLoadFactor: 0
  },

  // BISAGRA DE CADERA (ISQUIOS Y GLUTEOS)
  {
    id: 'peso_muerto_rumano',
    name: 'Peso muerto rumano con barra',
    muscleGroup: 'Isquiotibiales, glúteos y erectores espinales',
    movementPattern: 'bisagra_cadera',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_deadlift_hinge.jpg',
    animationType: 'hinge',
    cues: [
      'Rodillas apenas destrabadas (15° fijas) durante todo el movimiento.',
      'Empujá la cola hacia la pared de atrás bajando la barra pegada a los muslos hasta debajo de las rodillas.'
    ],
    commonMistakes: [
      'Convertirlo en una sentadilla doblando mucho las rodillas.',
      'Alejar la barra de las piernas o redondear la lumbar.'
    ],
    alternatives: ['peso_muerto_rumano_mancuernas', 'hip_thrust_barra', 'camilla_isquios'],
    baseLoadFactor: 0.9
  },
  {
    id: 'peso_muerto_rumano_mancuernas',
    name: 'Peso muerto rumano con mancuernas',
    muscleGroup: 'Isquiotibiales y glúteo mayor',
    movementPattern: 'bisagra_cadera',
    equipmentList: ['gimnasio', 'mancuernas'],
    imageUrl: './exercises/ex_deadlift_hinge.jpg',
    animationType: 'hinge',
    cues: [
      'Mantené los dorsales activos llevando los hombros atrás y abajo.',
      'Bajá hasta sentir tensión máxima en isquios sin perder la curvatura lumbar.'
    ],
    commonMistakes: [
      'Bajar demasiado buscando tocar el piso con las mancuernas doblando la espalda.'
    ],
    alternatives: ['peso_muerto_rumano', 'puente_gluteos_mancuerna', 'camilla_isquios'],
    baseLoadFactor: 0.5
  },
  {
    id: 'hip_thrust_barra',
    name: 'Hip thrust con barra',
    muscleGroup: 'Glúteo mayor e isquiotibiales',
    movementPattern: 'bisagra_cadera',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_deadlift_hinge.jpg',
    animationType: 'hinge',
    cues: [
      'Apoyá la parte inferior de los omóplatos sobre un banco firme y usá almohadilla en la barra.',
      'Empujá desde los talones mirando hacia adelante (mentón al pecho) y apretá glúteos 1s arriba.'
    ],
    commonMistakes: [
      'Hiperextender la zona lumbar mirando el techo arriba.'
    ],
    alternatives: ['puente_gluteos_mancuerna', 'peso_muerto_rumano', 'puente_unilateral'],
    baseLoadFactor: 1.0
  },
  {
    id: 'camilla_isquios',
    name: 'Camilla de isquios (curl femoral acostado/sentado)',
    muscleGroup: 'Isquiotibiales',
    movementPattern: 'bisagra_cadera',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_deadlift_hinge.jpg',
    animationType: 'hinge',
    cues: [
      'Mantené la cadera pegada al banco al flexionar las rodillas.',
      'Controlá la bajada en 3 segundos para maximizar el estímulo.'
    ],
    commonMistakes: [
      'Despegar la cadera del banco cuando cuesta el final de la serie.'
    ],
    alternatives: ['peso_muerto_rumano', 'peso_muerto_rumano_mancuernas', 'puente_unilateral'],
    baseLoadFactor: 0.5
  },
  {
    id: 'puente_gluteos_mancuerna',
    name: 'Puente de glúteos con mancuerna',
    muscleGroup: 'Glúteo mayor e isquios',
    movementPattern: 'bisagra_cadera',
    equipmentList: ['mancuernas', 'corporal'],
    imageUrl: './exercises/ex_core_plank.jpg',
    animationType: 'hinge',
    cues: [
      'Acostado boca arriba con rodillas a 90°, apoyá la mancuerna en la cadera.',
      'Subí apretando glúteos sin arquear la cintura.'
    ],
    commonMistakes: [
      'Alejar demasiado los pies sintiendo todo en los isquios o lumbares.'
    ],
    alternatives: ['puente_unilateral', 'peso_muerto_rumano_mancuernas'],
    baseLoadFactor: 0.45
  },
  {
    id: 'puente_unilateral',
    name: 'Puente de glúteos a una pierna / Deslizamiento femoral',
    muscleGroup: 'Glúteos e isquiotibiales',
    movementPattern: 'bisagra_cadera',
    equipmentList: ['corporal', 'mancuernas'],
    imageUrl: './exercises/ex_core_plank.jpg',
    animationType: 'hinge',
    cues: [
      'Extendé una pierna al frente y empujá con el talón de la pierna de apoyo.',
      'Mantené ambas caderas niveladas.'
    ],
    commonMistakes: [
      'Rotar la pelvis hacia el lado de la pierna en el aire.'
    ],
    alternatives: ['puente_gluteos_mancuerna', 'peso_muerto_rumano_mancuernas'],
    baseLoadFactor: 0
  },

  // EMPUJE VERTICAL Y HOMBROS
  {
    id: 'press_militar_mancuernas',
    name: 'Press militar sentado con mancuernas',
    muscleGroup: 'Deltoides anterior y lateral, tríceps',
    movementPattern: 'empuje_vertical',
    equipmentList: ['gimnasio', 'mancuernas'],
    imageUrl: './exercises/ex_shoulder_press.jpg',
    animationType: 'press',
    cues: [
      'Colocá el respaldo casi vertical (80-85°) y llevá los codos apenas adelantados (~30°).',
      'Empujá vertical sin chocar las mancuernas arriba y bajá hasta la altura de las orejas.'
    ],
    commonMistakes: [
      'Arquear excesivamente la espalda baja separándola del respaldo.'
    ],
    alternatives: ['press_militar_barra', 'vuelos_laterales_mancuernas', 'flexiones_pica'],
    baseLoadFactor: 0.35
  },
  {
    id: 'press_militar_barra',
    name: 'Press militar de pie con barra',
    muscleGroup: 'Deltoides completo, tríceps y core',
    movementPattern: 'empuje_vertical',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_shoulder_press.jpg',
    animationType: 'press',
    cues: [
      'Apretá glúteos y abdomen para proteger la columna lumbar.',
      'Pasá la cabeza levemente hacia adelante apenas la barra supera la frente.'
    ],
    commonMistakes: [
      'Impulsar con las rodillas convirtiéndolo en push press.'
    ],
    alternatives: ['press_militar_mancuernas', 'vuelos_laterales_polea', 'flexiones_pica'],
    baseLoadFactor: 0.45
  },
  {
    id: 'vuelos_laterales_mancuernas',
    name: 'Vuelos laterales con mancuernas',
    muscleGroup: 'Deltoides lateral (medio)',
    movementPattern: 'empuje_vertical',
    equipmentList: ['gimnasio', 'mancuernas'],
    imageUrl: './exercises/ex_shoulder_press.jpg',
    animationType: 'press',
    cues: [
      'Incliná levemente el torso 10° hacia adelante y elevá guiando desde los codos.',
      'Subí hasta la línea de los hombros sin encoger el trapecio.'
    ],
    commonMistakes: [
      'Usar demasiado peso y balancear el cuerpo.'
    ],
    alternatives: ['vuelos_laterales_polea', 'face_pull', 'press_militar_mancuernas'],
    baseLoadFactor: 0.14
  },
  {
    id: 'vuelos_laterales_polea',
    name: 'Vuelos laterales en polea baja',
    muscleGroup: 'Deltoides lateral (tensión constante)',
    movementPattern: 'empuje_vertical',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_shoulder_press.jpg',
    animationType: 'press',
    cues: [
      'Colocá la polea a la altura de la muñeca o muslo para tensión óptima.',
      'Elevá en plano escapular (~30° adelante) con codo casi extendido.'
    ],
    commonMistakes: [
      'Tirar hacia atrás en lugar de hacia el costado.'
    ],
    alternatives: ['vuelos_laterales_mancuernas', 'press_militar_mancuernas'],
    baseLoadFactor: 0.12
  },
  {
    id: 'face_pull',
    name: 'Face pull en polea con soga',
    muscleGroup: 'Deltoides posterior, manguito rotador y trapecio',
    movementPattern: 'traccion_horizontal',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_pull_row.jpg',
    animationType: 'pull',
    cues: [
      'Polea a la altura de la frente, agarrá la soga con pulgares hacia atrás.',
      'Llevá las manos hacia las orejas abriendo la soga y rotando externamente.'
    ],
    commonMistakes: [
      'Dejar que el peso te tire hacia adelante o tirar hacia el pecho.'
    ],
    alternatives: ['pajaros_mancuernas', 'remo_maquina_pecho_apoyado'],
    baseLoadFactor: 0.25
  },
  {
    id: 'pajaros_mancuernas',
    name: 'Pájaros inclinados con mancuernas (deltoides posterior)',
    muscleGroup: 'Deltoides posterior y espalda alta',
    movementPattern: 'traccion_horizontal',
    equipmentList: ['gimnasio', 'mancuernas'],
    imageUrl: './exercises/ex_shoulder_press.jpg',
    animationType: 'press',
    cues: [
      'Torso casi paralelo al piso o pecho apoyado en banco inclinado.',
      'Elevá los brazos hacia los costados sin juntar demasiado los omóplatos.'
    ],
    commonMistakes: [
      'Subir el torso en cada repetición.'
    ],
    alternatives: ['face_pull', 'vuelos_laterales_mancuernas'],
    baseLoadFactor: 0.12
  },
  {
    id: 'flexiones_pica',
    name: 'Flexiones en pica (pike push-ups)',
    muscleGroup: 'Deltoides anterior, medio y tríceps',
    movementPattern: 'empuje_vertical',
    equipmentList: ['corporal'],
    imageUrl: './exercises/ex_core_plank.jpg',
    animationType: 'plank',
    cues: [
      'Formá una "V" invertida subiendo bien la cadera.',
      'Bajá la coronilla hacia adelante entre las manos formando un trípode.'
    ],
    commonMistakes: [
      'Bajar en línea recta hacia las manos como una flexión común.'
    ],
    alternatives: ['flexiones_brazos', 'press_militar_mancuernas'],
    baseLoadFactor: 0
  },

  // AISLAMIENTO DE BRAZOS (BICEPS Y TRICEPS)
  {
    id: 'curl_biceps_barra_w',
    name: 'Curl de bíceps con barra W',
    muscleGroup: 'Bíceps braquial',
    movementPattern: 'aislamiento_brazo',
    equipmentList: ['gimnasio'],
    imageUrl: './exercises/ex_arm_isolation.jpg',
    animationType: 'curl',
    cues: [
      'Codos pegados a los costados del torso durante toda la serie.',
      'Subí apretando el bíceps y bajá en 2-3 segundos estirando por completo.'
    ],
    commonMistakes: [
      'Balancear la espalda para impulsar los últimos grados.'
    ],
    alternatives: ['curl_alternado_mancuernas', 'curl_polea_baja', 'curl_martillo'],
    baseLoadFactor: 0.35
  },
  {
    id: 'curl_alternado_mancuernas',
    name: 'Curl alternado con mancuernas (supinación)',
    muscleGroup: 'Bíceps braquial',
    movementPattern: 'aislamiento_brazo',
    equipmentList: ['gimnasio', 'mancuernas'],
    imageUrl: '/exercises/ex_arm_isolation.jpg',
    animationType: 'curl',
    cues: [
      'Empezá con agarre neutro y rotá la palma hacia arriba mientras subís.',
      'Mantené el hombro fijo sin adelantarlo.'
    ],
    commonMistakes: [
      'Mover el codo hacia adelante al subir.'
    ],
    alternatives: ['curl_martillo', 'curl_biceps_barra_w', 'curl_polea_baja'],
    baseLoadFactor: 0.18
  },
  {
    id: 'curl_martillo',
    name: 'Curl martillo con mancuernas',
    muscleGroup: 'Braquial, bíceps y braquiorradial',
    movementPattern: 'aislamiento_brazo',
    equipmentList: ['gimnasio', 'mancuernas'],
    imageUrl: '/exercises/ex_arm_isolation.jpg',
    animationType: 'curl',
    cues: [
      'Mantené las palmas enfrentadas (agarre neutro) durante todo el recorrido.',
      'Controlá el descenso evitando balanceos.'
    ],
    commonMistakes: [
      'Girar las muñecas al subir.'
    ],
    alternatives: ['curl_alternado_mancuernas', 'curl_polea_baja'],
    baseLoadFactor: 0.2
  },
  {
    id: 'curl_polea_baja',
    name: 'Curl de bíceps en polea baja',
    muscleGroup: 'Bíceps braquial',
    movementPattern: 'aislamiento_brazo',
    equipmentList: ['gimnasio'],
    imageUrl: '/exercises/ex_arm_isolation.jpg',
    animationType: 'curl',
    cues: [
      'Da un pequeño paso atrás para que el cable tenga tensión desde abajo.',
      'Subí sin despegar los codos del cuerpo.'
    ],
    commonMistakes: [
      'Acortar el rango de movimiento.'
    ],
    alternatives: ['curl_biceps_barra_w', 'curl_alternado_mancuernas'],
    baseLoadFactor: 0.3
  },
  {
    id: 'triceps_polea_soga',
    name: 'Extensiones de tríceps en polea con soga',
    muscleGroup: 'Tríceps braquial (cabeza lateral y medial)',
    movementPattern: 'aislamiento_brazo',
    equipmentList: ['gimnasio'],
    imageUrl: '/exercises/ex_arm_isolation.jpg',
    animationType: 'curl',
    cues: [
      'Pegá los codos al torso y abrí la soga abajo extendiendo por completo.',
      'Subí controladamente solo flexionando el antebrazo.'
    ],
    commonMistakes: [
      'Mover los hombros hacia adelante y atrás.'
    ],
    alternatives: ['press_frances_barra', 'extension_triceps_mancuerna', 'fondos_bancos'],
    baseLoadFactor: 0.3
  },
  {
    id: 'press_frances_barra',
    name: 'Press francés con barra W (rompecráneos)',
    muscleGroup: 'Tríceps (énfasis cabeza larga)',
    movementPattern: 'aislamiento_brazo',
    equipmentList: ['gimnasio'],
    imageUrl: '/exercises/ex_bench_press.jpg',
    animationType: 'bench',
    cues: [
      'Acostado en banco plano, incliná levemente los brazos hacia atrás (~15°).',
      'Flexioná los codos llevando la barra detrás de la cabeza y extendé firme.'
    ],
    commonMistakes: [
      'Abrir los codos hacia los costados.'
    ],
    alternatives: ['triceps_polea_soga', 'extension_triceps_mancuerna'],
    baseLoadFactor: 0.32
  },
  {
    id: 'extension_triceps_mancuerna',
    name: 'Extensión de tríceps sobre la cabeza con mancuerna',
    muscleGroup: 'Tríceps (cabeza larga)',
    movementPattern: 'aislamiento_brazo',
    equipmentList: ['gimnasio', 'mancuernas'],
    imageUrl: '/exercises/ex_shoulder_press.jpg',
    animationType: 'press',
    cues: [
      'Sostené la mancuerna con ambas manos detrás de la nuca.',
      'Mantené los codos apuntando arriba mientras extendés.'
    ],
    commonMistakes: [
      'Arquear la zona lumbar.'
    ],
    alternatives: ['triceps_polea_soga', 'fondos_bancos', 'flexiones_diamante'],
    baseLoadFactor: 0.25
  },
  {
    id: 'fondos_bancos',
    name: 'Fondos entre bancos / en silla',
    muscleGroup: 'Tríceps y deltoides anterior',
    movementPattern: 'aislamiento_brazo',
    equipmentList: ['mancuernas', 'corporal'],
    imageUrl: '/exercises/ex_core_plank.jpg',
    animationType: 'plank',
    cues: [
      'Manos apoyadas en el borde de un banco firme, espalda bien pegada al banco.',
      'Bajá hasta flexionar codos a 90° sin hundir los hombros.'
    ],
    commonMistakes: [
      'Alejar la cola del banco forzando el hombro.'
    ],
    alternatives: ['flexiones_diamante', 'extension_triceps_mancuerna'],
    baseLoadFactor: 0
  },
  {
    id: 'flexiones_diamante',
    name: 'Flexiones diamante (manos juntas)',
    muscleGroup: 'Tríceps y pectoral interno',
    movementPattern: 'aislamiento_brazo',
    equipmentList: ['corporal', 'mancuernas'],
    imageUrl: '/exercises/ex_core_plank.jpg',
    animationType: 'plank',
    cues: [
      'Formá un triángulo con pulgares e índices debajo del pecho.',
      'Mantené los codos pegados al cuerpo al bajar.'
    ],
    commonMistakes: [
      'Dejar caer la cadera.'
    ],
    alternatives: ['fondos_bancos', 'flexiones_brazos'],
    baseLoadFactor: 0
  },

  // CORE Y PANTORRILLAS
  {
    id: 'plancha_abdominal',
    name: 'Plancha abdominal isométrica',
    muscleGroup: 'Core (transverso, recto abdominal y oblicuos)',
    movementPattern: 'core',
    equipmentList: ['gimnasio', 'mancuernas', 'corporal'],
    imageUrl: '/exercises/ex_core_plank.jpg',
    animationType: 'plank',
    cues: [
      'Retroversión pélvica suave (meté la cola) y apretá abdomen como si fueras a recibir un golpe.',
      'Mantené una línea recta de nuca a talones.'
    ],
    commonMistakes: [
      'Quebrar la cintura dejando caer la panza o levantar mucho la cola.'
    ],
    alternatives: ['crunch_polea_alta', 'elevaciones_piernas'],
    baseLoadFactor: 0
  },
  {
    id: 'crunch_polea_alta',
    name: 'Crunch abdominal en polea alta con soga',
    muscleGroup: 'Recto abdominal',
    movementPattern: 'core',
    equipmentList: ['gimnasio'],
    imageUrl: '/exercises/ex_core_plank.jpg',
    animationType: 'plank',
    cues: [
      'Arrodillado frente a la polea, soga detrás de la nuca/orejas.',
      'Flexioná la columna llevando las costillas hacia la pelvis (no bajes solo desde la cadera).'
    ],
    commonMistakes: [
      'Sentarse sobre los talones usando las caderas en vez de enrollar el abdomen.'
    ],
    alternatives: ['plancha_abdominal', 'elevaciones_piernas'],
    baseLoadFactor: 0.4
  },
  {
    id: 'elevaciones_piernas',
    name: 'Elevaciones de piernas acostado / colgado',
    muscleGroup: 'Abdomen inferior y flexores de cadera',
    movementPattern: 'core',
    equipmentList: ['gimnasio', 'mancuernas', 'corporal'],
    imageUrl: '/exercises/ex_core_plank.jpg',
    animationType: 'plank',
    cues: [
      'Pegá la zona lumbar contra el suelo o colchoneta.',
      'Subí despegando levemente el sacro y bajá lento sin tocar el piso.'
    ],
    commonMistakes: [
      'Arquear la espalda baja al bajar las piernas.'
    ],
    alternatives: ['plancha_abdominal', 'crunch_polea_alta'],
    baseLoadFactor: 0
  },
  {
    id: 'gemelos_parado',
    name: 'Elevación de talones (gemelos) en escalón o máquina',
    muscleGroup: 'Gemelos (gastrocnemio y sóleo)',
    movementPattern: 'rodilla_dominante',
    equipmentList: ['gimnasio', 'mancuernas', 'corporal'],
    imageUrl: '/exercises/ex_squat.jpg',
    animationType: 'squat',
    cues: [
      'Bajá el talón por debajo de la línea del escalón haciendo 1-2 segundos de pausa abajo.',
      'Subí hasta la máxima extensión sin rebotar.'
    ],
    commonMistakes: [
      'Hacer repeticiones rápidas rebotando sobre el tendón de Aquiles.'
    ],
    alternatives: ['sentadilla_goblet', 'prensa_45'],
    baseLoadFactor: 0.6
  }
];

export const EXERCISE_MAP: Record<string, ExerciseDefinition> = Object.fromEntries(
  EXERCISES.map((ex) => [ex.id, ex])
);

export function getExerciseById(id: string): ExerciseDefinition {
  return EXERCISE_MAP[id] || EXERCISES[0];
}
