# Guía de Contenido y Preguntas · Centro de Estudio (Máster en IA)

Documento vivo de estándares pedagógicos, de redacción y de diseño de preguntas para todos los temas de `/study`. Seguir estas reglas desde el primer borrador al crear nuevos temas o reforzar puntos débiles.

---

## 1. Estructura y Nomenclatura

Seguir fielmente la jerarquía oficial de UE Valencia / Canvas:

1. **Asignatura** (`courseId` → coincide con `MODULES[].id` en `src/data/modules.ts`, p. ej. `ml`, `intro-ds-ia`, `deep-learning`).
2. **Unidad** (`unitNumber`, `unitTitle` → bloque de Canvas, p. ej. *Unidad 5 · Optimización y validación de modelos*). Cada unidad actúa como **Unit Hub** con sus temas propios, guías de compañeros (`resources[]`), PDFs oficiales y packs opcionales (`StudyQuestionPack`).
3. **Tema** (`topicNumber`, `title`, `sourcePdf` → **1 PDF oficial = 1 página de estudio**, p. ej. `VAL_PGIA02_UA5_T01.pdf`).
4. **Apartados** (`sections[]` → secciones numeradas dentro del Tema, con índice vertical escaneable y métricas propias).

---

## 2. Idioma y Tono

- **Español natural primero**, con el término técnico en inglés entre paréntesis **solo cuando difiere del español** — ej.: *sobreajuste (overfitting)*, *fuga de datos (data leakage)*, *umbral de decisión (decision threshold)*.
  - No duplicar cuando el curso ya usa el anglicismo tal cual (*Dropout*, *Backpropagation*, *Stratified K-Fold*, *Transformer*).
- **Desplegar siglas técnicas en su primera mención:** toda sigla de ML, estadística o MLOps debe aparecer con su significado completo en la primera aparición dentro de cada tema (y en el glosario si se incluye) — ej.: *MSE (Mean Squared Error)*, *RMSE (Root Mean Squared Error)*, *SMOTE (Synthetic Minority Over-sampling Technique)*, *MCC (Matthews Correlation Coefficient)*, *ROC (Receiver Operating Characteristic)*, *DAG (Directed Acyclic Graph)*. Si el PDF oficial solo cita una sigla o técnica sin definirla (como SMOTE o MCC), explicar brevemente qué hace para que el resumen sea 100 % autosuficiente.
- **Sin menciones a límites de tiempo:** nunca hay cronómetro ni presión temporal en la práctica; no escribir "(sin límite de tiempo)" ni referencias a relojes.
- **Voz editorial limpia:** sin etiquetas internas de desarrollo (*Paso 1 / Paso 2*) ni referencias meta al formato de la plataforma.

---

## 3. Estándares de Resúmenes y Visuales

- **Cobertura por objetivo de aprendizaje (no cuotas artificiales):**
  - Auditar página por página el PDF oficial (`VAL_PGIA*`) e identificar, para cada apartado, qué debe saber **reconocer, explicar, calcular, comparar o decidir** el estudiante.
  - Verificar que cada objetivo evaluable aparece explícitamente en el resumen y cuenta con práctica adecuada. Evitar repetir la misma definición en varios formatos solo para inflar el número de tarjetas.
- **Simetría estricta Resumen ↔ Preguntas:**
  - Toda pregunta debe estar respaldada **explícitamente** en el texto del resumen (no dar por sobrentendida una conexión implícita; si un ejemplo ilustra un concepto como *Adecuación*, nombrar explícitamente ese concepto junto al ejemplo).
- **Precisión técnica y condiciones de validez:**
  - Distinguir entre una definición, una regla práctica (heurística) y una afirmación condicional. Explicitar siempre los supuestos y unidades necesarios para que exista una única respuesta correcta.
  - Cuando un PDF oficial utilice una simplificación técnica (p. ej. `gamma` solo en RBF, orden impreciso de preprocesamiento antes de división), conservar el concepto evaluable del curso y añadir una aclaración breve que evite aprender una regla incorrecta.
