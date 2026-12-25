import type { StudyTopic } from "@/types/study";

export const ML_U5_T1: StudyTopic = {
  id: "ml-u5-t1",
  courseId: "ml",
  unitNumber: 5,
  unitTitle: "Unidad 5 · Optimización y validación de modelos",
  topicNumber: 1,
  title: "Evaluación avanzada y validación de modelos",
  subtitle:
    "División de datos, generalización, validación cruzada, métricas (incluyendo ROC-AUC y PR-AUC), data leakage y selección práctica.",
  sourcePdf: "VAL_PGIA02_UA5_T01.pdf",
  canvasUrl:
    "https://campus.europaeducationgroup.es/courses/173855/modules/items/4568071",
  estimatedMinutes: 10,
  overview:
    "Evaluar un modelo de Machine Learning no es medir su pasado sobre los datos de entrenamiento, sino estimar de forma realista y reproducible su comportamiento futuro ante datos nuevos. Todo depende de tres pilares: separar los datos según su función, elegir antes de comparar modelos una métrica alineada con el coste real de los errores y blindar el flujo contra fugas de información (data leakage).",
  sections: [
    {
      id: "division-datos",
      number: "1",
      title: "Qué hace bueno a un modelo y división Train / Val / Test",
      intuition:
        "La calidad de un modelo es multidimensional: un número alto en una sola métrica no garantiza que sea útil en producción. Por ejemplo, en detección de fraude dos modelos pueden empatar con la misma accuracy (95 %) pero ofrecer utilidades muy distintas si uno detecta casi todos los fraudes (recall alto) y el otro no — eso es exactamente la dimensión de Adecuación.",
      diagramId: "train-val-test",
      keyConcepts: [
        {
          term: "Cinco dimensiones de evaluación",
          fullWidth: true,
          bullets: [
            {
              label: "Rendimiento",
              text: "¿Predice correctamente los casos del problema?",
            },
            {
              label: "Generalización",
              text: "¿Mantiene el resultado cuando llegan datos nuevos no vistos?",
            },
            {
              label: "Estabilidad",
              text: "¿Mantiene resultados consistentes entre distintas muestras o particiones?",
            },
            {
              label: "Adecuación",
              text: "¿Optimiza el tipo de error relevante para el contexto? (Ej.: en fraude, priorizar un recall alto frente a otro modelo con igual accuracy pero bajo recall).",
            },
            {
              label: "Eficiencia",
              text: "¿Es asumible su coste de entrenamiento, inferencia, latencia e interpretabilidad?",
            },
          ],
        },
        {
          term: "Conjunto de entrenamiento (Train)",
          detail:
            "Ajusta los parámetros internos del modelo (pesos, cortes de árboles, centroides).",
        },
        {
          term: "Conjunto de validación (Validation)",
          detail:
            "Sirve para tomar decisiones de diseño: comparar algoritmos, elegir hiperparámetros, seleccionar variables y fijar el umbral de decisión (decision threshold).",
        },
        {
          term: "Conjunto de prueba (Test)",
          fullWidth: true,
          detail:
            "Permanece completamente aislado hasta el final y se consulta una sola vez tras cerrar todas las decisiones para obtener una estimación imparcial del rendimiento futuro.",
        },
      ],
      examTraps: [
        {
          title:
            "No existe una proporción universal (70/15/15 es solo una referencia)",
          point:
            "La proporción adecuada depende de cuatro factores: el volumen total de datos, la variabilidad del problema, la frecuencia de la clase minoritaria y si existe estructura temporal o agrupada.",
        },
        {
          title: "Contaminar el Test al iterar sobre él",
          point:
            "Si miras repetidamente el resultado en Test para ajustar hiperparámetros o umbrales, el Test deja de ser independiente y produce una estimación artificialmente optimista.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Rendimiento",
          description:
            "Dimensión que evalúa si el modelo predice correctamente los casos del problema.",
        },
        {
          term: "Generalización",
          description:
            "Dimensión que mide si el modelo mantiene su desempeño ante datos nuevos no vistos.",
        },
        {
          term: "Estabilidad",
          description:
            "Dimensión que verifica si los resultados se mantienen consistentes entre distintas muestras o particiones.",
        },
        {
          term: "Adecuación",
          description:
            "Dimensión que comprueba si el modelo optimiza el tipo de error realmente relevante para el negocio.",
        },
        {
          term: "Eficiencia",
          description:
            "Dimensión que valora si el coste de entrenamiento, latencia e interpretabilidad son asumibles.",
        },
        {
          term: "Conjunto de entrenamiento (Train)",
          description:
            "Partición usada exclusivamente para ajustar los parámetros internos del modelo (pesos, cortes).",
        },
        {
          term: "Conjunto de validación (Validation)",
          description:
            "Partición usada para comparar algoritmos, elegir hiperparámetros y fijar el umbral de decisión.",
        },
        {
          term: "Conjunto de prueba (Test)",
          description:
            "Partición aislada hasta el final que se evalúa una sola vez para estimar de forma imparcial el rendimiento futuro.",
        },
      ],
    },
    {
      id: "generalizacion-curvas",
      number: "2",
      title:
        "Generalización, sobreajuste (overfitting) y curvas de aprendizaje",
      intuition:
        "Generalizar no significa funcionar en cualquier contexto imaginable, sino mantener el rendimiento sobre datos nuevos procedentes del mismo proceso generador bajo condiciones compatibles. La diferencia entre el rendimiento en entrenamiento y fuera de muestra se llama brecha de generalización (generalization gap).",
      diagramId: "overfitting-interactive",
      keyConcepts: [
        {
          term: "Subajuste (Underfitting)",
          detail:
            "Modelo demasiado simple o con pocas variables útiles. El error es alto tanto en entrenamiento como en validación (brecha pequeña, pero ambos malos).",
        },
        {
          term: "Sobreajuste (Overfitting)",
          detail:
            "Modelo demasiado complejo que memoriza peculiaridades y ruido del entrenamiento. Error muy bajo en Train, pero notablemente peor en Validation (brecha grande).",
        },
        {
          term: "Qué revela la brecha de generalización (Generalization gap)",
          fullWidth: true,
          bullets: [
            {
              label: "Brecha pequeña",
              text: "Indica estabilidad entre Train y Validation, pero puede ocultar underfitting si ambos errores son altos.",
            },
            {
              label: "Brecha elevada",
              text: "Puede señalar tres causas principales: overfitting, data leakage o un cambio de distribución (distribution shift) entre entrenamiento y evaluación.",
            },
          ],
        },
        {
          term: "Diagnóstico con curvas de aprendizaje (Learning curves)",
          fullWidth: true,
          bullets: [
            {
              label: "Train y Validation convergen en error alto (underfitting)",
              text: "Añadir más datos probablemente NO lo resolverá; conviene subir la capacidad del modelo o mejorar las variables.",
            },
            {
              label: "Train es bajo pero Validation queda claramente peor (overfitting)",
              text: "Existe una brecha de generalización; las tres acciones típicas son añadir más datos, aplicar regularización o reducir la complejidad del modelo. Son un diagnóstico visual, no una prueba única de la causa.",
            },
          ],
        },
      ],
      examTraps: [
        {
          title: "Brecha pequeña ≠ modelo bueno",
          point:
            "Una brecha pequeña entre Train y Validation solo indica estabilidad; si ambos errores son altos, estás ante underfitting.",
        },
        {
          title: "La complejidad no depende solo del algoritmo",
          point:
            "También influyen el número de variables, la regularización, la profundidad del árbol, el número de iteraciones y la cantidad de datos.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Subajuste (Underfitting)",
          description:
            "Modelo demasiado simple: error alto tanto en entrenamiento como en validación (brecha pequeña pero ambos malos).",
        },
        {
          term: "Sobreajuste (Overfitting)",
          description:
            "Modelo que memoriza ruido de entrenamiento: error muy bajo en Train pero notablemente peor en Validation.",
        },
        {
          term: "Brecha de generalización (Generalization gap)",
          description:
            "Diferencia entre el rendimiento en entrenamiento y fuera de muestra (puede delatar overfitting, leakage o cambio de distribución).",
        },
        {
          term: "Curvas de aprendizaje (Learning curves)",
          description:
            "Gráfico diagnóstico de Train vs. Validation según el tamaño de muestra para decidir si añadir datos o subir capacidad.",
        },
      ],
    },
    {
      id: "validacion-cruzada",
      number: "3",
      title: "Validación cruzada (Cross-Validation) y series temporales",
      intuition:
        "Con una única partición aleatoria (holdout 80/20), la nota puede subir o bajar simplemente por suerte en qué ejemplos cayeron en validación. La validación cruzada entrena y valida sobre varias particiones rotativas para obtener media y medida de dispersión (estabilidad), a cambio de mayor coste computacional.",
      diagramId: "cross-validation",
      keyConcepts: [
        {
          term: "K-Fold Cross-Validation",
          detail:
            "Divide el dataset en K bloques (folds). Se entrenan K modelos: cada observación participa K−1 veces en entrenamiento y 1 vez en validación. El resultado final es la media (y dispersión) de los K folds.",
        },
        {
          term: "Stratified K-Fold",
          detail:
            "Conserva la proporción original de clases en cada fold (clave en clasificación desbalanceada). Mejora la consistencia al comparar modelos, pero NO corrige el desbalance ni sirve por sí solo si hay grupos o dependencia temporal.",
        },
        {
          term: "Leave-One-Out (LOO)",
          detail:
            "Caso extremo donde K = n (1 observación en validación, n−1 en Train). Aprovecha casi todos los datos y es determinista si el algoritmo lo es, pero exige n entrenamientos y puede tener alta variabilidad porque los conjuntos de entrenamiento son casi idénticos.",
        },
        {
          term: "Series temporales y Backtesting",
          bullets: [
            {
              label: "Ventana expansiva (expanding window)",
              text: "El entrenamiento crece en cada iteración y valida siempre sobre el periodo posterior.",
            },
            {
              label: "Ventana deslizante (sliding window)",
              text: "Mantiene un horizonte fijo que avanza en el tiempo.",
            },
            {
              label: "Intervalo de separación (gap)",
              text: "Conviene dejar un hueco entre Train y Val cuando existen retardos, dependencias próximas o variables no disponibles al instante.",
            },
          ],
        },
      ],
      examTraps: [
        {
          title: "Compromiso al elegir K",
          point:
            "K pequeño → menor coste computacional, pero mayor sesgo (bias). K grande → más datos para entrenar, pero mayor coste y posible aumento de variabilidad.",
        },
        {
          title: "La validación cruzada no arregla un mal diseño",
          point:
            "Si ignoras grupos relacionados (GroupKFold), orden temporal o data leakage, K-Fold simplemente repetirá el mismo error K veces.",
        },
      ],
      diagnosticPairs: [
        {
          term: "K-Fold Cross-Validation",
          description:
            "Divide el dataset en bloques rotativos para entrenar varios modelos y reportar la media y la dispersión del rendimiento.",
        },
        {
          term: "Stratified K-Fold",
          description:
            "Conserva la proporción original de clases en cada bloque (estabiliza la evaluación desbalanceada sin eliminar el desbalance).",
        },
        {
          term: "Leave-One-Out (LOO)",
          description:
            "Caso extremo de partición rotativa que deja una sola observación en validación en cada iteración, con alto coste y posible variabilidad.",
        },
        {
          term: "Ventana expansiva (Expanding window)",
          description:
            "Backtesting temporal donde el conjunto de entrenamiento crece cronológicamente y valida siempre en el periodo posterior.",
        },
        {
          term: "Ventana deslizante (Sliding window)",
          description:
            "Backtesting temporal que mantiene un horizonte de entrenamiento de tamaño fijo avanzando en el tiempo.",
        },
        {
          term: "Intervalo de separación (Gap temporal)",
          description:
            "Hueco entre Train y Validation en series temporales para evitar fugas por retardos o dependencias próximas.",
        },
      ],
    },
    {
      id: "metricas-clasificacion",
      number: "4",
      title:
        "Matriz de confusión (Confusion matrix) y métricas de clasificación",
      intuition:
        "No existe una métrica universal para clasificación: debe definirse ANTES de comparar modelos y alinearse con el coste real de cada error. En la matriz de confusión distinguimos cuatro casillas: Verdaderos Positivos (VP / TP · True Positives), Verdaderos Negativos (VN / TN · True Negatives), Falsos Positivos (FP · False Positives) y Falsos Negativos (FN · False Negatives). En medicina o fraude, dejar pasar un positivo real (FN) suele costar mucho más que disparar una revisión extra (FP).",
      diagramId: "confusion-matrix",
      keyConcepts: [
        {
          term: "Exactitud (Accuracy)",
          formula: "(VP + VN) / (VP + VN + FP + FN)",
          detail:
            "Proporción total de aciertos sobre toda la matriz. Útil cuando las clases están equilibradas y FP y FN cuestan parecido, o cuando la tasa global de error es realmente el objetivo operativo.",
        },
        {
          term: "Precisión (Precision)",
          formula: "Columna (+) → VP / (VP + FP)",
          detail:
            "Mira solo la 1ª columna (lo predicho como positivo): de todo lo que el modelo marcó como positivo, ¿cuánto lo era de verdad? Priorízala cuando cada falsa alarma (FP) genera un coste elevado.",
        },
        {
          term: "Sensibilidad / Exhaustividad (Recall / TPR · True Positive Rate)",
          formula: "Fila (+) → VP / (VP + FN)",
          detail:
            "Mira solo la 1ª fila (los positivos reales): de todos los positivos reales que existen, ¿cuántos detectó el modelo? Priorízala cuando omitir un positivo (FN) es crítico (cáncer, fraude).",
        },
        {
          term: "Especificidad (Specificity / TNR · True Negative Rate)",
          formula: "Fila (−) → VN / (VN + FP)",
          detail:
            "Mira solo la 2ª fila (los negativos reales): de todos los negativos reales, ¿cuántos descartó bien? Es el complemento de la Tasa de Falsos Positivos (FPR · False Positive Rate = FP / (FP + VN) = 1 − TNR), usada en la curva ROC (Receiver Operating Characteristic).",
        },
        {
          term: "F1 Score y Balanced Accuracy",
          fullWidth: true,
          bullets: [
            {
              label: "F1 Score",
              formula: "2 · (Precision · Recall) / (Precision + Recall)",
              text: "Media armónica de Precision y Recall (penaliza fuerte si una de las dos cae; no usa VN).",
            },
            {
              label: "Balanced Accuracy",
              formula: "(Recall + Especificidad) / 2",
              text: "Promedia el acierto de cada clase (TPR y TNR) para compensar el peso desigual en datasets desbalanceados.",
            },
          ],
        },
        {
          term: "Log Loss (Pérdida logarítmica)",
          fullWidth: true,
          detail:
            "Métrica basada en probabilidades continuas: evalúa la calidad probabilística global (combinando discriminación y calibración), penalizando duramente equivocarse con una probabilidad muy segura.",
        },
      ],
      codeBridge:
        "from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, balanced_accuracy_score, log_loss",
      diagnosticPairs: [
        {
          term: "Exactitud (Accuracy)",
          description:
            "(VP + VN) / Total · Proporción global de aciertos; fiable solo con clases equilibradas y costes similares.",
        },
        {
          term: "Precisión (Precision)",
          description:
            "VP / (VP + FP) · De los casos predichos como positivos, qué fracción lo era realmente (priorizar si las falsas alarmas salen caras).",
        },
        {
          term: "Sensibilidad (Recall / TPR · True Positive Rate)",
          description:
            "VP / (VP + FN) · De todos los positivos reales, qué fracción detectó el modelo (priorizar si omitir un positivo es crítico).",
        },
        {
          term: "Especificidad (Specificity / TNR · True Negative Rate)",
          description:
            "VN / (VN + FP) · Fracción de negativos reales correctamente descartados (complemento de la tasa de falsos positivos).",
        },
        {
          term: "F1 Score",
          description:
            "Media armónica entre Precision y Recall; penaliza con fuerza si una de las dos métricas cae (no utiliza VN).",
        },
        {
          term: "Balanced Accuracy",
          description:
            "Promedio del acierto de positivos reales y negativos reales para compensar tamaños de clase desiguales.",
        },
        {
          term: "Log Loss (Pérdida logarítmica)",
          description:
            "Evalúa probabilidades continuas (discriminación y calibración) penalizando con dureza equivocarse con alta seguridad.",
        },
      ],
    },
    {
      id: "curvas-roc-pr",
      number: "5",
      title: "Curvas ROC-AUC y Precision-Recall (PR-AUC)",
      intuition:
        "La mayoría de clasificadores no devuelven directamente 'Sí/No', sino una puntuación o probabilidad entre 0 y 1 (por ejemplo, 0,73 de probabilidad de fraude). Para convertir esa probabilidad en una clase eliges un umbral de decisión (threshold), normalmente 0,50. Las curvas ROC y Precision-Recall te permiten ver cómo rinde el modelo a través de TODOS los umbrales posibles a la vez, sin casarte todavía con un único punto de corte.",
      keyConcepts: [
        {
          term: "¿Qué es la curva ROC (Receiver Operating Characteristic)?",
          detail:
            "Gráfico que enfrenta TPR (True Positive Rate / Recall) en el eje Y frente a FPR (False Positive Rate) en el eje X conforme mueves el umbral desde 1,0 (nadie es positivo → esquina inferior izquierda) hasta 0,0 (todos son positivos → esquina superior derecha).",
        },
        {
          term: "¿Para qué sirve el AUC (Area Under the Curve)?",
          detail:
            "Resume toda la curva ROC en un solo número entre 0 y 1 que mide la capacidad de ordenación (ranking) independientemente del umbral. AUC = 0,50 equivale a capacidad global de ordenación al nivel del azar (no implica necesariamente una curva diagonal recta); AUC = 1,00 es separación perfecta; AUC < 0,50 ordena al revés.",
        },
        {
          term: "¿Cómo se calcula e interpreta el AUC?",
          detail:
            "Geométricamente se integra con la regla del trapecio (trapezoidal rule). Probabilísticamente: si coges al azar un positivo real y un negativo real, el AUC es la probabilidad de que el modelo puntúe más alto al positivo (contando los empates como 0,5).",
        },
        {
          term: "Curva Precision-Recall (PR-AUC · Precision-Recall Area Under the Curve)",
          detail:
            "Representa Precision (eje Y) frente a Recall (eje X). Como NO usa Verdaderos Negativos (VN), en datasets muy desbalanceados refleja mucho mejor si el modelo realmente acierta sobre la clase positiva rara.",
        },
      ],
      formulas: [
        {
          name: "Ejes de la curva ROC y cálculo del AUC",
          lines: [
            { label: "Eje Y · TPR (Recall)", formula: "VP / (VP + FN)" },
            { label: "Eje X · FPR", formula: "FP / (FP + VN)" },
            {
              label: "AUC (Trapecio)",
              formula: "Σ (FPRᵢ₊₁ − FPRᵢ) · (TPRᵢ₊₁ + TPRᵢ) / 2",
            },
          ],
          annotations: [
            "Cada umbral distinto genera un par (FPR, TPR) = un punto sobre la curva.",
            "Cuanto más pegada esté la curva a la esquina superior izquierda (FPR=0, TPR=1), mayor es el AUC.",
            "La regla del trapecio suma las áreas entre puntos consecutivos ordenados por FPR.",
          ],
          codeBridge:
            "fpr, tpr, thresholds = roc_curve(y_true, y_scores); auc = roc_auc_score(y_true, y_scores)",
        },
      ],
      diagramId: "roc-auc-interactive",
      examTraps: [
        {
          title: "Un AUC alto NO te dice qué umbral usar en producción",
          point:
            "ROC-AUC mide calidad global de ordenación (ranking), pero el umbral operativo final debe elegirse aparte según el coste de FP vs. FN y la capacidad de revisión del equipo.",
        },
        {
          title:
            "ROC-AUC puede parecer engañosamente optimista en desbalance extremo",
          point:
            "Si tienes 9.900 negativos y 100 positivos, incluso detectando los 100 positivos (VP=100) con 100 falsos positivos el FPR apenas sube (100/9900 ≈ 0,01), pero tu Precision cae al 50 % (y sería 33,3 % con solo 50 VP). Un único punto operativo tampoco garantiza por sí solo un ROC-AUC alto: en desbalance extremo mira siempre PR-AUC.",
        },
      ],
      diagnosticPairs: [
        {
          term: "Umbral de decisión (Decision threshold)",
          description:
            "Punto de corte de probabilidad que convierte un score continuo en predicción de clase positiva o negativa.",
        },
        {
          term: "Tasa de falsos positivos (FPR · False Positive Rate)",
          description:
            "FP / (FP + VN) · Fracción de negativos reales marcados por error como positivos (eje horizontal de la curva ROC).",
        },
        {
          term: "ROC-AUC (Receiver Operating Characteristic · Area Under the Curve)",
          description:
            "Mide la capacidad global de ordenar positivos por encima de negativos a través de todos los umbrales enfrentando TPR frente a FPR.",
        },
        {
          term: "PR-AUC (Precision-Recall Area Under the Curve)",
          description:
            "Evalúa el equilibrio entre aciertos positivos predichos y detectados sin usar VN; mucho más informativo en desbalance extremo.",
        },
      ],
    },
    {
      id: "regresion-desbalance",
      number: "6",
      title: "Métricas de regresión y evaluación con datasets desbalanceados",
      intuition:
        "En regresión mides la distancia numérica entre predicción y valor real, decidiendo cuánto penalizar los valores atípicos (outliers). En clasificación desbalanceada (por ejemplo, 990 negativos y 10 positivos), un modelo inútil que predice siempre 'negativo' saca 99 % de accuracy pero 0 % de recall.",
      keyConcepts: [
        {
          term: "MAE (Mean Absolute Error)",
          detail:
            "Error medio absoluto en las mismas unidades que la variable objetivo (penalización lineal). Cuándo usarla: cuando hay valores atípicos (outliers) que no deben dominar la evaluación o cuando cada unidad de error cuesta lo mismo (p. ej. 10 min de retraso pesan el doble que 5 min).",
        },
        {
          term: "MSE (Mean Squared Error)",
          detail:
            "Promedia los errores al cuadrado, castigando fuerte desviaciones grandes pero dejando las unidades al cuadrado (p. ej. €²). Cuándo usarla: sobre todo internamente como función de pérdida al entrenar (es suave y diferenciable), rara vez para reportar resultados.",
        },
        {
          term: "RMSE (Root Mean Squared Error)",
          detail:
            "Raíz cuadrada del MSE: recupera las unidades originales manteniendo la penalización fuerte a errores grandes. Cuándo usarla: opción por defecto más habitual en regresión (precios, demanda) cuando un error grande es mucho más grave que varios pequeños.",
        },
        {
          term: "R² (Coeficiente de determinación / Coefficient of Determination)",
          detail:
            "Compara el modelo frente a un baseline trivial que siempre predice la media (no mide error absoluto y en Test puede ser negativo). Cuándo usarla: para comunicar cuánta variabilidad explica el modelo, siempre acompañada de RMSE o MAE para conocer la magnitud real del error.",
        },
        {
          term: "Evaluación con desbalanceo y MCC (Matthews Correlation Coefficient)",
          fullWidth: true,
          bullets: [
            {
              label: "No existe una única métrica frente al desbalance",
              text: "La elección depende de los datos y del objetivo: usa Precision, Recall o F1 si ya tienes un umbral y costes asimétricos (revisando siempre la matriz de confusión y las métricas por clase); Balanced Accuracy o MCC si buscas un resumen equilibrado de ambas clases; y PR-AUC para evaluar probabilidades sin fijar umbral sobre una clase positiva rara.",
            },
            {
              label: "¿Qué es MCC (Matthews Correlation Coefficient)?",
              text: "Correlación entre predicciones y etiquetas reales en el rango [−1, +1] que usa a la vez las cuatro casillas de la matriz (VP, VN, FP y FN): +1 es predicción perfecta, 0 equivale al azar o a predecir siempre la clase mayoritaria y −1 desacuerdo total. Solo logra valores altos cuando el modelo acierta bien en AMBAS clases.",
            },
          ],
        },
        {
          term: "¿Qué es SMOTE (Synthetic Minority Over-sampling Technique)?",
          fullWidth: true,
          bullets: [
            {
              label: "Cómo funciona",
              text: "Es una técnica de sobremuestreo (oversampling) que NO duplica filas existentes, sino que crea ejemplos sintéticos nuevos de la clase minoritaria interpolando a lo largo del segmento entre un punto minoritario y sus vecinos más cercanos (k-NN) de esa misma clase.",
            },
            {
              label: "Regla de oro (anti-leakage)",
              text: "Aplica SMOTE o cualquier remuestreo SIEMPRE exclusivamente sobre el conjunto de Train dentro de cada fold (nunca sobre Val ni Test, y nunca antes de dividir los datos).",
            },
          ],
        },
      ],
      examTraps: [
        {
          title: "SMOTE antes del train/test split = contaminación grave",
          point:
            "Como SMOTE interpola entre vecinos reales de la clase minoritaria, aplicarlo antes de dividir hace que ejemplos sintéticos construidos a partir de puntos de Train acaben en Validation (y viceversa), inflando falsamente las métricas.",
        },
        {
          title: "R² negativo en Test",
          point:
            "Es totalmente posible en datos nuevos: significa que tu modelo comete más error cuadrático que simplemente predecir siempre la media de y.",
        },
      ],
      diagnosticPairs: [
        {
          term: "MAE (Mean Absolute Error)",
          description:
            "Mide la distancia media en unidades originales con penalización lineal, más robusta frente a valores atípicos (outliers).",
        },
        {
          term: "MSE (Mean Squared Error)",
          description:
            "Promedia las desviaciones elevadas al cuadrado (unidades al cuadrado); útil sobre todo como función de pérdida diferenciable al entrenar.",
        },
        {
          term: "RMSE (Root Mean Squared Error)",
          description:
            "Recupera las unidades originales manteniendo penalización fuerte sobre errores grandes; estándar práctico habitual en regresión.",
        },
        {
          term: "R² (Coeficiente de determinación)",
          description:
            "Compara el modelo frente a predecir siempre la media (puede ser negativo en Test; no indica la magnitud absoluta del error).",
        },
        {
          term: "MCC (Matthews Correlation Coefficient)",
          description:
            "Correlación en [−1, +1] que combina VP, VN, FP y FN; solo es alta si el modelo rinde bien en ambas clases.",
        },
        {
          term: "SMOTE (Synthetic Minority Over-sampling Technique)",
          description:
            "Genera ejemplos sintéticos de la clase minoritaria interpolando entre vecinos cercanos (k-NN); aplicar solo en Train.",
        },
      ],
    },
    {
      id: "data-leakage-seleccion",
      number: "7",
      title: "Fuga de datos (Data leakage) y selección práctica de modelos",
      intuition:
        "El data leakage nunca mejora el modelo real; solo maquilla artificialmente las métricas de evaluación haciendo que te lleves un golpe en producción. Y cuando por fin tienes evaluaciones limpias, elegir el mejor modelo requiere mirar más allá de la media más alta.",
      diagramId: "data-leakage",
      keyConcepts: [
        {
          term: "Cuatro tipos frecuentes de Data Leakage",
          fullWidth: true,
          bullets: [
            {
              label: "Target leakage",
              text: "Una variable de entrada contiene información del resultado que no existiría en el momento real de predecir.",
            },
            {
              label: "Preprocessing leakage",
              text: "Ajustar escaladores (StandardScaler), imputadores o selección de variables sobre todo el dataset antes de dividir.",
            },
            {
              label: "Temporal leakage",
              text: "Usar observaciones futuras para predecir el presente o el pasado.",
            },
            {
              label: "Group leakage",
              text: "Repartir observaciones relacionadas (mismo cliente, paciente o sesión) entre Train y Validation.",
            },
          ],
        },
        {
          term: "Selección práctica de modelos y buenas prácticas",
          fullWidth: true,
          bullets: [
            {
              label: "Más allá de la media",
              text: "Si el Modelo A logra F1 = 0,84 ± 0,02 (rápido e interpretable) y el Modelo B logra F1 = 0,85 ± 0,08 (lento y caja negra), A suele ser mejor elección. También importan las restricciones operativas (p. ej. límite diario de alertas revisables).",
            },
            {
              label: "Checklist de evaluación fiable",
              text: "Definir objetivo y métrica primero → partición coherente (clases/grupos/tiempo) → aislar Test → ajustar preprocesamiento en Train y transformar Val/Test (y aplicar remuestreo/SMOTE exclusivamente en Train dentro de cada fold) → comparar sobre las mismas particiones frente a un baseline con semillas fijas → evaluar Test una sola vez al final.",
            },
          ],
        },
      ],
      examTraps: [
        {
          title: "Preprocesamiento en Train/Val vs. SMOTE exclusivo en Train",
          point:
            "Escalado, imputación y selección de variables se ajustan (fit) en Train y se aplican (transform) a Val/Test; en cambio, oversampling o SMOTE se aplican EXCLUSIVAMENTE sobre el Train de cada fold (nunca se transforma ni remuestrea Val ni Test).",
        },
      ],
      diagnosticPairs: [
        {
          term: "Target leakage",
          description:
            "Una variable de entrada contiene información del resultado que no existiría en el momento real de predecir.",
        },
        {
          term: "Preprocessing leakage",
          description:
            "Ajustar escaladores, imputadores o selección de variables sobre todo el dataset antes de dividir los datos.",
        },
        {
          term: "Temporal leakage",
          description:
            "Emplear observaciones futuras para entrenar un modelo que luego se evalúa sobre el presente o el pasado.",
        },
        {
          term: "Group leakage",
          description:
            "Repartir observaciones relacionadas (mismo cliente, paciente o sesión) entre Train y Validation.",
        },
        {
          term: "Selección práctica de modelos",
          description:
            "Comparar estabilidad (dispersión), coste, interpretabilidad y restricciones operativas, no solo la media más alta.",
        },
      ],
    },
  ],
  glossary: [
    {
      es: "Sobreajuste",
      en: "Overfitting",
      note: "Error bajo en Train, pero mucho peor en Validation al memorizar ruido.",
    },
    {
      es: "Subajuste",
      en: "Underfitting",
      note: "Modelo demasiado simple: error alto tanto en Train como en Validation.",
    },
    {
      es: "Brecha de generalización",
      en: "Generalization gap",
      note: "Diferencia entre el rendimiento en entrenamiento y fuera de muestra.",
    },
    {
      es: "Validación cruzada",
      en: "Cross-validation (K-Fold)",
      note: "Rota K particiones para estimar media y estabilidad del modelo.",
    },
    {
      es: "Fuga de datos",
      en: "Data leakage",
      note: "Información futura o del conjunto de evaluación filtrada al entrenamiento.",
    },
    {
      es: "Umbral de decisión",
      en: "Decision threshold",
      note: "Corte de probabilidad que convierte un score continuo en clase positiva o negativa.",
    },
    {
      es: "Tasa de verdaderos positivos",
      en: "TPR (True Positive Rate) / Recall / Sensitivity",
      note: "VP / (VP + FN) · Fracción de positivos reales detectados (eje Y de ROC).",
    },
    {
      es: "Especificidad",
      en: "Specificity / TNR (True Negative Rate)",
      note: "VN / (VN + FP) · Fracción de negativos reales bien descartados (= 1 − FPR).",
    },
    {
      es: "Tasa de falsos positivos",
      en: "FPR (False Positive Rate)",
      note: "FP / (FP + VN) · Fracción de negativos reales con falsa alarma (eje X de ROC; = 1 − Especificidad).",
    },
    {
      es: "Área bajo la curva ROC",
      en: "ROC-AUC (Receiver Operating Characteristic · Area Under the Curve)",
      note: "Capacidad global de ordenar positivos por encima de negativos sin fijar umbral.",
    },
    {
      es: "Curva Precisión-Exhaustividad",
      en: "PR-AUC (Precision-Recall Area Under the Curve)",
      note: "Evalúa Precision frente a Recall sin usar VN; preferible en desbalance extremo.",
    },
    {
      es: "Coeficiente de correlación de Matthews",
      en: "MCC (Matthews Correlation Coefficient)",
      note: "Métrica en [−1, +1] que usa VP, VN, FP y FN; exige rendir bien en ambas clases bajo desbalanceo.",
    },
    {
      es: "Sobremuestreo sintético minoritario",
      en: "SMOTE (Synthetic Minority Over-sampling Technique)",
      note: "Genera ejemplos sintéticos interpolando vecinos cercanos (k-NN) de la clase minoritaria; aplicar solo en Train dentro de cada fold.",
    },
  ],
  cards: [
    /* ===================== APARTADO 1: División Train / Val / Test (6) ===================== */
    {
      id: "ml-u5-t1-s1-q1",
      type: "mcq",
      isScenario: true,
      sectionId: "division-datos",
      topic: "Dimensión de Adecuación en fraude",
      difficulty: 1,
      prompt:
        "Caso práctico: Dos clasificadores de fraude obtienen la misma accuracy (95 %), pero el segundo detecta muchos más fraudes reales (recall muy superior). ¿Qué dimensión de evaluación refleja esta diferencia?",
      options: [
        "Eficiencia, porque mide si el coste computacional y la latencia del modelo son asumibles.",
        "Adecuación, porque evalúa si el modelo optimiza el tipo de error realmente relevante.",
        "Estabilidad, porque analiza cuánto varían las predicciones al cambiar la muestra usada.",
        "Generalización, porque mide el comportamiento del sistema ante observaciones nunca vistas.",
      ],
      correctIndex: 1,
      explanation:
        "La adecuación responde a si el modelo optimiza el error que importa al problema (en fraude, priorizar recall sobre accuracy cuando los falsos negativos son costosos).",
      optionRationales: [
        "Incorrecta: Eficiencia evalúa coste computacional, latencia e interpretabilidad, no qué tipo de error prioriza la métrica.",
        "Correcta: Adecuación mide si el modelo optimiza el error relevante para el negocio (en fraude, detectar positivos reales con recall alto).",
        "Incorrecta: Estabilidad mide si el rendimiento se mantiene consistente entre distintas muestras o folds.",
        "Incorrecta: Generalización evalúa si el modelo mantiene su rendimiento en datos nuevos, no qué métrica conviene al negocio.",
      ],
    },
    {
      id: "ml-u5-t1-s1-q2",
      type: "mcq",
      isScenario: true,
      sectionId: "division-datos",
      topic: "Aislamiento del conjunto de prueba (Test)",
      difficulty: 2,
      prompt:
        "Caso práctico: Tras entrenar 12 variantes de XGBoost, evalúas todas en Test, eliges la ganadora y ajustas el umbral de decisión a 0,38 mirando el F1 en Test. ¿Cuál es la consecuencia principal?",
      options: [
        "El modelo sufre subajuste severo por haber comparado demasiados hiperparámetros a la vez.",
        "Test actúa como ajuste indirecto y devuelve una estimación artificialmente optimista.",
        "La varianza en entrenamiento se dispara porque XGBoost recalcula pesos usando el umbral.",
        "Se introduce fuga temporal aunque los registros del dataset no tengan ninguna fecha.",
      ],
      correctIndex: 1,
      explanation:
        "Comparar modelos y fijar umbrales debe hacerse en Validación. Consultar Test repetidamente rompe su aislamiento y sesga al alza la estimación final.",
      optionRationales: [
        "Incorrecta: El subajuste ocurre por un modelo demasiado simple, no por comparar demasiados hiperparámetros.",
        "Correcta: Al elegir modelo y umbral mirando Test, el Test deja de ser independiente y sobreestima el rendimiento real.",
        "Incorrecta: El umbral de decisión solo clasifica las probabilidades ya emitidas; no modifica ni recalcula los pesos de XGBoost.",
        "Incorrecta: La fuga temporal requiere usar datos del futuro para predecir el pasado, algo distinto a sobreajustar decisiones al Test.",
      ],
    },
    {
      id: "ml-u5-t1-s1-q3",
      type: "mcq",
      sectionId: "division-datos",
      topic: "Función del conjunto de validación",
      difficulty: 1,
      prompt:
        "¿Qué tarea pertenece específicamente al conjunto de validación (Validation) dentro de una división Train / Val / Test?",
      options: [
        "Ajustar los pesos internos de una regresión lineal mediante descenso de gradiente.",
        "Calcular los cortes óptimos de impureza en cada nodo interno de un árbol de decisión.",
        "Comparar algoritmos, seleccionar variables, ajustar hiperparámetros y fijar umbrales.",
        "Emitir la estimación imparcial única una vez cerradas todas las decisiones del modelo.",
      ],
      correctIndex: 2,
      explanation:
        "Train ajusta parámetros internos; Validation guía decisiones de diseño (variables, algoritmos, hiperparámetros, umbrales); Test se reserva para la evaluación final única.",
      optionRationales: [
        "Incorrecta: Estimar pesos internos mediante optimización es la función del conjunto de entrenamiento (Train).",
        "Incorrecta: Calcular cortes internos de un árbol también ajusta parámetros internos y ocurre en Train.",
        "Correcta: Validación sirve precisamente para seleccionar variables, comparar algoritmos, ajustar hiperparámetros y fijar umbrales.",
        "Incorrecta: La estimación final única tras cerrar todas las decisiones corresponde al conjunto de prueba (Test).",
      ],
    },
    {
      id: "ml-u5-t1-s1-m1",
      type: "match",
      sectionId: "division-datos",
      topic: "Definición de las 5 dimensiones de evaluación",
      difficulty: 1,
      prompt:
        "Empareja cada una de las cinco dimensiones de evaluación con la pregunta clave que responde.",
      pairs: [
        {
          term: "Rendimiento",
          description: "¿Predice correctamente los casos del problema?",
        },
        {
          term: "Generalización",
          description:
            "¿Mantiene el resultado cuando llegan datos nuevos no vistos?",
        },
        {
          term: "Estabilidad",
          description:
            "¿Mantiene resultados consistentes entre distintas muestras?",
        },
        {
          term: "Adecuación",
          description:
            "¿Optimiza el tipo de error realmente relevante para el negocio?",
        },
        {
          term: "Eficiencia",
          description:
            "¿Es asumible su coste de entrenamiento, latencia e interpretabilidad?",
        },
      ],
    },
    {
      id: "ml-u5-t1-s1-ms1",
      type: "multi",
      sectionId: "division-datos",
      topic: "Identificar las 5 dimensiones de evaluación",
      difficulty: 1,
      prompt:
        "Selecciona las 5 dimensiones clave para evaluar si un modelo de Machine Learning es realmente bueno (elige exactamente 5).",
      options: [
        "Rendimiento",
        "Escalado de características (Feature scaling)",
        "Generalización",
        "Estabilidad",
        "Número de épocas de entrenamiento",
        "Adecuación",
        "Eficiencia",
        "Tamaño del conjunto de validación",
      ],
      correctIndices: [0, 2, 3, 5, 6],
      explanation:
        "Las 5 dimensiones del marco de evaluación son Rendimiento, Generalización, Estabilidad, Adecuación y Eficiencia. El resto son decisiones de preprocesamiento, entrenamiento o partición, no dimensiones de calidad del modelo.",
      optionRationales: [
        "Correcta: Rendimiento responde a si el modelo predice correctamente.",
        "No pertenece: El escalado es una etapa de preprocesamiento, no una dimensión de evaluación del modelo.",
        "Correcta: Generalización evalúa si funciona bien con datos nuevos.",
        "Correcta: Estabilidad mide la consistencia de resultados entre distintas muestras.",
        "No pertenece: El número de épocas es un hiperparámetro de entrenamiento, no una dimensión de evaluación.",
        "Correcta: Adecuación comprueba si optimiza el error relevante para el contexto.",
        "Correcta: Eficiencia evalúa si su coste, latencia e interpretabilidad son asumibles.",
        "No pertenece: El tamaño de validación es una decisión del protocolo de partición, no una dimensión de evaluación.",
      ],
    },
    {
      id: "ml-u5-t1-s1-ms2",
      type: "multi",
      sectionId: "division-datos",
      topic: "Factores de la proporción Train / Val / Test",
      difficulty: 2,
      prompt:
        "Una división 70/15/15 no es una regla universal. Selecciona los 4 factores de los que depende realmente la proporción adecuada (elige 4).",
      options: [
        "El volumen total de datos disponibles",
        "La variabilidad presente en los datos",
        "El tipo de escalado numérico elegido (StandardScaler o MinMax)",
        "La frecuencia de la clase minoritaria",
        "Si existe estructura temporal o agrupada",
        "El valor concreto de la semilla aleatoria (random_state)",
        "Si se usará Grid Search o Random Search en validación",
      ],
      correctIndices: [0, 1, 3, 4],
      explanation:
        "La proporción óptima depende del volumen de datos, la variabilidad, la frecuencia de la clase minoritaria y si hay dependencia temporal o grupos relacionados.",
      optionRationales: [
        "Correcta: Con millones de filas, incluso un 1–5 % en Test puede bastar; con pocos datos necesitas más cuidado o validación cruzada.",
        "Correcta: Mayor variabilidad exige muestras de validación y prueba suficientemente representativas.",
        "No influye: El método de escalado se ajusta después sobre Train; no dicta qué porcentaje asignar a cada partición.",
        "Correcta: Si la clase positiva es rara, debes asegurar suficientes positivos en Validación y Test.",
        "Correcta: Datos temporales o agrupados obligan a cortes cronológicos o por grupo en lugar de porcentajes aleatorios.",
        "No influye: La semilla controla qué filas concretas caen en cada bloque, no la proporción adecuada.",
        "No influye: La estrategia de búsqueda de hiperparámetros corre sobre validación, pero no define el tamaño óptimo de Test.",
      ],
    },

    /* ===================== APARTADO 2: Generalización y curvas (4) ===================== */
    {
      id: "ml-u5-t1-s2-q1",
      type: "mcq",
      sectionId: "generalizacion-curvas",
      topic: "Significado riguroso de generalización",
      difficulty: 1,
      prompt:
        "¿Qué afirmación describe con rigor qué significa que un modelo de Machine Learning generalice bien?",
      options: [
        "Conseguir un error prácticamente nulo sobre todas las muestras del conjunto de entrenamiento.",
        "Funcionar con alta precisión en cualquier dominio nuevo aunque cambie el proceso generador.",
        "Mantener su rendimiento en datos nuevos del mismo proceso bajo condiciones compatibles.",
        "Lograr una brecha de generalización cercana a cero sin importar si ambos errores son altos.",
      ],
      correctIndex: 2,
      explanation:
        "Generalizar no significa funcionar en cualquier contexto arbitrario, sino mantener el rendimiento en datos nuevos bajo condiciones compatibles con el desarrollo.",
      optionRationales: [
        "Incorrecta: Un error casi nulo en entrenamiento suele reflejar memorización (overfitting), no generalización.",
        "Incorrecta: Ningún modelo garantiza rendimiento si cambia por completo el dominio o el proceso generador.",
        "Correcta: Generalizar es mantener buen desempeño sobre datos no vistos generados bajo condiciones compatibles.",
        "Incorrecta: Una brecha cercana a cero con ambos errores altos significa underfitting, no buena generalización.",
      ],
    },
    {
      id: "ml-u5-t1-s2-ms1",
      type: "multi",
      sectionId: "generalizacion-curvas",
      topic: "Causas de una brecha de generalización elevada",
      difficulty: 2,
      prompt:
        "Observas una brecha de generalización (generalization gap) muy alta entre entrenamiento y evaluación. Selecciona las 3 causas que pueden explicarla (elige 3).",
      options: [
        "Sobreajuste (overfitting)",
        "Fuga de datos (data leakage)",
        "Cambio de distribución (distribution shift)",
        "Subajuste (underfitting) con ambos errores altos",
        "Uso de semillas aleatorias fijas (random_state)",
        "Evaluación mediante validación cruzada estratificada",
      ],
      correctIndices: [0, 1, 2],
      explanation:
        "Una brecha elevada puede indicar overfitting, data leakage o cambio de distribución entre entrenamiento y evaluación. El underfitting produce una brecha pequeña con ambos errores altos.",
      optionRationales: [
        "Correcta: En overfitting el modelo memoriza Train y cae mucho al evaluar fuera de muestra.",
        "Correcta: El data leakage puede inflar artificialmente un subconjunto frente al rendimiento real posterior.",
        "Correcta: Si los datos de evaluación cambian de distribución respecto a Train, la brecha se dispara.",
        "No explica una brecha alta: En underfitting el error es alto en ambos conjuntos, así que la brecha es pequeña.",
        "No explica una brecha alta: Fijar random_state solo asegura reproducibilidad de particiones y experimentos.",
        "No explica una brecha alta: Stratified K-Fold estabiliza las proporciones de clase; no genera brecha artificial.",
      ],
    },
    {
      id: "ml-u5-t1-s2-q3",
      type: "mcq",
      isScenario: true,
      sectionId: "generalizacion-curvas",
      topic: "Diagnóstico con curvas de aprendizaje (underfitting)",
      difficulty: 2,
      prompt:
        "Caso práctico: En las curvas de aprendizaje, el error de Train (34 %) y el de Validation (36 %) convergen muy pegados en un nivel alto. Un compañero sugiere etiquetar el triple de filas. ¿Qué decides?",
      options: [
        "Aceptar la propuesta porque aumentar el volumen de datos siempre corrige cualquier sesgo alto.",
        "Descartarlo: sugiere underfitting (o ruido irreducible); conviene subir capacidad o variables.",
        "Subir la regularización L2 para penalizar los pesos y reducir todavía más la pequeña brecha.",
        "Recortar la profundidad del modelo porque las curvas revelan memorización del ruido de Train.",
      ],
      correctIndex: 1,
      explanation:
        "Ambas curvas altas y próximas diagnostican underfitting: añadir más datos rara vez mejora el resultado; hay que aumentar la capacidad del modelo o enriquecer las variables.",
      optionRationales: [
        "Incorrecta: Más datos ayudan contra overfitting (alta varianza), pero rara vez corrigen un modelo demasiado simple (alto sesgo).",
        "Correcta: Train y Validation estancados en error alto indican underfitting → sube capacidad o mejora las variables.",
        "Incorrecta: Subir la regularización restringe aún más al modelo, empeorando el underfitting.",
        "Incorrecta: La memorización del ruido (overfitting) se vería como error muy bajo en Train y alto en Validation, no ambos altos.",
      ],
    },
    {
      id: "ml-u5-t1-s2-ms2",
      type: "multi",
      isScenario: true,
      sectionId: "generalizacion-curvas",
      topic: "Acciones ante overfitting en curvas de aprendizaje",
      difficulty: 2,
      prompt:
        "Caso práctico: Tu curva de entrenamiento baja al 3 % de error, pero la de validación se estanca en 27 % (gran brecha compatible con overfitting). Selecciona las 3 acciones recomendadas (elige 3).",
      options: [
        "Añadir más datos de entrenamiento",
        "Aplicar o aumentar la regularización",
        "Reducir la complejidad del modelo",
        "Aumentar la profundidad máxima de los árboles",
        "Eliminar el conjunto de validación para ganar datos",
        "Duplicar variables muy correlacionadas entre sí",
      ],
      correctIndices: [0, 1, 2],
      explanation:
        "Ante una brecha grande compatible con overfitting, las palancas clásicas son añadir más datos, regularizar o reducir la complejidad del modelo.",
      optionRationales: [
        "Correcta: Más datos ayudan al modelo a distinguir la señal real del ruido accidental.",
        "Correcta: La regularización penaliza complejidad excesiva y mejora la generalización.",
        "Correcta: Reducir profundidad, variables irrelevantes o capacidad frena la memorización.",
        "Empeora el problema: Aumentar la profundidad hace el modelo aún más complejo y agrava el overfitting.",
        "Error metodológico: Eliminar Validación te deja a ciegas sin forma de detectar el sobreajuste.",
        "No ayuda: Duplicar variables correlacionadas no aporta información nueva y puede aumentar el ruido.",
      ],
    },

    /* ===================== APARTADO 3: Validación cruzada (5) ===================== */
    {
      id: "ml-u5-t1-s3-q1",
      type: "mcq",
      sectionId: "validacion-cruzada",
      topic: "Compromiso al elegir K en K-Fold",
      difficulty: 2,
      prompt:
        "En K-Fold Cross-Validation, ¿qué compromiso existe entre usar un valor de K pequeño frente a un valor de K grande?",
      options: [
        "K pequeño abarata el cómputo pero eleva el sesgo; K grande sube coste y posible variabilidad.",
        "K pequeño reduce el sesgo por entrenar en menos folds, mientras K grande reduce el coste total.",
        "K grande reduce el tiempo total de cómputo porque cada fold de validación es mucho más pequeño.",
        "K pequeño evalúa cada muestra varias veces en validación y K grande la evalúa solo una vez.",
      ],
      correctIndex: 0,
      explanation:
        "K pequeño cuesta menos pero entrena cada modelo con menos datos (mayor sesgo); K grande aprovecha más datos por fold, pero eleva el coste computacional y puede incrementar la variabilidad.",
      optionRationales: [
        "Correcta: Menos folds reducen coste pero entrenan con menos datos (más sesgo); más folds cuestan más y pueden subir la variabilidad.",
        "Incorrecta: Es justo al revés: K pequeño entrena con menos datos (más sesgo) y K grande eleva el coste total.",
        "Incorrecta: Aunque cada bloque de validación sea menor, entrenar K modelos con más filas eleva el cómputo total.",
        "Incorrecta: En cualquier K-Fold cada observación valida exactamente 1 vez y entrena K−1 veces.",
      ],
    },
    {
      id: "ml-u5-t1-s3-q2",
      type: "mcq",
      isScenario: true,
      sectionId: "validacion-cruzada",
      topic: "Límites de Stratified K-Fold",
      difficulty: 2,
      prompt:
        "Caso práctico: En un dataset clínico desbalanceado (92 % / 8 %), cada paciente tiene 5 visitas registradas. ¿Basta con usar Stratified K-Fold estándar para evaluar bien el modelo?",
      options: [
        "Sí, porque estratificar equilibra automáticamente las clases y agrupa las visitas por paciente.",
        "No: ni corrige el desbalance ni evita repartir visitas del mismo paciente entre Train y Val.",
        "Sí, siempre que se utilice un valor de K ≥ 10 para garantizar la estabilidad de cada partición.",
        "No, porque Stratified K-Fold solo es válido en regresión continua y nunca en clasificación.",
      ],
      correctIndex: 1,
      explanation:
        "Stratified K-Fold conserva el 92/8 en cada fold, pero NO corrige el desbalance y puede causar group leakage si el mismo paciente aparece en Train y Validation.",
      optionRationales: [
        "Incorrecta: Stratified K-Fold solo mantiene el porcentaje de clases; ni reequilibra los datos ni agrupa por paciente.",
        "Correcta: Sigue haciendo falta gestionar el desbalance y agrupar por paciente (p. ej. StratifiedGroupKFold) para evitar group leakage.",
        "Incorrecta: Subir K a 10 no impide que distintas visitas del mismo paciente acaben repartidas entre Train y Val.",
        "Incorrecta: Stratified K-Fold está diseñado precisamente para problemas de clasificación, no para regresión continua.",
      ],
    },
    {
      id: "ml-u5-t1-s3-q3",
      type: "mcq",
      sectionId: "validacion-cruzada",
      topic: "Inconvenientes de Leave-One-Out (LOO)",
      difficulty: 2,
      prompt:
        "¿Cuáles son los dos inconvenientes principales de aplicar Leave-One-Out (LOO) sobre un dataset de 10.000 filas?",
      options: [
        "Es un proceso no determinista y descarta casi la mitad de las filas en cada iteración.",
        "Exige 10.000 entrenamientos y puede mostrar alta variabilidad por folds casi idénticos.",
        "Solo funciona en problemas de clasificación binaria con clases exactamente equilibradas.",
        "Produce un sesgo extremo porque cada modelo ve una muestra de entrenamiento muy pequeña.",
      ],
      correctIndex: 1,
      explanation:
        "LOO entrena n modelos (coste prohibitivo con n = 10.000) y, como los conjuntos de entrenamiento son casi idénticos entre sí, la estimación puede presentar alta variabilidad.",
      optionRationales: [
        "Incorrecta: LOO es determinista (si el algoritmo lo es) y usa n−1 filas en cada iteración, casi el 100 %.",
        "Correcta: Requiere entrenar n modelos (coste altísimo) y la fuerte superposición entre folds puede elevar la variabilidad.",
        "Incorrecta: LOO puede aplicarse tanto a regresión como a clasificación (equilibrada o no).",
        "Incorrecta: LOO tiene sesgo muy bajo precisamente porque cada modelo entrena con casi todos los datos disponibles.",
      ],
    },
    {
      id: "ml-u5-t1-s3-q4",
      type: "mcq",
      isScenario: true,
      sectionId: "validacion-cruzada",
      topic: "Validación de series temporales con retardos",
      difficulty: 2,
      prompt:
        "Caso práctico: Vas a predecir la demanda eléctrica semanal usando 4 años de histórico y variables con retardos de 2 semanas. ¿Qué estrategia de validación evita temporal leakage?",
      options: [
        "K-Fold aleatorio de 5 particiones barajando todas las semanas para reducir la varianza.",
        "Validación cronológica (ventana expansiva o deslizante) con un gap entre Train y Val.",
        "Leave-One-Out sobre cada semana individual para aprovechar el 99 % de la serie histórica.",
        "Stratified K-Fold estratificando por trimestre del año para equilibrar las estaciones.",
      ],
      correctIndex: 1,
      explanation:
        "En series temporales debe respetarse el orden cronológico (ventana expansiva o deslizante / backtesting) e incluir un intervalo de separación (gap) cuando hay retardos o dependencias próximas.",
      optionRationales: [
        "Incorrecta: Barajar semanas aleatoriamente entrena con observaciones futuras para predecir el pasado (temporal leakage).",
        "Correcta: Ventana expansiva o deslizante respeta la cronología, y el gap evita fugas por los retardos de 2 semanas.",
        "Incorrecta: LOO usa semanas futuras dentro de los n−1 datos de entrenamiento al validar una semana pasada.",
        "Incorrecta: Estratificar aleatoriamente por trimestre sigue mezclando el futuro en el entrenamiento.",
      ],
    },
    {
      id: "ml-u5-t1-s3-m1",
      type: "match",
      sectionId: "validacion-cruzada",
      topic: "Estrategias de validación cruzada y temporal",
      difficulty: 2,
      prompt:
        "Empareja cada estrategia de validación con su funcionamiento o uso principal.",
      pairs: [
        {
          term: "K-Fold Cross-Validation",
          description:
            "Rota K bloques para entrenar K modelos y reportar media y dispersión.",
        },
        {
          term: "Stratified K-Fold",
          description:
            "Conserva la proporción original de clases en todos los folds.",
        },
        {
          term: "Leave-One-Out (LOO)",
          description:
            "Caso extremo K = n con 1 sola observación en validación por iteración.",
        },
        {
          term: "Ventana expansiva (Expanding window)",
          description:
            "El conjunto de entrenamiento crece cronológicamente y valida en el futuro.",
        },
        {
          term: "Ventana deslizante (Sliding window)",
          description:
            "Mantiene un horizonte fijo que avanza en el tiempo respetando el orden.",
        },
      ],
    },

    /* ===================== APARTADO 4: Matriz de confusión y métricas (4) ===================== */
    {
      id: "ml-u5-t1-s4-q1",
      type: "mcq",
      isScenario: true,
      isPretestCore: true,
      sectionId: "metricas-clasificacion",
      topic: "Métrica prioritaria cuando omitir un positivo es grave",
      difficulty: 1,
      prompt:
        "Caso práctico: En un cribado médico temprano, dejar sin detectar a un enfermo (FN) es muy grave, mientras que un falso positivo (FP) solo implica una prueba confirmatoria barata. ¿Qué priorizas?",
      options: [
        "Precision, porque controla qué fracción de las alertas positivas emitidas son reales.",
        "Recall (TPR), porque maximiza la proporción de enfermos reales detectados por el sistema.",
        "Accuracy, porque pondera con exactitud los costes asimétricos entre falsos positivos y negativos.",
        "Log Loss, porque únicamente penaliza las falsas alarmas generadas sobre pacientes sanos.",
      ],
      correctIndex: 1,
      explanation:
        "Recall = VP / (VP + FN) mide cuántos positivos reales se detectan; debe priorizarse siempre que un Falso Negativo tenga un coste elevado.",
      optionRationales: [
        "Incorrecta: Precision controla falsas alarmas (FP); aquí una falsa alarma solo cuesta una prueba barata.",
        "Correcta: Recall (TPR) maximiza la detección de positivos reales reduciendo los peligrosos falsos negativos (FN).",
        "Incorrecta: Accuracy trata por igual FP y FN, ignorando la asimetría de costes del diagnóstico médico.",
        "Incorrecta: Log Loss evalúa calibración de probabilidades en todas las clases, no únicamente los falsos positivos.",
      ],
      variants: [
        {
          prompt:
            "Caso práctico: Comparas dos clasificadores de fraude con sus umbrales actuales. El equipo puede revisar como máximo 120 alertas al día. El Modelo A detecta 80 fraudes y genera 40 falsas alarmas; el Modelo B detecta 95 fraudes y genera 85 falsas alarmas. ¿Qué decisión es coherente sin cambiar los umbrales?",
          options: [
            "Elegir el Modelo A: captura el máximo de fraudes posible dentro del tope de 120 alertas (80+40).",
            "Elegir el Modelo B: detecta 15 fraudes más (mayor Recall), sin importar que emita 180 alertas.",
            "Elegir el Modelo B: su Precision (95/180) es mayor que la del Modelo A (80/120) en el umbral actual.",
            "Descartar ambos: sin conocer el número exacto de verdaderos negativos no se puede medir la carga diaria.",
          ],
          correctIndex: 0,
          explanation:
            "La carga operativa diaria es VP + FP (total de alertas positivas). El Modelo A emite 80 + 40 = 120 alertas (encaja en capacidad con 66,7 % de Precision), mientras B emite 95 + 85 = 180 alertas (desborda el equipo). Para usar B habría que subir su umbral primero.",
          optionRationales: [
            "Correcta: A emite 120 alertas exactas (cumple capacidad) y logra 66,7 % de Precision frente al 52,8 % de B.",
            "Incorrecta: Aunque B tiene mayor Recall, 180 alertas/día superan en un 50 % la capacidad máxima de revisión.",
            "Incorrecta: Al revés — Precision de A es 80/120 = 66,7 %, superior al 95/180 = 52,8 % de B.",
            "Incorrecta: La carga de revisión diaria depende solo de los predichos positivos (VP + FP), no de VN.",
          ],
        },
      ],
    },
    {
      id: "ml-u5-t1-s4-q2",
      type: "mcq",
      isScenario: true,
      sectionId: "metricas-clasificacion",
      topic: "Métrica prioritaria cuando la falsa alarma es cara",
      difficulty: 1,
      prompt:
        "Caso práctico: Un sistema bloquea automáticamente tarjetas bancarias sin revisión humana previa. Bloquear a un cliente legítimo (FP) causa fuerte pérdida de confianza. ¿Qué métrica priorizas?",
      options: [
        "Precision, porque mide qué proporción de los bloqueos realizados eran fraude real.",
        "Recall, porque penaliza directamente cada bloqueo erróneo sobre un cliente legítimo.",
        "Balanced Accuracy, porque elimina por completo el impacto de las falsas alarmas.",
        "R², porque cuantifica la variabilidad explicada de los importes bloqueados.",
      ],
      correctIndex: 0,
      explanation:
        "Precision = VP / (VP + FP) mide la pureza de las predicciones positivas y cobra protagonismo cuando una falsa alarma (FP) resulta muy costosa.",
      optionRationales: [
        "Correcta: Precision = VP/(VP+FP) vigila la proporción de bloqueos erróneos entre las tarjetas bloqueadas.",
        "Incorrecta: Recall = VP/(VP+FN) no incluye FP en su fórmula; solo mide cuántos fraudes reales se detectan.",
        "Incorrecta: Balanced Accuracy promedia el acierto de ambas clases, pero no se centra específicamente en la pureza de las alertas.",
        "Incorrecta: R² es una métrica de regresión continua, no de clasificación binaria.",
      ],
    },
    {
      id: "ml-u5-t1-s4-q3",
      type: "mcq",
      sectionId: "metricas-clasificacion",
      topic: "Log Loss y calidad de probabilidades",
      difficulty: 2,
      prompt:
        "¿Qué aporta una métrica basada en probabilidades como Log Loss frente a métricas de clase dura como Accuracy o F1?",
      options: [
        "Permite evaluar un modelo sin necesidad de conocer nunca las etiquetas reales del test.",
        "Evalúa calidad probabilística (discriminación y calibración) castigando errores seguros.",
        "Garantiza automáticamente que el clasificador quede libre de sesgo ante desbalanceo.",
        "Selecciona por sí sola el umbral operativo óptimo sin tener en cuenta costes de negocio.",
      ],
      correctIndex: 1,
      explanation:
        "Log Loss evalúa probabilidades continuas: equivocarse asignando p = 0,98 recibe una penalización muchísimo mayor que equivocarse con p = 0,55.",
      optionRationales: [
        "Incorrecta: Log Loss es una métrica supervisada y requiere siempre comparar probabilidades contra las etiquetas reales.",
        "Correcta: Evalúa calidad probabilística (discriminación y calibración), penalizando fuerte errores muy seguros.",
        "Incorrecta: Ninguna métrica elimina por sí sola el sesgo o desbalanceo del conjunto de datos.",
        "Incorrecta: Al igual que ROC-AUC, Log Loss no fija el umbral operativo final de negocio.",
      ],
    },
    {
      id: "ml-u5-t1-s4-m1",
      type: "match",
      sectionId: "metricas-clasificacion",
      topic: "Métricas de clasificación y su foco",
      difficulty: 1,
      prompt:
        "Empareja cada métrica de clasificación con su definición o criterio clave.",
      pairs: [
        {
          term: "Exactitud (Accuracy)",
          description:
            "Proporción total de aciertos; útil solo con clases equilibradas y errores de coste similar.",
        },
        {
          term: "Precisión (Precision)",
          description:
            "VP / (VP + FP) · De los positivos predichos, cuántos lo eran de verdad.",
        },
        {
          term: "Sensibilidad (Recall / TPR)",
          description:
            "VP / (VP + FN) · De todos los positivos reales, cuántos logra detectar el modelo.",
        },
        {
          term: "F1 Score",
          description:
            "Media armónica de Precision y Recall; penaliza fuerte si una de las dos cae.",
        },
        {
          term: "Balanced Accuracy",
          description:
            "Promedia el acierto de cada clase (TPR y TNR) para compensar el desbalance.",
        },
      ],
    },

    /* ===================== APARTADO 5: Curvas ROC-AUC y PR-AUC (4) ===================== */
    {
      id: "ml-u5-t1-q1",
      type: "mcq",
      sectionId: "curvas-roc-pr",
      topic: "Ejes de la curva ROC",
      difficulty: 1,
      prompt:
        "¿Qué representan los ejes X e Y de una curva ROC conforme varía el umbral de decisión (decision threshold)?",
      options: [
        "Eje X: Tasa de falsos positivos (FPR); Eje Y: Tasa de verdaderos positivos (TPR).",
        "Eje X: Exhaustividad (Recall); Eje Y: Precisión positiva (Precision) sobre la clase rara.",
        "Eje X: Exactitud global (Accuracy); Eje Y: Media armónica F1 en cada partición K-Fold.",
        "Eje X: Umbral de probabilidad (0 a 1); Eje Y: Pérdida logarítmica acumulada (Log Loss).",
      ],
      correctIndex: 0,
      explanation:
        "La curva ROC grafica TPR = VP/(VP+FN) en el eje Y frente a FPR = FP/(FP+VN) en el eje X. Precision frente a Recall corresponde a la curva Precision-Recall.",
      optionRationales: [
        "Correcta: La curva ROC representa TPR (eje Y) frente a FPR (eje X) a lo largo de todos los umbrales.",
        "Incorrecta: Recall en X frente a Precision en Y corresponde a la curva Precision-Recall (PR), no a ROC.",
        "Incorrecta: Accuracy y F1 no son los ejes de la curva ROC.",
        "Incorrecta: La curva ROC no grafica el umbral directamente en el eje X ni Log Loss en el eje Y.",
      ],
    },
    {
      id: "ml-u5-t1-q2",
      type: "mcq",
      sectionId: "curvas-roc-pr",
      topic: "Interpretación probabilística de ROC-AUC",
      difficulty: 2,
      prompt:
        "Un clasificador binario logra un ROC-AUC de 0,88 en validación. ¿Cómo se interpreta correctamente ese número?",
      options: [
        "El 88 % de todas las predicciones del modelo resultan correctas al usar el umbral 0,50.",
        "Hay un 88 % de probabilidad de puntuar más alto a un positivo al azar que a un negativo.",
        "El umbral operativo óptimo para desplegar el clasificador en producción debe fijarse en 0,88.",
        "El modelo captura el 88 % de los casos positivos reales sin emitir ninguna falsa alarma.",
      ],
      correctIndex: 1,
      explanation:
        "ROC-AUC mide calidad global de ordenación (ranking) independiente del umbral: es la probabilidad exacta de asignar mayor score a un positivo aleatorio que a un negativo aleatorio.",
      optionRationales: [
        "Incorrecta: El porcentaje total de aciertos en un umbral fijo (0,50) es Accuracy, no ROC-AUC.",
        "Correcta: Probabilísticamente, AUC = 0,88 equivale a un 88 % de probabilidad de ordenar un positivo por encima de un negativo.",
        "Incorrecta: AUC es una medida global sin umbral; nunca indica que el umbral operativo deba valer 0,88.",
        "Incorrecta: Capturar el 88 % de positivos con 0 FP sería Recall = 0,88 y FPR = 0 en un punto concreto, no el AUC.",
      ],
    },
    {
      id: "ml-u5-t1-q3",
      type: "mcq",
      isScenario: true,
      isPretestCore: true,
      sectionId: "curvas-roc-pr",
      topic: "ROC-AUC vs. PR-AUC en desbalance extremo",
      difficulty: 2,
      prompt:
        "Caso práctico: En detección de fraude (0,5 % de positivos), un modelo saca ROC-AUC = 0,96 pero satura al equipo con falsas alarmas. ¿Qué herramienta revela mejor su utilidad real sobre la clase positiva?",
      options: [
        "La curva de aprendizaje sobre accuracy, porque mide estabilidad al crecer la muestra.",
        "La curva Precision-Recall (PR-AUC), porque no se diluye por los abundantes VN.",
        "El coeficiente de determinación R², porque compara el modelo frente a la media global.",
        "La validación Leave-One-Out, porque elimina el efecto del desbalance en cada iteración.",
      ],
      correctIndex: 1,
      explanation:
        "Como FPR divide entre (FP + VN), cuando VN es enorme muchos FP apenas suben el FPR y ROC-AUC permanece engañosamente alto. PR-AUC usa Precision = VP/(VP+FP), exponiendo de inmediato las falsas alarmas.",
      optionRationales: [
        "Incorrecta: Una curva de aprendizaje sobre accuracy también queda distorsionada por el 99,5 % de clase mayoritaria.",
        "Correcta: PR-AUC evalúa Precision frente a Recall sin usar VN, revelando de inmediato el exceso de falsas alarmas.",
        "Incorrecta: R² es una métrica de regresión y no sirve para diagnosticar falsas alarmas en clasificación.",
        "Incorrecta: Leave-One-Out es un esquema de partición, no una métrica ni cura contra el desbalanceo.",
      ],
      variants: [
        {
          prompt:
            "Caso práctico: En un cribado de enfermedad rara (100 enfermos y 9.900 sanos), un modelo detecta 50 enfermos (VP=50) y genera 100 falsos positivos (FP=100). ¿Qué muestran sus métricas en este punto operativo?",
          options: [
            "FPR bajo (~1,0 %) pese a que solo 1 de cada 3 alertas es real (Precision = 33,3 %).",
            "FPR muy alto (50 %) acompañado de una Precision aceptable del 66,7 % sobre los enfermos.",
            "Precision del 50 % (100 FP frente a 100 enfermos reales) y Recall del 100 %.",
            "Un ROC-AUC garantizado de 0,99 a partir de este único punto de umbral operativo.",
          ],
          correctIndex: 0,
          explanation:
            "FPR = 100 / 9.900 ≈ 1,0 % parece diminuto porque los 9.800 VN diluyen el denominador; pero Precision = 50 / (50 + 100) = 33,3 % (dos de cada tres alertas son falsas). Por eso en desbalance extremo PR-AUC es mucho más informativa que mirar solo FPR.",
          optionRationales: [
            "Correcta: FPR = 100/9900 ≈ 1 % mientras Precision = 50/150 = 33,3 %; ilustra por qué los VN ocultan las falsas alarmas.",
            "Incorrecta: FPR divide FP entre todos los negativos reales (9.900), no entre los positivos; y Precision es 50/150 = 33,3 %.",
            "Incorrecta: El denominador de Precision es VP + FP (50 + 100 = 150), no los 100 enfermos totales; Recall es 50/100 = 50 %.",
            "Incorrecta: Un solo punto operativo nunca determina el área completa bajo la curva ROC (AUC).",
          ],
        },
      ],
    },
    {
      id: "ml-u5-t1-s5-ms1",
      type: "multi",
      sectionId: "curvas-roc-pr",
      topic: "Propiedades y límites de ROC-AUC",
      difficulty: 2,
      prompt:
        "Selecciona las 3 afirmaciones verdaderas sobre la curva ROC y el cálculo del AUC (elige 3).",
      options: [
        "Cada punto (FPR, TPR) de la curva corresponde a un umbral de decisión distinto",
        "El área bajo la curva (AUC) puede calcularse mediante la regla del trapecio",
        "Un AUC alto NO determina por sí solo qué umbral operativo usar en producción",
        "Un ROC-AUC de 0,50 indica separación perfecta entre positivos y negativos",
        "Cambiar el umbral de decisión de 0,50 a 0,30 modifica el valor del ROC-AUC",
        "ROC-AUC utiliza Precision en el eje Y para ignorar los verdaderos negativos",
      ],
      correctIndices: [0, 1, 2],
      explanation:
        "La curva ROC recorre todos los umbrales, el AUC se integra por trapecios (y no cambia al mover el umbral) y un AUC elevado no fija el umbral operativo final. AUC = 0,50 es azar puro.",
      optionRationales: [
        "Correcta: Al barrer el umbral de 1 a 0 se obtiene cada par (FPR, TPR) que dibuja la curva.",
        "Correcta: Geométricamente el AUC suma los trapecios entre puntos consecutivos ordenados por FPR.",
        "Correcta: El umbral final depende del coste de FP vs. FN y la capacidad de revisión del equipo.",
        "Falsa: AUC = 0,50 equivale a la diagonal del azar (lanzar una moneda); separación perfecta es AUC = 1,00.",
        "Falsa: El AUC resume TODOS los umbrales a la vez, por lo que no cambia al elegir un umbral concreto.",
        "Falsa: El eje Y de ROC es TPR (Recall); la que usa Precision e ignora VN es la curva PR-AUC.",
      ],
    },

    /* ===================== APARTADO 6: Regresión y desbalanceo (4) ===================== */
    {
      id: "ml-u5-t1-s6-q1",
      type: "mcq",
      isScenario: true,
      sectionId: "regresion-desbalance",
      topic: "MAE vs. MSE / RMSE ante outliers",
      difficulty: 2,
      prompt:
        "Caso práctico: Estimas precios de viviendas en euros y quieres una métrica interpretable en euros (€) pero que penalice duramente los errores grandes en viviendas atípicas. ¿Cuál eliges?",
      options: [
        "MAE, porque eleva cada residuo al cuadrado para castigar las desviaciones extremas.",
        "MSE, porque expresa el error cuadrático medio directamente en euros sin transformar.",
        "RMSE, porque vuelve a euros manteniendo la fuerte penalización a desviaciones grandes.",
        "R², porque devuelve el error absoluto medio en euros respecto a una regresión base.",
      ],
      correctIndex: 2,
      explanation:
        "MAE penaliza linealmente (menos sensible a outliers); MSE queda en €² (difícil de leer); RMSE aplica raíz cuadrada para recuperar € manteniendo la alta sensibilidad a errores grandes.",
      optionRationales: [
        "Incorrecta: MAE usa valor absoluto (penalización lineal), por lo que es menos sensible a outliers.",
        "Incorrecta: MSE eleva los errores al cuadrado, quedando en euros al cuadrado (€²), difícil de interpretar.",
        "Correcta: RMSE aplica raíz cuadrada al MSE: devuelve unidades originales (€) y castiga fuerte desviaciones grandes.",
        "Incorrecta: R² es adimensional (compara contra la media) y no mide el error absoluto en euros.",
      ],
    },
    {
      id: "ml-u5-t1-s6-q2",
      type: "mcq",
      sectionId: "regresion-desbalance",
      topic: "Significado de un R² negativo en Test",
      difficulty: 2,
      prompt:
        "Al evaluar un modelo de regresión sobre el conjunto de Test obtienes R² = −0,15. ¿Qué significa exactamente este resultado?",
      options: [
        "Un error imposible de cálculo porque R² siempre está acotado entre 0 y 1 en Test.",
        "Que el modelo acierta únicamente el 15 % de las observaciones numéricas del test.",
        "Que fuera de muestra el modelo predice peor que devolver siempre la media de y.",
        "Que el error medio absoluto (MAE) supera en un 15 % al valor mediano del objetivo.",
      ],
      correctIndex: 2,
      explanation:
        "R² compara frente al baseline de predecir siempre la media. No es un porcentaje de aciertos ni mide error absoluto, y fuera de muestra puede ser negativo si el modelo es peor que la media.",
      optionRationales: [
        "Incorrecta: R² ≤ 1, pero fuera de muestra (Test) sí puede tomar valores negativos cuando el modelo falla mucho.",
        "Incorrecta: R² nunca representa un porcentaje de predicciones correctas.",
        "Correcta: Un R² negativo indica que el error cuadrático del modelo es mayor que predecir siempre la media.",
        "Incorrecta: R² compara errores cuadráticos frente a la media, no el MAE frente a la mediana.",
      ],
    },
    {
      id: "ml-u5-t1-s6-ms1",
      type: "multi",
      isScenario: true,
      sectionId: "regresion-desbalance",
      topic: "Métricas recomendadas ante desbalanceo extremo",
      difficulty: 2,
      prompt:
        "Caso práctico: Tienes 990 negativos y 10 positivos, y un modelo constante saca 99 % de accuracy con 0 % de recall. Selecciona las 4 métricas/herramientas recomendadas para evaluar este caso (elige 4).",
      options: [
        "Área bajo la curva Precision-Recall (PR-AUC)",
        "Balanced Accuracy",
        "Coeficiente de correlación de Matthews (MCC)",
        "Precision, Recall y F1 Score (junto con la matriz de confusión)",
        "Exactitud global (Accuracy) como única métrica de selección",
        "Error cuadrático medio (MSE)",
        "Coeficiente de determinación (R²)",
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        "En clasificación desbalanceada, accuracy engaña (99 % sin detectar ningún positivo). Hay que usar PR-AUC, Balanced Accuracy, MCC, Precision/Recall/F1 y revisar la matriz de confusión por clase.",
      optionRationales: [
        "Correcta: PR-AUC se centra en la clase positiva sin diluirse por los 990 verdaderos negativos.",
        "Correcta: Balanced Accuracy promedia el acierto por clase (TPR y TNR), compensando el desbalance.",
        "Correcta: El coeficiente de Matthews (MCC) sintetiza los 4 cuadrantes y funciona muy bien en desbalanceo.",
        "Correcta: Precision, Recall, F1 y la matriz de confusión exponen de inmediato el 0 % de recall.",
        "No recomendada: Accuracy sola oculta por completo que el modelo no detecta ningún caso positivo.",
        "No aplica: MSE es una métrica de regresión continua.",
        "No aplica: R² es una métrica de regresión continua.",
      ],
    },
    {
      id: "ml-u5-t1-q4",
      type: "mcq",
      sectionId: "regresion-desbalance",
      topic: "Cuándo aplicar SMOTE en validación cruzada",
      difficulty: 2,
      prompt:
        "Cuando aplicas oversampling o SMOTE junto con validación cruzada, ¿en qué momento exacto debe ejecutarse el remuestreo?",
      options: [
        "Antes de dividir los folds para que todo el dataset quede equilibrado desde el inicio.",
        "Únicamente sobre el conjunto de Test para garantizar que ambas clases pesen lo mismo.",
        "Exclusivamente sobre los datos de entrenamiento de cada fold, sin tocar validación ni test.",
        "Nunca hace falta si ya utilizas Stratified K-Fold, porque estratificar equilibra las clases.",
      ],
      correctIndex: 2,
      explanation:
        "Aplicar SMOTE antes de dividir provoca fuga de información entre Train y Validation. Además, Stratified K-Fold mantiene proporciones pero no corrige el desbalance.",
      optionRationales: [
        "Incorrecta: Aplicar SMOTE antes del split crea copias sintéticas similares en Train y Val (contaminación grave).",
        "Incorrecta: El conjunto de Test debe conservar la distribución real del problema sin alterarlo artificialmente.",
        "Correcta: El remuestreo se ajusta exclusivamente sobre el Train de cada fold, manteniendo intacta la validación.",
        "Incorrecta: Stratified K-Fold solo replica la proporción original en cada fold; no corrige el desbalance.",
      ],
    },

    /* ===================== APARTADO 7: Data leakage y selección (5) ===================== */
    {
      id: "ml-u5-t1-q5",
      type: "mcq",
      sectionId: "data-leakage-seleccion",
      topic: "Preprocessing leakage",
      difficulty: 1,
      prompt:
        "Un equipo ajusta StandardScaler (fit_transform) sobre todo el dataset completo antes de hacer train_test_split. ¿Qué tipo de fuga de datos ha introducido?",
      options: [
        "Target leakage, porque la variable objetivo se copia como predictor en entrenamiento.",
        "Preprocessing leakage: el escalado usa estadísticas de evaluación antes de dividir.",
        "Temporal leakage, porque ordena cronológicamente las filas antes de normalizar.",
        "Group leakage, porque divide registros de distintos usuarios en particiones separadas.",
      ],
      correctIndex: 1,
      explanation:
        "Ajustar escaladores, imputadores o selección de variables antes de dividir permite que estadísticas del Test influyan en el entrenamiento (preprocessing leakage).",
      optionRationales: [
        "Incorrecta: Target leakage ocurre cuando una variable de entrada contiene información del resultado futuro.",
        "Correcta: Ajustar StandardScaler sobre todo el dataset filtra media y desviación del Test al entrenamiento.",
        "Incorrecta: Temporal leakage implica entrenar con datos del futuro para predecir el pasado.",
        "Incorrecta: Group leakage aparece al repartir observaciones de un mismo individuo/grupo entre Train y Val.",
      ],
    },
    {
      id: "ml-u5-t1-s7-q2",
      type: "mcq",
      isScenario: true,
      sectionId: "data-leakage-seleccion",
      topic: "Identificar Target leakage",
      difficulty: 2,
      prompt:
        "Caso práctico: Para predecir qué clientes cancelarán su suscripción el mes próximo, incluyes la columna 'fecha_encuesta_de_baja' (que solo existe cuando el cliente ya canceló). ¿Qué fallo es?",
      options: [
        "Preprocessing leakage por haber escalado fechas sin usar una tubería de validación.",
        "Group leakage por no agrupar las suscripciones por código postal del cliente.",
        "Target leakage: un predictor filtra información del resultado futuro al entrenar.",
        "Underfitting por incluir una variable con demasiados valores nulos en clientes activos.",
      ],
      correctIndex: 2,
      explanation:
        "Target leakage ocurre cuando un predictor codifica directa o indirectamente el resultado futuro y no estaría disponible en el momento real de la predicción.",
      optionRationales: [
        "Incorrecta: Preprocessing leakage surge al ajustar transformaciones (escalado/imputación) antes del split.",
        "Incorrecta: Group leakage ocurre cuando registros relacionados del mismo individuo se reparten entre Train y Val.",
        "Correcta: La encuesta de baja solo existe después de cancelar, por lo que delata directamente la etiqueta objetivo.",
        "Incorrecta: En lugar de underfitting, una variable con fuga infla artificialmente las métricas en desarrollo.",
      ],
    },
    {
      id: "ml-u5-t1-s7-q3",
      type: "mcq",
      isScenario: true,
      sectionId: "data-leakage-seleccion",
      topic: "Selección práctica más allá de la media",
      difficulty: 2,
      prompt:
        "Caso práctico: En validación cruzada para un scoring bancario regulado (requiere explicabilidad y baja latencia), el Modelo A logra F1 = 0,84 ± 0,02 (lineal, 2 ms) y el Modelo B logra F1 = 0,85 ± 0,08 (ensamble pesado, 180 ms). ¿Qué decisión es más sólida?",
      options: [
        "Elegir el Modelo B porque en validación cruzada su F1 medio es superior en un punto porcentual.",
        "Elegir el Modelo A porque ofrece casi igual F1 con mucha mayor estabilidad, rapidez y explicabilidad.",
        "Desempatar reentrenando ambos modelos con distintos hiperparámetros mirando el conjunto de Test.",
        "Combinar las predicciones de A y B promediando probabilidades para garantizar latencia menor a 2 ms.",
      ],
      correctIndex: 1,
      explanation:
        "Seleccionar un modelo exige equilibrar rendimiento medio, estabilidad entre folds (±0,02 vs ±0,08), latencia y requisitos de explicabilidad, no perseguir una mejora marginal de 0,01 a costa de alta varianza y opacidad.",
      optionRationales: [
        "Incorrecta: Una ventaja media de 0,01 con 4 veces más dispersión (±0,08) puede desaparecer en producción e incumple latencia y explicabilidad.",
        "Correcta: A rinde prácticamente igual en media pero es mucho más estable, rápido y explicable para un entorno regulado.",
        "Incorrecta: Ajustar o desempatar mirando Test contamina la evaluación final y rompe su independencia.",
        "Incorrecta: Un ensamble de A y B suma la latencia y complejidad de B (≥ 180 ms) y pierde interpretabilidad.",
      ],
    },
    {
      id: "ml-u5-t1-s7-m1",
      type: "match",
      sectionId: "data-leakage-seleccion",
      topic: "Cuatro tipos de Data Leakage",
      difficulty: 2,
      prompt:
        "Empareja cada tipo de fuga de datos (data leakage) con su causa exacta.",
      pairs: [
        {
          term: "Target leakage",
          description:
            "Una variable de entrada contiene información del resultado no disponible al predecir.",
        },
        {
          term: "Preprocessing leakage",
          description:
            "Escalado, imputación o selección de variables ajustados antes de dividir los datos.",
        },
        {
          term: "Temporal leakage",
          description:
            "Uso de observaciones futuras para entrenar un modelo evaluado sobre el pasado.",
        },
        {
          term: "Group leakage",
          description:
            "Observaciones relacionadas (mismo cliente o paciente) repartidas entre Train y Val.",
        },
      ],
    },
    {
      id: "ml-u5-t1-s7-ms1",
      type: "multi",
      sectionId: "data-leakage-seleccion",
      topic: "Buenas prácticas de validación de extremo a extremo",
      difficulty: 2,
      prompt:
        "Selecciona las 4 buenas prácticas que forman parte de un flujo de evaluación fiable (elige 4).",
      options: [
        "Definir el objetivo y la métrica antes de comparar modelos",
        "Ajustar escalado, selección de variables y remuestreo dentro de cada fold",
        "Comparar configuraciones sobre las mismas particiones frente a un baseline con semillas fijas",
        "Evaluar el conjunto de Test una sola vez tras cerrar todas las decisiones",
        "Ajustar los hiperparámetros iterando directamente sobre el conjunto de Test",
        "Elegir siempre el modelo más complejo aunque solo mejore 0,001 en media",
        "Aplicar SMOTE sobre todo el dataset antes de la validación cruzada",
      ],
      correctIndices: [0, 1, 2, 3],
      explanation:
        "Un flujo fiable define métrica antes de entrenar, aísla transformaciones/remuestreo dentro de cada fold, compara contra un baseline con semillas fijas y toca Test una única vez al final.",
      optionRationales: [
        "Correcta: Fijar objetivo y métrica de antemano evita elegir a posteriori la métrica más favorecedora.",
        "Correcta: Encapsular preprocesamiento y remuestreo dentro de cada fold previene preprocessing leakage.",
        "Correcta: Usar mismas particiones, baseline y semillas garantiza comparaciones justas y reproducibles.",
        "Correcta: Mantener Test intacto hasta el final preserva una estimación imparcial del rendimiento futuro.",
        "Mala práctica: Ajustar hiperparámetros mirando Test contamina el conjunto de prueba.",
        "Mala práctica: Una ganancia marginal de 0,001 rara vez compensa gran complejidad, coste o menor estabilidad.",
        "Mala práctica: Aplicar SMOTE antes de dividir filtra información sintética hacia validación.",
      ],
    },

    /* ===================== GLOSARIO: 2 Tarjetas FSRS de Emparejar ===================== */
    {
      id: "ml-u5-t1-m1",
      type: "match",
      sectionId: "glosario",
      topic: "Glosario A · Generalización, validación y leakage",
      difficulty: 1,
      prompt:
        "Empareja cada término clave con su descripción o idea principal.",
      pairs: [
        {
          term: "Sobreajuste (Overfitting)",
          description:
            "Error bajo en Train, pero mucho peor en Validation al memorizar ruido.",
        },
        {
          term: "Subajuste (Underfitting)",
          description:
            "Modelo demasiado simple: error alto tanto en Train como en Validation.",
        },
        {
          term: "Brecha de generalización (Generalization gap)",
          description:
            "Diferencia entre el rendimiento en entrenamiento y fuera de muestra.",
        },
        {
          term: "Validación cruzada (Cross-validation)",
          description:
            "Rota K particiones para estimar media y estabilidad del modelo.",
        },
        {
          term: "Fuga de datos (Data leakage)",
          description:
            "Información futura o del conjunto de evaluación filtrada al entrenamiento.",
        },
      ],
    },
    {
      id: "ml-u5-t1-m2",
      type: "match",
      sectionId: "glosario",
      topic: "Glosario B · Umbrales y curvas ROC / PR",
      difficulty: 2,
      prompt:
        "Empareja cada concepto de clasificación y curvas con su idea principal.",
      pairs: [
        {
          term: "Umbral de decisión (Decision threshold)",
          description:
            "Corte de probabilidad que convierte un score continuo en clase + o −.",
        },
        {
          term: "Tasa de verdaderos positivos (TPR / Recall)",
          description:
            "VP / (VP + FN) · Fracción de positivos reales detectados (eje Y de ROC).",
        },
        {
          term: "Tasa de falsos positivos (FPR)",
          description:
            "FP / (FP + VN) · Fracción de negativos reales con falsa alarma (eje X de ROC).",
        },
        {
          term: "Área bajo la curva ROC (ROC-AUC)",
          description:
            "Capacidad global de ordenar positivos sobre negativos sin fijar umbral.",
        },
        {
          term: "Curva Precisión-Exhaustividad (PR-AUC)",
          description:
            "Evalúa Precision frente a Recall sin usar VN; ideal en desbalance extremo.",
        },
      ],
    },
  ],
};
