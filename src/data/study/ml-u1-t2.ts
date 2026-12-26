import type { StudyTopic } from "@/types/study";

export const ML_U1_T2: StudyTopic = {
  id: "ml-u1-t2",
  courseId: "ml",
  unitNumber: 1,
  unitTitle: "Unidad 1 · Introducción al machine learning",
  topicNumber: 2,
  title: "Tipos de machine learning y fases de un proyecto",
  subtitle:
    "Aprendizaje supervisado (clasificación y regresión), 8 algoritmos clásicos, supervisado vs. no supervisado, reentrenamiento y las 7 fases de un proyecto de ML (regla 90 % / 10 %).",
  sourcePdf: "VAL_PGIA02_UA1_T02.pdf",
  canvasUrl:
    "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568038",
  estimatedMinutes: 10,
  overview:
    "Entrenar un modelo significa buscar patrones estadísticos en datos históricos. Según si contamos o no con una columna objetivo etiquetada distinguimos aprendizaje supervisado (clasificación y regresión) y no supervisado (agrupación, temáticas y anomalías). Además, un proyecto real de Machine Learning va mucho más allá de entrenar algoritmos: el 90 % del esfuerzo se invierte en negocio y preparación de datos, y solo el 10 % en entrenamiento y evaluación.",
  sections: [
    {
      id: "aprendizaje-supervisado",
      number: "1",
      title:
        "Aprendizaje supervisado: etiquetas, función de pérdida, clasificación y regresión",
      intuition:
        "El aprendizaje supervisado equivale a «aprendizaje con profesor»: cada fila del histórico incluye una columna especial llamada campo objetivo o etiqueta (por ejemplo, el diagnóstico de diabetes hecho por un médico). El modelo hace predicciones, mide su error con una función de pérdida (loss function) y ajusta sus parámetros hasta minimizar ese error.",
      keyConcepts: [
        {
          term: "Datos etiquetados y campo objetivo (Target / Label)",
          detail:
            "Un dataset etiquetado contiene variables de entrada (características o features) junto con la columna especial que deseamos predecir (campo objetivo, p. ej. diabetes = TRUE/FALSE o correo = spam/no spam).",
        },
        {
          term: "Función de pérdida (Loss function)",
          detail:
            "Fórmula matemática que cuantifica cuánto se equivoca el modelo en sus predicciones. Cuanto menor es la pérdida, mejor se ajustan los patrones encontrados (nota de rigor: en entrenamiento, una pérdida casi nula debe verificarse siempre en datos nuevos para descartar sobreajuste).",
        },
        {
          term: "Clasificación vs. Regresión",
          fullWidth: true,
          bullets: [
            {
              label: "Clasificación (campo objetivo categórico / discreto)",
              text: "Predice una categoría fija: binaria (diabetes TRUE/FALSE, impago SÍ/NO, spam) o multiclase (riesgo de fuga ALTO, MEDIO o BAJO).",
            },
            {
              label: "Regresión (campo objetivo numérico / continuo)",
              text: "Predice una cantidad numérica para proyecciones: ingresos por ventas, kilos de patatas vendidos la semana siguiente o vehículos por hora en una autopista.",
            },
          ],
        },
      ],
      examTraps: [
        {
          title: "Variable dependiente vs. independiente (errata frecuente en el PDF)",
          point:
            "En estadística y ML estándar, la variable DEPENDIENTE (y) es siempre el campo objetivo/etiqueta que queremos predecir, y las variables INDEPENDIENTES (X) son las características de entrada (edad, glucosa, presión). Ojo: el PDF oficial invierte por errata estos nombres en las páginas 5 y 7, aunque los usa correctamente en Regresión lineal (página 6).",
        },
      ],
      diagnosticPairs: [
        {
          term: "Datos etiquetados (Campo objetivo)",
          description:
            "Conjunto histórico que incluye una columna especial con la respuesta correcta previa (como un diagnóstico clínico) para guiar el entrenamiento.",
        },
        {
          term: "Función de pérdida (Loss function)",
          description:
            "Fórmula matemática que mide el error de las predicciones durante el ajuste; reducirla indica que el modelo captura mejor los patrones.",
        },
        {
          term: "Problema de clasificación",
          description:
            "Tarea supervisada cuya salida pertenece a categorías discretas (p. ej. SÍ/NO o riesgo ALTO, MEDIO y BAJO).",
        },
        {
          term: "Problema de regresión",
          description:
            "Tarea supervisada cuya salida es un valor numérico continuo (p. ej. ingresos por ventas o kilos demandados la próxima semana).",
        },
        {
          term: "Variable dependiente (y) vs. independientes (X)",
          description:
            "En estadística estándar, la primera es la salida a predecir y las segundas son las características de entrada usadas como predictores.",
        },
      ],
    },
    {
      id: "algoritmos-supervisados",
      number: "2",
      title: "Ocho algoritmos clásicos de aprendizaje supervisado",
      intuition:
        "No existe un único algoritmo supervisado válido para todo: algunos trazan rectas o hiperplanos, otros calculan probabilidades o distancias a vecinos, otros dividen el espacio como diagramas de flujo y otros combinan capas de nodos o bosques completos de árboles.",
      keyConcepts: [
        {
          term: "Redes neuronales (Neural networks)",
          detail:
            "Capas de nodos («neuronas») con entradas, pesos, umbral y salida; se ajustan mediante descenso de gradiente minimizando la pérdida. Muy usadas en visión artificial y Procesamiento del Lenguaje Natural (NLP · Natural Language Processing, como chatbots).",
        },
        {
          term: "Naive Bayes",
          detail:
            "Clasificador probabilístico basado en el Teorema de Bayes que asume independencia condicional entre características dada la clase. Tres variantes clásicas: Multinomial, Bernoulli y Gaussiano. Muy usado en clasificación de textos, spam y recomendación.",
        },
        {
          term: "Regresión lineal (Simple y múltiple)",
          detail:
            "Traza una recta de mejor ajuste calculada por el método de mínimos cuadrados cuando la relación con las entradas es lineal. Es simple con 1 variable independiente y múltiple con 2 o más.",
        },
        {
          term: "Regresión logística (Logistic regression)",
          detail:
            "A pesar de su nombre, se utiliza principalmente para problemas de clasificación cuando la salida es categórica fija (como verdadero/falso o detección de spam).",
        },
        {
          term: "SVM (Support Vector Machine · Máquina de vectores de soporte)",
          detail:
            "Desarrollada por Vladimir Vapnik (sirve para clasificación y regresión, sobre todo clasificación). Busca el hiperplano o frontera de decisión que maximiza la distancia (margen) entre clases.",
        },
        {
          term: "KNN (k-Nearest Neighbors · Vecinos más cercanos)",
          detail:
            "Clasifica o estima por proximidad (habitualmente distancia euclidiana), asignando la categoría mayoritaria o media de los vecinos cercanos. Fácil de usar, pero su coste crece al aumentar el tamaño del dataset.",
        },
        {
          term: "Árboles de decisión (Decision trees)",
          detail:
            "Estructura tipo diagrama de flujo con nodo raíz, divisiones recursivas por atributo (ramas/reglas) y nodos finales (hojas/resultado). Destacan por ser muy fáciles de visualizar e interpretar.",
        },
        {
          term: "Bosque de árboles (Random Forest)",
          detail:
            "Colección de múltiples árboles de decisión cuyas salidas se combinan (valen para clasificación y regresión). Reduce la varianza respecto a un solo árbol y produce predicciones más precisas.",
        },
      ],
      examTraps: [
        {
          title: "La regresión logística es un modelo de CLASIFICACIÓN",
          point:
            "Aunque lleve la palabra «regresión», la regresión logística se usa para salidas categóricas (p. ej. spam / no spam), mientras que la regresión lineal predice salidas numéricas continuas.",
        },
        {
          title: "Punto débil de KNN al escalar el volumen de datos",
          point:
            "KNN resulta sencillo y rápido en datasets pequeños, pero al crecer el número de observaciones el cálculo de distancias se vuelve mucho más lento en predicción.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Redes neuronales",
          description:
            "Capas de nodos con pesos y umbrales ajustados por descenso de gradiente; muy potentes en visión artificial y lenguaje natural (NLP).",
        },
        {
          term: "Naive Bayes",
          description:
            "Clasificador basado en independencia condicional (variantes Multinomial, Bernoulli y Gaussiano) muy usado en texto y spam.",
        },
        {
          term: "Regresión lineal",
          description:
            "Ajusta una recta mediante mínimos cuadrados para predecir valores continuos (simple con 1 entrada o múltiple con varias).",
        },
        {
          term: "Regresión logística",
          description:
            "Modelo empleado principalmente para clasificación con salidas categóricas fijas como verdadero/falso o detección de spam.",
        },
        {
          term: "SVM (Support Vector Machine)",
          description:
            "Algoritmo creado por Vladimir Vapnik que construye el hiperplano o frontera de decisión con máxima separación entre clases.",
        },
        {
          term: "KNN (k-Nearest Neighbors)",
          description:
            "Predice según la proximidad (habitualmente distancia euclidiana) a ejemplos cercanos, aunque se ralentiza al crecer el dataset.",
        },
        {
          term: "Árbol de decisión",
          description:
            "Diagrama de flujo recursivo formado por nodo raíz, ramas con reglas y hojas finales; muy valorado por su alta interpretabilidad.",
        },
        {
          term: "Bosque de árboles (Random Forest)",
          description:
            "Conjunto de varios árboles combinados que logra reducir la varianza y ofrecer predicciones más estables y precisas.",
        },
      ],
    },
    {
      id: "supervisado-vs-no-supervisado",
      number: "3",
      title:
        "Aprendizaje supervisado vs. no supervisado: diferencias, usos y desafíos",
      intuition:
        "La frontera entre ambos paradigmas es simple: el supervisado usa datos etiquetados para predecir un resultado conocido de antemano; el no supervisado trabaja sin etiquetas para descubrir estructuras ocultas (grupos, temas o anomalías) — pero sigue necesitando personas que validen si los hallazgos tienen sentido.",
      keyConcepts: [
        {
          term: "Aprendizaje no supervisado (sin campo objetivo)",
          detail:
            "Trabaja con datos sin etiqueta para descubrir estructuras ocultas: algoritmos de agrupación o clustering (jerárquicos, k-means, mezcla gaussiana), modelado de temáticas en textos y detección de anomalías (p. ej. fraude bancario).",
        },
        {
          term: "Cinco diferencias clave: Supervisado vs. No supervisado",
          fullWidth: true,
          bullets: [
            {
              label: "Datos y objetivo",
              text: "Supervisado usa etiquetas para predecir resultados conocidos de antemano; no supervisado no usa etiquetas y explora relaciones ocultas en grandes volúmenes.",
            },
            {
              label: "Evaluación en producción",
              text: "El supervisado dispone de técnicas sólidas para estimar su calidad antes de desplegar; en el no supervisado hay mayor incertidumbre al evaluar.",
            },
            {
              label: "Aplicaciones típicas",
              text: "Supervisado: reconocimiento de imágenes/objetos, análisis predictivo, análisis de sentimiento, spam, previsión meteorológica y precios. No supervisado: detección de anomalías, segmentación de clientes y motores de recomendación.",
            },
            {
              label: "Complejidad computacional",
              text: "El no supervisado suele requerir grandes volúmenes de datos sin clasificar y herramientas potentes (p. ej. plataformas en la nube).",
            },
            {
              label: "Intervención humana e inconvenientes",
              text: "El supervisado exige etiquetado previo caro y propenso a error humano; el no supervisado evita etiquetar pero requiere validación humana de salidas (p. ej. confirmar si tiene sentido recomendar ropa de bebé junto a pañales y biberones).",
            },
          ],
        },
        {
          term: "Desafíos del supervisado y regla de oro de los datos",
          fullWidth: true,
          bullets: [
            {
              label: "Cuatro retos del aprendizaje supervisado",
              text: "Requiere experiencia para estructurar bien el problema, el entrenamiento puede llevar mucho tiempo, el etiquetado es susceptible a error humano y el modelo no puede clasificar por sí solo sin etiquetas previas.",
            },
            {
              label: "Un modelo no puede ser mejor que sus datos",
              text: "Igual que un buen cocinero no saca un buen plato con ingredientes caducados, sin datos de calidad mínima ningún algoritmo produce un buen proyecto.",
            },
          ],
        },
      ],
      examTraps: [
        {
          title: "El aprendizaje no supervisado TAMBIÉN necesita intervención humana",
          point:
            "Aunque no requiere etiquetar datos antes de entrenar, un analista humano debe validar siempre las salidas o asociaciones descubiertas para evitar resultados imprecisos o sin sentido de negocio.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Aprendizaje supervisado",
          description:
            "Enfoque basado en registros etiquetados para predecir resultados conocidos de antemano con métricas claras de evaluación.",
        },
        {
          term: "Aprendizaje no supervisado",
          description:
            "Enfoque sin columna objetivo orientado a descubrir estructuras ocultas mediante agrupación, modelado de temáticas o anomalías.",
        },
        {
          term: "Clustering (Agrupación)",
          description:
            "Familia no supervisada (como k-means, modelos jerárquicos o mezcla gaussiana) que segmenta observaciones por similitud.",
        },
        {
          term: "Validación humana en no supervisado",
          description:
            "Revisión imprescindible de las asociaciones descubiertas (p. ej. cesta de compra) para confirmar que tienen sentido práctico.",
        },
        {
          term: "Coste del etiquetado humano",
          description:
            "Principal cuello de botella del enfoque con etiquetas: exige tiempo, presupuesto y puede introducir errores humanos en los datos.",
        },
        {
          term: "Calidad de datos como techo del modelo",
          description:
            "Principio por el cual ningún algoritmo puede superar ingredientes deficientes (analogía del cocinero).",
        },
      ],
    },
    {
      id: "flujo-basico-reentrenamiento",
      number: "4",
      title: "Flujo básico de Machine Learning y reentrenamiento periódico",
      intuition:
        "Un modelo entrenado no es una foto fija para siempre: la realidad cambia. El ejemplo clásico del curso es el correo spam: los atacantes descubren cómo eludir el filtro y crean formatos nuevos que no estaban en tus datos de entrenamiento originales, por lo que el sistema se degrada si no se reentrena periódicamente.",
      keyConcepts: [
        {
          term: "El ciclo operativo básico en 4 pasos",
          fullWidth: true,
          bullets: [
            {
              label: "1. Datos históricos (p. ej. ficheros CSV)",
              text: "Registros tabulares equivalentes a una hoja de cálculo en formato CSV (Comma-Separated Values).",
            },
            {
              label: "2. Entrenamiento del modelo",
              text: "El algoritmo busca los patrones estadísticos en el conjunto de entrenamiento y genera un modelo.",
            },
            {
              label: "3. Predicción sobre nuevos datos",
              text: "El modelo clasifica o estima casos nuevos nunca vistos (p. ej. nuevos correos entrantes como spam o no spam).",
            },
            {
              label: "4. Reentrenamiento periódico",
              text: "Se incorporan datos recientes (nuevos formatos de spam) y se reentrena regularmente para que el modelo no pierda calidad con el tiempo.",
            },
          ],
        },
      ],
      examTraps: [
        {
          title: "Un modelo no puede detectar patrones totalmente ausentes en su entrenamiento",
          point:
            "Si los creadores de spam inventan una técnica completamente nueva que no figuraba en los datos de entrenamiento, el filtro dejará de detectarla hasta que se reentrene incorporando ejemplos recientes.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Formato CSV (Comma-Separated Values)",
          description:
            "Archivo tabular sencillo equivalente a una hoja de cálculo donde cada fila es una instancia y cada columna una variable.",
        },
        {
          term: "Fase de entrenamiento",
          description:
            "Etapa en la que el sistema analiza el histórico para extraer los patrones estadísticos y producir un modelo.",
        },
        {
          term: "Fase de predicción (inferencia)",
          description:
            "Aplicación del modelo ya construido sobre observaciones nuevas nunca vistas para asignarles categoría o valor.",
        },
        {
          term: "Reentrenamiento periódico",
          description:
            "Actualización recurrente del modelo con casos recientes para evitar su deterioro cuando cambian los patrones (p. ej. nuevo spam).",
        },
      ],
    },
    {
      id: "fases-proyecto-ml",
      number: "5",
      title: "Las 7 fases de un proyecto de ML y la regla 90 % / 10 %",
      intuition:
        "Aunque la gente asocia Machine Learning con entrenar modelos, el 90 % del tiempo de un proyecto real se va en las cuatro primeras fases (negocio, recogida, exploración/limpieza y feature engineering) y solo el 10 % en entrenamiento y evaluación. Además, es un proceso vivo y cíclico que no termina al desplegar.",
      diagramId: "ml-project-lifecycle",
      keyConcepts: [
        {
          term: "Fase 1 · Plantear el objetivo de negocio",
          detail:
            "El ML es una herramienta al servicio del negocio. Hay que traducir el reto abstracto a lenguaje de datos, fijar una meta numérica concreta (p. ej. reducir cancelaciones un 2 % o 10 %) y definir la acción de negocio y su coste económico (viabilidad, p. ej. bajar la comisión).",
        },
        {
          term: "Fase 2 · Recogida de datos «en crudo»",
          detail:
            "Exige simbiosis entre negocio (conoce clientes, regulación y cambios históricos) y técnicos (formato, cantidad, calidad). Se formaliza en un Diccionario de datos y se exporta a un entorno aislado para no interferir con producción. Suele ser lenta por coordinar varios departamentos.",
        },
        {
          term: "Fase 3 · Exploración y limpieza de datos",
          fullWidth: true,
          bullets: [
            {
              label: "Herramientas de exploración",
              text: "Consultas SQL (Structured Query Language) para una primera vista, herramientas de visualización / Business Intelligence (BI) como PowerBI, Tableau o Plot.ly, y mapas geolocalizados como Carto o MapBox.",
            },
            {
              label: "Cuatro objetivos de la visualización",
              text: "1) Entender distribuciones (p. ej. histograma de edad para valorar modelos especializados), 2) Buscar incoherencias (p. ej. pico artificial en 1955 por una migración de base de datos), 3) Detectar correlaciones redundantes entre columnas, y 4) Buscar tendencias útiles frente a ruido aleatorio.",
            },
            {
              label: "Limpieza: datos humanos vs. sensores",
              text: "Una de las tareas más costosas. Los datos introducidos por personas (formularios web) tienen muchos errores; los capturados por sensores (p. ej. CO₂) son más fiables, aunque también pueden averiarse o quedarse sin batería.",
            },
          ],
        },
        {
          term: "Fase 4 · Transformación y Feature Engineering",
          fullWidth: true,
          bullets: [
            {
              label: "Transformación de datos",
              text: "Adapta el formato a lo que el modelo necesita (p. ej. dividir una fecha «20220324» en tres campos: año, mes y día, cuidando formatos ambiguos entre sistemas).",
            },
            {
              label: "Feature Engineering (ingeniería de características)",
              text: "Es la tarea que exige más razonamiento humano: seleccionar las variables útiles y descartar las perjudiciales («seleccionar la señal y eliminar el ruido») colaborando estrechamente con negocio.",
            },
          ],
        },
        {
          term: "Fases 5, 6 y 7 · Entrenamiento, Evaluación y Puesta en producción",
          fullWidth: true,
          bullets: [
            {
              label: "5. Entrenamiento y 6. Evaluación de calidad (10 % del tiempo)",
              text: "Se ajustan patrones sobre datos limpios y se evalúa la calidad antes de desplegar para no salir a producción a ciegas.",
            },
            {
              label: "7. Puesta en producción (proceso cíclico y vivo)",
              text: "El modelo actúa como motor integrado en apps, webs o sistemas hospitalarios (implica a varios departamentos). Nunca es definitivo: se monitoriza, se reentrena periódicamente y se vuelve a fases previas si hay nuevos datos o cambia el objetivo.",
            },
          ],
        },
      ],
      examTraps: [
        {
          title: "Feature Engineering ≠ tarea mecánica rutinaria",
          point:
            "A diferencia de tareas más rutinarias de recogida o limpieza, el feature engineering es la etapa que exige más razonamiento humano y colaboración con expertos de negocio para separar la señal del ruido.",
        },
        {
          title: "Un proyecto de ML NO termina en la puesta en producción",
          point:
            "Es un sistema vivo y cíclico: incluso sin nuevos tipos de datos ni cambios de objetivo, los modelos se degradan y necesitan monitorización y reentrenamientos periódicos.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Regla 90 % / 10 % en proyectos de ML",
          description:
            "Reparto típico de esfuerzo: la inmensa mayoría del tiempo va a negocio y preparación de datos, y solo una décima parte a entrenar y evaluar.",
        },
        {
          term: "Objetivo de negocio cuantificado",
          description:
            "Definir la meta en porcentaje concreto junto a la acción comercial y su coste económico para verificar la viabilidad real.",
        },
        {
          term: "Diccionario de datos",
          description:
            "Documento que formaliza el listado de variables acordadas entre negocio y técnicos antes de extraerlas a un entorno aislado.",
        },
        {
          term: "Visualización exploratoria (4 objetivos)",
          description:
            "Uso de histogramas y gráficos para entender distribuciones, detectar incoherencias de migración, localizar correlaciones redundantes y distinguir tendencias de ruido.",
        },
        {
          term: "Transformación de datos",
          description:
            "Adaptar campos al formato adecuado para el algoritmo, como descomponer una fecha compacta en año, mes y día.",
        },
        {
          term: "Feature engineering",
          description:
            "Tarea que demanda mayor razonamiento humano y conocimiento de negocio: separar la señal valiosa del ruido perjudicial.",
        },
        {
          term: "Puesta en producción cíclica",
          description:
            "Integrar el motor predictivo en aplicaciones reales manteniendo monitorización continua, refresco periódico y vuelta a fases previas si hace falta.",
        },
      ],
    },
  ],
  glossary: [
    {
      es: "Aprendizaje supervisado",
      en: "Supervised learning",
      note: "Entrena modelos con datos etiquetados para clasificar categorías o predecir valores numéricos.",
    },
    {
      es: "Aprendizaje no supervisado",
      en: "Unsupervised learning",
      note: "Descubre estructuras ocultas en datos sin etiquetas (clustering, temáticas, anomalías).",
    },
    {
      es: "Campo objetivo / Etiqueta",
      en: "Target / Label",
      note: "Columna especial del dataset que contiene el resultado real que el modelo supervisado debe predecir.",
    },
    {
      es: "Función de pérdida",
      en: "Loss function",
      note: "Medida matemática del error del modelo durante el entrenamiento; cuanto menor es, mejor se ajusta.",
    },
    {
      es: "Clasificación",
      en: "Classification",
      note: "Problema supervisado donde la etiqueta adopta categorías discretas (binarias o multiclase).",
    },
    {
      es: "Regresión",
      en: "Regression",
      note: "Problema supervisado donde la salida a predecir es un valor numérico continuo.",
    },
    {
      es: "Hiperplano / Frontera de decisión",
      en: "Hyperplane / Decision boundary",
      note: "Superficie construida por una SVM que separa clases maximizando la distancia entre ellas.",
    },
    {
      es: "Diccionario de datos",
      en: "Data dictionary",
      note: "Documento formal que lista los campos necesarios antes de extraer los datos en crudo.",
    },
    {
      es: "Ingeniería de características",
      en: "Feature engineering",
      note: "Proceso de seleccionar señal útil y eliminar ruido colaborando con negocio; la tarea de mayor razonamiento humano.",
    },
    {
      es: "Reentrenamiento periódico",
      en: "Periodic retraining",
      note: "Actualización recurrente del modelo en producción con nuevos datos para frenar su deterioro.",
    },
  ],
  cards: [
    /* ===================== APARTADO 1: Aprendizaje supervisado (4) ===================== */
    {
      id: "ml-u1-t2-s1-q1",
      type: "mcq",
      isPretestCore: true,
      isScenario: true,
      sectionId: "aprendizaje-supervisado",
      topic: "Distinguir clasificación multiclase frente a regresión",
      difficulty: 1,
      prompt:
        "Caso práctico: Una empresa quiere predecir dos objetivos distintos: (A) asignar a cada cliente riesgo de fuga ALTO, MEDIO o BAJO; y (B) estimar cuántos kilos de patatas venderá cada tienda la próxima semana. ¿Qué tipo de problema supervisado corresponde a cada caso?",
      options: [
        "A es clasificación multiclase (3 categorías discretas) y B es regresión (valor numérico continuo).",
        "A es regresión discreta por tener 3 niveles y B es aprendizaje no supervisado semanal.",
        "Ambos son clasificación binaria porque tanto el riesgo como los kilos pueden convertirse en umbrales fijos.",
        "A es clustering no supervisado de 3 grupos y B es clasificación multiclase por tratarse de demanda en tiendas.",
      ],
      correctIndex: 0,
      explanation:
        "Clasificación predice categorías discretas (2 o más, como ALTO/MEDIO/BAJO), mientras que regresión predice una cantidad numérica continua (kilos vendidos, ingresos o vehículos/hora).",
      optionRationales: [
        "Correcta: A tiene 3 categorías fijas (clasificación multiclase) y B predice una cantidad numérica (regresión).",
        "Incorrecta: Tener más de dos categorías define clasificación multiclase, no regresión; predecir kilos históricos etiquetados sigue siendo supervisado.",
        "Incorrecta: Clasificación binaria implica solo 2 clases; B busca estimar una cifra numérica continua.",
        "Incorrecta: En A las 3 etiquetas existen de antemano (supervisado) y B predice un número, no una categoría.",
      ],
      variants: [
        {
          prompt:
            "Caso práctico: Un ayuntamiento entrena un modelo con datos históricos etiquetados para predecir el número exacto de vehículos que pasarán por una autopista en la siguiente hora. ¿Qué categoría de ML supervisado es?",
          options: [
            "Clasificación binaria, porque decide únicamente si habrá atasco o tráfico fluido en la autopista.",
            "Regresión supervisada, porque el campo objetivo es una cantidad numérica y no una categoría fija.",
            "Aprendizaje no supervisado de anomalías, porque el tráfico cambia continuamente hora tras hora.",
            "Clasificación multiclase, porque cada hora del día representa una etiqueta discreta de salida.",
          ],
          correctIndex: 1,
          explanation:
            "Predecir el número de vehículos por hora busca estimar una magnitud numérica a partir de históricos etiquetados, que es un problema supervisado de regresión.",
          optionRationales: [
            "Incorrecta: El enunciado pide el número exacto de vehículos, no una etiqueta binaria atasco/fluido.",
            "Correcta: Cuando el campo objetivo es un valor numérico continuo, el problema supervisado es de regresión.",
            "Incorrecta: Al contar con mediciones históricas etiquetadas del flujo de vehículos, el problema es supervisado.",
            "Incorrecta: La hora del día es una variable de entrada, no las categorías del campo objetivo.",
          ],
        },
      ],
    },
    {
      id: "ml-u1-t2-s1-q2",
      type: "mcq",
      sectionId: "aprendizaje-supervisado",
      topic: "Función de pérdida en el aprendizaje supervisado",
      difficulty: 1,
      prompt:
        "¿Qué papel cumple la función de pérdida (loss function) durante el entrenamiento de un modelo supervisado?",
      options: [
        "Cuantifica el error entre predicciones y etiquetas reales para ir ajustando el modelo hasta reducirlo.",
        "Elimina automáticamente las columnas irrelevantes antes de iniciar la fase de recogida de datos.",
        "Etiqueta de forma automática los registros sin campo objetivo para convertir un problema en no supervisado.",
        "Mide exclusivamente el coste económico en euros de contratar el servidor en la nube.",
      ],
      correctIndex: 0,
      explanation:
        "La función de pérdida mide matemáticamente cuánto se equivoca el modelo frente a las salidas correctas del entrenamiento; el algoritmo se ajusta iterativamente para minimizar ese error.",
      optionRationales: [
        "Correcta: Guía el ajuste del modelo midiendo el desajuste entre predicciones y etiquetas conocidas.",
        "Incorrecta: Seleccionar variables útiles corresponde al feature engineering, no a la función de pérdida.",
        "Incorrecta: La función de pérdida supervisada requiere precisamente etiquetas previas para medir el error.",
        "Incorrecta: Es una medida estadística de error de predicción, no un presupuesto de infraestructura.",
      ],
    },
    {
      id: "ml-u1-t2-s1-q3",
      type: "mcq",
      sectionId: "aprendizaje-supervisado",
      topic: "Variable dependiente vs. variables independientes",
      difficulty: 1,
      prompt:
        "En un problema estándar de ML para predecir el precio de una vivienda a partir de sus metros cuadrados, habitaciones y barrio, ¿qué representa la variable dependiente (y)?",
      options: [
        "El precio de la vivienda (el campo objetivo que queremos predecir en función de las entradas).",
        "Los metros cuadrados y el barrio, porque dependen del tamaño físico del edificio.",
        "Únicamente las columnas categóricas como el barrio, dejando las numéricas como independientes.",
        "Cualquier columna que presente valores nulos durante la limpieza de datos.",
      ],
      correctIndex: 0,
      explanation:
        "En estadística y ML estándar, la variable dependiente (y) es siempre el campo objetivo/etiqueta que depende de las variables independientes o características de entrada (X: metros, habitaciones, barrio).",
      optionRationales: [
        "Correcta: El campo objetivo (precio) es la variable dependiente (y); metros, habitaciones y barrio son las variables independientes (X).",
        "Incorrecta: Esas columnas son los predictores o variables independientes (X) usadas para estimar el precio.",
        "Incorrecta: La distinción dependiente/independiente responde al rol (salida vs. entrada), no al tipo numérico/categórico.",
        "Incorrecta: La presencia de nulos es un problema de calidad de datos, no define el rol de la variable.",
      ],
    },

    /* ===================== APARTADO 2: 8 Algoritmos supervisados (5) ===================== */
    {
      id: "ml-u1-t2-s2-q1",
      type: "mcq",
      isScenario: true,
      sectionId: "algoritmos-supervisados",
      topic: "Elegir entre Regresión lineal, Regresión logística, SVM y KNN",
      difficulty: 1,
      prompt:
        "Caso práctico: Un equipo quiere clasificar correos electrónicos como «spam» o «no spam» con un modelo lineal clásico cuya salida es categórica binaria. ¿Qué algoritmo del tema encaja directamente?",
      options: [
        "Regresión logística, diseñada para clasificación cuando el campo objetivo es categórico fijo.",
        "Regresión lineal simple, porque traza una recta de mínimos cuadrados ideal para etiquetas binarias.",
        "Agrupación k-means, porque etiqueta automáticamente correos sin usar ejemplos previos de spam.",
        "Regresión polinómica, porque solo los modelos de regresión pueden procesar texto sin etiquetas.",
      ],
      correctIndex: 0,
      explanation:
        "Mientras que la regresión lineal se usa para salidas numéricas continuas, la regresión logística se utiliza principalmente para problemas de clasificación categórica como la detección de spam.",
      optionRationales: [
        "Correcta: A pesar de su nombre, la regresión logística es un clasificador supervisado clásico para salidas categóricas.",
        "Incorrecta: La regresión lineal predice valores continuos, no categorías fijas.",
        "Incorrecta: K-means es un algoritmo no supervisado de agrupación, no un clasificador supervisado.",
        "Incorrecta: La regresión polinómica predice salidas numéricas continuas y sí es supervisada.",
      ],
    },
    {
      id: "ml-u1-t2-s2-q2",
      type: "mcq",
      sectionId: "algoritmos-supervisados",
      topic: "Fundamento geométrico de SVM (Support Vector Machine)",
      difficulty: 1,
      prompt:
        "Desde el punto de vista geométrico, ¿cómo separa dos clases una Máquina de Vectores de Soporte (SVM · Support Vector Machine)?",
      options: [
        "Construye un hiperplano o frontera de decisión que maximiza la distancia entre ambas clases de puntos.",
        "Asigna la clase mayoritaria calculando la distancia euclidiana a todos los vecinos del dataset sin entrenar frontera.",
        "Divide recursivamente cada atributo en nodos de un diagrama de flujo hasta llegar a hojas finales.",
        "Asume independencia condicional exacta entre todas las variables aplicando directamente el Teorema de Bayes.",
      ],
      correctIndex: 0,
      explanation:
        "Una SVM (desarrollada por Vladimir Vapnik) busca el hiperplano (frontera de decisión) donde la distancia entre las dos clases de puntos de datos es máxima.",
      optionRationales: [
        "Correcta: Maximizar el margen de separación del hiperplano es el principio geométrico central de las SVM.",
        "Incorrecta: Clasificar por proximidad directa a vecinos mediante distancia euclidiana describe a KNN.",
        "Incorrecta: Dividir recursivamente atributos en nodos y hojas describe a un árbol de decisión.",
        "Incorrecta: La independencia condicional basada en el Teorema de Bayes corresponde a Naive Bayes.",
      ],
    },
    {
      id: "ml-u1-t2-s2-q3",
      type: "mcq",
      isScenario: true,
      sectionId: "algoritmos-supervisados",
      topic: "Árbol de decisión vs. Bosque de árboles (Random Forest) y limitación de KNN",
      difficulty: 1,
      prompt:
        "Caso práctico: Un árbol de decisión individual resulta muy interpretable pero presenta demasiada varianza entre muestras. ¿Por qué suele recomendarse pasar a un bosque de árboles (Random Forest)?",
      options: [
        "Porque fusiona una colección de múltiples árboles de decisión para reducir la varianza y mejorar la precisión.",
        "Porque elimina todas las divisiones por atributos sustituyéndolas por una sola recta de mínimos cuadrados.",
        "Porque convierte el problema supervisado en no supervisado evitando tener que etiquetar los datos.",
        "Porque sustituye los árboles por cálculos de distancia euclidiana que se vuelven más rápidos al crecer el dataset.",
      ],
      correctIndex: 0,
      explanation:
        "Un bosque de árboles (Random Forest) combina múltiples árboles de decisión para reducir la varianza y lograr predicciones más precisas tanto en clasificación como en regresión.",
      optionRationales: [
        "Correcta: Combinar múltiples árboles reduce la varianza inherente a un árbol individual y estabiliza las predicciones.",
        "Incorrecta: Una recta por mínimos cuadrados corresponde a regresión lineal, no a Random Forest.",
        "Incorrecta: Random Forest es un algoritmo supervisado que sigue necesitando datos etiquetados.",
        "Incorrecta: El cálculo por distancia euclidiana es KNN, y además KNN se ralentiza (no se acelera) al crecer el dataset.",
      ],
    },
    {
      id: "ml-u1-t2-s2-q4",
      type: "match",
      sectionId: "algoritmos-supervisados",
      topic: "Asociar algoritmos supervisados con su mecanismo principal",
      difficulty: 1,
      prompt:
        "Empareja cada algoritmo supervisado con su principio de funcionamiento o uso destacado.",
      pairs: [
        {
          term: "Redes neuronales",
          description:
            "Capas de nodos ajustadas por descenso de gradiente; clave en visión artificial y NLP.",
        },
        {
          term: "Naive Bayes",
          description:
            "Clasificador probabilístico (Multinomial, Bernoulli, Gaussiano) muy usado en texto y spam.",
        },
        {
          term: "SVM (Support Vector Machine)",
          description:
            "Hiperplano de margen máximo (Vladimir Vapnik) que separa clases como frontera de decisión.",
        },
        {
          term: "KNN (k-Nearest Neighbors)",
          description:
            "Clasifica por proximidad (distancia euclidiana), pero se ralentiza al crecer el dataset.",
        },
        {
          term: "Árbol de decisión",
          description:
            "Estructura tipo diagrama de flujo (raíz, ramas y hojas) muy fácil de interpretar.",
        },
      ],
    },

    /* ===================== APARTADO 3: Supervisado vs. No supervisado (4) ===================== */
    {
      id: "ml-u1-t2-s3-q1",
      type: "mcq",
      isPretestCore: true,
      sectionId: "supervisado-vs-no-supervisado",
      topic: "Supervisado vs. No supervisado en evaluación e intervención humana",
      difficulty: 1,
      prompt:
        "¿Qué afirmación compara con mayor exactitud el aprendizaje supervisado y el aprendizaje no supervisado?",
      options: [
        "Supervisado exige etiquetar pero se evalúa mejor; no supervisado evita etiquetas pero requiere validar salidas.",
        "El no supervisado prescinde de la intervención humana, mientras que el supervisado trabaja sin datos históricos.",
        "El no supervisado ofrece métricas de evaluación más sólidas para producción que el supervisado, con menor incertidumbre.",
        "El supervisado descubre agrupaciones ocultas (k-means), mientras que el no supervisado predice precios y spam.",
      ],
      correctIndex: 0,
      explanation:
        "El supervisado exige etiquetado previo (costoso y propenso a error humano) pero cuenta con técnicas sólidas de evaluación; el no supervisado prescinde de etiquetas pero conlleva mayor incertidumbre y requiere validación humana de los resultados.",
      optionRationales: [
        "Correcta: Recoge con precisión el compromiso entre coste de etiquetado, capacidad de evaluación y validación humana de salidas.",
        "Incorrecta: El no supervisado sigue necesitando analistas humanos para validar si las asociaciones descubiertas tienen sentido.",
        "Incorrecta: Es al revés: el supervisado dispone de técnicas de evaluación más sólidas antes de producción.",
        "Incorrecta: Invierte las aplicaciones: k-means es no supervisado, mientras que precios y spam son casos clásicos supervisados.",
      ],
      variants: [
        {
          prompt:
            "Caso práctico: Un modelo no supervisado de un comercio electrónico detecta que quienes compran pañales, puré de manzana y biberones también suelen adquirir ropa de bebé. ¿Por qué sigue siendo necesaria la intervención de un analista humano?",
          options: [
            "Para validar que la asociación tiene sentido práctico antes de activarla en el recomendador.",
            "Para etiquetar cada carrito con el precio antes de ejecutar el clustering.",
            "Para reemplazar el algoritmo por una regresión lineal que reduzca la incertidumbre de producción a cero.",
            "Porque los modelos no supervisados procesan un solo producto por pedido si carecen de reglas fijas.",
          ],
          correctIndex: 0,
          explanation:
            "Incluso cuando el algoritmo descubre patrones útiles sin etiquetas previas, el aprendizaje no supervisado puede generar resultados imprecisos y requiere validación humana de las salidas.",
          optionRationales: [
            "Correcta: El analista valida la coherencia y utilidad de negocio de los patrones descubiertos automáticamente.",
            "Incorrecta: El análisis de cesta ya operó sin etiquetas; no hace falta re-etiquetar con precios para validar la recomendación.",
            "Incorrecta: Una regresión lineal resuelve predicción numérica supervisada, no recomendación por asociación.",
            "Incorrecta: Los algoritmos no supervisados procesan múltiples productos precisamente para hallar coocurrencias.",
          ],
        },
      ],
    },
    {
      id: "ml-u1-t2-s3-q2",
      type: "multi",
      sectionId: "supervisado-vs-no-supervisado",
      topic: "Algoritmos y tareas propias del aprendizaje no supervisado",
      difficulty: 1,
      prompt:
        "Selecciona los **3 ejemplos** que pertenecen al aprendizaje **no supervisado** según el temario (3 correctas):",
      options: [
        "Agrupación de clientes mediante k-means, modelos jerárquicos o mezcla gaussiana.",
        "Detección de anomalías en transacciones bancarias sin etiquetas previas.",
        "Modelado de temáticas para descubrir temas ocultos en colecciones de textos.",
        "Predicción de precios de viviendas mediante regresión lineal múltiple.",
        "Clasificación de correos spam mediante regresión logística etiquetada.",
      ],
      correctIndices: [0, 1, 2],
      explanation:
        "El aprendizaje no supervisado agrupa clustering (jerárquicos, k-means, mezcla gaussiana), modelado de temáticas y detección de anomalías sobre datos sin columna objetivo.",
      optionRationales: [
        "Correcta: Son los tres algoritmos clásicos de clustering no supervisado citados en el tema.",
        "Correcta: La detección de anomalías en transacciones es una aplicación emblemática no supervisada.",
        "Correcta: El modelado de temáticas descubre tópicos en textos sin etiquetas previas.",
        "Incorrecta: La regresión lineal con precios históricos etiquetados es aprendizaje supervisado.",
        "Incorrecta: La clasificación de spam con correos etiquetados mediante regresión logística es supervisada.",
      ],
    },
    {
      id: "ml-u1-t2-s3-q3",
      type: "mcq",
      sectionId: "supervisado-vs-no-supervisado",
      topic: "Principio de calidad de datos (analogía del cocinero)",
      difficulty: 1,
      prompt:
        "¿Qué principio fundamental ilustra la analogía del cocinero con ingredientes caducados en un proyecto de Machine Learning?",
      options: [
        "Un modelo nunca puede ser mejor que sus datos: sin una calidad mínima de datos, ningún algoritmo produce un buen resultado.",
        "Con un algoritmo de Deep Learning suficientemente complejo se compensa por completo cualquier dato corrupto.",
        "El aprendizaje supervisado no sufre problemas de calidad de datos porque el etiquetado manual elimina todos los errores.",
        "La calidad de los datos solo importa en la fase de visualización, pero no durante el entrenamiento del modelo.",
      ],
      correctIndex: 0,
      explanation:
        "Los datos son los ingredientes del Machine Learning: tanto en supervisado como en no supervisado, un modelo no puede superar la calidad de los datos con los que se entrena.",
      optionRationales: [
        "Correcta: La calidad de los datos marca el techo real del rendimiento de cualquier proyecto de ML.",
        "Incorrecta: Ningún algoritmo, por avanzado que sea, puede construir predicciones fiables a partir de datos defectuosos.",
        "Incorrecta: El etiquetado humano es de hecho una fuente frecuente de errores en conjuntos supervisados.",
        "Incorrecta: La calidad de los datos impacta directamente en los patrones aprendidos durante el entrenamiento.",
      ],
    },

    /* ===================== APARTADO 4: Flujo básico y reentrenamiento (2) ===================== */
    {
      id: "ml-u1-t2-s4-q1",
      type: "mcq",
      isScenario: true,
      sectionId: "flujo-basico-reentrenamiento",
      topic: "Por qué se degrada un filtro anti-spam sin reentrenamiento",
      difficulty: 1,
      prompt:
        "Caso práctico: Un modelo anti-spam funcionaba muy bien al lanzarse hace un año, pero hoy deja pasar oleadas de correos maliciosos con un formato totalmente nuevo. ¿Cuál es la causa y la solución básica?",
      options: [
        "Faltan los nuevos patrones en el histórico original; toca reentrenar periódicamente con nuevos correos.",
        "El archivo CSV original perdió precisión en disco; basta volver a ejecutar el mismo modelo sin tocar los datos.",
        "El filtro necesita cambiar a programación tradicional porque los modelos de ML no admiten actualización periódica.",
        "Basta reducir la función de pérdida sobre el conjunto antiguo de hace un año sin añadir ejemplos recientes.",
      ],
      correctIndex: 0,
      explanation:
        "Los creadores de spam adaptan sus técnicas. Si los nuevos patrones no existen en los datos de entrenamiento, el modelo no puede detectarlos hasta reentrenarse periódicamente con ejemplos actualizados.",
      optionRationales: [
        "Correcta: El reentrenamiento periódico con datos recientes permite capturar los nuevos patrones y frenar el deterioro.",
        "Incorrecta: Reejecutar el mismo modelo con los mismos datos antiguos seguirá sin conocer el nuevo formato de spam.",
        "Incorrecta: El ML se actualiza precisamente mediante reentrenamientos periódicos en un ciclo vivo.",
        "Incorrecta: Optimizar más sobre datos desactualizados no enseña patrones que no existen en ese histórico.",
      ],
    },

    /* ===================== APARTADO 5: Las 7 fases del proyecto de ML (5) ===================== */
    {
      id: "ml-u1-t2-s5-q1",
      type: "mcq",
      isPretestCore: true,
      sectionId: "fases-proyecto-ml",
      topic: "Distribución de esfuerzo 90 % / 10 % en proyectos de ML",
      difficulty: 1,
      prompt:
        "Según la experiencia en proyectos reales de Machine Learning descrita en el tema, ¿cómo se reparte habitualmente el tiempo entre preparación y modelado?",
      options: [
        "≈ 90 % en las 4 fases de negocio y datos (recogida, limpieza, features) y 10 % en entrenamiento y evaluación.",
        "Alrededor del 90 % entrenando y ajustando algoritmos en plataformas cloud y el 10 % definiendo negocio y limpiando.",
        "Un 50 % exacto escribiendo consultas SQL exploratorias y el otro 50 % redactando el diccionario de datos.",
        "Casi el 90 % integrando el modelo en producción y menos del 10 % explorando o limpiando los datos en crudo.",
      ],
      correctIndex: 0,
      explanation:
        "Las plataformas actuales simplifican mucho entrenar y evaluar modelos (≈ 10 % del esfuerzo), mientras que definir el objetivo de negocio, recoger, explorar, limpiar y transformar datos consume alrededor del 90 % del tiempo.",
      optionRationales: [
        "Correcta: Refleja exactamente la regla 90 % (fases 1–4) / 10 % (entrenamiento y evaluación) destacada en el tema.",
        "Incorrecta: Es el error de percepción habitual; las plataformas modernas hacen relativamente rápida la parte de entrenamiento.",
        "Incorrecta: SQL y el diccionario son herramientas concretas dentro de las fases iniciales, no un reparto 50/50 del proyecto.",
        "Incorrecta: Aunque integrar en producción es complejo, el 90 % del esfuerzo se concentra en las 4 primeras fases de negocio y datos.",
      ],
      variants: [
        {
          prompt:
            "Caso práctico: Un directivo planea dedicar 9 semanas a probar algoritmos de ML y solo 1 semana a definir el objetivo de negocio, recoger datos y limpiarlos. ¿Por qué ese calendario es poco realista?",
          options: [
            "Porque ≈ 90 % del esfuerzo va a negocio, recogida, limpieza y features, frente a un 10 % en entrenar y evaluar.",
            "Porque las fases de objetivo de negocio y limpieza se ejecutan después de poner el modelo en producción.",
            "Porque los algoritmos supervisados prescinden de limpieza previa cuando los datos se exportan en formato CSV.",
            "Porque la fase de entrenamiento resulta opcional cuando el equipo dispone de un diccionario de datos completo.",
          ],
          correctIndex: 0,
          explanation:
            "Invertir el calendario subestima radicalmente el trabajo con negocio y datos, que acapara en torno al 90 % del tiempo total de un proyecto de ML.",
          optionRationales: [
            "Correcta: Las 4 primeras fases concentran aproximadamente el 90 % del tiempo, frente al 10 % de entrenamiento y evaluación.",
            "Incorrecta: Negocio, recogida y limpieza son el inicio imprescindible antes de entrenar.",
            "Incorrecta: Los datos reales están plagados de errores humanos y migraciones aunque estén en CSV.",
            "Incorrecta: El diccionario formaliza qué datos extraer, pero no sustituye al entrenamiento del modelo.",
          ],
        },
      ],
    },
    {
      id: "ml-u1-t2-s5-q2",
      type: "mcq",
      isScenario: true,
      sectionId: "fases-proyecto-ml",
      topic: "Fase 1 (Objetivo de negocio) y Fase 2 (Diccionario y entorno aislado)",
      difficulty: 1,
      prompt:
        "Caso práctico: Un banco dice que su objetivo es «usar Machine Learning con las tarjetas». ¿Qué tres elementos faltan para cerrar bien la Fase 1 antes de recoger datos?",
      options: [
        "Traducirlo a datos, fijar una meta numérica (p. ej. −2 % bajas) y definir la acción y su coste.",
        "Elegir primero el algoritmo (SVM o KNN), contratar GPUs y desplegarlo.",
        "Exportar la base de datos operativa directamente desde producción sin consultar a las áreas de negocio.",
        "Crear primero un histograma de edades y dividir las fechas en año, mes y día antes de hablar con negocio.",
      ],
      correctIndex: 0,
      explanation:
        "Una buena Fase 1 concreta el objetivo en lenguaje de datos, establece una meta numérica medible (p. ej. % de reducción) y especifica qué acción se ejecutará y cuánto cuesta para evaluar viabilidad económica.",
      optionRationales: [
        "Correcta: Reúne los tres pilares necesarios para conectar el proyecto de ML con resultados reales de negocio.",
        "Incorrecta: Elegir algoritmo o hardware sin un objetivo cuantificado impide saber qué datos hacen falta ni si el proyecto es viable.",
        "Incorrecta: Exportar sin diccionario de datos ni entorno aislado arriesga producción y prescinde del criterio de negocio.",
        "Incorrecta: Histogramas y descomposición de fechas pertenecen a las fases 3 y 4, posteriores al objetivo.",
      ],
    },
    {
      id: "ml-u1-t2-s5-q3",
      type: "multi",
      sectionId: "fases-proyecto-ml",
      topic: "Los cuatro objetivos de la visualización en la Fase 3",
      difficulty: 1,
      prompt:
        "Selecciona los **4 objetivos principales** de la visualización de datos durante la fase de exploración y limpieza (4 correctas):",
      options: [
        "Entender las distribuciones de los datos de un vistazo (p. ej. mediante un histograma de edades).",
        "Buscar incoherencias o anomalías (p. ej. un pico artificial en 1955 tras migrar una base de datos).",
        "Detectar correlaciones entre variables que indiquen dependencias o campos prescindibles.",
        "Buscar tendencias útiles para predecir y descartar variables con comportamiento puramente aleatorio.",
        "Sustituir la fase de puesta en producción evitando integrar el modelo en aplicaciones reales.",
        "Garantizar que los sensores físicos nunca puedan averiarse ni quedarse sin energía.",
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        "En la fase de exploración, visualizar los datos persigue cuatro objetivos concretos: entender los datos, detectar incoherencias, identificar correlaciones y buscar tendencias.",
      optionRationales: [
        "Correcta: Los gráficos como histogramas permiten comprender distribuciones imposibles de leer en tablas crudas.",
        "Correcta: Un pico anómalo (como el año de nacimiento 1955 por migración de BD) salta a la vista en un histograma.",
        "Correcta: Detectar variables altamente correlacionadas ayuda a identificar redundancias.",
        "Correcta: Las tendencias aportan señal predictiva, mientras que los valores aleatorios perjudican al modelo.",
        "Incorrecta: Visualizar sirve para explorar y limpiar, nunca sustituye la integración en producción.",
        "Incorrecta: Aunque los sensores cometen menos errores que los humanos, pueden fallar o quedarse sin batería y deben revisarse.",
      ],
    },
    {
      id: "ml-u1-t2-s5-q4",
      type: "mcq",
      sectionId: "fases-proyecto-ml",
      topic: "Feature engineering: señal frente a ruido y razonamiento humano",
      difficulty: 1,
      prompt:
        "¿Por qué se considera al feature engineering (ingeniería de características) la tarea que mayor esfuerzo de razonamiento humano requiere en un proyecto de ML?",
      options: [
        "Porque implica seleccionar señal útil, descartar ruido perjudicial y combinar variables apoyándose en la experiencia y el conocimiento de negocio.",
        "Porque consiste únicamente en conectar físicamente cables de red entre servidores y bases de datos de producción.",
        "Porque prohíbe colaborar con las áreas de negocio para evitar cualquier sesgo en la selección de columnas.",
        "Porque es un paso automático que ejecutan las herramientas de visualización sin criterio humano.",
      ],
      correctIndex: 0,
      explanation:
        "A diferencia de tareas más rutinarias, el feature engineering requiere razonamiento, experiencia y trabajo conjunto con negocio para seleccionar la señal, combinar variables y eliminar el ruido.",
      optionRationales: [
        "Correcta: Resalta exactamente por qué demanda razonamiento humano y simbiosis con especialistas de negocio.",
        "Incorrecta: Conectar sistemas pertenece a infraestructura/recogida, no al diseño y selección de características.",
        "Incorrecta: Ocurre lo contrario: colaborar con negocio es esencial porque conocen el valor real de cada dato.",
        "Incorrecta: Las herramientas ayudan a explorar, pero decidir qué señal conservar o combinar exige criterio humano.",
      ],
    },

    /* ===================== GLOSARIO (2) ===================== */
    {
      id: "ml-u1-t2-glosario-m1",
      type: "match",
      sectionId: "glosario",
      topic: "Glosario A · Tipos de aprendizaje y problemas supervisados",
      difficulty: 1,
      prompt:
        "Empareja cada concepto clave de los tipos de Machine Learning con su definición.",
      pairs: [
        {
          term: "Aprendizaje supervisado",
          description:
            "Entrena modelos con datos etiquetados para clasificar categorías o predecir valores numéricos.",
        },
        {
          term: "Aprendizaje no supervisado",
          description:
            "Descubre estructuras ocultas en datos sin etiquetas (clustering, temáticas, anomalías).",
        },
        {
          term: "Campo objetivo / Etiqueta",
          description:
            "Columna especial con el resultado real que el modelo supervisado debe predecir.",
        },
        {
          term: "Función de pérdida",
          description:
            "Medida matemática del error del modelo durante el entrenamiento que se busca minimizar.",
        },
        {
          term: "Clasificación vs. Regresión",
          description:
            "La primera predice categorías discretas y la segunda predice valores numéricos continuos.",
        },
      ],
    },
    {
      id: "ml-u1-t2-glosario-m2",
      type: "match",
      sectionId: "glosario",
      topic: "Glosario B · Proyecto de ML, ingeniería de datos y producción",
      difficulty: 1,
      prompt:
        "Empareja cada término del ciclo de vida de un proyecto de ML con su definición.",
      pairs: [
        {
          term: "Hiperplano / Frontera de decisión",
          description:
            "Superficie construida por una SVM que separa clases maximizando la distancia entre ellas.",
        },
        {
          term: "Diccionario de datos",
          description:
            "Documento formal que lista los campos necesarios antes de extraer los datos en crudo.",
        },
        {
          term: "Feature engineering",
          description:
            "Seleccionar señal útil y eliminar ruido colaborando con negocio; exige el mayor razonamiento humano.",
        },
        {
          term: "Reentrenamiento periódico",
          description:
            "Actualización recurrente del modelo en producción con nuevos datos para frenar su deterioro.",
        },
      ],
    },
  ],
};
