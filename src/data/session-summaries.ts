import type { SessionSummary } from "@/types/calendar";

/**
 * Structured short class summaries generated from M12 class recordings.
 * Keyed by `session.id` from `src/data/sessions.ts`.
 * Resource links point directly to login-gated Canvas items.
 */
export const SESSION_SUMMARIES: Record<string, SessionSummary> = {
  // ===================== INTRO TO DATA SCIENCE & AI (CLASSES 1–6) =====================
  "2026-11-02-mon": {
    sessionId: "2026-11-02-mon",
    stream: "M12",
    oneLiner:
      "Presentamos la estructura del módulo, arrancamos la Unidad 1 definiendo qué es realmente la ciencia de datos frente al modelo tradicional de decisiones y recorrimos los cuatro niveles de la escalera analítica.",
    topics: [
      {
        title: "Estructura del módulo y enfoque de estudio",
        points: [
          "La asignatura consta de 5 unidades: la evaluación combina un examen tipo test sobre los PDFs teóricos (~60 %) y cuatro actividades prácticas en las unidades 2 a 5 (~40 %).",
          "Python no es el foco del examen teórico de este bloque, pero conviene dominarlo desde ya (listas, tuplas, diccionarios, conjuntos, archivos y Pandas) porque será indispensable en los módulos siguientes.",
          "Consejo práctico de programación: antes de escribir código, diseña la solución en papel pensando qué estructura de datos encaja mejor con el problema.",
        ],
      },
      {
        title: "¿Qué es la Ciencia de Datos y de dónde viene?",
        tag: "UD1.1",
        points: [
          "No es «estadística con otro nombre»: une **estadística y matemáticas** (rigor analítico), **informática** (algoritmos, ingeniería y manejo de datos) y **conocimiento del negocio/sector** (saber qué pregunta merece la pena responder).",
          "El término precede al boom del Big Data: John Tukey ya impulsó en 1962 el análisis empírico de datos y en 1977 el Análisis Exploratorio de Datos (EDA); la IFCS adoptó *Data Science* en 1996; Jeff Wu (1997) y William Cleveland (2001) consolidaron la disciplina, y Doug Laney (2001) definió las **3 V del Big Data** (Volumen, Velocidad y Variedad).",
        ],
      },
      {
        title: "Decidir con datos (Antes vs. Después)",
        points: [
          "El enfoque tradicional depende de la intuición, la jerarquía (*efecto HiPPO*, la opinión de quien más rango/sueldo tiene en la sala) e informes mensuales estáticos que obligan a reaccionar tarde.",
          "Una cultura *data-driven* combina evidencia cuantitativa, análisis en tiempo real, variables externas (clima, geografía, contexto geopolítico) y procesos bien definidos para anticiparse y personalizar decisiones en sectores como banca, logística, sanidad, compras o gestión de incidencias.",
        ],
      },
      {
        title: "Los 4 tipos de analítica (escalera de madurez)",
        points: [
          "**Descriptiva:** *¿Qué pasó?* Resume hechos históricos en cuadros de mando, medias o paneles.",
          "**Diagnóstica:** *¿Por qué pasó?* Busca factores y causas detrás de una variación.",
          "**Predictiva:** *¿Qué es probable que pase?* Estima resultados futuros a partir del pasado y debe ir siempre acompañada de su **margen de error** (mayor cuanto más lejano es el horizonte).",
          "**Prescriptiva:** *¿Qué debemos hacer?* Simula escenarios y recomienda la acción óptima (ej. rutas que minimizan costes o precios dinámicos).",
          "**Ojo en análisis y noticias:** que dos variables suban a la vez indica **correlación**, nunca implica por sí solo **causalidad**.",
        ],
      },
    ],
    nextSteps: [
      "Continuar con la segunda parte de `UD1.1` (metodología de proyectos de datos **CRISP-DM**) y entrar en `UD1.2` (**Arquitectura en la Ciencia de Datos**).",
      "Revisar los PDFs teóricos de la Unidad 1 en Canvas y tantear los notebooks iniciales de Python según tu nivel previo.",
    ],
    resources: [
      {
        label: "Teoría Unidad 1 (Introducción a la ciencia de datos)",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473437",
      },
      {
        label: "Slides de clase UD1.1",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4527643",
      },
      {
        label: "Guía de aprendizaje de la asignatura",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4546530",
      },
      {
        label: "Notebooks de Python (introducción, estructuras, NumPy y Pandas)",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4527635",
      },
    ],
  },

  "2026-11-03-tue": {
    sessionId: "2026-11-03-tue",
    stream: "M12",
    oneLiner:
      "Cerramos la Unidad 1 viendo cómo se estructura un proyecto de datos con CRISP-DM (con taller práctico en grupo) y cubrimos la arquitectura de datos desde Warehouse/Lake/Lakehouse hasta SQL, NoSQL y el teorema CAP.",
    topics: [
      {
        title: "Metodología CRISP-DM y ciclo de proyecto",
        tag: "UD1.1",
        points: [
          "Un proyecto de datos **no** empieza eligiendo algoritmo: primero se traduce una necesidad ambigua de negocio en una pregunta medible y acotada en el tiempo, con métricas de negocio (ROI, retención) y métricas analíticas.",
          "**CRISP-DM** es un ciclo iterativo de 6 fases (Negocio → Datos → Preparación → Modelado → Evaluación → Implantación; alternativa ágil: **OSEMN**). Si en evaluación no se responde al negocio, se vuelve atrás.",
          "**Preparación de datos** es la fase que consume más esfuerzo (selección, limpieza de nulos/atípicos/duplicados, variables derivadas e integración). Un algoritmo potente no compensa datos erróneos o sesgados, aunque en dominios con ruido inevitable (imágenes médicas, sísmica) puede extraerse valor parcial si se controla el margen de error.",
          "En **modelado**, se separa entrenamiento y test (habitualmente ~80/20 o 70/30). Acertar el **100 % en entrenamiento** es mala señal: indica sobreajuste (*overfitting*) y memorización del ruido.",
          "**Analista vs. Científico de datos:** el analista mira el pasado y soporta operaciones con cuadros de mando; el científico diseña experimentos, modela matemáticamente y predice escenarios futuros.",
        ],
      },
      {
        title: "Arquitectura de datos y evolución",
        tag: "UD1.2",
        points: [
          "Toda arquitectura combina **4 capas** (ingesta, almacenamiento, procesamiento, consumo) bajo **3 principios** (escalabilidad, disponibilidad/tolerancia a fallos, seguridad y gobernanza).",
          "Evolución histórica: modelo relacional (Codd, 1970) → Data Warehouse (Inmon/Kimball, años 90) → Big Data distribuido con Hadoop (2006) → nube elástica AWS/Azure/GCP (años 2010) → **Data Lakehouse** actual.",
        ],
      },
      {
        title: "Data Warehouse vs. Data Lake vs. Data Swamp",
        points: [
          "**Data Warehouse:** datos estructurados (habitualmente en esquema en estrella), limpios y transformados antes de guardar (**ETL**, *schema-on-write*). Ideal para históricos financieros e informes fiables, pero más rígido y costoso de rediseñar.",
          "**Data Lake:** guarda datos estructurados, semiestructurados y no estructurados en bruto y transforma al consumir (**ELT**, *schema-on-read*). Flexible y económico para ML/exploración, pero sin gobernanza degenera en un **Data Swamp** (pantano caótico de ficheros sin dueño ni fiabilidad).",
          "**Arquitectura híbrida / Medallón:** combina flexibilidad del Lake (capas *Bronze/Silver*) con fiabilidad estructurada tipo Warehouse (*Gold*) para dar servicio tanto a BI como a ML.",
        ],
      },
      {
        title: "Bases de datos SQL, NoSQL y Teorema CAP",
        tag: "UD1.2",
        points: [
          "**SQL (relacionales):** tablas fijas, integridad y propiedades **ACID** (Atomicidad, Consistencia, Aislamiento, Durabilidad). Clave cuando una operación no puede fallar a medias (ej. transferencias bancarias).",
          "**NoSQL:** escalado horizontal y esquema flexible. Tipos clave: **documental** (JSON: MongoDB), **clave-valor** (lectura ultra rápida: Redis, DynamoDB), **por columnas** (ingesta masiva de sensores: Cassandra, HBase), **columnar analítica** (agregaciones rápidas: BigQuery) y **grafos** (relaciones y recomendaciones: Neo4j).",
          "**Teorema CAP:** ante una partición de red (**P**), un sistema distribuido debe elegir entre **Consistencia (C)** (todos ven el mismo dato, ej. banca) o **Disponibilidad (A)** (el sistema sigue respondiendo aunque tarde en sincronizar, ej. redes sociales o *ticketing*).",
        ],
      },
    ],
    nextSteps: [
      "Repasar los PDFs completos de la **Unidad 1** (incluida `UD1.3` sobre entornos de desarrollo y los notebooks de Python en material complementario).",
      "La próxima semana arranca la **Unidad 2 (Ingeniería en la ciencia de datos)** tras la sesión de certificación Cloud del jueves.",
    ],
    resources: [
      {
        label: "Teoría UD1.1 (Introducción a la ciencia de datos)",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473437",
      },
      {
        label: "Teoría UD1.2 (Arquitectura en la ciencia de datos)",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473439",
      },
      {
        label: "Teoría UD1.3 (Entornos de desarrollo y programación)",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473440",
      },
      {
        label: "Slides de clase UD1.1",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4527643",
      },
      {
        label: "Notebooks de Python (NumPy, Matplotlib, Archivos y Pandas)",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4542195",
      },
    ],
  },

  "2026-11-09-mon": {
    sessionId: "2026-11-09-mon",
    stream: "M12",
    oneLiner:
      "Cerramos la arquitectura en la nube de la Unidad 1 (IaaS/PaaS/SaaS, modelos de despliegue, *batch* vs. *streaming*, responsabilidad compartida y diseño por casos de uso) y arrancamos la Unidad 2 con el *pipeline* de ingesta, formatos como Parquet, extracción (SQL/API/scraping/CDC) y validación de entrada.",
    topics: [
      {
        title: "Evaluación del módulo y uso de IA",
        points: [
          "Evaluación continua (`40 %`): Unidad 1 sin actividad; Unidad 2 práctica (`10 %`); Unidad 3 cuestionario (`5 %`); Unidad 4 cuestionario (`5 %`); Unidad 5 trabajo práctico (`20 %`). El examen final tipo test en abril supone el `60 %`.",
          "Si se usa IA como apoyo puntual, no debe sustituir explicaciones ni código pedido en una práctica, y debe documentarse qué herramienta se usó, dónde y por qué.",
        ],
      },
      {
        title: "Modelos de servicio en la nube",
        tag: "UD1.2",
        points: [
          "La frontera entre **IaaS**, **PaaS** y **SaaS** depende de **quién gestiona cada capa** (hardware, sistema operativo/entorno, aplicación y datos):",
          "**IaaS:** alquilas infraestructura vacía y administras sistema y software (p. ej., servidor virtual).",
          "**PaaS:** el proveedor gestiona plataforma y base de datos/entorno, y tú aportas código o datos (p. ej., Azure SQL Database o Amazon SageMaker).",
          "**SaaS:** consumes la aplicación lista desde la nube sin administrar infraestructura (p. ej., Gmail o Word Online).",
        ],
      },
      {
        title: "Despliegue, elasticidad y procesamiento",
        tag: "UD1.2",
        points: [
          "**Nube pública, privada e híbrida:** combinar entornos permite aislar datos sensibles (p. ej., historiales clínicos en privada) y aprovechar la pública para servicios abiertos.",
          "**Elasticidad:** ajustar recursos a picos de demanda (como *Black Friday*) evita pagar capacidad ociosa o quedarse corto.",
          "**Batch vs. Streaming:** *batch* acumula y procesa de forma programada (nóminas, informes nocturnos, copias); *streaming* procesa cada evento al instante (fraude, sensores de averías, mapa en tiempo real, recomendaciones en vivo).",
        ],
      },
      {
        title: "Seguridad y gobierno del dato",
        tag: "UD1.2",
        points: [
          "**Responsabilidad compartida:** el proveedor protege centros de datos, hardware y replicación; la organización gestiona cifrado, contraseñas, control de acceso por roles (RBAC) y uso correcto del dato.",
          "**Cuatro pilares:** seguridad, calidad, gobernanza (propietario y reglas de ciclo de vida) y catálogo (metadatos + **linaje**).",
          "**Perfiles:** el *arquitecto de datos* define el diseño global y estándares; el *ingeniero de datos* construye y mantiene los *pipelines* ETL/ELT.",
        ],
      },
      {
        title: "Ingesta y extracción de datos",
        tag: "UD2.1",
        points: [
          "Un *pipeline* sigue el flujo **fuentes → extracción y transporte → validación → almacenamiento**, cumpliendo cuatro propiedades: **completitud**, **idempotencia** (re-ejecutar no duplica), **escalabilidad** y **trazabilidad**.",
          "**Formatos:** frente a CSV (orientado a filas), **Apache Parquet** almacena por **columnas**, reduciendo costes y acelerando consultas analíticas en *Data Lakes* masivos.",
          "**Estrategias en BD:** carga completa (*full load*), carga incremental (por marca temporal de modificación) o **CDC (*Change Data Capture*)** leyendo el diario de altas, cambios y bajas.",
          "**APIs vs. Web Scraping:** priorizar siempre APIs oficiales (autenticación, paginación y *rate limits*); que una web sea pública no implica vía libre para *scraping* (revisar `robots.txt`, términos de servicio y RGPD).",
          "**ETL vs. ELT y validación («control en la puerta»):** ELT domina en la nube, aunque ETL sigue vigente cuando hay que filtrar o transformar antes de guardar. **Validar no es limpiar**: al entrar se comprueba **esquema**, **campos obligatorios**, **rangos** y **unicidad** (herramientas como *Great Expectations*, *Pydantic* o *Pandera*).",
        ],
      },
    ],
    nextSteps: [
      "Leer la teoría oficial de la **Unidad 1** y la **Unidad 2** en el Campus Virtual y repasar los *notebooks* de Python en **Google Colab** (`1_2_3` hasta `8_Pandas`) para la sesión práctica de limpieza de datos.",
    ],
    resources: [
      {
        label: "Arquitectura en la ciencia de datos (UD1.2)",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473439",
      },
      {
        label: "Ingesta y extracción de datos (UD2.1)",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473445",
      },
      {
        label: "Slides de clase UD2.1 (Ingesta y Extracción)",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4568779",
      },
      {
        label: "Notebooks Python · Parte 1 (1_2_3)",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4527635",
      },
      {
        label: "Notebooks Python · Parte 2",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4527636",
      },
      {
        label: "Notebooks Python · Parte 3",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4533705",
      },
      {
        label: "Notebooks Python · Parte 4",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4533706",
      },
      {
        label: "Notebooks Python · 8_Pandas",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4542195",
      },
    ],
  },

  "2026-11-12-thu": {
    sessionId: "2026-11-12-thu",
    stream: "M12",
    oneLiner:
      "Sesión 100 % práctica de limpieza, transformación y validación de datos (`UD2.2`) en Google Colab utilizando **Pandas**, **NumPy** y **Matplotlib**, con trazabilidad en bitácora y reto autónomo de verificación.",
    topics: [
      {
        title: "Formato del examen y actividades",
        points: [
          "El examen final de abril (`60 %`) será tipo test de opción múltiple (las respuestas correctas suman y las incorrectas restan).",
          "La evaluación continua (`40 %`) se compone de la práctica de Unidad 2 (`10 %`), dos cuestionarios de 10 preguntas en Unidades 3 y 4 (`5 %` cada uno) y la práctica de Unidad 5 (`20 %`).",
        ],
      },
      {
        title: "Diagnóstico inicial con Pandas",
        tag: "UD2.2",
        points: [
          "Cargar el CSV con `pd.read_csv()` y trabajar siempre sobre una copia (`df.copy()`) para conservar los datos originales intactos como referencia.",
          "Revisar dimensiones (`.shape`) y tipos (`.dtypes`): un único decimal con coma (`0,50`) convierte toda una columna numérica en `object` (texto) e impide calcular importes.",
          "Detectar nulos (`isna().sum()`), duplicados exactos (`duplicated()`), inconsistencias de texto (`value_counts()`) y valores extremos comparando media vs. mediana (`describe()`).",
        ],
      },
      {
        title: "Limpieza y estandarización",
        points: [
          "**Duplicados:** `drop_duplicates()` elimina filas idénticas en todas sus columnas; si dos compras reales coinciden en fecha, tienda, producto y cantidad, hace falta un identificador único (ticket u hora) para distinguirlas.",
          "**Texto:** encadenar `.str.strip().str.title()` (o `.capitalize()`) elimina espacios y unifica mayúsculas; las abreviaturas, tildes o plurales se resuelven con un diccionario de equivalencias y `.replace()`.",
          "**Decimales y fechas:** sustituir `,` por `.` antes de convertir a `float`. En fechas heterogéneas, **nunca** dejar que `to_datetime` adivine el formato sin control (puede invertir día y mes, p. ej., 3 de enero → 1 de marzo); conviene parsear cada formato esperado por separado con `errors='coerce'` y combinarlos con `.fillna()`.",
        ],
      },
      {
        title: "Imputación, atípicos, reglas de negocio y bitácora",
        points: [
          "**Contexto de negocio antes de borrar o imputar:** un nulo con valor conocido en catálogo se rellena por regla de negocio; una cantidad desconocida se deja como `NaN` y se documenta. Un precio `10x` es errata; un pedido grande puntual se conserva; una cantidad negativa puede ser una devolución válida.",
          "**Reglas de validación:** comprobar programáticamente rangos de precios, mes/año esperados, unicidad de ID (`is_unique`) y tiendas válidas.",
          "**Transformación y bitácora:** derivar columnas útiles (p. ej., `importe = cantidad * precio`), guardar con `.to_csv(..., index=False)` sin sobrescribir el original y registrar cada regla o cambio en una **bitácora** (problema, decisión, justificación y alcance).",
        ],
      },
      {
        title: "Cálculo vectorizado con NumPy y gráficos con Matplotlib",
        points: [
          "Un `np.array` aplica operaciones elemento a elemento (a diferencia de las listas de Python, donde `* 2` duplica la lista).",
          "Usar `np.nanmean()` y `np.nanpercentile()` cuando existan nulos para que no propaguen `NaN`.",
          "**Detección de atípicos por IQR:** `IQR = Q3 - Q1`; los límites `Q1 - 1.5 * IQR` y `Q3 + 1.5 * IQR` marcan valores estadísticamente sospechosos (no necesariamente erróneos), visualizables con `plt.boxplot()` y `plt.axhline()`.",
          "Comparar gráficos de barras antes y después de limpiar demuestra cómo el ruido fragmenta las categorías y distorsiona las decisiones.",
        ],
      },
    ],
    nextSteps: [
      "Completar el reto práctico con el dataset de febrero (`ventas_tienda_febrero.csv`) incluyendo limpieza, validación y bitácora.",
      "Leer los contenidos de la **Unidad 3 (Fundamentos de la IA)** antes de la siguiente sesión y estar atentos a la publicación de la práctica de Unidad 2.",
    ],
    resources: [
      {
        label: "Teoría Unidad 2 · Limpieza y preparación del dato",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473446",
      },
      {
        label: "Slides de clase UD2.2 (Limpieza y Preparación)",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4568780",
      },
      {
        label: "Notebook de la práctica (Frutería)",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4552630",
      },
      {
        label: "Notebook solución (Frutería)",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4552629",
      },
      {
        label: "Dataset · ventas_tienda.csv",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4552631",
      },
      {
        label: "Dataset · ventas_tienda_febrero.csv",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4552632",
      },
      {
        label: "Teoría Unidad 3 (próxima sesión)",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473454",
      },
    ],
  },

  "2026-11-16-mon": {
    sessionId: "2026-11-16-mon",
    stream: "M12",
    oneLiner:
      "Cerramos dudas clave sobre la Actividad 1 y cubrimos la Unidad 3 al completo: historia de la IA, paradigmas de aprendizaje, funcionamiento interno de los LLM, *Prompt Engineering* y generación multimodal.",
    topics: [
      {
        title: "Criterios prácticos para la Actividad 1",
        tag: "UD2",
        points: [
          "No hace falta buscar un dataset «desastroso»: basta un conjunto real (orientativamente ≥ 400–500 filas, de fuente fiable y no un ejemplo clásico sobreexplotado) con imperfecciones reales como nulos, números guardados como texto, duplicados o valores imposibles (p. ej. superficies negativas).",
          "Documentar fuente, fecha de descarga, decisiones de limpieza y supuestos de negocio; recordar que **CRISP-DM** es iterativo y que todas las decisiones técnicas deben responder a la pregunta de negocio.",
        ],
      },
      {
        title: "Paradigmas de aprendizaje automático",
        tag: "UA3_T01–T04",
        points: [
          "**Supervisado:** aprende con datos etiquetados (*clasificación* para categorías, *regresión* para valores numéricos continuos).",
          "**No supervisado:** busca estructura sin etiquetas (*clustering*, detección de anomalías, reducción de dimensionalidad).",
          "**Por refuerzo:** un agente interactúa con un entorno y optimiza sus decisiones mediante recompensas y penalizaciones.",
          "Jerarquía conceptual: Inteligencia Artificial → *Machine Learning* → *Deep Learning* → IA Generativa.",
        ],
      },
      {
        title: "Modelos discriminativos vs. generativos y funcionamiento de un LLM",
        tag: "UA3_T05",
        points: [
          "Los modelos **discriminativos** clasifican o predicen categorías; los **generativos** producen contenido nuevo (*Transformers*, autorregresivos, difusión, *GAN* y *VAE*).",
          "Un **LLM** no «piensa» ni busca en una base de datos literal: predice paso a paso el siguiente *token* más probable según el contexto en 4 fases: **tokenización** → **embeddings** (vectores donde cercanía = similitud semántica) → **atención** → **generación autorregresiva**.",
          "**Criterio de ingeniería:** un LLM no siempre es la mejor opción; si un problema tabular clásico se resuelve con modelos supervisados tradicionales, estos suelen ser más baratos, explicables y fáciles de mantener con privacidad local.",
        ],
      },
      {
        title: "Limitaciones y adaptación de modelos fundacionales",
        points: [
          "Riesgos inherentes: **alucinaciones**, **ventana de contexto** finita (memoria de corto plazo), fecha de corte del entrenamiento y herencia de **sesgos** de los datos.",
          "Diferencia clave: el *prompting* (meter ejemplos o documentos en el contexto) **no modifica** el modelo; sí lo hacen el *Fine-tuning* (reentrenamiento con datos de dominio), el *Instruction Tuning* (pares orden-respuesta) y el **RLHF** (ajuste por refuerzo con retroalimentación humana).",
        ],
      },
      {
        title: "Prompt Engineering y multimodalidad",
        tag: "UD3",
        points: [
          "Un buen *prompt* combina 4 ingredientes: **contexto**, **instrucciones concretas**, **formato de salida** y **restricciones**.",
          "Técnicas principales: *Zero-shot*, *Few-shot* (ejemplos resueltos), asignación de **rol** y **cadena de razonamiento** (*Chain-of-Thought*, paso a paso para detectar ambigüedades y mejorar cálculos/lógica).",
          "Más allá del texto: los modelos **multimodales** procesan y generan imágenes (difusión desde ruido + edición con máscaras/*inpainting*), audio, vídeo y código, siempre bajo **revisión humana** obligatoria y control de privacidad/costes.",
        ],
      },
    ],
    nextSteps: [
      "Leer los contenidos de la **Unidad 4 (Ética y legalidad en la IA)** y la **Unidad 5 (Casos de uso de IA)** para trabajar casos prácticos en sesión.",
      "Completar los cuestionarios de las Unidades 3 y 4 cuando queden habilitados en el Campus Virtual.",
    ],
    resources: [
      {
        label: "Slides de clase (IA generativa aplicada)",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4568751",
      },
      {
        label: "Teoría Unidad 3 · IA y razonamiento",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473454",
      },
      {
        label: "Teoría Unidad 3 · Historia de la IA",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473455",
      },
      {
        label: "Teoría Unidad 3 · Principios y conceptos",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473456",
      },
      {
        label: "Teoría Unidad 3 · Fundamentos de IA",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473457",
      },
      {
        label: "Teoría Unidad 3 · IA generativa aplicada",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473458",
      },
      {
        label: "Actividad 1 (Dataset real · Unidad 2)",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473450",
      },
      {
        label: "Cuestionario Unidad 3",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473460",
      },
    ],
  },

  "2026-11-19-thu": {
    sessionId: "2026-11-19-thu",
    stream: "M12",
    oneLiner:
      "Cerramos el Módulo 1 integrando la Unidad 4 (regulación europea *AI Act*, gobernanza y ética en IA) y la Unidad 5 (casos reales en programación, deporte y educación) con una simulación de Comité de Ética y un repaso global del curso.",
    topics: [
      {
        title: "Reglamento Europeo de IA (EU AI Act)",
        tag: "UA4_T01–T02",
        points: [
          "Primera ley horizontal y obligatoria basada en el **riesgo del uso** (no en la tecnología aislada), con alcance **extraterritorial** (aplica a cualquier sistema usado en la UE aunque el proveedor esté fuera) y entrada en vigor el **1 de agosto de 2024** con despliegue por fases.",
          {
            text: "**Pirámide de riesgo (4 niveles):**",
            subpoints: [
              "**Inaceptable (prohibido):** puntuación social (*social scoring*), manipulación subliminal dañina.",
              "**Alto riesgo:** selección de personal, crédito, educación, biometría, infraestructuras críticas o fronteras; exige **gestión de riesgos, calidad/representatividad de datos, documentación/registro y supervisión humana**.",
              "**Riesgo limitado:** obligación de **transparencia** (avisar que interactúas con un chatbot o etiquetar *deepfakes*).",
              "**Riesgo mínimo:** sin obligaciones específicas (filtros de *spam*, NPCs en videojuegos, recomendadores simples).",
            ],
          },
          "Roles clave: **Proveedor** (desarrolla/comercializa) vs. **Desplegador** (usa el sistema en su organización), supervisados en España por la **AESIA**. Se suma al **RGPD** y a la **propiedad intelectual**.",
        ],
      },
      {
        title: "Panorama internacional y organismos globales",
        points: [
          "Enfoques divergentes: **UE** (ley horizontal por riesgo), **EE. UU.** (enfoque federal/estatal y sectorial orientado a competir e innovar), **China** (normas específicas por tipo de IA, registro estatal de algoritmos y control de datos) y **Reino Unido** (principios no vinculantes por regulador sectorial).",
          "Marcos globales: **OCDE** (principios voluntarios), **UNESCO** (recomendación ética global), **Consejo de Europa** (tratado centrado en derechos humanos, distinto de la UE) y **G7** (código voluntario).",
        ],
      },
      {
        title: "Ética en la IA, sesgos y Comités de Ética",
        tag: "UA4_T03",
        points: [
          "**Legal ≠ ético:** la ley marca el mínimo sancionable; un algoritmo adictivo o un modelo entrenado con datos incompletos puede ser legal pero éticamente inaceptable.",
          "**Cuatro principios éticos:** *Beneficencia*, *No maleficencia*, *Autonomía* (margen real de decisión humana) y *Justicia* (reparto equitativo de beneficios y riesgos).",
          "Los **sesgos** nacen en datos, diseño, despliegue fuera de contexto y bucles de retroalimentación; se combaten con **explicabilidad**, **trazabilidad**, métricas de equidad y **comités de ética** multidisciplinares, independientes y con poder real.",
        ],
      },
      {
        title: "Casos de uso reales y riesgos sectoriales",
        tag: "UA5_T01–T03",
        points: [
          "**Programación:** generación, refactorización y tests; vigilar código inseguro, dependencias inventadas (*package hallucination*), fugas de código y pérdida de criterio técnico.",
          "**Deporte:** telemetría, *Expected Goals* (**xG**), arbitraje asistido (VAR, Ojo de Halcón) y prevención de lesiones (nunca reutilizando datos médicos para otros fines sin base legal).",
          "**Educación:** tutores conversacionales, aprendizaje adaptativo y evaluación asistida; mantener revisión humana, evitar dependencia cognitiva y proteger a menores.",
        ],
      },
      {
        title: "Taller práctico y repaso del Módulo 1",
        points: [
          "En la simulación de Comité de Ética (evaluación académica automática y análisis médico deportivo), ambos casos pasaron de **aprobado con condiciones** a **rechazado/inaceptable** al eliminar la supervisión humana o cambiar ilícitamente la finalidad vendiendo datos a terceros.",
          "Cierre con repaso transversal de las 5 unidades: pilares de Data Science, SQL vs. Python, *outliers*, correlación ≠ causalidad, arquitectura Cloud (IaaS/PaaS/SaaS, ELT) y arco narrativo en *storytelling*.",
        ],
      },
    ],
    nextStepsTitle: "Para completar el módulo",
    nextSteps: [
      "Entregar las dos actividades pendientes (Actividad 1 de Unidad 2 y Actividad 4 de Unidad 5) y completar los cuestionarios de las Unidades 3 y 4 dentro del plazo en Canvas.",
    ],
    resources: [
      {
        label: "Slides de clase (Unidades 4 y 5)",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4569744",
      },
      {
        label: "Teoría Unidad 4 · Legislación IA I",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473464",
      },
      {
        label: "Teoría Unidad 4 · Legislación IA II",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473465",
      },
      {
        label: "Teoría Unidad 4 · Ética en la IA",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473466",
      },
      {
        label: "Cuestionario Unidad 4",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473468",
      },
      {
        label: "Teoría Unidad 5 · Programación",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473472",
      },
      {
        label: "Teoría Unidad 5 · Deporte",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473473",
      },
      {
        label: "Teoría Unidad 5 · Educación",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473474",
      },
      {
        label: "Actividad 4 (Caso de IA aplicada · Unidad 5)",
        url: "https://campus.europaeducationgroup.es/courses/173859/modules/items/4473476",
      },
    ],
  },

  // ===================== MACHINE LEARNING (CLASSES 1–3) =====================
  "2026-11-23-mon": {
    sessionId: "2026-11-23-mon",
    stream: "M12",
    oneLiner:
      "Introducción al Machine Learning como disciplina estadística (no razonamiento humano), diferencia entre aprendizaje supervisado y no supervisado, y fases clave de un proyecto de datos.",
    topics: [
      {
        title: "Qué es realmente el Machine Learning",
        tag: "UA1_T01",
        points: [
          "Definición clásica: lograr que los ordenadores encuentren patrones y generen predicciones a partir de datos históricos sin programar reglas explícitas una a una.",
          "**Idea clave de examen:** el ML no razona como un humano; detrás hay estadística aplicada y ajuste matemático de parámetros sobre datos.",
          "Por qué despega ahora: gran volumen de datos, mayor capacidad de cómputo a menor coste, madurez algorítmica y mejores herramientas de almacenamiento y visualización.",
          "**No matar moscas a cañonazos:** si una regresión lineal o estadística sencilla resuelve el problema y permite cuantificar el error, es preferible a un modelo masivo caro y opaco.",
        ],
      },
      {
        title: "Programación tradicional vs. Machine Learning",
        points: [
          "En programación tradicional: `Datos + Reglas -> Resultado`.",
          "En Machine Learning: `Datos + Resultados históricos -> Modelo (reglas aprendidas)`.",
        ],
      },
      {
        title: "Tipos de Machine Learning",
        tag: "UA1_T02",
        points: [
          "**Aprendizaje supervisado (datos etiquetados):** conocemos la variable objetivo (*target* / variable dependiente) en entrenamiento. Se divide en **clasificación** (categorías discretas) y **regresión** (valores numéricos continuos). Ventaja: evaluación clara; reto principal: etiquetar requiere experiencia, tiempo y dinero.",
          "**Aprendizaje no supervisado (sin etiquetas):** busca agrupaciones o patrones ocultos (*clustering*, asociación, anomalías). Exige más volumen de datos y tiene mayor incertidumbre al evaluar si el resultado es bueno.",
          "También se mencionó el **aprendizaje por refuerzo**, que se tratará en una unidad posterior.",
        ],
      },
      {
        title: "Fases de un proyecto de Machine Learning",
        points: [
          "Objetivo de negocio → recogida de datos → exploración y visualización (histogramas, detección de errores/valores atípicos y correlaciones) → limpieza y transformación → entrenamiento y evaluación cuantificada → puesta en producción y reentrenamiento periódico.",
          "**Regla práctica:** el mayor esfuerzo (y lo que más determina el éxito) está en recoger, entender, limpiar y transformar los datos, no en elegir el algoritmo más llamativo.",
          "Evitar variables redundantes muy correlacionadas (p. ej., la misma medida en dos unidades distintas).",
        ],
      },
    ],
    nextSteps: [
      "Revisar previamente las diapositivas y documentos de la **Unidad 2 (Modelos supervisados)** para llegar con los conceptos base y pasar directo a ejemplos y código en Python.",
    ],
    resources: [
      {
        label: "Tema 1 · Fundamentos de ML",
        url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568037",
      },
      {
        label: "Tema 2 · Tipos de ML",
        url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568038",
      },
      {
        label: "Diapositivas Unidad 1",
        url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4580989",
      },
      {
        label: "Vídeo · Fases de un proyecto",
        url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568039",
      },
      {
        label: "Guía de aprendizaje",
        url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4546671",
      },
    ],
  },

  "2026-11-26-thu": {
    sessionId: "2026-11-26-thu",
    stream: "M12",
    oneLiner:
      "Recorrido teórico y práctico en Python por los principales modelos supervisados (regresión lineal, regresión logística, árboles de decisión y bosques de árboles) con foco en sobreajuste y explicabilidad.",
    topics: [
      {
        title: "Sobreajuste (overfitting) y explicabilidad",
        tag: "UA2_T01",
        points: [
          "No buscamos un modelo perfecto sobre los datos de entrenamiento, sino uno que generalice bien en datos nuevos (*test*).",
          "**Cómo detectarlo:** si rinde muy bien en *train* (p. ej. 95 %) y se desploma en *test* (p. ej. 20 %), está sobreajustado.",
          "Los modelos sencillos (regresión lineal, árboles poco profundos) ofrecen **explicabilidad** directa; los modelos grandes (redes neuronales) actúan más como «caja negra» y requieren muchos datos y cómputo.",
        ],
      },
      {
        title: "Regresión lineal y evaluación inicial",
        tag: "01a_regresion_lineal_intro",
        points: [
          "Calcula una recta determinista (`y = a + bx`) mediante solución analítica cerrada (con los mismos datos siempre da la misma recta, sin aleatoriedad inicial).",
          "Con `train_test_split` y `random_state` fijo garantizamos particiones reproducibles.",
          "**Métricas vistas:** `MAE` (error absoluto medio en las mismas unidades del problema) y `R²` (proporción de variabilidad explicada; más cerca de `1` es mejor). Añadir más variables de entrada no siempre mejora el modelo: conviene comprobarlo en *test*.",
        ],
      },
      {
        title: "Regresión logística para clasificación",
        tag: "02a_regresion_logistica_intro",
        points: [
          "Una recta no sirve para clasificar en `0/1`; la **función sigmoide** transforma la salida en probabilidad entre `0` y `1` y se decide clase con un umbral (por defecto `0.5`).",
          "Muy útil para clasificación binaria sencilla; cuando hay múltiples clases o reglas no lineales complejas, suelen funcionar mejor los árboles de decisión.",
        ],
      },
      {
        title: "Árboles de decisión y bosques",
        tag: "03a_arbol_decision_intro",
        points: [
          "Dividen el espacio mediante preguntas binarias sí/no buscando los grupos más «puros» posibles según la **impureza de Gini** (`1 − ∑ pₖ²`: cuanto menor, más puro el nodo).",
          "Controlar la profundidad (`max_depth`) evita memorizar casos individuales (*overfitting*); también pueden usarse en regresión prediciendo promedios por intervalo, aunque destacan en clasificación.",
          "**Bosques de árboles:** **Bagging / Random Forest** entrenan muchos árboles en paralelo con subconjuntos aleatorios para reducir varianza (*overfitting*); **Gradient Boosting** entrena árboles secuenciales corrigiendo errores previos (más potente, pero más costoso y sensible al sobreajuste).",
        ],
      },
    ],
    nextStepsTitle: "Para practicar / próxima clase",
    nextSteps: [
      "Revisar el ejemplo de **pingüinos** incluido al final de `03a_arbol_decision_intro.ipynb` y tener en cuenta que la actividad en equipo exigirá código reproducible (`random_state`), análisis exploratorio, limpieza y justificación de modelos.",
    ],
    resources: [
      {
        label: "Teoría · Modelos supervisados",
        url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568044",
      },
      {
        label: "Notebook · Regresión lineal",
        url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4586058",
      },
      {
        label: "Dataset · Propinas",
        url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4586075",
      },
      {
        label: "Notebook · Regresión logística",
        url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4586102",
      },
      {
        label: "Notebook · Árboles de decisión",
        url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4586120",
      },
      {
        label: "Dataset · Pingüinos",
        url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4586140",
      },
    ],
  },

  "2026-11-30-mon": {
    sessionId: "2026-11-30-mon",
    stream: "M12",
    oneLiner:
      "Cerramos evaluación y ajuste de modelos supervisados (regresión, clasificación y SVM) y arrancamos aprendizaje no supervisado con K-Means.",
    topics: [
      {
        title: "Regresión lineal, validación cruzada y métricas",
        tag: "UA2_AA1",
        points: [
          "Fijar `random_state` garantiza que la división *train/test* sea reproducible.",
          "Los *parámetros* los aprende el modelo; los *hiperparámetros* los fijamos antes (y `GridSearchCV` con `cv=5` prueba combinaciones mediante validación cruzada).",
          "`MSE` penaliza errores grandes pero queda en unidades al cuadrado; `RMSE` vuelve a las unidades reales del problema; `R²` indica qué proporción de la variabilidad explica el modelo (máximo `1`).",
        ],
      },
      {
        title: "Escalado de variables",
        tag: "UA2_AA1",
        points: [
          "Estandarizar (`StandardScaler`) centra en media `0` y desviación típica `1`; normalizar (`MinMaxScaler`) acota al rango `[0, 1]` o `[-1, 1]`.",
          "Es clave cuando las columnas tienen escalas muy distintas, sobre todo en redes neuronales, SVM o métodos basados en distancia/gradiente.",
        ],
      },
      {
        title: "Regresión logística y métricas de clasificación",
        tag: "UA2_AA2",
        points: [
          "Limpiar también ceros imposibles (no solo `NaN`) y filas duplicadas; revisar correlación y equilibrio de clases antes de entrenar.",
          "`predict_proba()` da probabilidades y `predict()` aplica el umbral `0.5`.",
          "**Ojo en español:** *Accuracy* es acierto global, no *Precision*. Prioriza **Precision** si un falso positivo es muy costoso (p. ej. intervención irreversible) o **Recall** si no puedes permitirte falsos negativos (p. ej. cribado inicial). **F1** combina ambos (media armónica) y **ROC-AUC** mide la separación global entre clases a cualquier umbral.",
        ],
      },
      {
        title: "SVM lineal y no lineal (complemento práctico)",
        tag: "UA2_AA9",
        points: [
          "Busca la frontera con mayor margen posible entre clases.",
          "`C` alto = margen estrecho y riesgo de sobreajuste (*overfitting*); `C` bajo = margen más ancho y generalización más estable.",
          "Con kernel **RBF**, un `gamma` demasiado alto pega la frontera a cada punto y hunde el rendimiento en test.",
        ],
      },
      {
        title: "Inicio de aprendizaje no supervisado y K-Means",
        tag: "UA4_AA2 · UA3",
        points: [
          "Aquí no hay variable objetivo (`y`) ni aciertos que contar: agrupamos por similitud usando distancias (Euclídea, Manhattan).",
          "En K-Means se elige `k` de antemano (centroides) combinando el **método del codo** (caída de la inercia) y el **Silhouette Score** (cohesión interna vs. separación entre grupos).",
        ],
      },
    ],
    nextSteps: [
      "Repasar el bloque de **aprendizaje no supervisado (Unidad 3)**, ya que se continuará profundizando en *clustering*.",
    ],
    resources: [
      {
        label: "Notebook · Regresión lineal (UA2_AA1)",
        url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4594872",
      },
      {
        label: "Notebook · Regresión logística (UA2_AA2)",
        url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4594939",
      },
      {
        label: "Notebook · SVM lineal y no lineal (UA2_AA9)",
        url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4595007",
      },
      {
        label: "Notebook · K-Means / Clustering (UA4_AA2)",
        url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4595035",
      },
      {
        label: "Teoría Unidad 3 (Aprendizaje no supervisado)",
        url: "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568053",
      },
    ],
  },
};

export function getSessionSummary(sessionId: string): SessionSummary | null {
  return SESSION_SUMMARIES[sessionId] ?? null;
}

export function hasSessionSummary(sessionId: string): boolean {
  return Boolean(SESSION_SUMMARIES[sessionId]);
}