- **Formato escaneable y sin duplicación:**
  - Si un concepto enumera varios elementos (p. ej. *5 dimensiones de evaluación*, *4 tipos de data leakage*), usar **listas con viñetas (`bullets[]`)** y `fullWidth: true`, nunca un párrafo comprimido con comas.
  - **Una fórmula por línea (`lines[]`):** nunca apilar varias ecuaciones en la misma línea separadas por `·`. Incluir anotaciones de símbolos y puente a Python (`codeBridge`) cuando aporte valor.
  - Cada definición o ecuación vive en **un único lugar**: evitar duplicar contenido entre el esquema visual y las tarjetas/fórmulas inferiores.
  - Para conceptos clave que conviene dominar en profundidad, ofrecer **ejemplos reales concretos en un diálogo opcional** (modal) para mantener limpio el resumen principal.
- **Ayudas visuales e interactivas:**
  - Incluir diagramas claros o laboratorios interactivos en los apartados centrales (p. ej. Train/Val/Test, Underfitting/Overfitting, K-Fold/Stratified/Series temporales, Matriz de confusión interactiva, ROC-AUC interactivo, Data Leakage, DAG).
- **Ejemplos basados en actividades del Máster:**
  - Podemos usar nuestras propias entregas/actividades del Máster como fuente de ejemplos reales **únicamente cuando el enunciado y el dataset sean fijos y comunes para toda la clase** (p. ej. *Wholesale Customers* en clustering de ML U3 o los entornos fijos de Reinforcement Learning en U4).
  - **No** usar casos de estudio elegidos libremente por un grupo/estudiante concreto, para que el ejemplo resulte útil y reconocible para todos los compañeros.

---

## 4. Estándares de Preguntas, Transferencia y Evaluación Objetiva

### Formatos permitidos (100 % autocorregibles — SIN autoevaluación subjetiva)
Evitar tarjetas abiertas de tipo *"piensa la respuesta y júzgate tú mismo"*. Usar formatos objetivos integrados en FSRS:

1. **Test de opción única (`type: "mcq"`):**
   - 4 opciones. Mezclar preguntas de comprensión, **`Casos prácticos` (`isScenario: true`)** de diagnóstico/decisión y **preguntas de razonamiento numérico** cuyos distractores representen errores de cálculo realistas (p. ej. contar solo folds internos, olvidar el refit externo, confundir denominador de Precision vs. Recall).
2. **Selección múltiple (`type: "multi"`):**
   - Ideal para listas, dimensiones, factores o propiedades múltiples, indicando claramente cuántas opciones son correctas y usando distractores plausibles del propio dominio (nunca bromas ni opciones ajenas al ML).
3. **Emparejar (`type: "match"`):**
   - Exclusivamente **`Término en español (inglés)` → `Descripción / Idea clave`** (sin modo traducción ES ↔ EN).
   - Útil para vocabulario y familiarización inicial; su calificación FSRS debe respetar el desempeño objetivo del primer intento (no permitir marcar *Fácil* tras múltiples fallos).
4. **Expansión futura (fase 2):** incorporar ordenación de etapas (`order`) únicamente en flujos con secuencia inequívoca (p. ej. pipeline sin fuga de datos).

### Seis principios críticos de calidad (auditar en cada tema y en cada variante)

1. **Distractores basados en errores reales:**
   - Cada distractor debe representar una **confusión plausible** que cometería alguien que ha estudiado parcialmente el tema (o un error procedimental realista en preguntas de cálculo).
   - Prohibido usar alternativas absurdas, herramientas ajenas al problema (p. ej. «el color del editor» o «StandardScaler como orquestador») o consecuencias inventadas.
   - Toda pregunta `mcq` y `multi` debe incluir `optionRationales` (1 a 1 con cada opción) identificando el razonamiento equivocado concreto de cada distractor.

2. **Ausencia total de pistas involuntarias (Checklist anti-sesgo):**
   - **Nunca revelar la respuesta antes de contestar:** revisar el enunciado, las opciones, el título `topic` de la tarjeta (que debe permanecer oculto hasta después de responder) y cualquier insignia visible.
   - **Equilibrio bidireccional de longitud:** comprobar con script que la respuesta correcta **no** sea sistemáticamente la más larga **ni tampoco** la más corta (evitar el sesgo inverso al recortar opciones).
   - **Sin sesgo de absolutos:** evitar que palabras absolutas (*siempre, nunca, jamás, únicamente, por completo, garantiza, automáticamente*) aparezcan casi exclusivamente en los distractores.
   - **Sin eco de palabras clave:** evitar repetir de forma exclusiva una palabra del enunciado solo en la opción correcta.
   - **Nota sobre `correctIndex`:** como las opciones se barajan con Fisher-Yates en cada intento, no hace falta invertir esfuerzo editorial en balancear los índices estáticos del archivo fuente; centrar la auditoría en pistas semánticas, longitud y calidad de distractores.
   - Aplicar este checklist tanto a las preguntas primarias como a **todas sus variantes (`variants[]`)**.

