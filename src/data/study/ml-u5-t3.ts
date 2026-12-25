import type { StudyTopic } from "@/types/study";

export const ML_U5_T3: StudyTopic = {
  id: "ml-u5-t3",
  courseId: "ml",
  unitNumber: 5,
  unitTitle: "Unidad 5 · Optimización y validación de modelos",
  topicNumber: 3,
  title: "Automatización del entrenamiento",
  subtitle:
    "Del notebook al pipeline reproducible, validación de datos, pruebas en ML, versionado triple, seguimiento de experimentos, orquestación DAG, reentrenamiento automático y herramientas (MLflow, DVC, Airflow, Kubeflow).",
  sourcePdf: "VAL_PGIA02_UA5_T03.pdf",
  canvasUrl:
    "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568073",
  estimatedMinutes: 10,
  overview:
    "Un modelo útil no depende solo del algoritmo: también depende de los datos, las transformaciones, la configuración, el entorno y el procedimiento de evaluación. Automatizar el entrenamiento convierte decisiones dispersas en un workflow explícito, trazable y verificable para reconstruir qué se ejecutó, con qué datos, bajo qué parámetros y qué resultados produjo.",
  sections: [
    {
      id: "del-notebook-al-pipeline",
      number: "1",
      title: "Por qué automatizar: del notebook al pipeline reproducible",
      intuition:
        "El entrenamiento manual en notebooks es excelente para explorar datos y probar hipótesis, pero falla cuando hay que repetir, compartir o auditar el proceso. La automatización convierte el conocimiento tácito en reglas ejecutables y traslada el control desde tareas manuales repetitivas hacia validaciones, umbrales y decisiones explícitas (sin eliminar la supervisión humana).",
      diagramId: "notebook-to-pipeline",
      keyConcepts: [
        {
          term: "Limitaciones del notebook como artefacto operativo",
          fullWidth: true,
          bullets: [
            {
              label: "Orden de celdas y estado oculto",
              text: "Ejecutar celdas fuera de orden altera el resultado en memoria sin que el archivo lo refleje claramente.",
            },
            {
              label: "Rutas locales y dependencias no documentadas",
              text: "El código funciona solo en una máquina concreta y falla al compartirse.",
            },
            {
              label: "Parámetros sin registro y resultados sobrescritos",
              text: "Impide responder qué datos, versión de código o configuración produjeron el modelo final.",
            },
          ],
        },
        {
          term: "Transición progresiva (sin eliminar los notebooks)",
          fullWidth: true,
          detail:
            "Los notebooks se reservan para exploración y visualización; la lógica madura pasa progresivamente a módulos reutilizables en cuatro pasos: estabilizar la lógica → separar funciones → externalizar parámetros → orquestar las etapas en un pipeline.",
        },
      ],
      examTraps: [
        {
          title: "El problema no es el notebook, sino usarlo como artefacto operativo",
          point:
            "El objetivo nunca es prohibir los notebooks, sino reservarlos para explorar y trasladar la lógica estable a scripts y pipelines verificables.",
        },
        {
          title: "Automatizar NO elimina la supervisión humana",
          point:
            "La automatización elimina revisiones manuales repetitivas e implícitas, pero mantiene criterios explícitos y supervisión humana en decisiones de alto impacto.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Estado oculto en notebooks",
          description:
            "Ejecutar celdas fuera de orden altera variables en memoria y rompe la reproducibilidad sin que el archivo lo refleje.",
        },
        {
          term: "Transición progresiva a pipeline",
          description:
            "Mantener la exploración interactiva en cuadernos y trasladar la lógica madura a funciones reutilizables, parámetros externos y etapas orquestadas.",
        },
        {
          term: "Supervisión humana en automatización",
          description:
            "Elimina pasos manuales repetitivos pero conserva umbrales explícitos y validación por personas en decisiones de alto impacto.",
        },
      ],
    },
    {
      id: "arquitectura-pipeline",
      number: "2",
      title:
        "Arquitectura del pipeline: validación de datos, preprocesamiento y evaluación",
      intuition:
        "Un pipeline de entrenamiento organiza el proceso en etapas con entradas, salidas y criterios de éxito explícitos (sin dependencias ocultas): ingesta → validación del contrato de datos (y formatos deterministas) → división Train/Val/Test → ajuste del preprocesamiento solo en Train → transformación de Val/Test → entrenamiento → evaluación → validación del candidato → registro de métricas y persistencia de artefactos.",
      keyConcepts: [
        {
          term: "Ingesta y contrato de datos (Data contract)",
          fullWidth: true,
          detail:
            "Los datos deben validarse ANTES de que el modelo tenga oportunidad de aprender de ellos. Un contrato de datos define expectativas explícitas (esquemas, tipos, rangos, nulos, duplicados, categorías, claves, volumen mínimo, fecha de extracción y distribuciones): por ejemplo, edad entera entre 18 y 100, ingresos ≥ 0 y target en {0, 1}. Si falla una restricción crítica, la ejecución se detiene con un mensaje claro.",
        },
        {
          term: "Preprocesamiento reproducible",
          detail:
            "Imputación, escalado, codificación y selección de variables aprenden parámetros de los datos: deben ajustarse (fit) únicamente en Train, encapsularse en el pipeline y persistirse junto al modelo registrando sus parámetros (medias, escalas, categorías) para evitar inconsistencias y fuga de datos (data leakage).",
        },
        {
          term: "Entrenamiento reproducible (8 elementos y límite de semillas)",
          detail:
            "Registra datos, código, configuración, semillas, dependencias, algoritmo, hardware relevante y tiempo de ejecución. Las semillas reducen la variabilidad, pero NO garantizan resultados idénticos bit a bit (GPU, paralelismo o operaciones no deterministas): reproducir significa poder reconstruir el proceso y explicar cualquier diferencia.",
        },
        {
          term: "Evaluación automática y criterio de mejora práctica",
          fullWidth: true,
          formula: "F1_candidato ≥ F1_baseline + δ",
          detail:
            "Convierte criterios de calidad en reglas ejecutables: superar el baseline por un margen práctico relevante δ (no ruido numérico), mantener estabilidad entre folds y cumplir restricciones de tiempo, tamaño o memoria.",
        },
      ],
      examTraps: [
        {
          title: "Éxito técnico ≠ validez del modelo",
          point:
            "Un entrenamiento puede terminar sin ningún error de código y, aun así, producir un candidato rechazado por no cumplir el umbral mínimo ni superar el baseline + δ.",
        },
        {
          title: "El preprocesamiento también aprende (y puede causar leakage)",
          point:
            "Ajustar un escalador o imputador con todo el dataset (train + validation + test) contamina la evaluación; siempre debe ajustarse solo en Train y guardarse junto al modelo.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Contrato de datos (Data contract)",
          description:
            "Expectativas explícitas de esquema, tipos, rangos, nulos y distribuciones validadas ANTES de entrenar.",
        },
        {
          term: "Preprocesamiento reproducible",
          description:
            "Ajustar imputación, escalado o codificación únicamente en Train, encapsularlos en el pipeline y persistirlos junto al modelo.",
        },
        {
          term: "Límite de las semillas aleatorias",
          description:
            "Reducen la variabilidad pero no garantizan igualdad bit a bit (GPU/paralelismo); reproducir exige poder reconstruir el proceso.",
        },
        {
          term: "Criterio de mejora práctica (baseline + δ)",
          description:
            "Regla automática que exige superar el modelo de referencia por un margen relevante además de estabilidad y límites operativos.",
        },
      ],
    },
    {
      id: "pruebas-ml",
      number: "3",
      title: "Automatización de pruebas en Machine Learning (5 tipos)",
      intuition:
        "Además de las pruebas clásicas del software (código, integración y rendimiento), un sistema de Machine Learning introduce modos de fallo estadísticos y dependientes de los datos que pueden degradar el modelo en silencio. Un pipeline fiable ejecuta cinco categorías de pruebas usando datasets reducidos pero representativos para fallar rápido y de forma visible.",
      keyConcepts: [
        {
          term: "Las cinco categorías de pruebas en ML",
          fullWidth: true,
          bullets: [
            {
              label: "Pruebas de datos",
              text: "Verifican esquema, tipos, rangos, valores ausentes, duplicados y distribuciones.",
            },
            {
              label: "Pruebas de código",
              text: "Comprueban funciones deterministas: transformaciones, cálculo de métricas y serialización.",
            },
            {
              label: "Pruebas de modelo",
              text: "Evalúan propiedades estadísticas: rendimiento mínimo, estabilidad entre particiones y ausencia de predicciones inválidas (NaN · Not a Number, o valores fuera de rango).",
            },
            {
              label: "Pruebas de integración",
              text: "Verifican que todas las etapas del pipeline encajan juntas (cargar un dataset pequeño → preprocesar → entrenar → evaluar → serializar el modelo → volver a cargarlo).",
            },
            {
              label: "Pruebas de rendimiento",
              text: "Miden tiempo de entrenamiento, consumo de memoria, tamaño del artefacto y latencia de predicción para detectar regresiones operativas.",
            },
          ],
        },
      ],
      examTraps: [
        {
          title: "No confundir pruebas de código con pruebas de modelo",
          point:
            "Las pruebas de código validan lógica determinista (p. ej. una función de escalado o serialización); las pruebas de modelo validan propiedades estadísticas (calidad mínima, estabilidad y validez de predicciones).",
        },
      ],
      diagnosticPairs: [
        {
          term: "Pruebas de datos",
          description:
            "Verifican esquema, tipos, rangos, valores ausentes, duplicados y distribuciones del dataset de entrada.",
        },
        {
          term: "Pruebas de código",
          description:
            "Comprueban funciones deterministas aisladas como transformaciones, cálculo de métricas y serialización.",
        },
        {
          term: "Pruebas de modelo",
          description:
            "Evalúan propiedades estadísticas: rendimiento mínimo, estabilidad entre folds y ausencia de predicciones inválidas (NaN).",
        },
        {
          term: "Pruebas de integración",
          description:
            "Comprueban de extremo a extremo que todas las etapas del pipeline encajan juntas sobre un dataset pequeño representativo.",
        },
        {
          term: "Pruebas de rendimiento",
          description:
            "Miden tiempo de entrenamiento, memoria, tamaño del artefacto y latencia de predicción frente a regresiones operativas.",
        },
      ],
    },
    {
      id: "versionado-experimentos",
      number: "4",
      title:
        "Versionado triple, configuraciones externas y seguimiento de experimentos",
      intuition:
        "Guardar únicamente el archivo del modelo final nunca basta para auditar ni reconstruir un resultado. La trazabilidad real exige vincular en cada ejecución (run) la versión del código, la versión de los datos, la configuración externa validada y el paquete completo de artefactos generados.",
      diagramId: "ml-lineage-triad",
      keyConcepts: [
        {
          term: "Versionado triple (Código + Datos + Modelo)",
          detail:
            "Cada run vincula un commit de código, un snapshot/hash o versión lógica de datos y un identificador único de modelo con sus metadatos. Ninguno de los tres por separado basta para reconstruir un experimento.",
        },
        {
          term: "Gestión de configuraciones (YAML / JSON)",
          detail:
            "Separa la lógica del pipeline de sus parámetros (rutas, variables, algoritmo, hiperparámetros, semillas, métricas, umbrales y recursos), permitiendo reutilizar el mismo código en múltiples experimentos. Al versionarse, revisarse y validarse antes de ejecutar, resulta más segura y auditable que modificar constantes en el código.",
        },
        {
          term: "Seguimiento de experimentos (Experiment tracking)",
          detail:
            "Registra cada run como entidad trazable (ID, fecha, código, datos, parámetros, métricas, duración, artefactos y estado). Debe conservar el contexto completo e incluir también los experimentos fallidos para no repetir errores.",
        },
        {
          term: "Registro de modelos y artefactos (Model registry)",
          detail:
            "Almacena el paquete completo (modelo, pipeline de transformación, configuración, métricas, matrices de confusión, informes y diccionarios de variables) y organiza estados (candidato, validado, rechazado, archivado) sin sobrescribir versiones previas. Su foco es la trazabilidad del entrenamiento, no el despliegue.",
        },
      ],
      examTraps: [
        {
          title: "Registrar también los experimentos fallidos",
          point:
            "El seguimiento de experimentos no consiste solo en guardar la mejor métrica: registrar los runs fallidos evita repetir configuraciones problemáticas y documenta decisiones.",
        },
        {
          title: "El registro de modelos NO sustituye al despliegue",
          point:
            "En la automatización del entrenamiento, el registro controla versiones, vínculos y estados de aceptación del artefacto, pero es una etapa previa y separada del despliegue en producción.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Versionado triple (Código + Datos + Modelo)",
          description:
            "Vincular en cada run el commit de código, el snapshot/hash de datos y el identificador del modelo para reconstruir resultados.",
        },
        {
          term: "Configuraciones externas (YAML / JSON)",
          description:
            "Separar rutas, hiperparámetros, semillas y umbrales de la lógica del pipeline para versionarlos y validarlos antes de ejecutar.",
        },
        {
          term: "Seguimiento de experimentos (Experiment tracking)",
          description:
            "Registrar cada run trazable con parámetros, métricas, artefactos y estado — incluyendo también los experimentos fallidos.",
        },
        {
          term: "Registro de modelos (Model registry)",
          description:
            "Repositorio versionado del paquete completo de artefactos y estados (candidato, validado, rechazado), separado del despliegue.",
        },
      ],
    },
    {
      id: "orquestacion-reentrenamiento",
      number: "5",
      title:
        "Orquestación de workflows (DAG), reintentos y reentrenamiento automático",
      intuition:
        "No hay que confundir pipeline con orquestador: el pipeline define la lógica de Machine Learning, mientras que el orquestador coordina cuándo y cómo se ejecutan las tareas, sus dependencias en un grafo acíclico dirigido (DAG · Directed Acyclic Graph), la planificación, los reintentos, los timeouts y las alertas.",
      diagramId: "dag-orchestration-interactive",
      keyConcepts: [
        {
          term: "Grafo acíclico dirigido (DAG) y dependencias",
          detail:
            "Los nodos representan tareas y las aristas las dependencias entre ellas; el orquestador aplica políticas de ejecución (lo habitual es no iniciar una etapa si falló una predecesora, p. ej. bloquear el entrenamiento si falla la validación de datos). Permite paralelismo, alertas, timeouts y reanudar desde etapas concretas.",
        },
        {
          term: "Política de reintentos (Retries) e idempotencia",
          detail:
            "Los reintentos se reservan para errores transitorios (fuente temporalmente inaccesible, microcorte de red); ante un esquema inválido o configuración incompatible se bloquea y alerta. Para que un reintento sea seguro (p. ej. si una tarea escribió resultados pero perdió conexión antes de confirmar), las tareas deben ser idempotentes para no duplicar registros ni artefactos.",
        },
        {
          term: "Planificación y activadores (Triggers)",
          detail:
            "Un workflow o reentrenamiento automático puede activarse por calendario (horario), llegada de nuevos datos, cambio de variables/configuración, solicitud manual o señal externa. Todo activador debe estar documentado.",
        },
        {
          term: "Flujo de reentrenamiento automático (6 pasos)",
          fullWidth: true,
          bullets: [
            {
              label: "1–3. Detectar, validar y ejecutar",
              text: "Detectar la condición activadora → validar los nuevos datos → ejecutar el pipeline completo.",
            },
            {
              label: "4–6. Evaluar, comparar y registrar",
              text: "Evaluar el modelo candidato → compararlo frente al baseline/versión previa → registrar resultado y decidir aprobación o rechazo (con revisión humana si el impacto es alto).",
            },
          ],
        },
      ],
      examTraps: [
        {
          title: "Reentrenar NO implica aprobar ni desplegar automáticamente",
          point:
            "Un reentrenamiento automático produce un candidato evaluado y trazable, que puede ser peor o más inestable que el baseline y ser rechazado.",
        },
        {
          title: "No ocultar errores de datos con reintentos automáticos",
          point:
            "Reintentar un error determinista (esquema roto o configuración incompatible) solo desperdicia cómputo y retrasa la alerta; los reintentos son solo para fallos transitorios.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Pipeline vs. Orquestador",
          description:
            "Distinción entre definir la lógica de entrenamiento de Machine Learning y coordinar cuándo y cómo corren las tareas, dependencias y alertas.",
        },
        {
          term: "Grafo acíclico dirigido (DAG · Directed Acyclic Graph)",
          description:
            "Representación de tareas como nodos y dependencias como aristas que permite paralelismo y bloquea etapas tras un fallo previo.",
        },
        {
          term: "Política de reintentos (Retries)",
          description:
            "Reservada solo a fallos transitorios (red o fuente temporalmente caída); ante un esquema roto se debe detener y alertar.",
        },
        {
          term: "Idempotencia",
          description:
            "Propiedad de una tarea que al repetirse con las mismas entradas produce el mismo estado limpio sin duplicar artefactos.",
        },
        {
          term: "Reentrenamiento automático",
          description:
            "Flujo activado por calendario o eventos que genera un modelo candidato evaluado frente al baseline (no lo despliega automáticamente).",
        },
      ],
    },
    {
      id: "herramientas-buenas-practicas",
      number: "6",
      title: "Herramientas (MLflow, DVC, Airflow, Kubeflow) y buenas prácticas",
      intuition:
        "Las herramientas de automatización cubren responsabilidades distintas aunque parcialmente solapadas. La regla clave es la proporcionalidad: la complejidad de la herramienta debe corresponderse con la complejidad del proceso, porque introducir plataformas pesadas antes de estabilizar el flujo aumenta la deuda técnica (technical debt).",
      keyConcepts: [
        {
          term: "Cuatro herramientas clave y su foco principal",
          fullWidth: true,
          bullets: [
            {
              label: "MLflow",
              text: "Seguimiento de experimentos, parámetros, métricas, artefactos y registro de modelos.",
            },
            {
              label: "DVC (Data Version Control)",
              text: "Versionado de datos y definición de pipelines reproducibles vinculados a Git.",
            },
            {
              label: "Apache Airflow",
              text: "Orquestador general basado en DAGs para gestionar dependencias, planificación, estados y reintentos.",
            },
            {
              label: "Kubeflow Pipelines",
              text: "Definición y ejecución de pipelines de Machine Learning distribuidos sobre Kubernetes.",
            },
          ],
        },
        {
          term: "Principios y buenas prácticas de automatización",
          fullWidth: true,
          bullets: [
            {
              label: "Estabilizar antes de automatizar",
              text: "No automatices lógica que todavía cambia constantemente: automatizar un proceso inestable solo permite equivocarse de forma más rápida y repetible.",
            },
            {
              label: "Tareas pequeñas, verificables e idempotentes",
              text: "Ejecutar una etapa repetidamente con las mismas entradas debe producir el mismo estado sin efectos colaterales, con fallos visibles y accionables.",
            },
            {
              label: "Gobernanza y supervisión humana",
              text: "Separar exploración de lógica estable, versionar código/datos/config/modelos, reservar reintentos a fallos transitorios y mantener supervisión humana en decisiones de alto impacto.",
            },
          ],
        },
      ],
      examTraps: [
        {
          title: "No sobre-ingenierizar antes de tiempo",
          point:
            "No todas las organizaciones necesitan Kubeflow ni plataformas distribuidas; elegir una herramienta desproporcionada antes de estabilizar el proceso incrementa la deuda técnica.",
        },
      ],
      diagnosticPairs: [
        {
          term: "MLflow",
          description:
            "Herramienta centrada en seguimiento de experimentos, parámetros, métricas, artefactos y registro de modelos.",
        },
        {
          term: "DVC (Data Version Control)",
          description:
            "Herramienta para versionar datasets y definir pipelines reproducibles vinculados directamente a Git.",
        },
        {
          term: "Apache Airflow",
          description:
            "Orquestador general basado en DAGs para gestionar dependencias, planificación horaria, estados y reintentos.",
        },
        {
          term: "Kubeflow Pipelines",
          description:
            "Plataforma para definir y ejecutar flujos de Machine Learning distribuidos sobre Kubernetes.",
        },
        {
          term: "Proporcionalidad y deuda técnica",
          description:
            "Ajustar la complejidad de la plataforma a la madurez del flujo; sobre-ingenierizar antes de estabilizar acumula costes futuros innecesarios.",
        },
      ],
    },
  ],
  glossary: [
    {
      es: "Pipeline de entrenamiento",
      en: "Training pipeline",
      note: "Cadena explícita y ordenada de etapas con entradas, salidas, validaciones y artefactos.",
    },
    {
      es: "Contrato de datos",
      en: "Data contract",
      note: "Reglas explícitas de esquema, tipos, rangos y calidad validadas antes de entrenar.",
    },
    {
      es: "Seguimiento de experimentos",
      en: "Experiment tracking",
      note: "Registro trazable de cada run (datos, código, parámetros, métricas, artefactos y estado).",
    },
    {
      es: "Registro de modelos",
      en: "Model registry",
      note: "Repositorio versionado de modelos y artefactos con estados (candidato, validado, rechazado).",
    },
    {
      es: "Grafo acíclico dirigido",
      en: "DAG (Directed Acyclic Graph)",
      note: "Representación de un workflow donde nodos son tareas y aristas definen dependencias.",
    },
    {
      es: "Orquestador de workflows",
      en: "Workflow orchestrator",
      note: "Sistema que coordina cuándo y cómo se ejecutan las tareas (planificación, reintentos, alertas).",
    },
    {
      es: "Idempotencia",
      en: "Idempotency",
      note: "Propiedad de una tarea que al repetirse con las mismas entradas produce el mismo resultado limpio.",
    },
    {
      es: "Fallo transitorio",
      en: "Transient failure",
      note: "Error temporal externo (red, fuente momentáneamente caída) apto para reintentos automáticos.",
    },
    {
      es: "Deuda técnica",
      en: "Technical debt",
      note: "Coste acumulado al introducir complejidad o atajos antes de estabilizar el proceso.",
    },
    {
      es: "Reentrenamiento automático",
      en: "Automated retraining",
      note: "Ejecución periódica o por eventos del pipeline para generar un candidato evaluado frente al baseline.",
    },
  ],
  cards: [
    /* ===================== APARTADO 1: Del notebook al pipeline (4) ===================== */
    {
      id: "ml-u5-t3-s1-q1",
      type: "mcq",
      sectionId: "del-notebook-al-pipeline",
      topic: "Propósito real de la automatización del entrenamiento",
      difficulty: 1,
      prompt:
        "¿Qué afirmación describe mejor qué aporta automatizar el entrenamiento de Machine Learning?",
      options: [
        "Elimina por completo la supervisión humana al delegar todas las aprobaciones en el código.",
        "Convierte el conocimiento tácito en reglas ejecutables con etapas y artefactos auditables.",
        "Prohíbe usar notebooks en exploración porque generan sesgos estadísticos en los hiperparámetros.",
        "Sustituye la validación de datos por reintentos automáticos hasta que el entrenamiento converge.",
      ],
      correctIndex: 1,
      explanation:
        "La automatización convierte el conocimiento tácito en reglas ejecutables (etapas definidas, configuración registrada, validaciones automáticas y artefactos trazables), sin eliminar la supervisión humana ni prohibir notebooks para explorar.",
      optionRationales: [
        "Incorrecta: La automatización traslada el control repetitivo a reglas explícitas, pero mantiene supervisión humana en decisiones críticas.",
        "Correcta: Formaliza decisiones implícitas en etapas verificables, reproducibles y auditables.",
        "Incorrecta: Los notebooks siguen siendo ideales para exploración y visualización; el problema es usarlos como artefacto operativo.",
        "Incorrecta: La validación de datos es un paso obligatorio previo al entrenamiento, nunca se sustituye por reintentos.",
      ],
    },
    {
      id: "ml-u5-t3-s1-q2",
      type: "mcq",
      isScenario: true,
      sectionId: "del-notebook-al-pipeline",
      topic: "Limitaciones operativas de los notebooks",
      difficulty: 1,
      prompt:
        "Caso práctico: Un compañero te pasa un notebook con F1 = 0,89, pero al ejecutarlo de arriba a abajo en tu portátil obtienes 0,74 y errores de archivo no encontrado. ¿Qué problema clásico refleja?",
      options: [
        "Estado oculto por orden de celdas ejecutadas, rutas locales y dependencias sin documentar.",
        "Diferencias de precisión numérica por paralelismo no determinista entre dos modelos de CPU.",
        "Sobrescritura automática del snapshot versionado en DVC al abrir el archivo en otro equipo.",
        "Rechazo del modelo por parte del registro de artefactos al superar el umbral baseline + δ.",
      ],
      correctIndex: 0,
      explanation:
        "Los notebooks usados como artefacto operativo suelen ocultar estado en memoria (celdas corridas fuera de orden), rutas locales y dependencias sin documentar, rompiendo la reproducibilidad.",
      optionRationales: [
        "Correcta: Orden de celdas, estado oculto, rutas locales y dependencias implícitas son exactamente las limitaciones clásicas de los notebooks.",
        "Incorrecta: Las diferencias de hardware provocan variaciones menores, no caídas bruscas de 0,15 en F1 ni errores de archivo no encontrado.",
        "Incorrecta: DVC versiona datos con hashes inmutables y no sobrescribe snapshots al abrir un notebook.",
        "Incorrecta: El registro de modelos evalúa candidatos tras entrenar; no explica errores de rutas ni diferencias al reejecutar celdas.",
      ],
    },
    {
      id: "ml-u5-t3-s1-ms1",
      type: "multi",
      sectionId: "del-notebook-al-pipeline",
      topic: "Transición progresiva del notebook al pipeline",
      difficulty: 2,
      prompt:
        "Selecciona los 4 pasos de la transición progresiva desde la exploración en notebook hasta un pipeline reproducible (elige 4).",
      options: [
        "Estabilizar primero la lógica del experimento",
        "Separar las transformaciones en funciones o módulos reutilizables",
        "Externalizar los parámetros en configuración estructurada",
        "Orquestar las etapas con entradas, salidas y validaciones explícitas",
        "Eliminar todos los notebooks exploratorios del repositorio desde el primer día",
        "Desactivar las semillas aleatorias para evaluar la varianza real del hardware",
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        "La transición es progresiva: estabilizar la lógica → separar funciones → externalizar parámetros → orquestar las etapas. Los notebooks se conservan para exploración y las semillas se registran para reducir variabilidad.",
      optionRationales: [
        "Correcta: Primero se estabiliza la lógica antes de formalizarla.",
        "Correcta: Extraer funciones reutilizables convierte celdas aisladas en componentes verificables.",
        "Correcta: Sacar rutas y parámetros a archivos de configuración hace cada ejecución auditable.",
        "Correcta: Finalmente se encadenan y orquestan las etapas con contratos y validaciones.",
        "No pertenece: Los notebooks siguen siendo útiles para explorar datos y visualizar resultados.",
        "No pertenece: Fijar y registrar semillas ayuda a reducir la variabilidad experimental.",
      ],
    },
    {
      id: "ml-u5-t3-s1-m1",
      type: "match",
      sectionId: "del-notebook-al-pipeline",
      topic: "Notebook vs. Script vs. Pipeline y control manual vs. automatizado",
      difficulty: 1,
      prompt:
        "Empareja cada artefacto o enfoque con el papel que cumple dentro del ciclo de entrenamiento.",
      pairs: [
        {
          term: "Notebook exploratorio",
          description:
            "Explorar datos, probar hipótesis rápidas y visualizar resultados sin uso operativo.",
        },
        {
          term: "Script modular",
          description:
            "Trasladar lógica estable a una ejecución lineal, repetible y sin estado oculto.",
        },
        {
          term: "Pipeline automatizado",
          description:
            "Definir etapas, dependencias, entradas, salidas, validaciones y artefactos trazables.",
        },
        {
          term: "Entrenamiento manual",
          description:
            "Pasos implícitos, configuración local, revisión manual y resultados dispersos.",
        },
      ],
    },

    /* ===================== APARTADO 2: Arquitectura del pipeline (5) ===================== */
    {
      id: "ml-u5-t3-s2-q1",
      type: "mcq",
      isScenario: true,
      isPretestCore: true,
      sectionId: "arquitectura-pipeline",
      topic: "Contrato de datos y bloqueo temprano",
      difficulty: 1,
      prompt:
        "Caso práctico: Al ingerir el lote semanal, la columna «ingresos» llega con valores negativos y «target» contiene la categoría 2 en lugar de {0, 1}. ¿Cómo debe actuar el pipeline?",
      options: [
        "Continuar entrenando y filtrar los registros anómalos únicamente después de evaluar en Test.",
        "Reemplazar los valores negativos por la media global del dataset antes de hacer la partición.",
        "Detener la ejecución con un error claro antes de entrenar al incumplir el contrato de datos.",
        "Reintentar la fase de entrenamiento cinco veces hasta que la métrica supere el baseline.",
      ],
      correctIndex: 2,
      explanation:
        "Los datos deben validarse antes de que el modelo aprenda de ellos. Cuando falla una restricción crítica del contrato de datos, el pipeline debe detenerse con un mensaje claro para no producir un modelo inservible.",
      optionRationales: [
        "Incorrecta: Entrenar con datos inválidos puede generar un modelo aparentemente funcional pero metodológicamente inservible.",
        "Incorrecta: Maquillar datos corruptos en silencio oculta un fallo grave de origen y además usar la media global introduce leakage.",
        "Correcta: Una violación crítica del contrato de datos debe bloquear el entrenamiento de forma visible.",
        "Incorrecta: Reintentar no arregla datos corruptos; los reintentos son solo para errores transitorios.",
      ],
      variants: [
        {
          prompt:
            "Caso práctico: En la carga nocturna de clientes aparecen edades de 240 años y claves duplicadas que incumplen el contrato de datos. ¿Qué comportamiento garantiza un pipeline fiable?",
          options: [
            "Entrenar igual y confiar en que el árbol de decisión ignore las edades imposibles.",
            "Bloquear el entrenamiento con un error visible antes de que el modelo aprenda de esos datos.",
            "Relanzar automáticamente la validación diez veces hasta que el contrato deje de fallar.",
            "Omitir el contrato de datos en ejecuciones nocturnas para no retrasar el registro del modelo.",
          ],
          correctIndex: 1,
          explanation:
            "Un contrato de datos protege el entrenamiento: ante violaciones críticas (rangos imposibles, duplicados en clave), el pipeline debe fallar rápido y de forma visible antes de entrenar.",
          optionRationales: [
            "Incorrecta: Aprender de datos corruptos puede producir un modelo aparentemente válido pero inservible.",
            "Correcta: Validar antes de entrenar y detener la ejecución con mensaje claro evita contaminar el modelo.",
            "Incorrecta: Los reintentos son solo para errores transitorios, nunca arreglan datos corruptos.",
            "Incorrecta: Desactivar validaciones en ejecuciones automáticas elimina justo la mayor ventaja de automatizar.",
          ],
        },
      ],
    },
    {
      id: "ml-u5-t3-s2-q2",
      type: "mcq",
      sectionId: "arquitectura-pipeline",
      topic: "Preprocesamiento reproducible y persistencia",
      difficulty: 2,
      prompt:
        "¿Por qué debe encapsularse y persistirse el preprocesamiento dentro del pipeline junto con el modelo entrenado?",
      options: [
        "Porque permite ajustar escaladores con Train, Validation y Test a la vez sin perder escala.",
        "Porque evita calcular medias o categorías al eliminar toda necesidad de transformar datos futuros.",
        "Porque asegura el mismo orden de transformaciones y los mismos parámetros aprendidos sobre Train.",
        "Porque comprime automáticamente el archivo del modelo para reducir la latencia en GPU.",
      ],
      correctIndex: 2,
      explanation:
        "El preprocesamiento aprende parámetros (medias, escalas, categorías) solo sobre Train; encapsularlo y persistirlo con el modelo evita discrepancias entre entrenamiento, evaluación e inferencia futura y previene data leakage.",
      optionRationales: [
        "Incorrecta: Ajustar transformadores con Validation y Test introduce fuga de datos (data leakage).",
        "Incorrecta: Los datos futuros sí necesitan exactamente las mismas transformaciones aprendidas en Train.",
        "Correcta: Garantiza aplicar siempre las mismas reglas y parámetros aprendidos en Train sin inconsistencias ni leakage.",
        "Incorrecta: Encapsular transformaciones busca consistencia y trazabilidad, no compresión en GPU.",
      ],
    },
    {
      id: "ml-u5-t3-s2-q3",
      type: "mcq",
      sectionId: "arquitectura-pipeline",
      topic: "Alcance real de las semillas en reproducibilidad",
      difficulty: 2,
      prompt:
        "Fijas todas las semillas aleatorias (random_seed = 42) en un entrenamiento con GPU y operaciones paralelas. ¿Qué afirmación es rigurosamente cierta?",
      options: [
        "Garantiza resultados idénticos bit a bit en cualquier máquina, driver o acelerador futuro.",
        "Hace innecesario registrar la versión del código, de las librerías y del hardware empleado.",
        "Impide que el modelo aprenda correctamente porque congela los gradientes en cada época.",
        "Reduce la variabilidad, pero no garantiza identidad bit a bit por paralelismo o hardware.",
      ],
      correctIndex: 3,
      explanation:
        "Las semillas reducen la variabilidad, pero operaciones paralelas, GPU, hardware o implementaciones no deterministas pueden introducir pequeñas diferencias. Reproducir significa poder reconstruir el proceso y explicar variaciones.",
      optionRationales: [
        "Incorrecta: El paralelismo, las GPU y diferencias de hardware/drivers pueden producir pequeñas variaciones aun con la misma semilla.",
        "Incorrecta: El entorno, dependencias, código y hardware siguen siendo obligatorios para reconstruir la ejecución.",
        "Incorrecta: Fijar una semilla solo inicializa generadores pseudoaleatorios; no congela el aprendizaje ni los gradientes.",
        "Correcta: Las semillas acotan la aleatoriedad, pero no prometen igualdad bit a bit; la trazabilidad completa es imprescindible.",
      ],
    },
    {
      id: "ml-u5-t3-s2-q4",
      type: "mcq",
      isScenario: true,
      sectionId: "arquitectura-pipeline",
      topic: "Éxito técnico vs. validez del modelo y margen δ",
      difficulty: 2,
      prompt:
        "Caso práctico: El pipeline termina sin errores y el candidato logra F1 = 0,831 frente a un baseline de 0,830, cuando la regla exige F1 ≥ baseline + 0,02. ¿Cómo se clasifica esta ejecución?",
      options: [
        "Éxito técnico y aceptación automática, porque 0,831 supera estrictamente a 0,830 en validación.",
        "Fallo transitorio del orquestador que debe reintentarse hasta que el margen alcance 0,02.",
        "Error de contrato de datos que invalida retrospectivamente la partición del baseline previo.",
        "Éxito técnico, pero candidato rechazado porque la mejora no alcanza el margen práctico δ.",
      ],
      correctIndex: 3,
      explanation:
        "Hay que distinguir éxito técnico (el pipeline terminó sin fallos) de validez del modelo. El margen δ exige una mejora práctica relevante y evita aceptar ganancias numéricas insignificantes.",
      optionRationales: [
        "Incorrecta: Una diferencia de 0,001 puede ser ruido numérico; la regla exige superar el margen práctico δ = 0,02.",
        "Incorrecta: No ocurrió ningún fallo temporal de red o infraestructura; reintentar no corresponde.",
        "Incorrecta: Los datos cumplieron el contrato; simplemente el candidato no aportó suficiente mejora práctica.",
        "Correcta: El código corrió sin fallos (éxito técnico), pero el candidato incumple el criterio de aceptación (+δ).",
      ],
    },
    {
      id: "ml-u5-t3-s2-ms1",
      type: "multi",
      sectionId: "arquitectura-pipeline",
      topic: "Elementos clave para entrenamiento reproducible",
      difficulty: 1,
      prompt:
        "Para poder reconstruir una ejecución de entrenamiento reproducible, selecciona 5 elementos que conviene registrar en el pipeline (elige 5).",
      options: [
        "Versión de los datos y versión del código",
        "Configuración completa (algoritmo, hiperparámetros y umbrales)",
        "Semillas aleatorias utilizadas",
        "Dependencias y versiones de librerías / entorno",
        "Hardware relevante y tiempo de ejecución",
        "Únicamente las etiquetas reales del conjunto de Test ya transformado",
        "El número de reintentos que aplicaría un balanceador web en inferencia",
      ],
      correctIndices: [0, 1, 2, 3, 4],
      explanation:
        "El entrenamiento reproducible registra datos, código, configuración, semillas, dependencias, algoritmo, hardware relevante y tiempo de ejecución para reconstruir el proceso y explicar cualquier diferencia.",
      optionRationales: [
        "Correcta: Sin saber qué datos y código se usaron es imposible reconstruir el experimento.",
        "Correcta: La configuración documenta exactamente cómo se entrenó y evaluó el modelo.",
        "Correcta: Registrar semillas reduce la variabilidad entre ejecuciones.",
        "Correcta: Cambios en versiones de librerías o drivers pueden alterar resultados.",
        "Correcta: El hardware (CPU/GPU) y el tiempo ayudan a explicar variaciones y costes.",
        "No corresponde: Debe versionarse el dataset/snapshot completo de origen, no solo etiquetas transformadas de Test.",
        "No corresponde: Las políticas HTTP de inferencia pertenecen a operación/despliegue, no a la reproducibilidad del entrenamiento.",
      ],
    },

    /* ===================== APARTADO 3: Automatización de pruebas en ML (4) ===================== */
    {
      id: "ml-u5-t3-s3-q1",
      type: "mcq",
      isScenario: true,
      sectionId: "pruebas-ml",
      topic: "Pruebas de código vs. pruebas de modelo",
      difficulty: 1,
      prompt:
        "Caso práctico: Escribes un test que comprueba que el modelo entrenado no devuelve valores NaN, mantiene estabilidad entre folds y supera un F1 mínimo de 0,75. ¿Qué categoría de prueba es?",
      options: [
        "Prueba de modelo, porque evalúa propiedades estadísticas y validez de sus predicciones.",
        "Prueba de código, porque únicamente verifica la sintaxis de funciones deterministas puras.",
        "Prueba de rendimiento, porque mide la latencia de predicción y el tamaño del artefacto.",
        "Prueba de datos, porque revisa el esquema, los duplicados y las claves de entrada.",
      ],
      correctIndex: 0,
      explanation:
        "Las pruebas de modelo evalúan propiedades estadísticas del modelo entrenado: rendimiento mínimo, estabilidad y ausencia de predicciones inválidas.",
      optionRationales: [
        "Correcta: Validar calidad mínima, estabilidad y ausencia de predicciones inválidas corresponde a pruebas de modelo.",
        "Incorrecta: Las pruebas de código verifican funciones deterministas (transformaciones, cálculo de métricas, serialización).",
        "Incorrecta: Las pruebas de rendimiento controlan tiempo de entrenamiento, memoria, tamaño del artefacto y latencia.",
        "Incorrecta: Las pruebas de datos inspeccionan las entradas (esquemas, rangos, nulos, duplicados, distribuciones).",
      ],
    },
    {
      id: "ml-u5-t3-s3-q2",
      type: "mcq",
      isScenario: true,
      sectionId: "pruebas-ml",
      topic: "Pruebas de integración y rendimiento en CI",
      difficulty: 2,
      prompt:
        "Caso práctico: Tras un cambio en el código, un test ejecuta todo el flujo con un dataset pequeño (preprocesar, entrenar, evaluar, serializar y recargar el modelo) y además alerta que la latencia de inferencia se duplicó. ¿Qué dos pruebas actuaron?",
      options: [
        "Pruebas de datos y pruebas de código determinista sobre el diccionario de variables.",
        "Pruebas de integración (encaje completo del flujo) y de rendimiento (regresión de latencia).",
        "Pruebas de contrato de datos y pruebas de versionado de hiperparámetros en YAML.",
        "Pruebas de modelo estadístico y pruebas de reentrenamiento automático en producción.",
      ],
      correctIndex: 1,
      explanation:
        "Verificar que las etapas funcionan juntas de extremo a extremo con un dataset pequeño (incluyendo serializar y recargar) es una prueba de integración; detectar que la latencia se duplicó corresponde a pruebas de rendimiento.",
      optionRationales: [
        "Incorrecta: Ni la validación de esquema ni los tests unitarios de código comprueban el encaje end-to-end ni la latencia.",
        "Correcta: Integración valida el flujo completo (incluyendo serializar/recargar) y rendimiento detecta regresiones operativas como mayor latencia.",
        "Incorrecta: Validar esquema o YAML no evalúa el flujo serialización-recarga ni los tiempos de predicción.",
        "Incorrecta: El reentrenamiento automático no es una categoría de prueba y la latencia es operativa, no estadística.",
      ],
    },
    {
      id: "ml-u5-t3-s3-m1",
      type: "match",
      sectionId: "pruebas-ml",
      topic: "Las 5 categorías de pruebas en ML",
      difficulty: 1,
      prompt:
        "Empareja cada tipo de prueba de Machine Learning con lo que verifica exactamente.",
      pairs: [
        {
          term: "Pruebas de datos",
          description:
            "Esquema, tipos, rangos, valores ausentes, duplicados y distribuciones.",
        },
        {
          term: "Pruebas de código",
          description:
            "Funciones deterministas como transformaciones, métricas o serialización.",
        },
        {
          term: "Pruebas de modelo",
          description:
            "Rendimiento mínimo, estabilidad y ausencia de predicciones inválidas.",
        },
        {
          term: "Pruebas de integración",
          description:
            "Encaje de todas las etapas juntas: preprocesar, entrenar, evaluar, serializar y recargar.",
        },
        {
          term: "Pruebas de rendimiento",
          description:
            "Tiempo de entrenamiento, memoria, tamaño del artefacto y latencia de predicción.",
        },
      ],
    },
    {
      id: "ml-u5-t3-s3-ms1",
      type: "multi",
      sectionId: "pruebas-ml",
      topic: "Métricas vigiladas en pruebas de rendimiento",
      difficulty: 2,
      prompt:
        "Selecciona los 4 aspectos operativos que revisan las pruebas de rendimiento en un pipeline de ML para detectar regresiones (elige 4).",
      options: [
        "Tiempo de entrenamiento",
        "Consumo de memoria",
        "Tamaño del artefacto del modelo",
        "Tiempo (latencia) de predicción",
        "Proporción de valores duplicados en el CSV de entrada",
        "Número de commits hechos en la rama principal de Git",
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        "Las pruebas de rendimiento monitorizan tiempo de entrenamiento, memoria, tamaño del artefacto y tiempo de predicción para detectar regresiones operativas antes de promover un candidato.",
      optionRationales: [
        "Correcta: Vigila que un cambio no dispare el tiempo de entrenamiento.",
        "Correcta: Detecta picos de memoria que podrían tumbar el proceso.",
        "Correcta: Controla que el artefacto serializado siga dentro de límites asumibles.",
        "Correcta: Detecta regresiones en la latencia de inferencia.",
        "No pertenece: Los duplicados en la entrada pertenecen a pruebas de datos.",
        "No pertenece: El conteo de commits no mide el rendimiento operativo del pipeline.",
      ],
    },

    /* ===================== APARTADO 4: Versionado y experimentos (4) ===================== */
    {
      id: "ml-u5-t3-s4-q1",
      type: "mcq",
      sectionId: "versionado-experimentos",
      topic: "Versionado triple para reproducibilidad",
      difficulty: 1,
      prompt:
        "Conoces el commit exacto de Git que entrenó un modelo en febrero, pero no sabes qué snapshot de datos ni qué configuración se usaron. ¿Puedes garantizar la reproducibilidad del modelo?",
      options: [
        "Sí, porque el commit de Git guarda automáticamente los snapshots completos del dataset.",
        "Sí, porque el archivo binario del modelo reconstruye de forma exacta los datos originales.",
        "No, porque la trazabilidad exige vincular código, datos, config y modelo en cada run.",
        "No, pero basta con fijar random_seed = 42 para regenerar los mismos pesos con datos nuevos.",
      ],
      correctIndex: 2,
      explanation:
        "Para reproducir una ejecución deben vincularse las tres versiones (código por commit, datos por snapshot/hash y modelo con ID y metadatos) junto con su configuración dentro de cada run.",
      optionRationales: [
        "Incorrecta: Git versiona código, no datasets masivos; sin referencia a los datos el commit no basta.",
        "Incorrecta: El archivo del modelo guarda pesos entrenados, no el dataset ni la trazabilidad de cómo se obtuvo.",
        "Correcta: Sin vincular código, datos, configuración y modelo dentro del run, la reproducibilidad queda rota.",
        "Incorrecta: Una semilla con datos distintos produce un modelo completamente diferente.",
      ],
    },
    {
      id: "ml-u5-t3-s4-q2",
      type: "mcq",
      sectionId: "versionado-experimentos",
      topic: "Seguimiento de experimentos fallidos",
      difficulty: 1,
      prompt:
        "En un sistema de seguimiento de experimentos (experiment tracking), ¿por qué se deben conservar también los runs fallidos o descartados?",
      options: [
        "Porque se utilizan para reentrenar automáticamente el baseline cuando hay deriva de datos.",
        "Porque conservan el contexto completo, evitan repetir errores y permiten auditar decisiones.",
        "Porque sin runs fallidos el registro de modelos no puede asignar un ID único al ganador.",
        "Porque las métricas de los runs fallidos se promedian con el ganador para medir estabilidad.",
      ],
      correctIndex: 1,
      explanation:
        "El seguimiento no consiste solo en guardar la mejor métrica: registrar también los experimentos fallidos conserva el contexto completo, evita repetir callejones sin salida y audita por qué se eligió el ganador.",
      optionRationales: [
        "Incorrecta: Un run fallido no se utiliza para reentrenar ni reemplazar el baseline.",
        "Correcta: Guardar runs fallidos documenta qué ya se probó, ahorra cómputo repetido y refuerza la auditoría.",
        "Incorrecta: El registro de modelos asigna IDs únicos a cada candidato de forma independiente de los fallos previos.",
        "Incorrecta: La estabilidad se mide entre folds del mismo modelo, nunca promediando con configuraciones fallidas.",
      ],
    },
    {
      id: "ml-u5-t3-s4-q3",
      type: "mcq",
      sectionId: "versionado-experimentos",
      topic: "Propósito y límites del registro de modelos",
      difficulty: 2,
      prompt:
        "¿Qué describe correctamente el papel del registro de modelos (model registry) dentro de la automatización del entrenamiento?",
      options: [
        "Sobrescribe siempre la versión anterior del archivo del modelo para ahorrar espacio en disco.",
        "Ejecuta el despliegue automático en producción en cuanto un entrenamiento termina sin errores.",
        "Guarda solo el archivo binario de pesos sin necesidad de conservar el pipeline de preprocesamiento.",
        "Organiza versiones, artefactos y estados (candidato, validado, rechazado) vinculados al run.",
      ],
      correctIndex: 3,
      explanation:
        "El registro de modelos guarda el paquete completo de artefactos (modelo, transformador, config, métricas, informes), clasifica estados sin sobrescribir versiones previas y se centra en la trazabilidad, no en el despliegue.",
      optionRationales: [
        "Incorrecta: El registro debe evitar sobrescribir versiones anteriores para permitir auditoría y comparación.",
        "Incorrecta: El foco de esta etapa es la trazabilidad del entrenamiento, no el despliegue automático.",
        "Incorrecta: Sin guardar también el pipeline de transformación y metadatos, el modelo no es reproducible ni usable.",
        "Correcta: Controla versiones, artefactos completos y estados de aprobación vinculados al run, datos y código.",
      ],
    },
    {
      id: "ml-u5-t3-s4-ms1",
      type: "multi",
      sectionId: "versionado-experimentos",
      topic: "Artefactos y ventajas de configuraciones externas",
      difficulty: 2,
      prompt:
        "Selecciona las 4 afirmaciones verdaderas sobre gestión de configuraciones (YAML/JSON) y artefactos del run (elige 4).",
      options: [
        "Separar lógica y configuración permite reutilizar el mismo pipeline en múltiples experimentos",
        "Las configuraciones deben validarse antes de ejecutar para fallar rápido ante valores inválidos",
        "Los artefactos del run incluyen el pipeline de transformación, configuración, métricas e informes",
        "Modificar un archivo de configuración es más seguro y auditable que cambiar constantes en el código",
        "Un archivo YAML de configuración elimina la necesidad de versionar el código en Git",
        "Basta con guardar el archivo binario del modelo porque contiene internamente el diccionario de variables",
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        "Externalizar y validar configuraciones hace el pipeline reutilizable y auditable, y cada run debe conservar todos sus artefactos (modelo, preprocesador, config, métricas, matrices e informes). Esto complementa —nunca sustituye— al versionado de código.",
      optionRationales: [
        "Correcta: Un único pipeline parametrizado ejecuta distintos experimentos cambiando solo el YAML/JSON.",
        "Correcta: Validar la configuración antes de entrenar evita errores tardíos y muestra fallos claros.",
        "Correcta: El resultado trazable incluye mucho más que el archivo binario del modelo.",
        "Correcta: Los cambios en configuración se comparan y auditan con mucha mayor claridad.",
        "Falsa: La configuración complementa al versionado de código, no lo reemplaza.",
        "Falsa: El archivo del modelo por sí solo no sustituye informes, métricas ni diccionarios de variables.",
      ],
    },

    /* ===================== APARTADO 5: Orquestación y reentrenamiento (5) ===================== */
    {
      id: "ml-u5-t3-s5-q1",
      type: "mcq",
      sectionId: "orquestacion-reentrenamiento",
      topic: "Diferencia entre pipeline de ML y orquestador",
      difficulty: 1,
      prompt:
        "¿Cuál es la diferencia fundamental entre un pipeline de Machine Learning y un orquestador de workflows?",
      options: [
        "El pipeline define la lógica del proceso; el orquestador gestiona cuándo y cómo se ejecutan las tareas.",
        "El pipeline ejecuta contenedores en Kubernetes; el orquestador entrena exclusivamente redes neuronales.",
        "El pipeline solo realiza limpieza de datos; el orquestador calcula las métricas y matrices de confusión.",
        "Son sinónimos exactos que describen la misma herramienta para versionar datasets en Git.",
      ],
      correctIndex: 0,
      explanation:
        "No deben confundirse: el pipeline define la lógica de ML (ingesta, preprocesamiento, entrenamiento, evaluación), mientras que el orquestador coordina el DAG (dependencias, planificación, paralelismo, reintentos y alertas).",
      optionRationales: [
        "Correcta: El pipeline encapsula la lógica del flujo de ML; el orquestador coordina su ejecución, dependencias y planificación.",
        "Incorrecta: Los orquestadores (como Airflow) son generales y no entrenan redes neuronales por sí mismos.",
        "Incorrecta: Las métricas y matrices forman parte de la etapa de evaluación del pipeline, no del orquestador.",
        "Incorrecta: No son sinónimos ni se limitan al versionado de datasets (eso corresponde a herramientas como DVC).",
      ],
    },
    {
      id: "ml-u5-t3-s5-q2",
      type: "mcq",
      isScenario: true,
      isPretestCore: true,
      sectionId: "orquestacion-reentrenamiento",
      topic: "Política correcta de reintentos en un DAG",
      difficulty: 2,
      prompt:
        "Caso práctico: En tu DAG nocturno ocurren dos incidentes: (A) un corte temporal de red de 20 segundos al leer la base de datos y (B) una columna clave renombrada que rompe el esquema. ¿Cómo debe configurarse el reintento?",
      options: [
        "Reintentar automáticamente tanto (A) como (B) hasta cinco veces antes de enviar una alerta.",
        "No reintentar ninguno de los dos casos y exigir ejecución manual desde el principio siempre.",
        "Reintentar solo (A) por fallo transitorio; bloquear y alertar en (B) para corregir esquema.",
        "Reintentar solo (B) porque un cambio de esquema suele resolverse tras varias ejecuciones seguidas.",
      ],
      correctIndex: 2,
      explanation:
        "Los reintentos deben reservarse únicamente para errores transitorios (como una caída breve de red). Un esquema inválido es determinista y requiere bloqueo, alerta y corrección, nunca repetición.",
      optionRationales: [
        "Incorrecta: Reintentar un esquema inválido (B) oculta el error y desperdicia recursos porque volverá a fallar siempre.",
        "Incorrecta: Reintentar fallos transitorios breves (A) evita interrupciones manuales innecesarias.",
        "Correcta: (A) es un error transitorio recuperable con retry; (B) es un error de datos que exige bloqueo y corrección.",
        "Incorrecta: Es justo al revés: un esquema roto nunca se arregla solo por repetir la tarea.",
      ],
      variants: [
        {
          prompt:
            "Caso práctico: Tu workflow falla en dos situaciones distintas: (1) un timeout puntual de un servicio de almacenamiento externo y (2) un parámetro incompatible en config.yaml. ¿Dónde corresponde aplicar reintentos automáticos?",
          options: [
            "En ambos por igual, porque cualquier fallo del workflow se amortigua reintentando.",
            "Solo en (2), ya que los errores de configuración suelen autocorregirse en el segundo intento.",
            "En ninguno, porque un orquestador profesional nunca debe ejecutar reintentos automáticos.",
            "Solo en (1) por ser fallo transitorio; (2) exige error claro y corrección manual.",
          ],
          correctIndex: 3,
          explanation:
            "Los reintentos se reservan para fallos transitorios externos (como un timeout momentáneo). Una configuración incompatible es determinista y debe fallar de forma visible para corregirse.",
          optionRationales: [
            "Incorrecta: Reintentar una configuración inválida solo repite el mismo fallo y retrasa la alerta.",
            "Incorrecta: Un YAML incompatible jamás se corrige solo por reejecutar la tarea.",
            "Incorrecta: Reintentar errores transitorios breves es precisamente una de las funciones clave de un orquestador.",
            "Correcta: (1) es transitorio y recuperable con retry; (2) es determinista y requiere corrección explícita.",
          ],
        },
      ],
    },
    {
      id: "ml-u5-t3-s5-q3",
      type: "mcq",
      isScenario: true,
      sectionId: "orquestacion-reentrenamiento",
      topic: "Reentrenamiento automático ≠ aprobación automática",
      difficulty: 1,
      prompt:
        "Caso práctico: Un activador semanal dispara el reentrenamiento automático con nuevos datos y el pipeline finaliza sin errores. ¿Debe promoverse automáticamente el nuevo modelo?",
      options: [
        "Sí, porque cualquier modelo entrenado con datos más recientes supera siempre al anterior.",
        "No: genera un candidato evaluado que debe superar el baseline y revisión si hay alto impacto.",
        "Sí, siempre que el orquestador no haya necesitado ningún reintento durante la fase de ingesta.",
        "No, pero solo si los datos nuevos ocupan menos espacio en disco que el lote anterior.",
      ],
      correctIndex: 1,
      explanation:
        "Reentrenar no implica aceptar automáticamente el nuevo modelo: el candidato puede ser peor o más inestable. Debe evaluarse frente al baseline, registrarse y pasar criterios explícitos (y supervisión humana en alto impacto).",
      optionRationales: [
        "Incorrecta: Más datos recientes pueden contener ruido, cambios bruscos o degradar métricas críticas.",
        "Correcta: El reentrenamiento produce un candidato trazable que solo avanza si supera las reglas de aceptación frente al baseline.",
        "Incorrecta: Que la ingesta no requiera reintentos solo indica éxito técnico, no calidad estadística del candidato.",
        "Incorrecta: La aceptación depende de criterios de calidad y estabilidad frente al baseline, no del peso en disco.",
      ],
    },
    {
      id: "ml-u5-t3-s5-ms1",
      type: "multi",
      sectionId: "orquestacion-reentrenamiento",
      topic: "Activadores válidos de planificación y reentrenamiento",
      difficulty: 1,
      prompt:
        "Selecciona los 4 activadores (triggers) válidos para planificar o disparar un reentrenamiento automático documentado (elige 4).",
      options: [
        "Calendario u horario periódico",
        "Llegada de nuevos datos",
        "Cambio de variables o de configuración",
        "Solicitud manual o señal externa",
        "Cada vez que una prueba unitaria de código se ejecuta en integración continua",
        "Tras cada predicción individual servida en producción sin esperar validación de lote",
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        "La planificación y el reentrenamiento pueden activarse por horario/calendario, llegada de nuevos datos, cambio de variables/configuración, solicitud manual o señal externa, y todo activador debe quedar documentado.",
      optionRationales: [
        "Correcta: El calendario (p. ej. semanal o mensual) es un activador clásico.",
        "Correcta: La llegada de un nuevo lote validado puede disparar el flujo.",
        "Correcta: Actualizar variables o configuración justifica lanzar un nuevo run trazable.",
        "Correcta: Una solicitud manual o señal externa (p. ej. alerta de degradación) es un trigger válido.",
        "No corresponde: Las pruebas unitarias validan lógica en CI con datos pequeños; no deben disparar reentrenamientos completos.",
        "No corresponde: Reentrenar por cada inferencia individual sin validar lotes ni costes es inviable en un pipeline batch.",
      ],
    },
    {
      id: "ml-u5-t3-s5-m1",
      type: "match",
      sectionId: "orquestacion-reentrenamiento",
      topic: "Conceptos clave de orquestación DAG",
      difficulty: 1,
      prompt:
        "Empareja cada concepto de orquestación con su función dentro de un workflow de entrenamiento.",
      pairs: [
        {
          term: "Nodos y aristas del DAG",
          description:
            "Representan tareas y sus dependencias para garantizar el orden correcto sin ciclos.",
        },
        {
          term: "Reintentos (Retries)",
          description:
            "Repetición automática reservada solo para fallos transitorios de red o fuentes caídas.",
        },
        {
          term: "Timeouts y alertas",
          description:
            "Evitan que un proceso bloqueado durante horas permanezca invisible al equipo.",
        },
        {
          term: "Reanudación por etapa",
          description:
            "Permite volver a ejecutar únicamente desde la tarea fallida sin repetir todo desde cero.",
        },
      ],
    },

    /* ===================== APARTADO 6: Herramientas y buenas prácticas (4) ===================== */
    {
      id: "ml-u5-t3-s6-q1",
      type: "mcq",
      isScenario: true,
      sectionId: "herramientas-buenas-practicas",
      topic: "Selección proporcional de herramientas (MLflow vs. Kubeflow)",
      difficulty: 2,
      prompt:
        "Caso práctico: Un equipo pequeño todavía está estabilizando su primer modelo tabular y cambia la lógica cada semana, pero propone instalar Kubeflow sobre Kubernetes desde el primer día. ¿Cuál es el diagnóstico correcto?",
      options: [
        "Buena decisión, porque Kubeflow elimina la necesidad de validar datos ni definir baselines.",
        "Aumenta la deuda técnica: conviene estabilizar primero el proceso y usar herramientas proporcionales.",
        "Obligatorio, porque MLflow y DVC únicamente funcionan encima de un clúster de Kubernetes.",
        "Correcto, porque automatizar cuanto antes una lógica cambiante acelera el descubrimiento de variables.",
      ],
      correctIndex: 1,
      explanation:
        "La complejidad de la herramienta debe ser proporcional a la complejidad del proceso, y automatizar un proceso aún inestable solo aumenta la deuda técnica y permite equivocarse más rápido.",
      optionRationales: [
        "Incorrecta: Ninguna plataforma distribuye ni sustituye las validaciones de datos ni el diseño metodológico.",
        "Correcta: Primero se estabiliza la lógica y se adoptan herramientas acordes a la escala y madurez del equipo.",
        "Incorrecta: MLflow y DVC funcionan perfectamente en local o servidores ligeros sin necesidad de Kubernetes.",
        "Incorrecta: Automatizar lógica inestable genera retrabajo constante y deuda técnica.",
      ],
    },
    {
      id: "ml-u5-t3-s6-q2",
      type: "mcq",
      isScenario: true,
      sectionId: "herramientas-buenas-practicas",
      topic: "Idempotencia ante reintentos de escritura en lotes",
      difficulty: 2,
      prompt:
        "Caso práctico: Una tarea del pipeline escribe las predicciones de un lote en la tabla de salida, pero pierde la conexión justo antes de confirmar el éxito y el orquestador la reintenta. ¿Qué diseño garantiza idempotencia y evita duplicados?",
      options: [
        "Añadir (append) las filas nuevas al final de la tabla conservando la misma semilla aleatoria.",
        "Escribir cada intento en una carpeta nueva etiquetada con la marca temporal de ejecución.",
        "Actualizar o sobrescribir por clave única de lote y observación (upsert / reemplazo de partición).",
        "Aumentar el timeout de red de la tarea para reducir la probabilidad de que ocurra un reintento.",
      ],
      correctIndex: 2,
      explanation:
        "Una tarea idempotente produce el mismo estado limpio al repetirse con las mismas entradas. Usar upsert por clave única o reemplazo atómico de la partición del lote evita duplicar registros tras un reintento.",
      optionRationales: [
        "Incorrecta: Hacer append al reintentar duplica todas las predicciones del lote aunque la semilla sea idéntica.",
        "Incorrecta: Crear una carpeta distinta por hora deja múltiples copias del mismo lote y rompe la unicidad de salida.",
        "Correcta: Sobrescribir la partición o hacer upsert por clave única hace que 1 o N intentos dejen exactamente el mismo estado.",
        "Incorrecta: Subir el timeout reduce algunos cortes, pero no garantiza idempotencia cuando el reintento finalmente sucede.",
      ],
    },
    {
      id: "ml-u5-t3-s6-q3",
      type: "mcq",
      isScenario: true,
      sectionId: "herramientas-buenas-practicas",
      topic: "Elegir herramienta según necesidad (MLflow, DVC, Airflow, Kubeflow)",
      difficulty: 1,
      prompt:
        "Caso práctico: Quieres versionar datasets grandes junto a Git y definir etapas reproducibles del pipeline desde el repositorio, sin montar un clúster Kubernetes ni un servidor dedicado de planificación DAG. ¿Qué herramienta encaja mejor?",
      options: [
        "DVC, orientado al versionado de datos y pipelines reproducibles vinculados a Git.",
        "Kubeflow Pipelines, enfocado en pipelines de ML distribuidos sobre Kubernetes.",
        "Apache Airflow, centrado en orquestación general de DAGs, horarios y alertas.",
        "MLflow, enfocado principalmente en seguimiento de experimentos y registro de modelos.",
      ],
      correctIndex: 0,
      explanation:
        "DVC se orienta específicamente al versionado de datos junto a Git y a pipelines reproducibles. MLflow cubre seguimiento de experimentos y registro de modelos; Airflow orquesta DAGs y calendarios; Kubeflow ejecuta pipelines sobre Kubernetes.",
      optionRationales: [
        "Correcta: DVC cubre justo el versionado de datasets junto a Git y etapas reproducibles sin requerir Kubernetes ni scheduler externo.",
        "Incorrecta: Kubeflow está diseñado específicamente para ejecutar pipelines distribuidos sobre Kubernetes.",
        "Incorrecta: Airflow es un orquestador de DAGs y calendarios, no una herramienta de versionado de datos junto a Git.",
        "Incorrecta: MLflow destaca en experiment tracking y model registry, pero no sustituye el versionado de datos estilo Git de DVC.",
      ],
    },
    {
      id: "ml-u5-t3-s6-ms1",
      type: "multi",
      sectionId: "herramientas-buenas-practicas",
      topic: "Buenas prácticas clave de automatización en ML",
      difficulty: 1,
      prompt:
        "Selecciona las 4 buenas prácticas recomendadas para construir una automatización de entrenamiento fiable (elige 4).",
      options: [
        "Estabilizar el proceso antes de formalizarlo y automatizarlo",
        "Diseñar tareas pequeñas, verificables e idempotentes con fallos visibles",
        "Versionar y vincular código, datos, configuraciones y modelos en cada run",
        "Mantener supervisión humana y criterios explícitos en decisiones de alto impacto",
        "Automatizar cuanto antes la lógica exploratoria aunque cambie cada hora",
        "Configurar reintentos infinitos en todas las etapas para ocultar fallos de esquema",
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        "Una automatización sólida estabiliza primero, usa tareas pequeñas e idempotentes, vincula todas las versiones y conserva supervisión humana. Automatizar lógica inestable u ocultar errores con reintentos produce deuda técnica y fallos repetibles.",
      optionRationales: [
        "Correcta: Automatizar algo inestable solo permite equivocarse más rápido y de forma repetible.",
        "Correcta: Facilita depurar, reanudar y evitar fallos silenciosos.",
        "Correcta: Garantiza trazabilidad completa de cualquier resultado.",
        "Correcta: La automatización no elimina la revisión humana cuando el impacto es elevado.",
        "Mala práctica: La exploración cambiante pertenece al notebook hasta estabilizarse.",
        "Mala práctica: Los reintentos son solo para errores transitorios, nunca para esconder datos inválidos.",
      ],
    },

    /* ===================== GLOSARIO: Emparejar términos (2 bloques × 5 = 10) ===================== */
    {
      id: "ml-u5-t3-g-m1",
      type: "match",
      sectionId: "glosario",
      topic: "Glosario · Pipelines, contratos y trazabilidad",
      difficulty: 1,
      prompt:
        "Empareja cada término clave de automatización (parte 1) con su definición.",
      pairs: [
        {
          term: "Pipeline de entrenamiento (Training pipeline)",
          description:
            "Cadena explícita de etapas con entradas, salidas, validaciones y artefactos.",
        },
        {
          term: "Contrato de datos (Data contract)",
          description:
            "Reglas explícitas de esquema, tipos, rangos y calidad comprobadas antes de entrenar.",
        },
        {
          term: "Seguimiento de experimentos (Experiment tracking)",
          description:
            "Registro trazable de cada run incluyendo parámetros, métricas, artefactos y fallos.",
        },
        {
          term: "Registro de modelos (Model registry)",
          description:
            "Repositorio versionado de modelos y artefactos con estados (candidato, validado, rechazado).",
        },
        {
          term: "Grafo acíclico dirigido (DAG)",
          description:
            "Estructura de tareas (nodos) y dependencias (aristas) que ordena un workflow sin ciclos.",
        },
      ],
    },
    {
      id: "ml-u5-t3-g-m2",
      type: "match",
      sectionId: "glosario",
      topic: "Glosario · Herramientas y operación del workflow",
      difficulty: 1,
      prompt:
        "Empareja cada herramienta o concepto operativo (parte 2) con su papel principal.",
      pairs: [
        {
          term: "MLflow",
          description:
            "Seguimiento de experimentos, métricas, artefactos y registro de modelos.",
        },
        {
          term: "DVC (Data Version Control)",
          description:
            "Versionado de datos y definición de pipelines reproducibles.",
        },
        {
          term: "Apache Airflow",
          description:
            "Orquestador general que gestiona DAGs, planificación, estados y reintentos.",
        },
        {
          term: "Kubeflow Pipelines",
          description:
            "Definición y ejecución de pipelines de ML distribuidos sobre Kubernetes.",
        },
        {
          term: "Idempotencia (Idempotency)",
          description:
            "Repetir una tarea con las mismas entradas produce el mismo estado limpio sin efectos colaterales.",
        },
      ],
    },
  ],
};
