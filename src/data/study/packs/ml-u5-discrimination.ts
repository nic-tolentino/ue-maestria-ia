import type { StudyQuestionPack } from "@/types/study";

/**
 * Unlockable interleaved discrimination pack spanning all 3 topics of ML Unit 5
 * (T1 Evaluación, T2 Hiperparámetros, T3 Automatización).
 * Focuses on high-confusion exam pairs ("No confundir X con Y").
 */
export const ML_U5_DISCRIMINATION_PACK: StudyQuestionPack = {
  id: "ml-u5-discrimination",
  courseId: "ml",
  unitNumber: 5,
  title: "Pack de discriminación · No confundir X con Y (U5)",
  subtitle:
    "10 retos intercalados que cruzan Evaluación (T1), Hiperparámetros (T2) y Automatización (T3) para evitar las confusiones más frecuentes del examen.",
  author: "Portal · Repaso avanzado",
  kind: "discrimination",
  cards: [
    {
      id: "ml-u5-disc-q1",
      type: "mcq",
      isScenario: true,
      sectionId: "curvas-roc-pr",
      topic: "ROC-AUC vs. PR-AUC en desbalance extremo",
      difficulty: 2,
      prompt:
        "Caso práctico: En un dataset con 0,4 % de fraude, el Modelo A logra ROC-AUC = 0,97 pero PR-AUC = 0,21; el Modelo B logra ROC-AUC = 0,94 pero PR-AUC = 0,58. ¿Cuál refleja mejor el rendimiento sobre las alertas de fraude y por qué?",
      options: [
        "El Modelo B: PR-AUC no se diluye por los abundantes verdaderos negativos (VN).",
        "El Modelo A: ROC-AUC penaliza más fuerte los falsos positivos en clases raras.",
        "El Modelo A: un ROC-AUC de 0,97 garantiza automáticamente al menos 97 % de Precision.",
        "Empatan: ROC-AUC y PR-AUC ordenan siempre los modelos exactamente de la misma manera.",
      ],
      correctIndex: 0,
      explanation:
        "Cuando el 99,6 % son negativos reales, muchos falsos positivos apenas elevan el FPR = FP/(FP+VN), manteniendo ROC-AUC engañosamente alto. PR-AUC usa Precision = VP/(VP+FP) sin VN y expone de inmediato las falsas alarmas.",
      optionRationales: [
        "Correcta: PR-AUC ignora los VN masivos y mide la calidad real sobre la clase positiva rara.",
        "Incorrecta: Es justo al revés: ROC-AUC usa FPR, que se diluye cuando VN es enorme.",
        "Incorrecta: ROC-AUC mide ranking global sin umbral; nunca garantiza un porcentaje concreto de Precision.",
        "Incorrecta: Con desbalance extremo, dos modelos pueden invertirse completamente al pasar de ROC-AUC a PR-AUC.",
      ],
    },
    {
      id: "ml-u5-disc-q2",
      type: "mcq",
      isScenario: true,
      sectionId: "validacion-cruzada",
      topic: "Stratified K-Fold vs. Nested Cross-Validation",
      difficulty: 2,
      prompt:
        "Caso práctico: Comparas 40 configuraciones de hiperparámetros con Stratified 5-Fold y reportas el mejor F1 obtenido (0,89) como estimación imparcial final. ¿Qué herramienta faltó para eliminar el sesgo de selección?",
      options: [
        "Stratified K-Fold ya basta, porque estratificar elimina cualquier sesgo al buscar hiperparámetros.",
        "Nested Cross-Validation, separando un bucle interno de ajuste y un bucle externo de evaluación.",
        "Leave-One-Out sobre todo el dataset, porque usar K = n vuelve imposible sobreajustar hiperparámetros.",
        "Aumentar de 5 a 10 folds simples reutilizando el mismo resultado para elegir y reportar.",
      ],
      correctIndex: 1,
      explanation:
        "Stratified K-Fold conserva proporciones de clase, pero elegir el máximo entre 40 configuraciones sobre los mismos folds produce sesgo optimista. Nested CV separa búsqueda (bucle interno) y evaluación imparcial (bucle externo).",
      optionRationales: [
        "Incorrecta: Estratificar equilibra clases entre folds, pero no elimina el sesgo de selección al optimizar hiperparámetros.",
        "Correcta: Nested CV aísla el bucle interno (tuning) del bucle externo (estimación imparcial).",
        "Incorrecta: Evaluar muchas configuraciones con LOO y reportar el máximo sigue sufriendo sesgo de selección.",
        "Incorrecta: Subir K sin separar búsqueda y evaluación mantiene el mismo sesgo optimista.",
      ],
    },
    {
      id: "ml-u5-disc-q3",
      type: "mcq",
      isScenario: true,
      sectionId: "grid-vs-random",
      topic: "Grid Search vs. Random Search vs. Optimización Bayesiana",
      difficulty: 2,
      prompt:
        "Caso práctico: Entrenar un modelo tarda 12 minutos por prueba, tienes presupuesto para solo 35 evaluaciones y 6 hiperparámetros continuos. ¿Qué estrategia aprovecha mejor ese presupuesto reducido?",
      options: [
        "Grid Search de 6 dimensiones, porque garantiza evaluar cada combinación posible en 35 pruebas.",
        "Búsqueda manual sin registro, porque al ser pocas pruebas no hace falta historial de evaluaciones.",
        "Optimización bayesiana, porque usa un modelo sustituto para elegir cada nueva evaluación.",
        "Escala lineal uniforme sobre todos los hiperparámetros sin usar distribución logarítmica.",
      ],
      correctIndex: 2,
      explanation:
        "Con evaluaciones muy costosas y presupuesto pequeño (35 pruebas), la optimización bayesiana (modelo sustituto + función de adquisición) aprovecha cada resultado previo para concentrar pruebas en zonas prometedoras.",
      optionRationales: [
        "Incorrecta: En 6 dimensiones incluso 2 valores por eje exigirían 2⁶ = 64 evaluaciones, superando el presupuesto.",
        "Incorrecta: Sin registro pierdes trazabilidad y repites o desperdicias evaluaciones caras.",
        "Correcta: La optimización bayesiana es ideal cuando cada evaluación es costosa y el presupuesto es limitado.",
        "Incorrecta: La escala lineal concentra mal hiperparámetros que varían en órdenes de magnitud como learning rate.",
      ],
    },
    {
      id: "ml-u5-disc-q4",
      type: "mcq",
      isScenario: true,
      sectionId: "pruebas-ml",
      topic: "Contrato de datos vs. Prueba de código vs. Prueba de modelo",
      difficulty: 2,
      prompt:
        "Caso práctico: Tu pipeline falla porque el modelo recién entrenado produce predicciones NaN en el 4 % de los casos de validación, aunque las columnas de entrada cumplen tipos y rangos. ¿Qué prueba lo detectó?",
      options: [
        "Prueba de datos, porque revisa únicamente esquemas, tipos y rangos del lote de entrada.",
        "Prueba de código, porque comprueba solo funciones deterministas como parsing o rutas.",
        "Prueba de rendimiento, porque mide la latencia de inferencia y el tamaño del binario.",
        "Prueba de modelo, porque verifica propiedades estadísticas y ausencia de salidas inválidas.",
      ],
      correctIndex: 3,
      explanation:
        "Los datos de entrada eran válidos, pero el modelo emitió predicciones inválidas (NaN): eso pertenece a las pruebas de modelo (rendimiento mínimo, estabilidad y validez de predicciones).",
      optionRationales: [
        "Incorrecta: El enunciado indica que los datos de entrada ya cumplían tipos y rangos del contrato.",
        "Incorrecta: Las pruebas de código validan lógica determinista aislada, no la calidad estadística de las predicciones.",
        "Incorrecta: Las pruebas de rendimiento controlan tiempo, memoria y tamaño del artefacto.",
        "Correcta: Detectar NaN, inestabilidad o caída por debajo del umbral mínimo corresponde a pruebas de modelo.",
      ],
    },
    {
      id: "ml-u5-disc-q5",
      type: "mcq",
      isScenario: true,
      sectionId: "orquestacion-reentrenamiento",
      topic: "Fallo transitorio (reintento) vs. Error de esquema (bloqueo)",
      difficulty: 2,
      prompt:
        "Caso práctico: Un DAG falla a las 03:00 porque una columna obligatoria llegó renombrada de «ingresos» a «income_eur». Un compañero propone subir los reintentos automáticos de 2 a 10. ¿Qué le respondes?",
      options: [
        "Error: es un fallo de esquema determinista; debe bloquearse y alertar, nunca reintentarse.",
        "Acierto: con 10 reintentos el orquestador terminará adaptando el contrato de datos solo.",
        "Acierto: los reintentos existen precisamente para absorber cambios de columnas en producción.",
        "Indiferente: si el modelo ya estaba en el registro, el reintento reutiliza pesos antiguos.",
      ],
      correctIndex: 0,
      explanation:
        "Los reintentos se reservan solo para fallos transitorios (red o fuente temporalmente caída). Un cambio de esquema es determinista y volverá a fallar 10 veces seguidas: debe detenerse, alertar y corregirse.",
      optionRationales: [
        "Correcta: Un esquema inválido exige bloqueo y alerta inmediata, no repetición automática.",
        "Incorrecta: Un orquestador nunca reescribe esquemas ni contratos de datos automáticamente al reintentar.",
        "Incorrecta: Los reintentos son solo para errores temporales transitorios, nunca para cambios estructurales de datos.",
        "Incorrecta: Reintentar una etapa rota desperdicia cómputo y retrasa la alerta al equipo.",
      ],
    },
    {
      id: "ml-u5-disc-q6",
      type: "mcq",
      isScenario: true,
      sectionId: "metricas-clasificacion",
      topic: "Precision vs. Recall vs. Especificidad",
      difficulty: 2,
      prompt:
        "Caso práctico: Antes de aprobar una cirugía costosa de alto riesgo, una prueba confirmatoria debe minimizar al máximo operar a pacientes sanos (FP). ¿Qué par de métricas vigila directamente esos FP?",
      options: [
        "Recall (TPR) y MAE, porque ambas colocan los falsos positivos en su denominador principal.",
        "Precision y Especificidad (TNR), porque ambas caen directamente cuando aumentan los FP.",
        "Recall (TPR) y R², porque miden cuántos casos negativos fueron descartados con éxito.",
        "Únicamente Recall (TPR), porque penaliza con más peso los falsos positivos que los FN.",
      ],
      correctIndex: 1,
      explanation:
        "Precision = VP/(VP+FP) y Especificidad = VN/(VN+FP) incluyen FP en el denominador y caen directamente cuando aparecen falsas alarmas. Recall = VP/(VP+FN) no incluye FP.",
      optionRationales: [
        "Incorrecta: Recall no contiene FP en su fórmula y MAE es una métrica de regresión.",
        "Correcta: Tanto Precision como Especificidad (TNR) penalizan directamente el aumento de falsos positivos (FP).",
        "Incorrecta: Recall mide detección de positivos reales (usa FN) y R² es de regresión.",
        "Incorrecta: Recall solo mira positivos reales (VP y FN), no penaliza FP.",
      ],
    },
    {
      id: "ml-u5-disc-q7",
      type: "mcq",
      isScenario: true,
      sectionId: "data-leakage-seleccion",
      topic: "Preprocessing leakage vs. Target leakage vs. Group leakage",
      difficulty: 2,
      prompt:
        "Caso práctico: Predices abandono de clientes (churn) y añades la columna «fecha_baja_definitiva», que solo se rellena cuando el cliente ya canceló. En validación sacas F1 = 0,99 y en producción se desploma. ¿Qué tipo de fuga es?",
      options: [
        "Preprocessing leakage, por haber escalado las variables antes de dividir los folds.",
        "Group leakage, por repetir distintos pedidos de un mismo cliente en Train y Validation.",
        "Target leakage, porque una variable de entrada contiene información del resultado futuro.",
        "Temporal leakage, por no aplicar una ventana deslizante en un dataset de imágenes.",
      ],
      correctIndex: 2,
      explanation:
        "Target leakage ocurre cuando una feature incluye información del resultado objetivo que jamás estaría disponible en el momento real de hacer la predicción.",
      optionRationales: [
        "Incorrecta: Preprocessing leakage proviene de ajustar transformadores (escalador, imputador, SMOTE) con todo el dataset.",
        "Incorrecta: Group leakage ocurre al repartir observaciones de una misma entidad/grupo entre Train y Val.",
        "Correcta: «fecha_baja_definitiva» solo existe tras producirse el churn: es el ejemplo clásico de target leakage.",
        "Incorrecta: Temporal leakage es mezclar pasado y futuro al particionar series temporales, no incluir una columna del propio target.",
      ],
    },
    {
      id: "ml-u5-disc-q8",
      type: "mcq",
      isScenario: true,
      sectionId: "herramientas-buenas-practicas",
      topic: "MLflow vs. DVC vs. Airflow vs. Kubeflow",
      difficulty: 1,
      prompt:
        "Caso práctico: Ya versionas tus datasets con DVC y entrenas en Python, pero necesitas programar ejecuciones nocturnas con dependencias DAG, alertas y reintentos en fallos de red. ¿Qué herramienta encaja mejor para esa capa?",
      options: [
        "MLflow, porque es un orquestador general de calendarios y alertas para cualquier DAG.",
        "Optuna, porque gestiona despliegues de contenedores y reintentos de red en producción.",
        "StandardScaler, porque automatiza la planificación horaria de pipelines reproducibles.",
        "Apache Airflow, porque es un orquestador general de DAGs, planificación y reintentos.",
      ],
      correctIndex: 3,
      explanation:
        "Apache Airflow se especializa en orquestar workflows como DAGs (planificación, dependencias, estados, alertas y reintentos), complementando a DVC (datos/pipelines) y MLflow (experimentos/modelos).",
      optionRationales: [
        "Incorrecta: MLflow se centra en seguimiento de experimentos, métricas, artefactos y registro de modelos, no en planificar DAGs nocturnos.",
        "Incorrecta: Optuna es una librería de optimización de hiperparámetros (TPE/pruning), no un orquestador de workflows.",
        "Incorrecta: StandardScaler es un transformador de preprocesamiento, no un orquestador.",
        "Correcta: Airflow cubre exactamente la orquestación de DAGs, scheduling, estados y políticas de reintento.",
      ],
    },
    {
      id: "ml-u5-disc-m1",
      type: "match",
      sectionId: "arquitectura-pipeline",
      topic: "No confundir: conceptos gemelos de Unidad 5 (parte 1)",
      difficulty: 2,
      prompt:
        "Empareja cada concepto clave de Unidad 5 con la distinción exacta que evita confundirlo en examen.",
      pairs: [
        {
          term: "Parámetro vs. Hiperparámetro",
          description:
            "El primero se aprende en Train (pesos); el segundo se fija antes y se ajusta en Validation.",
        },
        {
          term: "Pipeline vs. Orquestador",
          description:
            "El primero define la lógica de ML; el segundo gestiona cuándo y cómo corre el DAG.",
        },
        {
          term: "Éxito técnico vs. Validez del modelo",
          description:
            "Acabar sin error de código no basta: el candidato debe superar baseline + δ.",
        },
        {
          term: "Registro de modelos vs. Despliegue",
          description:
            "El registro controla versiones, artefactos y estados de trazabilidad antes de desplegar.",
        },
      ],
    },
    {
      id: "ml-u5-disc-m2",
      type: "match",
      sectionId: "validacion-cruzada",
      topic: "No confundir: herramientas de validación y optimización (parte 2)",
      difficulty: 2,
      prompt:
        "Empareja cada técnica de validación u optimización con el problema exacto que resuelve.",
      pairs: [
        {
          term: "Stratified K-Fold",
          description:
            "Mantiene la proporción de clases en cada fold (estabiliza evaluación, no elimina desbalance).",
        },
        {
          term: "Nested Cross-Validation",
          description:
            "Separa búsqueda de hiperparámetros (bucle interno) de estimación imparcial (bucle externo).",
        },
        {
          term: "Escala log-uniforme",
          description:
            "Reparte pruebas por igual en cada orden de magnitud para hiperparámetros como learning rate o C.",
        },
        {
          term: "Early Stopping / Pruning",
          description:
            "Detiene entrenamientos o trials poco prometedores antes de terminar para ahorrar cómputo.",
        },
      ],
    },
  ],
};