3. **Recuperación, aplicación y transferencia real (`variants[]` y packs de discriminación):**
   - Cada concepto central debe practicarse mediante comprensión y al menos una aplicación donde el estudiante identifique por sí mismo la regla relevante (sin que el enunciado le dé la etiqueta del concepto).
   - **Variantes de transferencia (`variants[]`):** deben cambiar los datos, las restricciones o el razonamiento necesario (no basta cambiar únicamente el sustantivo del contexto, p. ej. hospital → aeropuerto manteniendo idéntica pista).
   - **Diagnóstico previo y Repaso exprés (`diagnosticPairs[]`):** cada apartado define sus propios pares `concepto → descripción sin ecos literales` impulsados **únicamente por los conceptos reales del apartado** (sin cuota fija artificial: desde 1 hasta 10+; nunca inventar relleno). En lugar de tachar opciones por descarte, se muestra una descripción a la vez frente al banco completo de términos (sin tachar) más *"No lo sé"*, alimentando tres flujos sin afectar FSRS ni quemar MCQs: (1) **diagnóstico de apartado** (avance inmediato + resumen al final), (2) **diagnóstico de triaje del tema** (1 concepto por apartado, avance inmediato + resumen al final ordenado por apartado) y (3) ***Repaso exprés* pre-examen** (todos los apartados + glosario deduplicado, con pausa y corrección inmediata en cada concepto + resumen final cacheado y ordenado por apartado para revisitarlo). Las descripciones deben evitar repetir literalmente el nombre del término para forzar recuperación conceptual real.
   - **Packs de discriminación (`No confundir X con Y`):** diseñarlos como pares mínimos donde cambiar un único dato relevante cambia la respuesta correcta (misma base, distinta restricción o tipo de error).

4. **Precisión técnica y autosuficiencia:**
   - **Enunciados 100 % autosuficientes:** nunca preguntar por *"la Tabla 3"* o *"el apartado 2.1 del PDF"*.
   - Explicitar supuestos clave (p. ej. si un conteo de entrenamientos incluye o no `refit=True`, qué denominador define la métrica, qué condición hace válida una regla).

5. **Evaluación honesta separada del azar y la práctica libre:**
   - Distinguir **corrección objetiva** de **programación FSRS**: ofrecer la opción **`Adiviné`** tras un acierto fortuito (cuenta como acierto en el resumen, pero programa repaso conservador sin contar como fallo ni error de alta confianza).
   - Mantener los **diagnósticos previos** y las **repeticiones inmediatas del mismo día** como práctica libre sin alterar intervalos FSRS ni estadísticas.
   - Mostrar predicciones de memoria de forma honesta (p. ej. **Recuerdo estimado en el examen** junto con **Recuerdo hoy** y **Cobertura**), aclarando que es una estimación asumiendo cero repasos adicionales y nunca una garantía de aprobado.

6. **Experiencia de práctica, packs y telemetría responsable:**
   - Practicar en pantalla completa con barajado de preguntas y opciones.
   - Calibración opcional de confianza (`Seguro / Dudo`): los errores de alta confianza activan feedback de hipercorrección neutro y reflexivo (*qué supuesto llevó al error*), priorizando el concepto hasta superarlo en un repaso diferido real sin adivinar.
   - Los **packs opcionales** (compañeros, profundización, discriminación) se desbloquean/pausan independientemente sin alterar el porcentaje de **Dominio base (Core)**.
   - **Estadísticas comunitarias:** mostrarlas **después** de que el estudiante elija su calificación (para evitar sesgo de anclaje), solo con muestra suficiente (≥ 5 estudiantes distintos), separando claramente `% de fallo` de `% marcado Difícil` y excluyendo práctica libre, diagnósticos y aciertos por azar.
