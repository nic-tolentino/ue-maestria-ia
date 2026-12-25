import type { StudyQuestionPack } from "@/types/study";

/**
 * Unlockable interleaved discrimination pack spanning all 3 topics of ML Unit 5
 * (T1 Evaluación, T2 Hiperparámetros, T3 Automatización).
 * Built around minimal-pair engineering distinctions where one changed constraint flips the answer.
 */
export const ML_U5_DISCRIMINATION_PACK: StudyQuestionPack = {
  id: "ml-u5-discrimination",
  courseId: "ml",
  unitNumber: 5,
  title: "Pack de discriminación · No confundir X con Y (U5)",
  subtitle:
    "10 casos de contraste mínimo que cruzan Evaluación (T1), Hiperparámetros (T2) y Automatización (T3): un único cambio en las restricciones cambia la decisión correcta.",
  author: "Portal · Repaso avanzado",
  kind: "discrimination",
  cards: [
    {
      id: "ml-u5-disc-q1",
      type: "mcq",
      isScenario: true,
      sectionId: "curvas-roc-pr",
      topic: "ROC-AUC vs. PR-AUC en rendimiento agregado con desbalance",
      difficulty: 2,
      prompt:
        "Caso práctico: En un dataset con 0,4 % de fraude, el Modelo A logra ROC-AUC = 0,97 y PR-AUC = 0,21; el Modelo B logra ROC-AUC = 0,94 y PR-AUC = 0,58. Si buscas resumir el rendimiento agregado sobre Precision y Recall de la clase rara antes de fijar umbral, ¿qué conclusión es correcta?",
      options: [
        "El Modelo B ofrece mejor rendimiento agregado Precision-Recall porque PR-AUC no se diluye con los VN.",
        "El Modelo A ofrece mejor rendimiento sobre fraude porque un ROC-AUC de 0,97 domina a cualquier PR-AUC.",
        "El Modelo B garantiza automáticamente menor número de falsos positivos en cualquier umbral operativo.",
        "Ambas métricas evalúan los mismos ejes y solo difieren por la escala logarítmica del eje horizontal.",
      ],
      correctIndex: 0,
      explanation:
        "Con 99,6 % de negativos, el gran volumen de VN diluye el FPR en ROC-AUC. PR-AUC resume Precision frente a Recall sin usar VN, aunque el rendimiento en producción todavía dependerá del umbral concreto elegido.",
      optionRationales: [
        "Correcta: PR-AUC evalúa directamente el compromiso agregado Precision-Recall sobre la clase minoritaria sin diluirse con VN.",
        "Incorrecta: Un ROC-AUC alto en desbalance extremo puede coexistir con Precision muy pobre por la abundancia de VN.",
        "Incorrecta: Un PR-AUC agregado mayor no garantiza superar al otro modelo en todos y cada uno de los umbrales posibles.",
        "Incorrecta: ROC usa TPR frente a FPR; PR usa Precision frente a Recall (no es un simple cambio de escala).",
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
        "Caso práctico: Buscas hiperparámetros entre 40 configuraciones usando Stratified 5-Fold sobre un dataset desbalanceado y reportas el máximo F1 (0,89) como estimación imparcial final. ¿Qué protocolo reduce el sesgo optimista de selección sin perder estratificación?",
      options: [
        "Mantener Stratified 5-Fold sin cambios, porque estratificar elimina el sesgo de selección de hiperparámetros.",
        "Nested Cross-Validation estratificado, separando el bucle interno de ajuste del bucle externo de evaluación.",
        "Sustituir 5 folds por Leave-One-Out sobre las 40 configuraciones y reportar directamente el máximo obtenido.",
        "Ampliar a Stratified 10-Fold reutilizando los mismos folds tanto para elegir hiperparámetros como para reportar.",
      ],
      correctIndex: 1,
      explanation:
        "Estratificación y anidamiento se combinan: estratificar mantiene proporciones de clase, mientras Nested CV separa búsqueda interna y evaluación externa para reducir el sesgo optimista de selección.",
      optionRationales: [
        "Incorrecta: Estratificar equilibra clases entre folds, pero elegir el máximo de 40 pruebas en esos mismos folds sigue siendo optimista.",
        "Correcta: Nested CV estratificado conserva proporciones de clase y reduce el sesgo optimista separando tuning y evaluación.",
        "Incorrecta: Reportar el máximo de 40 configuraciones evaluadas en LOO sigue sufriendo sesgo de selección.",
        "Incorrecta: Subir K sin separar el bucle de búsqueda del de evaluación mantiene el mismo sesgo optimista.",
      ],
    },
    {
      id: "ml-u5-disc-q3",
      type: "mcq",
      isScenario: true,
      sectionId: "grid-vs-random",
      topic: "Grid vs. Random vs. Optimización Bayesiana bajo coste alto",
      difficulty: 2,
      prompt:
        "Caso práctico: Entrenar cada configuración tarda 12 minutos en GPU, solo puedes permitirte 35 evaluaciones secuenciales y tienes 6 hiperparámetros continuos. ¿Qué estrategia aprovecha mejor ese presupuesto reducido?",
      options: [
        "Grid Search de 6 dimensiones, porque cubre el espacio con 2 valores por eje dentro de las 35 pruebas.",
        "Random Search puro, porque actualiza un modelo sustituto tras cada prueba para evitar zonas malas.",
        "Optimización bayesiana, porque usa el historial de evaluaciones previas para elegir el siguiente punto.",
        "Búsqueda aleatoria uniforme en escala lineal sobre todos los hiperparámetros sin usar escala logarítmica.",
      ],
      correctIndex: 2,
      explanation:
        "Grid Search en 6D necesita al menos 2⁶ = 64 pruebas; Random Search es útil y paralelizable pero NO aprende del historial. Con pruebas caras y presupuesto pequeño (35), la optimización bayesiana aprovecha cada evaluación previa.",
      optionRationales: [
        "Incorrecta: 2⁶ = 64 combinaciones ya excede el presupuesto de 35 evaluaciones y discretiza mal 6 variables continuas.",
        "Incorrecta: Random Search muestrea de forma independiente y no construye ningún modelo sustituto del historial.",
        "Correcta: La optimización bayesiana (sustituto + función de adquisición) destaca cuando cada evaluación es cara y el presupuesto es limitado.",
        "Incorrecta: Sin escala log-uniforme, hiperparámetros de varios órdenes de magnitud quedan mal explorados.",
      ],
    },
    {
      id: "ml-u5-disc-q4",
      type: "mcq",
      isScenario: true,
      sectionId: "pruebas-ml",
      topic: "Prueba de datos vs. Prueba de modelo ante valores NaN",
      difficulty: 2,
      prompt:
        "Caso práctico: Un lote pasa la validación del contrato de datos sin ningún nulo ni valor fuera de rango, pero al evaluar el modelo recién entrenado el 4 % de sus predicciones salen NaN. ¿Qué categoría de prueba detecta este fallo?",
      options: [
        "Prueba de datos, porque cualquier valor NaN en cualquier etapa del pipeline indica corrupción del CSV.",
        "Prueba de código, porque valida únicamente funciones deterministas aisladas como el parser de fechas.",
        "Prueba de rendimiento, porque revisa el tiempo de entrenamiento, la memoria y la latencia de inferencia.",
        "Prueba de modelo, porque verifica calidad mínima, estabilidad y ausencia de predicciones inválidas.",
      ],
      correctIndex: 3,
      explanation:
        "Los datos de entrada ya superaron la validación de datos; el fallo aparece en las salidas del modelo entrenado (predicciones NaN), que corresponde a las pruebas de modelo.",
      optionRationales: [
        "Incorrecta: Los datos de entrada ya cumplieron el contrato sin nulos; el NaN se produjo en la salida del modelo.",
        "Incorrecta: Las pruebas de código comprueban lógica determinista aislada (transformaciones, métricas, serialización).",
        "Incorrecta: Las pruebas de rendimiento controlan consumo operativo (tiempo, memoria, tamaño, latencia).",
        "Correcta: Detectar predicciones inválidas (NaN o fuera de rango), inestabilidad o caída de métrica corresponde a pruebas de modelo.",
      ],
    },
    {
      id: "ml-u5-disc-q5",
      type: "mcq",
      isScenario: true,
      sectionId: "orquestacion-reentrenamiento",
      topic: "Política de fallo en DAG: esquema roto vs. fallo transitorio",
      difficulty: 2,
      prompt:
        "Caso práctico: La tarea de validación falla a las 03:00 porque el proveedor renombró «ingresos» a «income_eur». Un compañero sugiere subir los reintentos de 2 a 5 para dar margen. ¿Cuál es la respuesta técnica adecuada?",
      options: [
        "No reintentar: es un error determinista de esquema; hay que detener el entrenamiento, alertar y corregir el contrato o mapeo.",
        "Subir a 5 reintentos con espera exponencial, porque la política de retry del DAG resuelve los cambios de esquema en la nube.",
        "Dejar pasar la validación como aviso y entrenar sin esa columna para no romper la planificación nocturna.",
        "Reanudar directamente desde la etapa de evaluación usando el modelo de la semana pasada como candidato nuevo.",
      ],
      correctIndex: 0,
      explanation:
        "Un cambio de nombre de columna es determinista: fallará igual en los 5 reintentos. Los reintentos se reservan para fallos transitorios (red o servicio temporalmente caído); un contrato roto debe bloquear y alertar.",
      optionRationales: [
        "Correcta: Ante un error determinista de esquema se bloquea el entrenamiento y se alerta para corregir origen o contrato.",
        "Incorrecta: La espera exponencial sirve para saturación o cortes transitorios de red, no para columnas renombradas.",
        "Incorrecta: Entrenar ignorando en silencio una variable obligatoria del contrato degrada o invalida el modelo.",
        "Incorrecta: Saltarse el entrenamiento y registrar un modelo antiguo como nuevo rompe la trazabilidad del run.",
      ],
    },
    {
      id: "ml-u5-disc-q6",
      type: "mcq",
      isScenario: true,
      sectionId: "metricas-clasificacion",
      topic: "Qué métricas incluyen FP en su denominador",
      difficulty: 2,
      prompt:
        "Caso práctico: Antes de aprobar una intervención clínica costosa, quieres vigilar específicamente las métricas de clasificación en cuyo denominador aparecen los falsos positivos (FP). ¿Qué par cumple exactamente esa condición?",
      options: [
        "Recall (TPR) y F1 Score, porque ambas dividen los aciertos positivos directamente entre VP + FP.",
        "Precision y Especificidad (TNR), porque sus denominadores son (VP + FP) y (VN + FP) respectivamente.",
        "Recall (TPR) y Balanced Accuracy, porque Recall penaliza FP y Balanced Accuracy ignora los FN.",
        "Recall (TPR) y Tasa de Verdaderos Positivos, porque ambas miden la pureza de la columna predicha positiva.",
      ],
      correctIndex: 1,
      explanation:
        "Precision = VP / (VP + FP) y Especificidad = VN / (VN + FP) contienen FP directamente en su denominador. Recall (sinónimo de TPR) = VP / (VP + FN) no incluye FP en su fórmula.",
      optionRationales: [
        "Incorrecta: Recall = VP/(VP+FN) no incluye FP en su denominador; quien usa VP+FP es Precision.",
        "Correcta: Precision (columna +) usa VP + FP y Especificidad (fila −) usa VN + FP.",
        "Incorrecta: Recall no usa FP, y Balanced Accuracy promedia Recall y Especificidad (incluye tanto FN como FP).",
        "Incorrecta: Recall y TPR son exactamente la misma métrica (fila + = VP/(VP+FN)), no la columna predicha positiva.",
      ],
    },
    {
      id: "ml-u5-disc-q7",
      type: "mcq",
      isScenario: true,
      sectionId: "validacion-cruzada",
      topic: "GroupKFold vs. TimeSeriesSplit en datos de pacientes",
      difficulty: 2,
      prompt:
        "Caso práctico: Tienes múltiples visitas médicas de 2.000 pacientes. Si el objetivo es predecir un diagnóstico en **pacientes nuevos** nunca vistos antes (sin importar la fecha), ¿qué estrategia de partición evita la fuga principal?",
      options: [
        "Stratified K-Fold aleatorio por fila, porque repartir visitas de un mismo paciente estabiliza el balance de clases.",
        "Ventana deslizante cronológica sin agrupar por paciente, aunque el mismo paciente aparezca en Train y Validation.",
        "Partición agrupada por paciente (GroupKFold) para que todas las visitas de un individuo queden en el mismo bloque.",
        "Holdout aleatorio 70/15/15 tras aplicar SMOTE sobre el historial completo de visitas de los 2.000 pacientes.",
      ],
      correctIndex: 2,
      explanation:
        "Cuando el objetivo es generalizar a pacientes nuevos, repartir visitas del mismo paciente entre Train y Validation introduce group leakage. Agrupar por paciente (GroupKFold) asegura evaluar realmente sobre individuos no vistos.",
      optionRationales: [
        "Incorrecta: Dividir por fila deja visitas del mismo paciente en Train y Validation (group leakage).",
        "Incorrecta: Una ventana temporal resuelve dependencia temporal en visitas futuras del mismo paciente, pero no aísla pacientes nuevos.",
        "Correcta: GroupKFold mantiene todas las observaciones de cada paciente juntas, evitando fuga por grupo.",
        "Incorrecta: Un split aleatorio por fila introduce group leakage y SMOTE antes de dividir añade preprocessing leakage.",
      ],
    },
    {
      id: "ml-u5-disc-q8",
      type: "mcq",
      isScenario: true,
      sectionId: "herramientas-buenas-practicas",
      topic: "Elegir capa de herramienta: MLflow vs. DVC vs. Airflow vs. Kubeflow",
      difficulty: 1,
      prompt:
        "Caso práctico: Ya versionas tus datasets con DVC y registras métricas en MLflow, pero necesitas programar ejecuciones nocturnas con dependencias DAG, timeouts, alertas y reintentos ante fallos transitorios sin gestionar Kubernetes. ¿Qué herramienta cubre esa capa?",
      options: [
        "MLflow, porque incluye un orquestador general de calendarios, timeouts y alertas para cualquier DAG.",
        "DVC, porque reemplaza al orquestador gestionando cron nocturno, alertas y políticas de reintento.",
        "Kubeflow Pipelines, porque es la opción más ligera cuando no dispones de un clúster Kubernetes.",
        "Apache Airflow, porque es un orquestador general de DAGs, planificación, estados y reintentos.",
      ],
      correctIndex: 3,
      explanation:
        "Apache Airflow cubre específicamente la orquestación de workflows (DAG, planificación horaria, estados, timeouts, alertas y reintentos), complementando a DVC (datos/pipelines) y MLflow (experimentos/modelos) sin exigir Kubernetes.",
      optionRationales: [
        "Incorrecta: MLflow se especializa en seguimiento de experimentos y registro de modelos, no en orquestar DAGs nocturnos.",
        "Incorrecta: DVC versiona datos y define pipelines reproducibles, pero no sustituye a un orquestador completo con scheduling y alertas.",
        "Incorrecta: Kubeflow Pipelines está diseñado precisamente para ejecutarse sobre Kubernetes.",
        "Correcta: Airflow es el orquestador general diseñado para DAGs, planificación, estados y políticas de reintento.",
      ],
    },
    {
      id: "ml-u5-disc-m1",
      type: "match",
      sectionId: "arquitectura-pipeline",
      topic: "Contrastes de diseño en Unidad 5 (parte 1)",
      difficulty: 2,
      prompt:
        "Empareja cada par de conceptos confusos con la distinción operativa exacta.",
      pairs: [
        {
          term: "Parámetro vs. Hiperparámetro",
          description:
            "El primero se aprende en Train (pesos); el segundo se fija fuera y se busca en Validation.",
        },
        {
          term: "Pipeline vs. Orquestador",
          description:
            "El primero define la lógica de ML; el segundo coordina cuándo y cómo corre el DAG.",
        },
        {
          term: "Éxito técnico vs. Validez del modelo",
          description:
            "Terminar sin errores de código no basta: el candidato debe superar baseline + δ.",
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
      topic: "Contrastes de validación y optimización en Unidad 5 (parte 2)",
      difficulty: 2,
      prompt:
        "Empareja cada técnica de validación u optimización con el problema concreto que resuelve.",
      pairs: [
        {
          term: "Stratified K-Fold",
          description:
            "Mantiene la proporción de clases en cada fold (estabiliza evaluación, no elimina el desbalance).",
        },
        {
          term: "Nested Cross-Validation",
          description:
            "Separa búsqueda de hiperparámetros (bucle interno) de estimación imparcial (bucle externo).",
        },
        {
          term: "Escala log-uniforme",
          description:
            "Reparte igual probabilidad por cada década logarítmica para learning rate o C.",
        },
        {
          term: "Successive Halving / Hyperband",
          description:
            "Descarta pronto configuraciones débiles con pocos recursos iniciales para ahorrar cómputo.",
        },
      ],
    },
  ],
};
