import type { StudyTopic } from "@/types/study";

export const ML_U5_T2: StudyTopic = {
  id: "ml-u5-t2",
  courseId: "ml",
  unitNumber: 5,
  unitTitle: "Unidad 5 · Optimización y validación de modelos",
  topicNumber: 2,
  title: "Optimización de hiperparámetros",
  subtitle:
    "Parámetros vs. hiperparámetros, espacio de búsqueda y escalas, Grid vs. Random Search, optimización bayesiana, métodos alternativos y Nested Cross-Validation.",
  sourcePdf: "VAL_PGIA02_UA5_T02.pdf",
  canvasUrl:
    "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568072",
  estimatedMinutes: 11,
  overview:
    "Optimizar hiperparámetros consiste en buscar de forma sistemática la configuración que optimice una métrica de validación buscando equilibrio entre rendimiento, generalización, estabilidad y coste. La configuración hallada (λ*) no es un óptimo absoluto universal, sino la mejor alternativa observada dentro del espacio, presupuesto, métrica y protocolo empleados.",
  sections: [
    {
      id: "parametros-hiperparametros",
      number: "1",
      title: "Parámetros vs. hiperparámetros y familias de modelos",
      intuition:
        "Un modelo tiene dos niveles de ajuste: los parámetros se aprenden automáticamente minimizando la función de pérdida sobre entrenamiento, mientras que los hiperparámetros se fijan o buscan fuera del entrenamiento comparando configuraciones sobre validación. No todos los hiperparámetros importan igual: conviene priorizar los ligados a capacidad, regularización y coste.",
      keyConcepts: [
        {
          term: "Parámetros vs. Hiperparámetros",
          fullWidth: true,
          bullets: [
            {
              label: "Obtención",
              text: "Los parámetros se aprenden directamente de los datos; los hiperparámetros se fijan o se buscan antes/fuera del entrenamiento.",
            },
            {
              label: "Ejemplos",
              text: "Parámetros: pesos de una red neuronal, coeficientes de una regresión lineal. Hiperparámetros: profundidad máxima, C, learning rate, número de vecinos.",
            },
            {
              label: "Criterio y función",
              text: "Los parámetros se optimizan con la pérdida de entrenamiento y representan el modelo; los hiperparámetros se eligen con la métrica de validación y configuran el aprendizaje y la capacidad.",
            },
          ],
        },
        {
          term: "Hiperparámetros clave por familia de modelos",
          fullWidth: true,
          bullets: [
            {
              label: "Árboles de decisión",
              text: "Profundidad máxima (max_depth) y número mínimo de muestras por hoja (min_samples_leaf) regulan cuánto se fragmenta el espacio.",
            },
            {
              label: "Random Forest",
              text: "Número de árboles, profundidad y número de variables consideradas en cada división afectan a estabilidad y coste.",
            },
            {
              label: "SVM (Support Vector Machine)",
              text: "C controla la penalización de errores, kernel elige la proyección y gamma determina el alcance de influencia en kernels RBF (Radial Basis Function).",
            },
            {
              label: "KNN (k-Nearest Neighbors)",
              text: "Número de vecinos (pocos vecinos → fronteras muy sensibles/overfitting; muchos → suaviza y puede ocultar patrones) y métrica de distancia.",
            },
            {
              label: "Boosting y Redes neuronales",
              text: "Boosting: learning rate y estimadores. Redes: capas, neuronas, batch size, dropout y learning rate (muy alto impide convergencia; muy bajo hace el entrenamiento lento o atrapado).",
            },
          ],
        },
      ],
      formulas: [
        {
          name: "Formulación formal de la optimización de hiperparámetros",
          lines: [
            { label: "Objetivo", formula: "λ* = arg max (λ ∈ Λ) S(λ)" },
          ],
          annotations: [
            "λ: una configuración concreta de hiperparámetros.",
            "Λ: espacio de búsqueda (search space) definido por el equipo.",
            "S(λ): rendimiento estimado mediante validación (no error de entrenamiento).",
            "λ*: mejor configuración observada dentro del subconjunto evaluado bajo ese espacio, presupuesto, métrica y protocolo.",
          ],
        },
      ],
      examTraps: [
        {
          title: "λ* NO es el mejor modelo posible en términos absolutos",
          point:
            "Si cambias el espacio de búsqueda, el presupuesto, la métrica o el protocolo de validación, también puede cambiar la configuración seleccionada.",
        },
        {
          title: "Regularización excesiva → underfitting",
          point:
            "Muchos hiperparámetros regulan el equilibrio sesgo-varianza (bias–variance): subir profundidad eleva riesgo de overfitting, pero endurecer demasiado la regularización provoca underfitting.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Parámetro",
          description:
            "Valor interno aprendido automáticamente de los datos al minimizar la función de pérdida en entrenamiento (pesos, coeficientes).",
        },
        {
          term: "Hiperparámetro",
          description:
            "Configuración fijada o buscada fuera del entrenamiento que controla la capacidad, regularización y aprendizaje del modelo.",
        },
        {
          term: "Configuración óptima observada (λ*)",
          description:
            "Mejor alternativa encontrada dentro del espacio, presupuesto, métrica y validación elegidos (no un óptimo absoluto universal).",
        },
        {
          term: "Profundidad máxima (max_depth)",
          description:
            "Hiperparámetro de árboles que limita cuánto se fragmenta el espacio para controlar el equilibrio sesgo-varianza.",
        },
        {
          term: "C y gamma en SVM (Support Vector Machine)",
          description:
            "Hiperparámetros de margen máximo que regulan la penalización de errores y el alcance de influencia de cada punto en kernels RBF.",
        },
        {
          term: "Learning rate (Tasa de aprendizaje)",
          description:
            "Tamaño de paso en redes y boosting: demasiado alto impide converger y demasiado bajo vuelve lento el entrenamiento.",
        },
      ],
    },
    {
      id: "espacio-escalas",
      number: "2",
      title: "Diseño del espacio de búsqueda (Search space) y escalas",
      intuition:
        "Un optimizador solo puede descubrir configuraciones dentro del espacio que le permites explorar: conviene incorporar conocimiento previo, restricciones técnicas y valores plausibles. Si el rango es demasiado estrecho, excluye buenas regiones; si es demasiado amplio, desperdicia presupuesto. Además, elegir una escala lineal en lugar de logarítmica puede arruinar silenciosamente una búsqueda.",
      diagramId: "log-scale",
      diagramPlacement: "after-concepts",
      keyConcepts: [
        {
          term: "Cuatro tipos de hiperparámetros",
          fullWidth: true,
          bullets: [
            {
              label: "Categóricos",
              text: "Valores sin orden numérico, como kernel ∈ {lineal, rbf, poly}.",
            },
            {
              label: "Discretos",
              text: "Enteros o conjuntos finitos ordenados, como profundidad ∈ {3, 5, 8, 10}.",
            },
            {
              label: "Continuos",
              text: "Cualquier valor real dentro de un intervalo, como learning rate ∈ [0,0001 · 0,1].",
            },
            {
              label: "Condicionales",
              text: "Solo tienen sentido cuando se cumple otra decisión: por ejemplo, degree únicamente cuando kernel = poly (nota: muchos ejemplos introductorios citan gamma con kernel = rbf, aunque en scikit-learn SVC —Support Vector Classifier— también usa gamma en poly y sigmoid).",
            },
          ],
        },
        {
          term: "Escala lineal vs. Escala logarítmica (Log-uniforme)",
          fullWidth: true,
          bullets: [
            {
              label: "Escala lineal (uniforme)",
              text: "Asigna el mismo peso a diferencias absolutas. En [0,0001 · 0,1] concentra casi el 90 % de las pruebas en la región alta (entre 0,01 y 0,1).",
            },
            {
              label: "Escala logarítmica (log-uniforme)",
              text: "Asigna igual probabilidad a cada década logarítmica: en [0,0001 · 0,1] reparte por igual las 3 décadas (10⁻⁴–10⁻³, 10⁻³–10⁻² y 10⁻²–10⁻¹).",
            },
          ],
        },
      ],
      examTraps: [
        {
          title: "Una mala escala convierte una búsqueda amplia en una búsqueda ciega",
          point:
            "Para hiperparámetros que abarcan varios órdenes de magnitud (learning rate, C, regularización), el muestreo estadístico (log-uniforme) importa tanto como el rango elegido.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Hiperparámetro categórico",
          description:
            "Toma opciones sin orden numérico inherente, como elegir el tipo de kernel ∈ {lineal, rbf, poly}.",
        },
        {
          term: "Hiperparámetro discreto",
          description:
            "Toma enteros o valores finitos ordenados, como el número de vecinos o profundidad ∈ {3, 5, 8, 10}.",
        },
        {
          term: "Hiperparámetro continuo",
          description:
            "Puede adoptar cualquier número real dentro de un intervalo, como learning rate ∈ [0,0001 · 0,1].",
        },
        {
          term: "Hiperparámetro condicional",
          description:
            "Solo tiene sentido cuando se activa otra elección previa (p. ej. el grado polinómico degree si kernel = poly).",
        },
        {
          term: "Escala lineal (uniforme)",
          description:
            "Asigna igual peso a diferencias absolutas; en [0,0001 · 0,1] concentra casi el 90 % de muestras en la parte alta.",
        },
        {
          term: "Escala logarítmica (log-uniforme)",
          description:
            "Reparte igual probabilidad por cada orden de magnitud (década), ideal para learning rate, C o regularización.",
        },
      ],
    },
    {
      id: "grid-vs-random",
      number: "3",
      title: "Grid Search vs. Random Search",
      intuition:
        "Grid Search evalúa de forma exhaustiva cada punto de una cuadrícula fija; Random Search muestrea configuraciones de distribuciones con un presupuesto fijo. No es una elección ideológica: suelen combinarse empezando con Random Search amplio y refinando después con Grid Search localizado.",
      diagramId: "grid-vs-random-interactive",
      keyConcepts: [
        {
          term: "Grid Search (Búsqueda en cuadrícula)",
          bullets: [
            {
              label: "Ventajas",
              text: "Sencillo, determinista, fácil de paralelizar (cada prueba es independiente) y garantiza hallar la mejor combinación entre los puntos discretos concretos incluidos en la rejilla (no en los valores intermedios entre ellos).",
            },
            {
              label: "Limitaciones",
              text: "Explosión combinatoria (5 hiperparámetros × 10 valores = 100.000 configs × 5 folds = 500.000 entrenamientos), exige discretizar continuos y gasta la misma resolución en variables irrelevantes.",
            },
          ],
        },
        {
          term: "Random Search (Búsqueda aleatoria)",
          bullets: [
            {
              label: "Ventajas",
              text: "Presupuesto fijado directamente, igual de fácil de paralelizar que Grid Search (pruebas independientes), flexible con variables continuas/log/condicionales y evalúa muchos más valores distintos de los hiperparámetros relevantes cuando solo unos pocos dominan el rendimiento.",
            },
            {
              label: "Limitaciones",
              text: "No aprende de evaluaciones anteriores, puede repetir regiones poco útiles y requiere semilla (random_state) para reproducirse.",
            },
          ],
        },
        {
          term: "Selección más allá de la puntuación máxima",
          fullWidth: true,
          detail:
            "Si en un Grid Search depth=5, leaf=5 logra F1 = 0,83 ± 0,02 y depth=8, leaf=1 logra F1 = 0,82 ± 0,08, se prefiere la primera por ser más estable y menos compleja.",
        },
      ],
      formulas: [
        {
          name: "Cálculo de entrenamientos en Grid Search con K-Fold",
          lines: [
            {
              label: "Total entrenamientos",
              formula: "N_total = (v₁ × v₂ × ... × v_m) × K_folds",
            },
            {
              label: "Ejemplo práctico",
              formula: "(3 profundidades × 2 learning rates × 2 estimadores) × 5 folds = 60 entrenamientos",
            },
          ],
          annotations: [
            "vᵢ: número de valores discretos en la cuadrícula para el hiperparámetro i.",
            "Con 5 hiperparámetros de 10 valores y 5 folds: 10⁵ × 5 = 500.000 entrenamientos.",
          ],
          codeBridge:
            "from sklearn.model_selection import GridSearchCV, RandomizedSearchCV",
        },
      ],
      examTraps: [
        {
          title:
            "Grid Search queda ciego a los huecos entre sus puntos discretos",
          point:
            "Ningún método puede encontrar un óptimo fuera del rango exterior (Λ) que definas, pero Grid Search tiene además un límite propio: incluso si el óptimo está DENTRO del rango [min, max], cuando cae entre dos nodos discretos de la rejilla (p. ej. lr = 0,003 con rejilla {0,001, 0,01, 0,1}), Grid Search jamás lo probará — mientras que Random Search o la optimización bayesiana sí muestrean de forma continua dentro del intervalo.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Grid Search (Búsqueda en cuadrícula)",
          description:
            "Evalúa exhaustivamente todas las combinaciones discretas prefijadas; determinista pero sufre crecimiento multiplicativo.",
        },
        {
          term: "Random Search (Búsqueda aleatoria)",
          description:
            "Muestrea distribuciones con presupuesto fijo y explora muchos más valores distintos en los hiperparámetros relevantes.",
        },
        {
          term: "Explosión combinatoria",
          description:
            "Crecimiento multiplicativo del número de entrenamientos (v₁ × v₂ × ... × v_m × K_folds) al añadir dimensiones a una rejilla.",
        },
        {
          term: "Estrategia combinada (Random → Grid)",
          description:
            "Explorar primero una región amplia mediante muestreo y refinar después localmente de forma exhaustiva en la zona prometedora.",
        },
      ],
    },
    {
      id: "optimizacion-bayesiana",
      number: "4",
      title: "Optimización bayesiana (Bayesian optimization)",
      intuition:
        "A diferencia de Grid y Random Search, que tratan cada prueba como independiente, la optimización bayesiana aprende del historial de configuraciones ya evaluadas para decidir inteligentemente qué punto probar a continuación. Brilla especialmente cuando cada entrenamiento es muy costoso.",
      diagramId: "bayesian-loop",
      keyConcepts: [
        {
          term: "Tres componentes esenciales",
          fullWidth: true,
          bullets: [
            {
              label: "1. Función objetivo (Objective function)",
              text: "Evalúa el rendimiento real en validación de una configuración concreta.",
            },
            {
              label: "2. Modelo sustituto (Surrogate model)",
              text: "Aproxima la relación entre hiperparámetros y resultado, estimando tanto el rendimiento esperado como la incertidumbre en cada región.",
            },
            {
              label: "3. Función de adquisición (Acquisition function)",
              text: "Combina rendimiento esperado e incertidumbre para equilibrar exploración y explotación (ejemplo clásico: Expected Improvement, que estima cuánto podría mejorar un punto respecto al mejor actual).",
            },
          ],
        },
        {
          term: "Cuándo usarla y sus limitaciones",
          fullWidth: true,
          bullets: [
            {
              label: "Ideal cuando...",
              text: "Cada entrenamiento tarda mucho o es caro y necesitas localizar buenas regiones con pocas evaluaciones.",
            },
            {
              label: "Limitaciones",
              text: "Mayor complejidad, coste computacional del propio optimizador y dificultades en espacios muy grandes, altamente condicionales o con evaluaciones muy ruidosas.",
            },
          ],
        },
      ],
      examTraps: [
        {
          title: "Exploración vs. Explotación en la función de adquisición",
          point:
            "Explorar prueba zonas poco conocidas (alta incertidumbre); explotar prueba configuraciones cercanas a las mejores observadas. Expected Improvement equilibra ambas.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Función objetivo (Objective function)",
          description:
            "Evalúa el rendimiento real en validación de una configuración concreta de hiperparámetros.",
        },
        {
          term: "Modelo sustituto (Surrogate model)",
          description:
            "Aproxima a partir del historial tanto el rendimiento esperado como la incertidumbre en cada región del espacio.",
        },
        {
          term: "Función de adquisición (Acquisition function)",
          description:
            "Decide qué configuración probar a continuación combinando predicción e incertidumbre del modelo sustituto.",
        },
        {
          term: "Expected Improvement",
          description:
            "Criterio clásico de adquisición que estima cuánto podría mejorar un punto candidato respecto al mejor rendimiento observado.",
        },
        {
          term: "Exploración vs. Explotación",
          description:
            "Equilibrio entre probar regiones poco conocidas (alta incertidumbre) y refinar cerca de las mejores configuraciones ya vistas.",
        },
      ],
    },
    {
      id: "metodos-alternativos",
      number: "5",
      title: "Métodos alternativos (Evolutivos, Hyperband, Gradiente, PBT)",
      intuition:
        "Más allá de Grid, Random y Bayesiana existen familias especializadas para presupuestos masivos, poda temprana de malos entrenamientos o ajuste dinámico mientras el modelo entrena.",
      keyConcepts: [
        {
          term: "Cuatro familias alternativas clave",
          fullWidth: true,
          bullets: [
            {
              label: "Algoritmos evolutivos (Evolutionary)",
              text: "Mantienen poblaciones de configuraciones aplicando selección, mutación y recombinación. Ventaja: flexibilidad en espacios complejos. Limitación: alto consumo de recursos.",
            },
            {
              label: "Successive Halving y Hyperband",
              text: "Asignan pocos recursos iniciales a muchas configuraciones y descartan pronto (poda temprana) las menos prometedoras. Ventaja: ahorro de cómputo. Limitación: depende de que el rendimiento parcial sea informativo del final.",
            },
            {
              label: "Métodos basados en gradiente",
              text: "Optimizan hiperparámetros diferenciables directamente. Ventaja: gran eficiencia. Limitación: aplicabilidad muy limitada.",
            },
            {
              label: "Population Based Training (PBT)",
              text: "Combina entrenamiento y búsqueda modificando hiperparámetros de una población dinámicamente durante el proceso. Ventaja: adaptación dinámica. Limitación: infraestructura y control complejos.",
            },
          ],
        },
      ],
      examTraps: [
        {
          title: "El punto débil de Hyperband / Successive Halving",
          point:
            "Si un modelo arranca lento en las primeras épocas pero acaba siendo el mejor al final (señal parcial poco informativa), la poda temprana puede descartarlo prematuramente.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Algoritmos evolutivos",
          description:
            "Mantienen poblaciones de configuraciones aplicando selección, mutación y recombinación en espacios complejos.",
        },
        {
          term: "Successive Halving / Hyperband",
          description:
            "Asignan pocos recursos iniciales a muchas configuraciones y descartan pronto (poda temprana) las menos prometedoras.",
        },
        {
          term: "Métodos basados en gradiente",
          description:
            "Optimizan directamente hiperparámetros diferenciables con gran eficiencia, aunque su aplicabilidad es muy limitada.",
        },
        {
          term: "Population Based Training (PBT)",
          description:
            "Combina entrenamiento y búsqueda adaptando dinámicamente hiperparámetros de una población mientras entrena.",
        },
      ],
    },
    {
      id: "nested-cv-buenas-practicas",
      number: "6",
      title: "Nested Cross-Validation, presupuesto y buenas prácticas",
      intuition:
        "Si eliges el mejor hiperparámetro con una única validación cruzada y reportas esa misma puntuación como resultado final, introduces sesgo optimista de selección. Nested Cross-Validation (Nested CV) resuelve esto con dos bucles, y un presupuesto claro evita gastar cómputo persiguiendo mejoras marginales.",
      diagramId: "nested-cv",
      keyConcepts: [
        {
          term: "Validación cruzada durante la búsqueda y Nested CV",
          fullWidth: true,
          bullets: [
            {
              label: "Mismas particiones y pipeline dentro del fold",
              text: "Todas las configuraciones deben compararse sobre los mismos folds, ajustando transformaciones, selección de variables y remuestreo dentro de cada fold para evitar data leakage.",
            },
            {
              label: "Nested Cross-Validation (Validación cruzada anidada)",
              text: "El bucle interno busca hiperparámetros; el bucle externo reserva un fold intacto para evaluar el rendimiento imparcial del proceso completo de selección (no solo una configuración concreta). Limitación: coste muy alto.",
            },
          ],
        },
        {
          term: "Presupuesto computacional y criterios de parada",
          fullWidth: true,
          bullets: [
            {
              label: "Presupuesto previo",
              text: "Debe fijarse ANTES de comenzar (nº máximo de configs, tiempo, entrenamientos, CPU/GPU, memoria o coste económico).",
            },
            {
              label: "Criterios de parada",
              text: "Tiempo máximo alcanzado, ausencia de mejora durante varias iteraciones, objetivo conseguido o agotamiento de recursos.",
            },
            {
              label: "Registrar configuraciones fallidas",
              text: "Errores por memoria, incompatibilidad o tiempo excesivo aportan información valiosa sobre regiones inviables del espacio.",
            },
          ],
        },
        {
          term: "Flujo reproducible de buenas prácticas",
          fullWidth: true,
          detail:
            "Definir métrica antes de ver resultados → aislar Test y encapsular preprocesamiento en pipeline → exploración amplia (p. ej. Random) → refinamiento localizado (p. ej. Grid) → seleccionar combinando media, dispersión, complejidad y coste → reentrenar con todos los datos de desarrollo → evaluar una sola vez en Test y registrar todo el proceso.",
        },
      ],
      examTraps: [
        {
          title: "Qué evalúa realmente Nested CV",
          point:
            "Nested CV evalúa el proceso completo de selección de hiperparámetros (reduciendo el sesgo optimista), no únicamente una configuración fija.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Sesgo optimista de selección",
          description:
            "Sobreestimación del rendimiento al elegir el mejor hiperparámetro y reportar su nota sobre los mismos folds de validación.",
        },
        {
          term: "Nested Cross-Validation (Nested CV)",
          description:
            "Usa un bucle interno para buscar hiperparámetros y un bucle externo reservado para evaluar el proceso completo de selección.",
        },
        {
          term: "Presupuesto computacional previo",
          description:
            "Límite de configuraciones, tiempo, hardware o coste fijado antes de lanzar la búsqueda junto a criterios de parada.",
        },
        {
          term: "Registro de configuraciones fallidas",
          description:
            "Guardar intentos que fallaron por memoria, incompatibilidad o tiempo para documentar regiones inviables del espacio.",
        },
      ],
    },
  ],
  glossary: [
    {
      es: "Parámetro",
      en: "Parameter",
      note: "Valor que el modelo aprende durante el entrenamiento minimizando la pérdida (pesos, coeficientes).",
    },
    {
      es: "Hiperparámetro",
      en: "Hyperparameter",
      note: "Configuración definida fuera del entrenamiento que controla aprendizaje y capacidad (profundidad, C, learning rate).",
    },
    {
      es: "Espacio de búsqueda",
      en: "Search space (Λ)",
      note: "Conjunto de rangos, escalas y dependencias condicionales que puede explorar el optimizador.",
    },
    {
      es: "Escala log-uniforme",
      en: "Log-uniform scale",
      note: "Distribuye muestras equitativamente entre órdenes de magnitud (10⁻⁴, 10⁻³, 10⁻², 10⁻¹).",
    },
    {
      es: "Búsqueda en cuadrícula",
      en: "Grid Search",
      note: "Evalúa todas las combinaciones de una rejilla fija; determinista pero sufre explosión combinatoria.",
    },
    {
      es: "Búsqueda aleatoria",
      en: "Random Search",
      note: "Muestrea distribuciones con presupuesto fijo; explora más valores distintos en variables relevantes.",
    },
    {
      es: "Modelo sustituto",
      en: "Surrogate model",
      note: "Aproxima en optimización bayesiana el rendimiento esperado y la incertidumbre según el historial.",
    },
    {
      es: "Función de adquisición",
      en: "Acquisition function",
      note: "Equilibra exploración y explotación para elegir la siguiente configuración (p. ej. Expected Improvement).",
    },
    {
      es: "Poda temprana",
      en: "Successive Halving / Hyperband",
      note: "Asigna pocos recursos al inicio a muchas configuraciones y descarta pronto las menos prometedoras.",
    },
    {
      es: "Validación cruzada anidada",
      en: "Nested Cross-Validation",
      note: "Separa búsqueda (bucle interno) de evaluación imparcial del proceso completo (bucle externo).",
    },
  ],
  cards: [
    /* ===================== APARTADO 1: Parámetros vs. Hiperparámetros (5) ===================== */
    {
      id: "ml-u5-t2-s1-q1",
      type: "mcq",
      sectionId: "parametros-hiperparametros",
      topic: "Diferencia entre parámetro e hiperparámetro",
      difficulty: 1,
      prompt:
        "¿Qué diferencia fundamental distingue a los parámetros de los hiperparámetros en un algoritmo de Machine Learning?",
      options: [
        "Los parámetros se aprenden con la pérdida de Train; los hiperparámetros se buscan en Validación.",
        "Los parámetros se fijan antes de entrenar; los hiperparámetros se estiman minimizando la pérdida.",
        "Los parámetros solo existen en redes neuronales; los hiperparámetros solo en árboles y SVM.",
        "Los parámetros se ajustan en Test final; los hiperparámetros determinan el número de folds.",
      ],
      correctIndex: 0,
      explanation:
        "Los parámetros (pesos, coeficientes) representan el modelo y se aprenden minimizando la pérdida de entrenamiento; los hiperparámetros configuran el aprendizaje y la capacidad comparando en validación.",
      optionRationales: [
        "Correcta: Parámetros = aprendidos con la pérdida en Train; Hiperparámetros = buscados o fijados con la métrica de Validación.",
        "Incorrecta: Invierte completamente ambos conceptos (son los hiperparámetros los que se fijan antes de entrenar).",
        "Incorrecta: Casi todas las familias (regresión, árboles, SVM, redes) tienen parámetros e hiperparámetros.",
        "Incorrecta: Ningún parámetro se ajusta en Test (eso contaminaría la evaluación final).",
      ],
    },
    {
      id: "ml-u5-t2-s1-q2",
      type: "mcq",
      sectionId: "parametros-hiperparametros",
      topic: "Interpretación de λ*",
      difficulty: 2,
      prompt:
        "Tras ejecutar λ* = arg max_{λ ∈ Λ} S(λ), ¿cómo debe interpretarse rigurosamente la configuración seleccionada λ*?",
      options: [
        "Como la mejor configuración posible en términos absolutos para ese algoritmo sobre cualquier dato.",
        "Como la configuración que garantiza el error de entrenamiento más cercano a cero sin excepción.",
        "Como la mejor opción observada dentro del espacio, presupuesto, métrica y protocolo empleados.",
        "Como un resultado invariante que no cambia aunque se modifique la métrica o el protocolo de CV.",
      ],
      correctIndex: 2,
      explanation:
        "λ* es siempre relativa al espacio Λ, presupuesto, métrica y protocolo usados: si cambia cualquiera de esos elementos, la configuración elegida también puede cambiar.",
      optionRationales: [
        "Incorrecta: Ninguna búsqueda finita garantiza encontrar un óptimo absoluto fuera del espacio y protocolo usados.",
        "Incorrecta: La optimización busca minimizar el error esperado fuera de muestra, no el error de entrenamiento.",
        "Correcta: λ* solo es la mejor configuración observada bajo ese espacio, presupuesto, métrica y validación.",
        "Incorrecta: Cambiar la métrica (p. ej. de accuracy a F1) o el rango de búsqueda suele cambiar la λ* elegida.",
      ],
    },
    {
      id: "ml-u5-t2-s1-q3",
      type: "mcq",
      isScenario: true,
      sectionId: "parametros-hiperparametros",
      topic: "Efecto de hiperparámetros en sesgo-varianza",
      difficulty: 2,
      prompt:
        "Caso práctico: En un clasificador KNN observas fronteras muy irregulares que memorizan ruido local, mientras en una red neuronal el entrenamiento diverge y oscila sin converger. ¿Qué ajuste es coherente?",
      options: [
        "Reducir el número de vecinos en KNN y aumentar el learning rate de la red neuronal.",
        "Reducir el número de vecinos en KNN y reducir el learning rate de la red neuronal.",
        "Aumentar el número de vecinos en KNN y aumentar el learning rate de la red neuronal.",
        "Aumentar el número de vecinos en KNN y reducir el learning rate de la red neuronal.",
      ],
      correctIndex: 3,
      explanation:
        "Pocos vecinos en KNN generan alta sensibilidad local (overfitting) → subir k suaviza la frontera. Un learning rate demasiado alto impide converger → reducirlo estabiliza el entrenamiento.",
      optionRationales: [
        "Incorrecta: Menos vecinos agravan el sobreajuste local y un learning rate aún mayor empeora la divergencia.",
        "Incorrecta: Reducir el learning rate estabiliza la red, pero reducir k en KNN aumenta el sobreajuste local.",
        "Incorrecta: Subir k suaviza la frontera de KNN, pero subir más el learning rate agrava la divergencia de la red.",
        "Correcta: Más vecinos suavizan las fronteras de KNN y un learning rate menor permite converger a la red.",
      ],
    },
    {
      id: "ml-u5-t2-s1-m1",
      type: "match",
      sectionId: "parametros-hiperparametros",
      topic: "Hiperparámetros por familia de modelos",
      difficulty: 1,
      prompt:
        "Empareja cada familia de algoritmos con sus hiperparámetros característicos.",
      pairs: [
        {
          term: "Árboles de decisión",
          description: "Profundidad máxima (max_depth) y muestras mínimas por hoja.",
        },
        {
          term: "SVM",
          description: "C (penalización de errores), kernel y gamma en kernels RBF.",
        },
        {
          term: "KNN",
          description: "Número de vecinos (k) y métrica de distancia.",
        },
        {
          term: "Boosting",
          description: "Learning rate y número de estimadores.",
        },
        {
          term: "Redes neuronales",
          description: "Capas, neuronas, batch size, dropout y learning rate.",
        },
      ],
    },
    {
      id: "ml-u5-t2-s1-ms1",
      type: "multi",
      sectionId: "parametros-hiperparametros",
      topic: "Distinguir hiperparámetros de parámetros aprendidos",
      difficulty: 1,
      prompt:
        "Selecciona los 4 elementos que son HIPERPARÁMETROS (definidos antes o fuera del entrenamiento) (elige 4).",
      options: [
        "Profundidad máxima (max_depth) de un árbol",
        "Tasa de aprendizaje (learning rate)",
        "Penalización C en una SVM",
        "Proporción de Dropout en una red neuronal",
        "Coeficientes β estimados en una regresión lineal",
        "Pesos internos sinápticos aprendidos por backpropagation",
        "Cortes internos calculados en los nodos de un árbol entrenado",
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        "Profundidad máxima, learning rate, C y Dropout se fijan/buscan fuera del entrenamiento (hiperparámetros). Los coeficientes β, pesos sinápticos y cortes internos son parámetros aprendidos de los datos.",
      optionRationales: [
        "Correcta: max_depth se fija antes de construir el árbol para controlar su complejidad.",
        "Correcta: learning rate controla el tamaño de paso de la optimización y se define antes de entrenar.",
        "Correcta: C regula el margen y penalización de errores en SVM y se busca en validación.",
        "Correcta: Dropout configura la regularización de la red fuera del ajuste de pesos.",
        "Es parámetro: Los coeficientes β se estiman directamente minimizando la pérdida en Train.",
        "Es parámetro: Los pesos internos se actualizan iterativamente a partir de los datos de entrenamiento.",
        "Es parámetro: Los umbrales de corte en cada nodo los aprende el algoritmo durante el ajuste.",
      ],
    },

    /* ===================== APARTADO 2: Espacio de búsqueda y escalas (4) ===================== */
    {
      id: "ml-u5-t2-s2-q1",
      type: "mcq",
      isScenario: true,
      isPretestCore: true,
      sectionId: "espacio-escalas",
      topic: "Escala lineal vs. log-uniforme para learning rate",
      difficulty: 2,
      prompt:
        "Caso práctico: Buscas un learning rate entre 0,0001 y 0,1 con 20 muestras aleatorias. Si usas una distribución lineal uniforme en vez de log-uniforme, ¿qué ocurre en la práctica?",
      options: [
        "Se exploran exactamente cinco valores en cada orden de magnitud (10⁻⁴, 10⁻³, 10⁻² y 10⁻¹).",
        "El optimizador bloquea los valores mayores que 0,01 para evitar divergencia numérica.",
        "Casi todas las muestras se concentran en la zona alta (0,01–0,1) e ignoran la zona baja.",
        "Las muestras se discretizan automáticamente en potencias exactas de dos por defecto.",
      ],
      correctIndex: 2,
      explanation:
        "Una escala lineal da igual peso a diferencias absolutas: el 90 % del intervalo [0,0001 · 0,1] está por encima de 0,01. Una escala log-uniforme equilibra todos los órdenes de magnitud.",
      optionRationales: [
        "Incorrecta: Equilibrar cada orden de magnitud es precisamente lo que logra la escala log-uniforme, no la lineal.",
        "Incorrecta: Una distribución uniforme muestrea todo el intervalo por igual en distancia absoluta, sin bloquear nada.",
        "Correcta: Como [0,01 · 0,1] ocupa el 90 % de la longitud lineal, casi todas las pruebas caen arriba.",
        "Incorrecta: Las distribuciones continuas uniformes no discretizan en potencias de dos.",
      ],
      variants: [
        {
          prompt:
            "Caso práctico: Vas a optimizar la penalización C de una SVM entre 0,01 y 1000 con Random Search. ¿Por qué conviene muestrear C en escala log-uniforme en lugar de lineal?",
          options: [
            "Para repartir pruebas por igual en cada orden de magnitud sin concentrarlas arriba.",
            "Porque Random Search rechaza valores menores que 1 cuando usa distribución lineal.",
            "Porque la escala log-uniforme convierte C en un hiperparámetro categórico binario.",
            "Para que el 90 % de las pruebas se concentren entre 100 y 1000 exclusivamente.",
          ],
          correctIndex: 0,
          explanation:
            "En escala lineal sobre [0,01 · 1000], casi el 90 % de las muestras caerían entre 100 y 1000, dejando sin explorar [0,01 · 10]. La escala log-uniforme da igual probabilidad a cada década.",
          optionRationales: [
            "Correcta: La escala log-uniforme equilibra todos los órdenes de magnitud (0,01–0,1, 0,1–1, 1–10, etc.).",
            "Incorrecta: La distribución lineal sí permite valores < 1, pero casi nunca los elige por su peso diminuto.",
            "Incorrecta: C sigue siendo un hiperparámetro continuo positivo; solo cambia su distribución de muestreo.",
            "Incorrecta: Concentrar el 90 % arriba es exactamente el defecto de la escala lineal, no el objetivo.",
          ],
        },
      ],
    },
    {
      id: "ml-u5-t2-s2-q2",
      type: "mcq",
      sectionId: "espacio-escalas",
      topic: "Hiperparámetros condicionales",
      difficulty: 1,
      prompt:
        "En una SVM donde el espacio incluye kernel ∈ {lineal, rbf, poly} y el grado del polinomio (degree) solo aplica cuando kernel = poly, ¿cómo se clasifica degree en el diseño del espacio?",
      options: [
        "Hiperparámetro categórico, porque depende de una lista sin orden numérico previo.",
        "Parámetro aprendido, porque su valor se calcula directamente tras ajustar el kernel.",
        "Hiperparámetro continuo independiente, porque aplica con igual efecto en todos los kernels.",
        "Hiperparámetro condicional, porque solo aplica cuando se cumple otra decisión del espacio.",
      ],
      correctIndex: 3,
      explanation:
        "Los hiperparámetros condicionales solo se activan cuando otro hiperparámetro (como kernel = poly o la familia de modelo) toma un valor concreto.",
      optionRationales: [
        "Incorrecta: Categórico es kernel ({lineal, rbf, poly}); degree es un entero sujeto a una condición.",
        "Incorrecta: degree no se aprende minimizando la pérdida; se fija o busca como hiperparámetro.",
        "Incorrecta: degree es discreto y no tiene efecto cuando kernel es lineal o rbf.",
        "Correcta: Condicional describe exactamente un hiperparámetro que solo aplica si se cumple otra decisión.",
      ],
    },
    {
      id: "ml-u5-t2-s2-m1",
      type: "match",
      sectionId: "espacio-escalas",
      topic: "Tipos de hiperparámetros en el espacio de búsqueda",
      difficulty: 1,
      prompt:
        "Empareja cada tipo de hiperparámetro con su definición y ejemplo característico.",
      pairs: [
        {
          term: "Categórico",
          description: "Valores sin orden numérico, ej.: kernel ∈ {lineal, rbf, poly}.",
        },
        {
          term: "Discreto",
          description: "Enteros o conjuntos finitos ordenados, ej.: profundidad ∈ {3, 5, 8, 10}.",
        },
        {
          term: "Continuo",
          description: "Cualquier valor dentro de un intervalo real, ej.: learning rate ∈ [0,0001 · 0,1].",
        },
        {
          term: "Condicional",
          description: "Solo se activa si se cumple otra decisión, ej.: gamma solo si kernel = rbf.",
        },
      ],
    },
    {
      id: "ml-u5-t2-s2-ms1",
      type: "multi",
      sectionId: "espacio-escalas",
      topic: "Riesgos y principios al diseñar el espacio de búsqueda",
      difficulty: 2,
      prompt:
        "Selecciona las 3 afirmaciones correctas sobre el diseño del espacio de búsqueda (elige 3).",
      options: [
        "Un espacio demasiado estrecho puede excluir regiones prometedoras",
        "Un espacio excesivamente amplio puede desperdiciar presupuesto computacional",
        "Conviene incorporar conocimiento previo, restricciones técnicas y valores plausibles",
        "Un optimizador avanzado encuentra buenos valores aunque queden fuera del espacio definido",
        "La escala de muestreo no importa siempre que los extremos del rango estén bien elegidos",
        "Todos los hiperparámetros deben activarse siempre sin relaciones condicionales",
      ],
      correctIndices: [0, 1, 2],
      explanation:
        "El optimizador solo busca dentro del espacio permitido, por lo que hay que equilibrar amplitud con conocimiento previo, usar escalas adecuadas y definir dependencias condicionales.",
      optionRationales: [
        "Correcta: Si acotas en exceso los rangos, la búsqueda nunca podrá visitar la zona óptima.",
        "Correcta: Rangos absurdamente grandes diluyen el presupuesto en zonas inútiles.",
        "Correcta: Usar conocimiento del dominio y restricciones técnicas mejora eficiencia y resultados.",
        "Falsa: Ningún optimizador puede evaluar configuraciones fuera del espacio que se le permite explorar.",
        "Falsa: Una escala lineal en lugar de log-uniforme puede arruinar una búsqueda aunque el rango sea correcto.",
        "Falsa: Definir dependencias condicionales evita evaluar combinaciones sin sentido (como gamma en kernel lineal).",
      ],
    },

    /* ===================== APARTADO 3: Grid Search vs. Random Search (5) ===================== */
    {
      id: "ml-u5-t2-s3-q1",
      type: "mcq",
      isScenario: true,
      sectionId: "grid-vs-random",
      topic: "Cálculo combinatorio en Grid Search",
      difficulty: 1,
      prompt:
        "Caso práctico: Configuras un Grid Search con 3 profundidades, 2 learning rates y 2 números de estimadores, evaluado con validación cruzada de 5 folds. Contando únicamente los ajustes de validación cruzada (sin el refit final), ¿cuántos entrenamientos ejecuta?",
      options: [
        "12 entrenamientos, correspondientes a las 12 combinaciones de la cuadrícula.",
        "60 entrenamientos, resultado de multiplicar 12 configuraciones por 5 folds.",
        "35 entrenamientos, resultado de sumar 3 + 2 + 2 valores y multiplicar por 5 folds.",
        "61 entrenamientos, sumando 1 ajuste final automático aunque no se incluya refit.",
      ],
      correctIndex: 1,
      explanation:
        "El espacio tiene 3 × 2 × 2 = 12 configuraciones distintas; en 5-Fold CV se ejecutan 12 × 5 = 60 ajustes de validación cruzada (y en scikit-learn con refit=True se añadiría 1 ajuste final extra = 61).",
      optionRationales: [
        "Incorrecta: 12 es el número de configuraciones, pero con 5-Fold CV cada configuración requiere 5 entrenamientos.",
        "Correcta: (3 × 2 × 2) = 12 configuraciones × 5 folds = 60 entrenamientos de CV.",
        "Incorrecta: Las combinaciones de una cuadrícula se multiplican (producto cartesiano), no se suman.",
        "Incorrecta: 61 incluiría el refit final de GridSearchCV(refit=True), pero el enunciado pide contar solo los ajustes de CV.",
      ],
    },
    {
      id: "ml-u5-t2-s3-q2",
      type: "mcq",
      isScenario: true,
      sectionId: "grid-vs-random",
      topic: "Por qué Random Search vence a Grid en espacios amplios",
      difficulty: 2,
      prompt:
        "Caso práctico: Tienes 10 hiperparámetros (varios continuos), presupuesto limitado a 50 pruebas y sospechas que solo 2 dominan el rendimiento. ¿Por qué prefieres Random Search frente a Grid Search?",
      options: [
        "Porque Random Search aprende de evaluaciones pasadas para dirigir siempre el siguiente punto.",
        "Porque Random Search es 100 % determinista y nunca necesita fijar una semilla aleatoria.",
        "Porque explora muchos más valores distintos de los 2 hiperparámetros clave con el mismo coste.",
        "Porque garantiza matemáticamente probar todas las combinaciones posibles de los 10 parámetros.",
      ],
      correctIndex: 2,
      explanation:
        "Con el mismo presupuesto, Grid desperdicia combinaciones repitiendo los mismos valores en los 2 hiperparámetros importantes mientras varía los 8 irrelevantes; Random prueba muchos más valores distintos.",
      optionRationales: [
        "Incorrecta: Random Search NO aprende del historial (eso es propio de la optimización bayesiana).",
        "Incorrecta: Random Search es estocástico y requiere fijar una semilla (random_state) para reproducirse.",
        "Correcta: Al muestrear independientemente, cada prueba aporta un valor nuevo en los hiperparámetros dominantes.",
        "Incorrecta: Probar todas las combinaciones de una cuadrícula es la definición de Grid Search, no de Random.",
      ],
    },
    {
      id: "ml-u5-t2-s3-q3",
      type: "mcq",
      isScenario: true,
      sectionId: "grid-vs-random",
      topic: "Selección práctica tras un Grid Search",
      difficulty: 2,
      prompt:
        "Caso práctico: En un árbol de decisión para scoring de riesgo, (depth=5, leaf=5) logra F1 = 0,83 ± 0,02 y (depth=12, leaf=1) logra F1 = 0,84 ± 0,09. ¿Qué argumento justifica elegir la primera configuración?",
      options: [
        "Sacrifica solo 0,01 de media a cambio de mucha mayor estabilidad entre folds y menor riesgo de overfitting.",
        "Un árbol con depth=12 y leaf=1 tiende a sufrir subajuste (underfitting) por exceso de regularización.",
        "GridSearchCV descarta por defecto cualquier configuración cuya desviación estándar supere 0,05.",
        "El modelo con depth=12 tiene menor varianza entre folds porque la media de 0,84 compensa la dispersión.",
      ],
      correctIndex: 0,
      explanation:
        "Ante una ganancia media marginal (+0,01) acompañada de cuatro veces más dispersión (±0,09 frente a ±0,02) y alta complejidad (depth=12, leaf=1), la configuración más simple y estable suele generalizar mejor.",
      optionRationales: [
        "Correcta: Equilibra rendimiento medio, estabilidad entre folds y menor complejidad frente a una mejora marginal inestable.",
        "Incorrecta: Al contrario, un árbol muy profundo (depth=12) con leaf=1 tiende a overfitting, no a underfitting.",
        "Incorrecta: GridSearchCV ordena por la media; la dispersión y estabilidad las debe evaluar el equipo.",
        "Incorrecta: La varianza entre folds la mide la desviación estándar (±0,09 es mucho más inestable que ±0,02).",
      ],
    },
    {
      id: "ml-u5-t2-s3-q4",
      type: "mcq",
      sectionId: "grid-vs-random",
      topic: "Combinación pragmática de Grid y Random Search",
      difficulty: 1,
      prompt:
        "¿Cuál es la recomendación práctica del temario al decidir entre Grid Search y Random Search en un proyecto real?",
      options: [
        "Usar siempre Grid Search exhaustivo sin importar cuántos hiperparámetros continuos haya.",
        "Combinarlos: explorar amplio con Random Search y refinar localmente con Grid Search.",
        "Descartar ambos por completo porque únicamente la optimización bayesiana es válida.",
        "Aplicar Grid Search primero sobre Test y Random Search después sobre entrenamiento.",
      ],
      correctIndex: 1,
      explanation:
        "La elección no es ideológica: Random Search es ideal para exploración amplia con presupuesto controlado, y Grid Search brilla en espacios pequeños o refinamientos localizados.",
      optionRationales: [
        "Incorrecta: Grid Search sufre explosión combinatoria en espacios grandes o continuos.",
        "Correcta: Exploración amplia seguida de refinamiento localizado aprovecha lo mejor de cada estrategia.",
        "Incorrecta: Grid y Random siguen siendo muy útiles por su sencillez y facilidad de paralelización.",
        "Incorrecta: Nunca se realiza búsqueda de hiperparámetros sobre Test.",
      ],
    },
    {
      id: "ml-u5-t2-s3-ms1",
      type: "multi",
      sectionId: "grid-vs-random",
      topic: "Limitaciones de Grid Search",
      difficulty: 2,
      prompt:
        "Selecciona las 4 limitaciones clave de Grid Search (elige 4).",
      options: [
        "Crecimiento combinatorio explosivo al sumar hiperparámetros",
        "Resolución uniforme aunque algunos hiperparámetros importen mucho más",
        "Mala adaptación a variables continuas porque exige discretizar",
        "Evalúa regiones poco prometedoras con la misma intensidad que las útiles",
        "No se puede paralelizar entre múltiples núcleos de CPU",
        "Es un método aleatorio que cambia de resultado en cada ejecución",
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        "Grid Search es determinista y muy fácil de paralelizar, pero sufre explosión combinatoria, resolución uniforme, rigidez ante continuos y desperdicio en regiones malas.",
      optionRationales: [
        "Correcta: 5 hiperparámetros × 10 valores ya producen 100.000 combinaciones.",
        "Correcta: Dedica el mismo esfuerzo a parámetros irrelevantes que a los decisivos.",
        "Correcta: Obliga a fijar valores discretos manuales sobre intervalos continuos.",
        "Correcta: Al ser exhaustivo y no informado, evalúa por igual zonas malas y buenas.",
        "Falsa: Grid Search es muy sencillo de paralelizar porque todas las pruebas son independientes.",
        "Falsa: Grid Search es determinista; quien requiere semilla es Random Search.",
      ],
    },

    /* ===================== APARTADO 4: Optimización bayesiana (4) ===================== */
    {
      id: "ml-u5-t2-s4-q1",
      type: "mcq",
      sectionId: "optimizacion-bayesiana",
      topic: "Rol del modelo sustituto y función de adquisición",
      difficulty: 2,
      prompt:
        "En optimización bayesiana, ¿qué función cumple el modelo sustituto (surrogate model) frente a la función de adquisición?",
      options: [
        "El sustituto elige el siguiente punto; la adquisición entrena el modelo real de ML.",
        "Ambos sustituyen al conjunto de validación para evitar evaluar el modelo real en CV.",
        "El sustituto realiza poda temprana de épocas; la adquisición aplica mutaciones al azar.",
        "El sustituto estima media e incertidumbre; la adquisición elige qué probar ahora.",
      ],
      correctIndex: 3,
      explanation:
        "El modelo sustituto aproxima la relación hiperparámetros → rendimiento esperado + incertidumbre a partir del historial; la función de adquisición usa esa estimación para decidir la siguiente configuración.",
      optionRationales: [
        "Incorrecta: Invierte el rol del sustituto y confunde la función de adquisición con la función objetivo real.",
        "Incorrecta: Cada punto elegido sí debe entrenarse y validarse con la función objetivo real.",
        "Incorrecta: Poda temprana es Hyperband y mutaciones corresponden a algoritmos evolutivos.",
        "Correcta: Sustituto = aproxima rendimiento e incertidumbre; Adquisición = equilibra exploración/explotación para proponer el siguiente punto.",
      ],
    },
    {
      id: "ml-u5-t2-s4-q2",
      type: "mcq",
      sectionId: "optimizacion-bayesiana",
      topic: "Expected Improvement (exploración vs. explotación)",
      difficulty: 2,
      prompt:
        "¿Qué busca específicamente una función de adquisición clásica como Expected Improvement en optimización bayesiana?",
      options: [
        "Probar únicamente vecinos inmediatos de la mejor configuración sin explorar nada nuevo.",
        "Evaluar todas las combinaciones posibles de la cuadrícula en orden alfabético.",
        "Estimar cuánto podría mejorar una configuración frente al mejor resultado actual.",
        "Minimizar el número de hiperparámetros continuos convirtiéndolos en categóricos.",
      ],
      correctIndex: 2,
      explanation:
        "Expected Improvement combina rendimiento esperado e incertidumbre para estimar la mejora esperada respecto al mejor valor observado hasta el momento, equilibrando exploración y explotación.",
      optionRationales: [
        "Incorrecta: Eso sería explotación pura; Expected Improvement también valora la incertidumbre (exploración).",
        "Incorrecta: Evaluar toda una rejilla es Grid Search, no optimización bayesiana.",
        "Correcta: Estima la ganancia esperada sobre el mejor resultado actual equilibrando exploración y explotación.",
        "Incorrecta: Expected Improvement no transforma tipos de hiperparámetros.",
      ],
    },
    {
      id: "ml-u5-t2-s4-q3",
      type: "mcq",
      isScenario: true,
      isPretestCore: true,
      sectionId: "optimizacion-bayesiana",
      topic: "Cuándo conviene usar optimización bayesiana",
      difficulty: 1,
      prompt:
        "Caso práctico: Cada entrenamiento de tu modelo tarda 25 minutos en GPU y solo dispones de presupuesto para 30 evaluaciones. ¿Por qué encaja bien la optimización bayesiana?",
      options: [
        "Porque aprovecha el historial previo para localizar buenas zonas en menos entrenamientos.",
        "Porque elimina por completo el coste computacional de entrenar el modelo en GPU.",
        "Porque exige miles de configuraciones iniciales aleatorias antes de dar resultados.",
        "Porque funciona mejor cuando las evaluaciones de validación son extremadamente ruidosas.",
      ],
      correctIndex: 0,
      explanation:
        "La optimización bayesiana destaca cuando cada entrenamiento es costoso, porque usa evaluaciones anteriores para enfocar el presupuesto limitado en regiones prometedoras.",
      optionRationales: [
        "Correcta: Aprender del historial ahorra entrenamientos caros frente a estrategias no informadas.",
        "Incorrecta: El modelo real sigue entrenándose en GPU en cada iteración; lo que reduce es el número de pruebas.",
        "Incorrecta: Solo necesita unas pocas configuraciones iniciales para ajustar el primer modelo sustituto.",
        "Incorrecta: Las evaluaciones muy ruidosas son precisamente una de las limitaciones de la optimización bayesiana.",
      ],
      variants: [
        {
          prompt:
            "Caso práctico: Ajustas un modelo de gradient boosting sobre 4 millones de filas (18 min por ejecución) con un máximo de 25 pruebas. ¿Qué ventaja decisiva ofrece la optimización bayesiana frente a Random Search?",
          options: [
            "Ignora los resultados anteriores para que cada prueba sea totalmente independiente.",
            "Usa un modelo sustituto sobre el historial para enfocar las pruebas en buenas zonas.",
            "Evalúa todas las combinaciones discretas de la rejilla en una sola iteración paralela.",
            "Suprime la necesidad de usar conjunto de validación durante la búsqueda de hiperparámetros.",
          ],
          correctIndex: 1,
          explanation:
            "A diferencia de Random Search (no informado), la optimización bayesiana construye un modelo sustituto a partir de las pruebas previas y usa una función de adquisición para exprimir al máximo presupuestos pequeños y caros.",
          optionRationales: [
            "Incorrecta: Ignorar el historial describe justamente a Random Search, no a la optimización bayesiana.",
            "Correcta: Aprender de cada evaluación previa ahorra cómputo cuando cada entrenamiento es muy caro.",
            "Incorrecta: Recorrer todas las combinaciones de una rejilla es Grid Search, inviable con 25 pruebas en alta dimensión.",
            "Incorrecta: Toda búsqueda de hiperparámetros sigue evaluándose siempre en validación (o CV).",
          ],
        },
      ],
    },
    {
      id: "ml-u5-t2-s4-ms1",
      type: "multi",
      sectionId: "optimizacion-bayesiana",
      topic: "Limitaciones de la optimización bayesiana",
      difficulty: 2,
      prompt:
        "Selecciona las 4 limitaciones habituales de la optimización bayesiana señaladas en el temario (elige 4).",
      options: [
        "Mayor complejidad de implementación y configuración",
        "Coste computacional del propio optimizador (ajustar el sustituto)",
        "Dificultades en espacios muy grandes o altamente condicionales",
        "Sensibilidad cuando las evaluaciones de validación son muy ruidosas",
        "Incapacidad para usar información de evaluaciones anteriores",
        "Obligación de discretizar siempre todos los hiperparámetros continuos",
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        "Aunque ahorra entrenamientos caros, la optimización bayesiana es más compleja, tiene sobrecoste propio y sufre en espacios enormes, muy condicionales o ruidosos.",
      optionRationales: [
        "Correcta: Es más compleja que Grid o Random Search.",
        "Correcta: Ajustar el modelo sustituto y maximizar la adquisición tiene su propio coste.",
        "Correcta: Alta dimensionalidad y fuertes condicionalidades dificultan el modelado sustituto.",
        "Correcta: El ruido alto en validación confunde las estimaciones del modelo sustituto.",
        "Falsa: Usar evaluaciones anteriores es justamente su mayor fortaleza.",
        "Falsa: La optimización bayesiana trabaja muy bien sobre intervalos continuos.",
      ],
    },

    /* ===================== APARTADO 5: Métodos alternativos (4) ===================== */
    {
      id: "ml-u5-t2-s5-q1",
      type: "mcq",
      isScenario: true,
      sectionId: "metodos-alternativos",
      topic: "Riesgo de poda temprana en Hyperband",
      difficulty: 2,
      prompt:
        "Caso práctico: Usas Hyperband para entrenar redes neuronales, pero una arquitectura con gran regularización arranca muy lenta en las primeras 5 épocas aunque supera a todas en la época 50. ¿Qué riesgo corres?",
      options: [
        "Hyperband puede descartar esa configuración pronto si su señal parcial inicial es pobre.",
        "Hyperband aplicará diferenciación automática sobre la arquitectura para acelerarla.",
        "Hyperband entrenará todas las arquitecturas hasta la época 50 sin descartar ninguna.",
        "Hyperband mutará los hiperparámetros a mitad del entrenamiento como hace PBT.",
      ],
      correctIndex: 0,
      explanation:
        "La eficacia de Successive Halving y Hyperband depende de que el rendimiento parcial sea informativo del final; si un buen modelo arranca lento, la poda temprana puede eliminarlo.",
      optionRationales: [
        "Correcta: La limitación clave de Hyperband es su dependencia de una señal parcial fiable.",
        "Incorrecta: La diferenciación corresponde a métodos basados en gradiente, no a Hyperband.",
        "Incorrecta: Eso eliminaría la poda temprana, que es la base de Hyperband.",
        "Incorrecta: Modificar configuraciones dinámicamente durante el entrenamiento corresponde a PBT.",
      ],
    },
    {
      id: "ml-u5-t2-s5-q2",
      type: "mcq",
      sectionId: "metodos-alternativos",
      topic: "Population Based Training (PBT)",
      difficulty: 2,
      prompt:
        "¿Qué caracteriza a Population Based Training (PBT) frente a estrategias clásicas como Grid Search u optimización bayesiana?",
      options: [
        "Evalúa una rejilla fija antes de empezar y jamás altera hiperparámetros tras arrancar.",
        "Solo funciona con hiperparámetros diferenciables mediante gradiente exacto.",
        "No requiere ninguna infraestructura especial y siempre consume menos cómputo que Grid.",
        "Combina entrenamiento y búsqueda ajustando hiperparámetros sobre la marcha.",
      ],
      correctIndex: 3,
      explanation:
        "PBT entrena una población de modelos en paralelo y adapta sus hiperparámetros dinámicamente durante el entrenamiento, a cambio de mayor complejidad de infraestructura y control.",
      optionRationales: [
        "Incorrecta: Una rejilla fija previa describe Grid Search, no PBT.",
        "Incorrecta: Eso describe los métodos basados en gradiente.",
        "Incorrecta: La principal limitación de PBT es precisamente su infraestructura y control complejos.",
        "Correcta: PBT fusiona entrenamiento y búsqueda con adaptación dinámica de hiperparámetros.",
      ],
    },
    {
      id: "ml-u5-t2-s5-m1",
      type: "match",
      sectionId: "metodos-alternativos",
      topic: "Comparativa de métodos alternativos",
      difficulty: 1,
      prompt:
        "Empareja cada familia alternativa de optimización con su idea central y principal limitación.",
      pairs: [
        {
          term: "Algoritmos evolutivos",
          description:
            "Poblaciones con selección, mutación y recombinación · flexibilidad pero alto coste.",
        },
        {
          term: "Successive Halving / Hyperband",
          description:
            "Poda temprana con pocos recursos iniciales · ahorro pero depende de señal parcial.",
        },
        {
          term: "Métodos basados en gradiente",
          description:
            "Diferenciación de hiperparámetros · alta eficiencia pero aplicabilidad limitada.",
        },
        {
          term: "Population Based Training (PBT)",
          description:
            "Evolución durante el entrenamiento · adaptación dinámica pero infraestructura compleja.",
        },
      ],
    },

    /* ===================== APARTADO 6: Nested CV, presupuesto y buenas prácticas (5) ===================== */
    {
      id: "ml-u5-t2-s6-q1",
      type: "mcq",
      sectionId: "nested-cv-buenas-practicas",
      topic: "Propósito de Nested Cross-Validation",
      difficulty: 2,
      prompt:
        "¿Qué objetivo cumple Nested Cross-Validation (validación cruzada anidada) durante la optimización de hiperparámetros?",
      options: [
        "Acelerar el tiempo de cómputo dividiendo el número total de entrenamientos entre dos.",
        "Sustituir la definición del espacio de búsqueda generando hiperparámetros aleatorios.",
        "Separar búsqueda interna y evaluación externa para reducir el sesgo optimista.",
        "Eliminar la necesidad de encapsular el escalado dentro de cada fold de validación.",
      ],
      correctIndex: 2,
      explanation:
        "Nested CV usa el bucle interno para buscar hiperparámetros y el externo (intacto) para evaluar imparcialmente el proceso completo de selección, reduciendo el sesgo optimista.",
      optionRationales: [
        "Incorrecta: Al contrario, su principal limitación es el alto coste (multiplica folds externos × internos × configs).",
        "Incorrecta: Nested CV es un protocolo de validación, no un generador de espacios de búsqueda.",
        "Correcta: Al aislar el fold externo de la selección, evalúa sin sesgo optimista el proceso completo.",
        "Incorrecta: El preprocesamiento sigue debiendo ajustarse dentro de cada fold para evitar data leakage.",
      ],
    },
    {
      id: "ml-u5-t2-s6-q2",
      type: "mcq",
      isScenario: true,
      sectionId: "nested-cv-buenas-practicas",
      topic: "Qué evalúa Nested CV y su coste",
      difficulty: 2,
      prompt:
        "Caso práctico: Planeas un Nested CV con 5 folds externos, 5 folds internos y 20 configuraciones de hiperparámetros (con 1 reentrenamiento del ganador en cada fold externo, sin contar el modelo final de producción). ¿Cuántos ajustes totales realiza y qué estima?",
      options: [
        "100 ajustes totales; estima el rendimiento de la mejor configuración de una única iteración.",
        "500 ajustes totales; cuenta solo la búsqueda interna e ignora los 5 reentrenamientos externos.",
        "505 ajustes totales (500 internos + 5 externos); estima el rendimiento del proceso completo de selección.",
        "506 ajustes totales; asume automáticamente un ajuste adicional sobre todo el dataset más el Test.",
      ],
      correctIndex: 2,
      explanation:
        "5 folds externos × 5 folds internos × 20 configs = 500 ajustes internos, más 5 reentrenamientos externos del ganador en cada fold externo = 505 ajustes (y sería 506 si añadieses 1 ajuste final sobre todo el conjunto de desarrollo). Estima el rendimiento del proceso completo de selección.",
      optionRationales: [
        "Incorrecta: 100 (5 × 20) cuenta una sola iteración externa y confunde lo que estima Nested CV.",
        "Incorrecta: 500 cuenta únicamente el bucle interno (5 × 5 × 20), omitiendo los 5 reentrenamientos del bucle externo.",
        "Correcta: 500 internos + 5 reentrenamientos externos = 505 ajustes, evaluando imparcialmente el proceso completo de selección.",
        "Incorrecta: Nunca se entrena incluyendo el conjunto de Test, y el enunciado excluye expresamente el ajuste final de producción.",
      ],
    },
    {
      id: "ml-u5-t2-s6-q3",
      type: "mcq",
      sectionId: "nested-cv-buenas-practicas",
      topic: "Por qué registrar configuraciones fallidas",
      difficulty: 1,
      prompt:
        "Durante una búsqueda automatizada, varias configuraciones fallan por falta de memoria (OOM) o timeout. ¿Qué recomienda el temario hacer con esos fallos?",
      options: [
        "Borrarlos silenciosamente del registro para que no ensucien las gráficas de comparación.",
        "Asignarles la media del resto de configuraciones para no perder puntos en el historial.",
        "Ejecutar esas mismas configuraciones directamente sobre Test para ver si allí caben.",
        "Registrarlos porque revelan regiones inviables del espacio y mejoran la trazabilidad.",
      ],
      correctIndex: 3,
      explanation:
        "Registrar configuraciones fallidas (por memoria, incompatibilidad o tiempo excesivo) documenta qué regiones del espacio son inviables y mejora la reproducibilidad.",
      optionRationales: [
        "Incorrecta: Borrar los fallos hace perder información útil y rompe la trazabilidad del experimento.",
        "Incorrecta: Imputar una métrica media inventada falsearía la optimización y engañaría al optimizador.",
        "Incorrecta: Nunca se prueban configuraciones fallidas sobre Test.",
        "Correcta: Saber qué combinaciones provocan OOM o timeout revela zonas inviables del espacio.",
      ],
    },
    {
      id: "ml-u5-t2-s6-ms1",
      type: "multi",
      sectionId: "nested-cv-buenas-practicas",
      topic: "Criterios de parada en optimización",
      difficulty: 1,
      prompt:
        "Selecciona los 4 criterios de parada habituales para finalizar una búsqueda de hiperparámetros (elige 4).",
      options: [
        "Alcanzar el tiempo máximo definido",
        "Ausencia de mejora relevante durante varias iteraciones",
        "Consecución del objetivo de rendimiento fijado",
        "Agotamiento del presupuesto de recursos (entrenamientos / CPU / GPU)",
        "Que el error de entrenamiento llegue exactamente a 0,00",
        "Que el conjunto de Test obtenga mejor nota que Validación",
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        "El presupuesto y los criterios de parada (tiempo, sin mejora, objetivo alcanzado, recursos agotados) deben fijarse antes de empezar para evitar coste desproporcionado por mejoras marginales.",
      optionRationales: [
        "Correcta: Un límite de tiempo evita búsquedas indefinidas.",
        "Correcta: Parar tras varias iteraciones sin mejora ahorra cómputo inútil.",
        "Correcta: Si ya se alcanzó la métrica objetivo, seguir buscando no compensa.",
        "Correcta: Respetar el presupuesto previo de entrenamientos, memoria o coste es esencial.",
        "Falsa: Error 0 en entrenamiento suele indicar overfitting, no un criterio sano de parada.",
        "Falsa: Test nunca debe consultarse durante la búsqueda para decidir cuándo parar.",
      ],
    },
    {
      id: "ml-u5-t2-s6-ms2",
      type: "multi",
      sectionId: "nested-cv-buenas-practicas",
      topic: "Buenas prácticas de extremo a extremo en optimización",
      difficulty: 2,
      prompt:
        "Selecciona las 4 buenas prácticas que forman parte de una optimización rigurosa y reproducible (elige 4).",
      options: [
        "Definir la métrica antes de observar resultados y mantener Test aislado",
        "Comparar todas las configuraciones usando exactamente las mismas particiones",
        "Reentrenar la configuración elegida con todos los datos de desarrollo antes del Test final",
        "Registrar todo el procedimiento (media, dispersión, tiempo, fallos) para reproducirlo",
        "Escalar y aplicar SMOTE antes de iniciar el K-Fold para ahorrar tiempo",
        "Elegir siempre la mayor media puntual ignorando dispersión, complejidad y coste",
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        "Una optimización rigurosa fija métrica antes, compara en las mismas particiones, encapsula preprocesamiento en el pipeline, reentrena la elegida con desarrollo completo y evalúa Test una sola vez.",
      optionRationales: [
        "Correcta: Evita sesgo de confirmación y mantiene la independencia del Test.",
        "Correcta: Reduce la variabilidad causada por comparar modelos sobre divisiones distintas.",
        "Correcta: Tras elegir λ* en CV, se reentrena con todos los datos de desarrollo y se evalúa 1 vez en Test.",
        "Correcta: Registrar todo el procedimiento (no solo el mejor número) garantiza reproducibilidad.",
        "Mala práctica: Preprocesar o remuestrear antes del split introduce data leakage.",
        "Mala práctica: La selección debe equilibrar rendimiento, estabilidad, complejidad y coste.",
      ],
    },

    /* ===================== GLOSARIO: 2 Tarjetas FSRS de Emparejar ===================== */
    {
      id: "ml-u5-t2-m1",
      type: "match",
      sectionId: "glosario",
      topic: "Glosario A · Espacio de búsqueda, Grid y Random",
      difficulty: 1,
      prompt:
        "Empareja cada concepto clave de optimización con su descripción.",
      pairs: [
        {
          term: "Parámetro (Parameter)",
          description:
            "Valor aprendido durante el entrenamiento minimizando la pérdida (pesos, coeficientes).",
        },
        {
          term: "Hiperparámetro (Hyperparameter)",
          description:
            "Configuración fijada o buscada fuera del entrenamiento que controla capacidad y aprendizaje.",
        },
        {
          term: "Escala log-uniforme (Log-uniform)",
          description:
            "Distribuye pruebas de forma equilibrada entre órdenes de magnitud (10⁻⁴ a 10⁻¹).",
        },
        {
          term: "Grid Search",
          description:
            "Evalúa todas las combinaciones de una cuadrícula fija; determinista pero combinatorio.",
        },
        {
          term: "Random Search",
          description:
            "Muestrea distribuciones con presupuesto fijo; prueba más valores en variables dominantes.",
        },
      ],
    },
    {
      id: "ml-u5-t2-m2",
      type: "match",
      sectionId: "glosario",
      topic: "Glosario B · Bayesiana, Hyperband y Nested CV",
      difficulty: 2,
      prompt:
        "Empareja cada concepto avanzado de optimización con su función principal.",
      pairs: [
        {
          term: "Modelo sustituto (Surrogate model)",
          description:
            "Aproxima el rendimiento esperado y la incertidumbre a partir del historial evaluado.",
        },
        {
          term: "Función de adquisición (Acquisition function)",
          description:
            "Equilibra exploración y explotación para proponer la siguiente configuración.",
        },
        {
          term: "Successive Halving / Hyperband",
          description:
            "Asigna pocos recursos iniciales y realiza poda temprana de las configuraciones débiles.",
        },
        {
          term: "Validación cruzada anidada (Nested CV)",
          description:
            "Separa búsqueda interna y evaluación externa para estimar el proceso completo sin sesgo.",
        },
        {
          term: "Espacio de búsqueda (Search space Λ)",
          description:
            "Conjunto de rangos, escalas y reglas condicionales que puede explorar el optimizador.",
        },
      ],
    },
  ],
};
