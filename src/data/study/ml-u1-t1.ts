import type { StudyTopic } from "@/types/study";

export const ML_U1_T1: StudyTopic = {
  id: "ml-u1-t1",
  courseId: "ml",
  unitNumber: 1,
  unitTitle: "Unidad 1 · Introducción al machine learning",
  topicNumber: 1,
  title: "Fundamentos de machine learning",
  subtitle:
    "Qué es Machine Learning, su relación con la Inteligencia Artificial y el Deep Learning, hitos históricos, impulsores actuales y contraste con la programación tradicional.",
  sourcePdf: "VAL_PGIA02_UA1_T01.pdf",
  canvasUrl:
    "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568037",
  estimatedMinutes: 8,
  overview:
    "El Machine Learning (ML · aprendizaje automático) es una rama de la Inteligencia Artificial (IA) basada en estadística matemática que permite a los ordenadores detectar patrones en datos históricos y generar predicciones sin programar reglas explícitas. Su verdadera innovación está en invertir el paradigma clásico: en lugar de escribir reglas fijas a mano, entregamos datos y resultados del pasado para que el sistema extraiga estadísticamente las reglas.",
  sections: [
    {
      id: "que-es-ml",
      number: "1",
      title: "¿Qué es Machine Learning y cómo encaja en la IA?",
      intuition:
        "En 1952 Arthur Samuel creó un programa de damas que al principio movía fichas al azar y guardaba el histórico de partidas ganadas y perdidas. Cuando reunió suficientes partidas, pasó a elegir el movimiento que más veces había conducido a la victoria desde esa misma posición del tablero: no razonaba como un humano, sino que decidía con estadística sobre datos históricos.",
      diagramId: "ai-ml-dl-nesting",
      diagramPlacement: "after-concepts",
      keyConcepts: [
        {
          term: "Definición clásica (Arthur Samuel, 1952)",
          detail:
            "Técnica para hacer que los ordenadores «aprendan» a partir de datos sin tener que programarlos de forma explícita con reglas fijas.",
        },
        {
          term: "Ejemplo clínico: diagnóstico de diabetes",
          detail:
            "En una tabla histórica, cada fila es un paciente (instancia), cada columna recoge mediciones (embarazos, glucosa en plasma, presión arterial, edad) y la última columna indica si tenía diabetes o no. Al llegar un paciente nuevo, el modelo busca a qué patrón histórico se parece para diagnosticar.",
        },
        {
          term: "Relación entre IA, Machine Learning y Deep Learning",
          fullWidth: true,
          bullets: [
            {
              label: "Inteligencia Artificial (IA)",
              text: "Disciplina general más amplia (incluye tanto sistemas de reglas lógicas como técnicas basadas en datos).",
            },
            {
              label: "Machine Learning (ML)",
              text: "Rama de la IA fundamentada en estadística matemática que engloba múltiples algoritmos (árboles de decisión, regresión logística, redes neuronales, etc.).",
            },
            {
              label: "Deep Learning (aprendizaje profundo)",
              text: "Subrama del ML basada en redes neuronales profundas, especialmente potente en visión artificial y procesamiento del lenguaje humano.",
            },
          ],
        },
      ],
      examTraps: [
        {
          title: "Deep Learning NO es sinónimo de todo el Machine Learning",
          point:
            "Deep Learning es solo una técnica dentro del Machine Learning (basada en redes neuronales); existen muchos otros algoritmos clásicos de ML como árboles de decisión o regresión logística.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Definición de Arthur Samuel (1952)",
          description:
            "Lograr que los ordenadores mejoren su comportamiento a partir de históricos sin programarles reglas explícitas, demostrada con un programa de damas.",
        },
        {
          term: "Histórico de datos",
          description:
            "Registro acumulado de observaciones pasadas y sus resultados (p. ej. partidas previas o historiales médicos) sobre el que se buscan patrones.",
        },
        {
          term: "Inteligencia Artificial (IA)",
          description:
            "Campo general que abarca tanto métodos simbólicos como el aprendizaje basado en datos y la computación avanzada.",
        },
        {
          term: "Machine Learning (ML)",
          description:
            "Rama basada en estadística matemática que incluye árboles de decisión, regresión logística y redes neuronales para detectar patrones.",
        },
        {
          term: "Deep Learning",
          description:
            "Técnica especializada en redes neuronales profundas muy eficaz en visión artificial, reconocimiento del habla y lenguaje humano.",
        },
      ],
    },
    {
      id: "evolucion-historica",
      number: "2",
      title: "¿De dónde venimos? Hitos históricos (1952–2016)",
      intuition:
        "El Machine Learning no es una moda nacida hace cinco años: sus cimientos se remontan a mediados del siglo XX. Desde el programa de damas de Arthur Samuel hasta que DeepMind derrotó al campeón mundial de Go Lee Sedol pasaron 64 años de evolución progresiva.",
      keyConcepts: [
        {
          term: "Línea temporal de hitos clave del curso",
          fullWidth: true,
          bullets: [
            {
              label: "1952 · Arthur Samuel (damas)",
              text: "Crea el primer programa que juega a las damas apoyándose en estadísticas de partidas anteriores en lugar de reglas fijas.",
            },
            {
              label: "1956 · Conferencias de Dartmouth (EE. UU.)",
              text: "Se acuña por primera vez el término «inteligencia artificial» para un campo matemático apoyado en computación.",
            },
            {
              label: "1980 · Primera conferencia de Machine Learning",
              text: "Se consolida el ML como rama propia de la IA con eventos dedicados exclusivamente a la disciplina.",
            },
            {
              label: "1986 · Rina Dechter (término Deep Learning)",
              text: "La profesora de la Universidad de California acuña por primera vez el término «deep learning» como nueva rama del ML.",
            },
            {
              label: "2009 · Primer taller de Deep Learning en reconocimiento del habla",
              text: "Marca el despegue práctico de las redes neuronales profundas en voz, visión artificial y lenguaje.",
            },
            {
              label: "2016 · DeepMind (AlphaGo) vence a Lee Sedol",
              text: "Tras 64 años desde Samuel, un sistema de ML derrota a uno de los mejores jugadores del mundo de Go.",
            },
          ],
        },
      ],
      examTraps: [
        {
          title: "No confundir quién acuñó IA (1956) con Deep Learning (1986)",
          point:
            "El término «inteligencia artificial» nació en las Conferencias de Dartmouth (1956), mientras que el término «deep learning» lo acuñó Rina Dechter en 1986.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Arthur Samuel · 1952",
          description:
            "Pionero que construyó el primer programa de damas capaz de elegir jugadas según la proporción histórica de victorias.",
        },
        {
          term: "Conferencias de Dartmouth · 1956",
          description:
            "Encuentro en Estados Unidos donde se acuñó oficialmente el término «inteligencia artificial».",
        },
        {
          term: "Primera conferencia de ML · 1980",
          description:
            "Año en que la disciplina celebró sus primeros eventos exclusivos como rama diferenciada dentro de la IA.",
        },
        {
          term: "Rina Dechter · 1986",
          description:
            "Profesora de la Universidad de California que acuñó por primera vez el término «deep learning».",
        },
        {
          term: "DeepMind vs. Lee Sedol · 2016",
          description:
            "Hito 64 años después de los inicios en el que un sistema venció a un campeón mundial de Go.",
        },
      ],
    },
    {
      id: "por-que-ahora",
      number: "3",
      title: "¿Por qué ahora? Los cuatro impulsores del auge actual",
      intuition:
        "Si las bases matemáticas existen desde los años 50, ¿por qué el Machine Learning explotó en las empresas recién en las últimas décadas? Porque tuvieron que coincidir cuatro factores a la vez: algoritmos maduros, cómputo barato, datos masivos y software accesible.",
      keyConcepts: [
        {
          term: "Los cuatro motivos que explican el auge actual del ML",
          fullWidth: true,
          bullets: [
            {
              label: "1. Madurez de las técnicas de ML",
              text: "Décadas de creación y perfeccionamiento de algoritmos matemáticos que antes no podían desplegarse por falta de potencia de cálculo.",
            },
            {
              label: "2. Alta capacidad de procesamiento y bajo coste",
              text: "La potencia de cálculo creció drásticamente mientras tamaño y precio bajaron (un teléfono actual supera al hardware del programa Apolo).",
            },
            {
              label: "3. Gran cantidad de datos (materia prima)",
              text: "Móviles, webs, clics, compras, búsquedas y sensores generan volúmenes masivos de datos impensables el siglo pasado.",
            },
            {
              label: "4. Nuevas herramientas software y nube",
              text: "Lo que antes solo dominaban gigantes como Google o Baidu ahora está al alcance de empresas de cualquier tamaño (almacenamiento cloud, visualización y librerías de ML).",
            },
          ],
        },
      ],
      examTraps: [
        {
          title: "Los algoritmos existían antes, pero faltaba el ecosistema",
          point:
            "El boom reciente no se debe únicamente a inventar algoritmos nuevos desde cero: muchos nacieron hace décadas y necesitaban datos masivos, cómputo barato y herramientas accesibles para escalar.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Madurez algorítmica",
          description:
            "Décadas de evolución matemática desde 1950 que generaron modelos sólidos listos para escalar al llegar hardware potente.",
        },
        {
          term: "Capacidad de procesamiento a bajo coste",
          description:
            "Caída simultánea de tamaño y precio junto al salto en velocidad de cálculo que hace viable analizar millones de registros.",
        },
        {
          term: "Abundancia de datos",
          description:
            "Disponibilidad masiva de la materia prima proveniente de apps móviles, clics, compras y sensores cotidianos.",
        },
        {
          term: "Democratización con nuevas herramientas",
          description:
            "Software y servicios en la nube que ponen el análisis masivo al alcance de pymes y no solo de grandes tecnológicas.",
        },
      ],
    },
    {
      id: "como-aprenden",
      number: "4",
      title: "¿Cómo «aprenden» los ordenadores? Patrones y similitudes",
      intuition:
        "Decir que un ordenador «aprende» es una metáfora útil, pero engañosa si la tomamos literalmente. Los humanos aprendemos razonando con experiencia y emociones; un sistema de ML realiza millones de operaciones estadísticas para agrupar datos históricos y medir a qué patrón se parece una nueva instancia.",
      keyConcepts: [
        {
          term: "¿La IA piensa o razona?",
          detail:
            "No. El Machine Learning ni piensa, ni razona, ni siente emociones ni posee cualidades humanas: es estadística matemática avanzada ejecutada a gran velocidad y en paralelo.",
        },
        {
          term: "El ML como «juego de similitudes»",
          detail:
            "Todo el proceso busca descubrir cientos o miles de patrones estadísticos en el histórico y calcular a qué grupo o patrón conocido se parece más un caso nuevo para emitir una predicción.",
        },
        {
          term: "Dos ejemplos del curso paso a paso",
          fullWidth: true,
          bullets: [
            {
              label: "Recomendación de películas (Netflix / iQIYI)",
              text: "1) Agrupa estadísticamente clientes por historial, gustos, edad y dispositivo → 2) Identifica a qué grupo te pareces → 3) Recomienda una película popular en ese grupo que aún no has visto.",
            },
            {
              label: "Predicción de baja bancaria (cancelación de tarjeta)",
              text: "1) Analiza clientes que cancelaron y clientes que siguen (ingresos, gasto mensual, créditos, antigüedad) → 2) Compara tu comportamiento con el patrón de quienes cancelaron → 3) Predice el riesgo de cancelación futura.",
            },
          ],
        },
      ],
      examTraps: [
        {
          title: "Predecir ≠ adivinar el futuro mediante razonamiento",
          point:
            "Cuando un modelo «predice» si un cliente cancelará su tarjeta el mes que viene, simplemente mide la similitud estadística entre su comportamiento actual y el patrón histórico de clientes que ya cancelaron.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Naturaleza estadística del aprendizaje",
          description:
            "Las máquinas no piensan ni razonan ni tienen emociones: ejecutan cálculos matemáticos masivos en paralelo sobre datos.",
        },
        {
          term: "Patrón estadístico",
          description:
            "Regularidad oculta que aflora al analizar grandes volúmenes de observaciones pasadas y permite caracterizar grupos.",
        },
        {
          term: "Juego de similitudes",
          description:
            "Principio por el cual predecir consiste en calcular a qué grupo o perfil histórico se parece más una nueva instancia.",
        },
        {
          term: "Predicción en Machine Learning",
          description:
            "Estimación de un resultado futuro o desconocido (como una cancelación o recomendación) asignando el caso nuevo al patrón más cercano.",
        },
      ],
    },
    {
      id: "paradigma-ml",
      number: "5",
      title: "Programación tradicional vs. paradigma de Machine Learning",
      intuition:
        "En la programación clásica el humano escribe las reglas y el ordenador calcula la salida. En el paradigma de Machine Learning invertimos los roles: entregamos datos y salidas históricas para que el ordenador descubra estadísticamente las reglas.",
      diagramId: "ml-paradigm-compare",
      keyConcepts: [
        {
          term: "Comparación en el diagnóstico de diabetes",
          fullWidth: true,
          bullets: [
            {
              label: "Enfoque tradicional",
              text: "Los médicos dictan reglas exactas al programador (p. ej. glucosa > 200, edad entre 20 y 60, insulina > 200 y sobrepeso). El médico aporta todo el conocimiento explícito.",
            },
            {
              label: "Enfoque Machine Learning",
              text: "Los médicos solo indican qué variables clínicas son relevantes (glucosa, edad, antecedentes, insulina) y entregan historiales ya diagnosticados; el algoritmo descubre las reglas estadísticas.",
            },
          ],
        },
        {
          term: "Flexibilidad en visión artificial (ejemplo del semáforo)",
          fullWidth: true,
          detail:
            "Describir un semáforo con reglas fijas («3 luces verticales: roja, amarilla y verde») se rompe en cuanto aparecen semáforos horizontales o variantes locales. Con ML basta añadir fotos del nuevo tipo de semáforo para que el sistema aprenda los nuevos patrones sin reescribir reglas manuales.",
        },
      ],
      examTraps: [
        {
          title: "La programación tradicional NO queda obsoleta",
          point:
            "La programación tradicional sigue siendo la mejor opción en muchísimos escenarios donde las reglas son fijas, claras y estables (p. ej. cálculos fiscales o lógica de negocio determinista). El ML brilla cuando las reglas son demasiado complejas o cambiantes para escribirlas a mano.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Programación tradicional",
          description:
            "Entran datos y reglas escritas a mano por expertos para producir una salida; sigue siendo óptima cuando las reglas son fijas y conocidas.",
        },
        {
          term: "Paradigma de Machine Learning",
          description:
            "Entran datos y resultados históricos para que el ordenador genere automáticamente las reglas estadísticas del problema.",
        },
        {
          term: "Rol del experto de dominio en ML",
          description:
            "En lugar de dictar umbrales exactos, identifica qué variables relevantes recoger y aporta historiales fiables para analizar.",
        },
        {
          term: "Flexibilidad ante nuevos casos",
          description:
            "Capacidad de adaptarse a variantes nuevas (como semáforos horizontales) añadiendo ejemplos recientes sin reprogramar reglas manuales.",
        },
      ],
    },
  ],
  glossary: [
    {
      es: "Machine Learning (Aprendizaje automático)",
      en: "Machine Learning (ML)",
      note: "Rama de la IA que utiliza estadística matemática para encontrar patrones en datos sin reglas explícitas.",
    },
    {
      es: "Inteligencia Artificial",
      en: "Artificial Intelligence (AI)",
      note: "Disciplina general acuñada en Dartmouth (1956) que engloba el ML y otras técnicas computacionales.",
    },
    {
      es: "Deep Learning (Aprendizaje profundo)",
      en: "Deep Learning (DL)",
      note: "Subrama del ML basada en redes neuronales profundas (término acuñado por Rina Dechter en 1986).",
    },
    {
      es: "Datos históricos",
      en: "Historical data",
      note: "Registros pasados con variables de entrada y resultados conocidos usados para descubrir patrones.",
    },
    {
      es: "Patrón estadístico",
      en: "Statistical pattern",
      note: "Relación recurrente detectada en los datos históricos que permite clasificar o predecir casos nuevos.",
    },
    {
      es: "Predicción",
      en: "Prediction",
      note: "Estimación de un resultado futuro o desconocido según a qué patrón histórico se parece una instancia.",
    },
    {
      es: "Programación tradicional",
      en: "Traditional programming",
      note: "Paradigma donde Datos + Reglas fijas escritas por humanos producen Resultados.",
    },
    {
      es: "Paradigma de Machine Learning",
      en: "ML paradigm",
      note: "Paradigma donde Datos + Resultados históricos permiten al ordenador inferir el Programa (reglas).",
    },
  ],
  cards: [
    /* ===================== APARTADO 1: ¿Qué es ML? (4) ===================== */
    {
      id: "ml-u1-t1-s1-q1",
      type: "mcq",
      isPretestCore: true,
      sectionId: "que-es-ml",
      topic: "Relación jerárquica IA, Machine Learning y Deep Learning",
      difficulty: 1,
      prompt:
        "¿Qué afirmación describe correctamente la relación entre Inteligencia Artificial (IA), Machine Learning (ML) y Deep Learning?",
      options: [
        "El Machine Learning es el campo más amplio y engloba a la IA y al Deep Learning.",
        "La Inteligencia Artificial engloba al Machine Learning, y el Deep Learning es una técnica dentro del ML.",
        "El Deep Learning y el Machine Learning son ramas independientes que no comparten fundamentos estadísticos ni algoritmos.",
        "El Machine Learning consiste en redes neuronales profundas aplicadas a visión artificial y lenguaje humano.",
      ],
      correctIndex: 1,
      explanation:
        "La jerarquía es IA ⊃ Machine Learning ⊃ Deep Learning. Dentro del ML existen muchas técnicas además de las redes neuronales profundas, como los árboles de decisión o la regresión logística.",
      optionRationales: [
        "Incorrecta: Invierte el orden; la Inteligencia Artificial es el campo más amplio que contiene al ML.",
        "Correcta: IA es el conjunto mayor, ML es una rama estadística dentro de la IA y Deep Learning es una técnica dentro del ML.",
        "Incorrecta: El Deep Learning forma parte del Machine Learning y se apoya igualmente en datos y estadística.",
        "Incorrecta: El ML incluye muchas otras familias además de redes profundas (árboles de decisión, regresión logística, etc.).",
      ],
      variants: [
        {
          prompt:
            "Caso práctico: Un compañero afirma que, como su proyecto usa árboles de decisión y regresión logística en lugar de redes neuronales, entonces hace estadística clásica pero no Machine Learning ni Inteligencia Artificial. ¿Es correcta esa afirmación?",
          options: [
            "Sí, porque las redes profundas abarcan todo el campo del Machine Learning moderno.",
            "Sí, porque la regresión logística y los árboles de decisión pertenecen a la programación tradicional por reglas.",
            "No, porque ambos algoritmos son técnicas de Machine Learning, que forma parte de la IA.",
            "No, porque los árboles de decisión son una subrama del Deep Learning aunque no utilicen capas neuronales.",
          ],
          correctIndex: 2,
          explanation:
            "El Machine Learning es una rama de la Inteligencia Artificial que agrupa múltiples métodos estadísticos —entre ellos árboles de decisión y regresión logística—, no solo redes neuronales profundas.",
          optionRationales: [
            "Incorrecta: Las redes profundas (Deep Learning) son solo una parte del ML, no todo el campo.",
            "Incorrecta: Ambos algoritmos aprenden parámetros/cortes estadísticamente desde datos, no mediante reglas fijas escritas a mano.",
            "Correcta: Forman parte plena del Machine Learning, y por tanto también pertenecen a la Inteligencia Artificial.",
            "Incorrecta: El Deep Learning se basa en redes neuronales profundas; los árboles de decisión son otra técnica dentro del ML.",
          ],
        },
      ],
    },
    {
      id: "ml-u1-t1-s1-q2",
      type: "mcq",
      sectionId: "que-es-ml",
      topic: "El experimento de damas de Arthur Samuel (1952)",
      difficulty: 1,
      prompt:
        "¿Cómo elegía sus jugadas el programa de damas de Arthur Samuel (1952) una vez acumulado su histórico de partidas?",
      options: [
        "Ejecutando tácticas fijas dictadas por campeones de damas.",
        "Eligiendo en el histórico el movimiento con mayor tasa de victorias para esa posición.",
        "Simulando razonamiento consciente mediante reglas lógicas simbólicas sin guardar partidas.",
        "Moviendo las fichas al azar para evitar que el oponente predijera su estrategia futura.",
      ],
      correctIndex: 1,
      explanation:
        "Tras jugar partidas aleatorias registrando movimientos y resultados, el programa consultaba el histórico para esa posición del tablero y escogía el movimiento asociado al mayor porcentaje de victorias (p. ej. 60 %).",
      optionRationales: [
        "Incorrecta: Samuel solo programó las reglas básicas del tablero; la estrategia surgió del histórico de partidas.",
        "Correcta: Decidía estadísticamente en función del porcentaje de partidas ganadas asociadas a cada movimiento previo.",
        "Incorrecta: El sistema no simulaba razonamiento humano ni prescindía del histórico; se basaba en frecuencias pasadas.",
        "Incorrecta: Los movimientos aleatorios fueron solo la fase inicial para generar el histórico de partidas.",
      ],
    },
    {
      id: "ml-u1-t1-s1-q3",
      type: "mcq",
      isScenario: true,
      sectionId: "que-es-ml",
      topic: "Lectura de datos históricos en el ejemplo de diabetes",
      difficulty: 1,
      prompt:
        "Caso práctico: Tienes una tabla histórica de 5 millones de pacientes con columnas como edad, glucosa en plasma, presión sanguínea y una última columna que indica si hubo diabetes. ¿Cómo diagnostica un sistema de ML a un paciente nuevo?",
      options: [
        "Busca a qué patrón estadístico de pacientes históricos (con o sin diabetes) se parecen más sus mediciones.",
        "Comprueba manualmente los 5 millones de filas una por una hasta encontrar un paciente con valores idénticos.",
        "Aplica una única regla fija de glucosa > 200 escrita por el programador ignorando el resto de columnas.",
        "Razona sobre la fisiología humana para deducir causas biológicas nuevas sin usar los diagnósticos previos.",
      ],
      correctIndex: 0,
      explanation:
        "El Machine Learning extrae patrones estadísticos del histórico y, al llegar un caso nuevo, estima a qué patrón pertenece según la similitud de sus variables.",
      optionRationales: [
        "Correcta: El modelo generaliza patrones estadísticos del pasado y clasifica al nuevo paciente por similitud con esos patrones.",
        "Incorrecta: No exige coincidencias exactas fila por fila (raramente dos pacientes tendrán mediciones idénticas).",
        "Incorrecta: Una regla manual fija corresponde a la programación tradicional, no al aprendizaje automático.",
        "Incorrecta: El ML no razona biológicamente; depende precisamente de las correlaciones estadísticas en los datos históricos.",
      ],
    },

    /* ===================== APARTADO 2: Hitos históricos (3) ===================== */
    {
      id: "ml-u1-t1-s2-q1",
      type: "mcq",
      sectionId: "evolucion-historica",
      topic: "Origen de los términos IA (1956) y Deep Learning (1986)",
      difficulty: 1,
      prompt:
        "¿Qué emparejamiento de hito histórico, protagonista o evento y año es correcto según la evolución vista en el tema?",
      options: [
        "Conferencias de Dartmouth (1956): se acuña el término «inteligencia artificial».",
        "Arthur Samuel (1986): acuña por primera vez el término «deep learning» en California.",
        "Rina Dechter (1952): crea el primer programa estadístico para jugar a las damas.",
        "DeepMind (1980): derrota a Lee Sedol en Go durante la primera conferencia de ML.",
      ],
      correctIndex: 0,
      explanation:
        "En las Conferencias de Dartmouth de 1956 (EE. UU.) se acuñó el término «inteligencia artificial». Samuel creó su programa de damas en 1952, Rina Dechter acuñó «deep learning» en 1986 y DeepMind venció a Lee Sedol 64 años después de Samuel (2016).",
      optionRationales: [
        "Correcta: Las Conferencias de Dartmouth de 1956 dieron nombre oficial al campo de la inteligencia artificial.",
        "Incorrecta: Quien acuñó «deep learning» en 1986 fue Rina Dechter; Samuel trabajó en el programa de damas en 1952.",
        "Incorrecta: Invierte protagonistas; Arthur Samuel desarrolló el programa de damas en 1952 y Rina Dechter acuñó Deep Learning en 1986.",
        "Incorrecta: 1980 fue la primera conferencia de ML; DeepMind venció a Lee Sedol en 2016 (64 años tras 1952).",
      ],
    },
    {
      id: "ml-u1-t1-s2-q2",
      type: "match",
      sectionId: "evolucion-historica",
      topic: "Cronología clave de la historia del Machine Learning",
      difficulty: 1,
      prompt:
        "Empareja cada hito histórico con su aportación principal a la evolución del Machine Learning.",
      pairs: [
        {
          term: "1952 · Arthur Samuel",
          description:
            "Primer programa de damas basado en estadísticas de partidas previas en vez de reglas fijas.",
        },
        {
          term: "1956 · Conferencias de Dartmouth",
          description:
            "Se acuña oficialmente el término «inteligencia artificial» en Estados Unidos.",
        },
        {
          term: "1980 · Primera conferencia de ML",
          description:
            "Primeros eventos dedicados en exclusiva al Machine Learning como rama de la IA.",
        },
        {
          term: "1986 · Rina Dechter",
          description:
            "Acuña por primera vez el término «deep learning» como nueva rama del ML.",
        },
        {
          term: "2009 · Taller de reconocimiento del habla",
          description:
            "Primer taller centrado en voz que impulsa el auge práctico del Deep Learning.",
        },
      ],
    },

    /* ===================== APARTADO 3: ¿Por qué ahora? (3) ===================== */
    {
      id: "ml-u1-t1-s3-q1",
      type: "multi",
      sectionId: "por-que-ahora",
      topic: "Los cuatro impulsores del auge actual del ML",
      difficulty: 1,
      prompt:
        "Selecciona los **4 motivos principales** que explican por qué el Machine Learning está hoy presente en empresas de todo tamaño (4 correctas):",
      options: [
        "Madurez acumulada de las técnicas y algoritmos matemáticos de ML.",
        "Alta capacidad de procesamiento informático a un coste cada vez menor.",
        "Gran disponibilidad de datos masivos procedentes de apps, webs y sensores.",
        "Nuevas herramientas software y nube que democratizan el acceso a cualquier empresa.",
        "Aparición de ordenadores capaces de razonar de forma consciente con emociones humanas.",
        "Prohibición legal de la programación tradicional basada en reglas fijas en el sector empresarial.",
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        "El auge actual responde a la convergencia de cuatro factores: madurez de los algoritmos, mayor potencia de cómputo a menor coste, abundancia masiva de datos y herramientas software/cloud accesibles más allá de las grandes tecnológicas.",
      optionRationales: [
        "Correcta: Desde 1950 los algoritmos se han creado y perfeccionado hasta alcanzar gran madurez.",
        "Correcta: El salto de velocidad junto a la caída de tamaño y precio hizo viable el análisis masivo.",
        "Correcta: Los datos son la materia prima del ML y hoy se generan continuamente en múltiples canales.",
        "Correcta: El software moderno y la nube permiten usar ML sin ser un gigante como Google o Baidu.",
        "Incorrecta: Las máquinas siguen sin razonar ni tener emociones; el avance es estadístico y computacional.",
        "Incorrecta: La programación tradicional sigue siendo la mejor opción en muchísimos escenarios deterministas.",
      ],
    },
    {
      id: "ml-u1-t1-s3-q2",
      type: "mcq",
      isScenario: true,
      sectionId: "por-que-ahora",
      topic: "Democratización mediante nuevas herramientas software",
      difficulty: 1,
      prompt:
        "Caso práctico: Una pyme de logística quiere predecir retrasos de entrega pero cree que el análisis masivo de datos sigue reservado exclusivamente a gigantes como Google o Baidu. ¿Qué impulsor actual refuta esa idea?",
      options: [
        "La aparición de herramientas software y servicios en la nube accesibles para empresas de cualquier tamaño.",
        "El hecho de que las pymes ya no necesitan datos históricos si utilizan algoritmos de 1952.",
        "La sustitución completa de la estadística matemática por sistemas expertos escritos a mano.",
        "El descenso de los volúmenes de datos disponibles en dispositivos móviles y comercios electrónicos.",
      ],
      correctIndex: 0,
      explanation:
        "El cuarto impulsor del auge del ML es precisamente el desarrollo de software y plataformas cloud (almacenamiento, visualización y modelado) que acercan estas capacidades a empresas de cualquier tamaño.",
      optionRationales: [
        "Correcta: Las nuevas herramientas software y la nube han democratizado la gestión avanzada de datos y el ML.",
        "Incorrecta: Los datos siguen siendo la materia prima imprescindible para cualquier sistema de ML.",
        "Incorrecta: El ML se basa precisamente en estadística matemática sobre datos, no en reemplazarla por reglas fijas.",
        "Incorrecta: Ocurre justo lo contrario: hoy existe una disponibilidad masiva de datos.",
      ],
    },

    /* ===================== APARTADO 4: ¿Cómo aprenden? (3) ===================== */
    {
      id: "ml-u1-t1-s4-q1",
      type: "mcq",
      sectionId: "como-aprenden",
      topic: "Qué significa realmente que un ordenador «aprende» y «predice»",
      difficulty: 1,
      prompt:
        "¿Qué describe con mayor rigor qué ocurre cuando un modelo de Machine Learning «predice» si un cliente cancelará su tarjeta de crédito?",
      options: [
        "Mide la similitud del cliente con patrones estadísticos de quienes ya cancelaron su tarjeta.",
        "Infiere el estado emocional del cliente mediante razonamiento humano sobre su historial.",
        "Demuestra con certeza exacta un hecho futuro porque el cálculo paralelo elimina la incertidumbre.",
        "Aplica una regla fija entre bancos sin analizar a clientes que ya cancelaron antes.",
      ],
      correctIndex: 0,
      explanation:
        "El ML no piensa ni razona: agrupa datos históricos en patrones estadísticos y predice evaluando a qué grupo o patrón (p. ej. clientes que dieron de baja su tarjeta) se parece más el nuevo cliente.",
      optionRationales: [
        "Correcta: La predicción en ML es un juego de similitudes estadísticas frente a patrones aprendidos del histórico.",
        "Incorrecta: Los sistemas de ML carecen de pensamiento, razonamiento consciente o emociones.",
        "Incorrecta: Una predicción estadística estima probabilidades o similitudes, nunca garantiza certeza absoluta.",
        "Incorrecta: Para detectar patrones de baja el modelo necesita incluir en el histórico tanto clientes que cancelaron como los que no.",
      ],
    },
    {
      id: "ml-u1-t1-s4-q2",
      type: "mcq",
      isScenario: true,
      sectionId: "como-aprenden",
      topic: "Flujo estadístico en un sistema de recomendación",
      difficulty: 1,
      prompt:
        "Caso práctico: En el ejemplo de recomendación de películas (Netflix / iQIYI), ¿cuál es la secuencia lógica que sigue el sistema de Machine Learning?",
      options: [
        "Agrupa clientes por consumo → detecta tu grupo → recomienda títulos populares ahí que no viste.",
        "Asigna una película al azar → consulta a críticos → reescribe reglas fijas para tu perfil.",
        "Elimina tus datos de dispositivo y edad → ordena el catálogo alfabéticamente → elige la película más larga.",
        "Compara tu edad con la del director → ignora lo visto por otros usuarios → emite la recomendación.",
      ],
      correctIndex: 0,
      explanation:
        "El recomendador agrupa estadísticamente a los clientes según historial, valoraciones, edad y dispositivo, determina a qué grupo de gustos similares perteneces y sugiere títulos que ese grupo suele ver y tú aún no has visto.",
      optionRationales: [
        "Correcta: Resume exactamente los tres pasos del enfoque de similitud entre grupos de usuarios.",
        "Incorrecta: No depende de reescribir reglas manuales por usuario tras consultar críticos.",
        "Incorrecta: El sistema aprovecha múltiples variables de comportamiento y contexto para agrupar perfiles similares.",
        "Incorrecta: La fuerza del enfoque radica precisamente en aprovechar los patrones de otros usuarios similares.",
      ],
    },

    /* ===================== APARTADO 5: Paradigma ML vs Tradicional (4) ===================== */
    {
      id: "ml-u1-t1-s5-q1",
      type: "mcq",
      isPretestCore: true,
      sectionId: "paradigma-ml",
      topic: "Entradas y salidas en Programación tradicional vs. ML",
      difficulty: 1,
      prompt:
        "¿Cuál es la diferencia estructural clave entre la programación tradicional y el paradigma de Machine Learning?",
      options: [
        "En tradicional entran Datos + Reglas y salen Resultados; en ML entran Datos + Resultados y salen Reglas.",
        "En tradicional se usan datos tabulares y en ML se procesan imágenes y texto no estructurado.",
        "En tradicional no participa el equipo de negocio, mientras que en ML los expertos dictan cada umbral matemático exacto.",
        "En tradicional el ordenador deduce las reglas estadísticas y en ML el programador codifica a mano las condiciones.",
      ],
      correctIndex: 0,
      explanation:
        "El cambio de paradigma invierte el papel de las reglas y los resultados: en programación tradicional `Datos + Reglas → Resultado`, mientras que en Machine Learning `Datos + Resultados históricos → Reglas estadísticas`.",
      optionRationales: [
        "Correcta: Captura la inversión exacta entre entradas y salida que hace innovador al Machine Learning.",
        "Incorrecta: Ambos paradigmas pueden trabajar con datos tabulares numéricos; la diferencia está en cómo se obtienen las reglas.",
        "Incorrecta: Es justo al revés: en tradicional el experto dicta los umbrales exactos y en ML aporta variables relevantes e históricos.",
        "Incorrecta: Invierte completamente ambos paradigmas.",
      ],
      variants: [
        {
          prompt:
            "Caso práctico: Un hospital pide a tu equipo crear un detector de diabetes. Si optáis por el paradigma de Machine Learning en lugar de programación tradicional, ¿qué debes pedirle al equipo médico?",
          options: [
            "Una lista cerrada de umbrales exactos (glucosa > 200, insulina > 200) para codificarlos en condicionales fijos.",
            "Qué variables clínicas relevantes medir y un histórico de pacientes ya diagnosticados (con y sin diabetes).",
            "Que no participen en absoluto porque el algoritmo selecciona sus propias pruebas médicas sin conocimiento clínico.",
            "Únicamente pacientes con diabetes confirmada, omitiendo a los sanos para simplificar las reglas fijas.",
          ],
          correctIndex: 1,
          explanation:
            "En ML los médicos siguen aportando conocimiento clave (qué variables mirar e historiales fiables con ambos resultados), pero no fijan los umbrales exactos: las reglas las extrae estadísticamente el ordenador.",
          optionRationales: [
            "Incorrecta: Pedir umbrales exactos para condicionales fijos corresponde a la programación tradicional.",
            "Correcta: El experto aporta las variables clínicas relevantes y los diagnósticos históricos para que el modelo encuentre los patrones.",
            "Incorrecta: El conocimiento de dominio sigue siendo imprescindible para elegir variables pertinentes y datos fiables.",
            "Incorrecta: Para distinguir patrones de enfermedad frente a normalidad se necesitan históricos de ambos grupos.",
          ],
        },
      ],
    },
    {
      id: "ml-u1-t1-s5-q2",
      type: "mcq",
      isScenario: true,
      sectionId: "paradigma-ml",
      topic: "Adaptabilidad en visión artificial (ejemplo del semáforo)",
      difficulty: 1,
      prompt:
        "Caso práctico: Tu sistema de visión artificial detecta semáforos verticales, pero el coche autónomo empieza a circular en una ciudad con semáforos horizontales. ¿Qué ventaja ofrece un enfoque de ML frente a reglas fijas?",
      options: [
        "Basta añadir fotos de semáforos horizontales al dataset para aprender los nuevos patrones sin reglas fijas.",
        "El modelo los detecta de inmediato sin añadir datos nuevos porque razona el concepto de señalización vial.",
        "Obliga a reescribir a mano todas las condiciones geométricas de color, posición y altura antes de ejecutar.",
        "Demuestra que la programación tradicional deja de ser útil en el desarrollo de software de ingeniería moderna.",
      ],
      correctIndex: 0,
      explanation:
        "Un sistema de ML es mucho más flexible ante variantes visuales nuevas: basta incorporar ejemplos del nuevo tipo (semáforos horizontales) para extraer estadísticamente sus patrones sin codificar nuevas reglas geométricas.",
      optionRationales: [
        "Correcta: Añadir ejemplos del nuevo formato permite actualizar los patrones estadísticos sin reprogramar reglas fijas.",
        "Incorrecta: El ML no razona conceptualmente; necesita ejemplos representativos en sus datos para reconocer variantes nuevas.",
        "Incorrecta: Reescribir condiciones geométricas a mano es precisamente la limitación de la programación tradicional.",
        "Incorrecta: La programación tradicional sigue siendo la mejor opción cuando las reglas son deterministas y estables.",
      ],
    },
    {
      id: "ml-u1-t1-s5-q3",
      type: "mcq",
      sectionId: "paradigma-ml",
      topic: "Cuándo sigue siendo mejor la programación tradicional",
      difficulty: 1,
      prompt:
        "Según los fundamentos del tema, ¿en qué situación sigue siendo preferible la programación tradicional frente al Machine Learning?",
      options: [
        "Cuando existen reglas fijas, explícitas y estables que producen resultados deterministas.",
        "Cuando existen millones de registros con relaciones ocultas imposibles de describir con condicionales simples.",
        "Cuando los patrones visuales cambian con frecuencia según iluminación, ángulo y nuevos diseños de objetos.",
        "Cuando queremos descubrir perfiles de comportamiento en clientes de streaming sin definir grupos previos.",
      ],
      correctIndex: 0,
      explanation:
        "La programación tradicional sigue utilizándose y es la mejor estrategia cuando existen reglas fijas y conocidas; el ML aporta valor cuando las reglas son complejas, desconocidas o difíciles de mantener manualmente.",
      optionRationales: [
        "Correcta: Si las reglas son exactas y estables, escribir el programa explícitamente es más simple, fiable y predecible.",
        "Incorrecta: Millones de filas con patrones ocultos es justamente el escenario estrella del Machine Learning.",
        "Incorrecta: Variabilidad visual alta es un caso típico donde las reglas fijas fallan y el ML destaca.",
        "Incorrecta: Descubrir perfiles de usuarios a partir de comportamiento histórico es una tarea propia del ML.",
      ],
    },

    /* ===================== GLOSARIO (2) ===================== */
    {
      id: "ml-u1-t1-glosario-m1",
      type: "match",
      sectionId: "glosario",
      topic: "Glosario A · IA, ML, Deep Learning y datos históricos",
      difficulty: 1,
      prompt:
        "Empareja cada concepto fundamental de la Unidad 1 con su definición clave.",
      pairs: [
        {
          term: "Inteligencia Artificial (IA)",
          description:
            "Disciplina general acuñada en Dartmouth (1956) que engloba el ML y otras técnicas computacionales.",
        },
        {
          term: "Machine Learning (ML)",
          description:
            "Rama de la IA basada en estadística matemática que detecta patrones en datos sin reglas explícitas.",
        },
        {
          term: "Deep Learning (DL)",
          description:
            "Subrama del ML basada en redes neuronales profundas (término acuñado por Rina Dechter en 1986).",
        },
        {
          term: "Datos históricos",
          description:
            "Registros pasados con variables de entrada y resultados conocidos usados para descubrir patrones.",
        },
      ],
    },
    {
      id: "ml-u1-t1-glosario-m2",
      type: "match",
      sectionId: "glosario",
      topic: "Glosario B · Patrones, predicción y paradigmas",
      difficulty: 1,
      prompt:
        "Empareja cada término sobre aprendizaje y paradigmas con su idea principal.",
      pairs: [
        {
          term: "Patrón estadístico",
          description:
            "Relación recurrente detectada en los datos históricos que permite clasificar o predecir casos nuevos.",
        },
        {
          term: "Predicción",
          description:
            "Estimación de un resultado futuro o desconocido según a qué patrón histórico se parece una instancia.",
        },
        {
          term: "Programación tradicional",
          description:
            "Paradigma donde Datos + Reglas fijas escritas por humanos producen Resultados.",
        },
        {
          term: "Paradigma de Machine Learning",
          description:
            "Paradigma donde Datos + Resultados históricos permiten al ordenador inferir las reglas.",
        },
      ],
    },
  ],
};
