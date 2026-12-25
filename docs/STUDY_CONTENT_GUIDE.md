# Guía de Contenido y Preguntas · Centro de Estudio (Máster en IA)

Documento vivo de estándares pedagógicos, de redacción y de diseño de preguntas para todos los temas de `/study`. Seguir estas reglas desde el primer borrador al crear nuevos temas o reforzar puntos débiles.

---

## 1. Estructura y Nomenclatura

Seguir fielmente la jerarquía oficial de UE Valencia / Canvas:

1. **Asignatura** (`courseId` → coincide con `MODULES[].id` en `src/data/modules.ts`, p. ej. `ml`, `intro-ds-ia`, `deep-learning`).
2. **Unidad** (`unitNumber`, `unitTitle` → bloque de Canvas, p. ej. *Unidad 5 · Optimización y validación de modelos*).
3. **Tema** (`topicNumber`, `title`, `sourcePdf` → **1 PDF oficial = 1 página de estudio**, p. ej. `VAL_PGIA02_UA5_T01.pdf`).
4. **Apartados** (`sections[]` → secciones numeradas dentro del Tema, con índice vertical escaneable y puntuación FSRS propia).

---

## 2. Idioma y Tono

- **Español natural primero**, con el término técnico en inglés entre paréntesis **solo cuando difiere del español** — ej.: *sobreajuste (overfitting)*, *fuga de datos (data leakage)*, *umbral de decisión (decision threshold)*.
  - No duplicar cuando el curso ya usa el anglicismo tal cual (*Dropout*, *Backpropagation*, *Stratified K-Fold*, *Transformer*).
- **Sin menciones a límites de tiempo:** nunca hay cronómetro ni presión temporal en la práctica; no escribir "(sin límite de tiempo)" ni referencias a relojes.
- **Voz editorial limpia:** sin etiquetas internas de desarrollo (*Paso 1 / Paso 2*) ni referencias meta al formato de la plataforma.

---

## 3. Estándares de Resúmenes y Visuales

- **Cobertura completa del PDF:** auditar página por página el PDF oficial (`VAL_PGIA*`) antes de redactar para que ningún concepto evaluable en examen quede fuera.
- **Simetría estricta Resumen ↔ Preguntas:**
  - Toda pregunta debe estar respaldada **explícitamente** en el texto del resumen (no dar por sobrentendida una conexión implícita; si un ejemplo ilustra un concepto como *Adecuación*, nombrar explícitamente ese concepto junto al ejemplo).
  - Ningún apartado puede quedar con `0` o `1` preguntas (objetivo: **4–5 tarjetas distintas por apartado**).
- **Formato escaneable:**
  - Si un concepto enumera varios elementos (p. ej. *5 dimensiones de evaluación*, *4 tipos de data leakage*), usar **listas con viñetas (`bullets[]`)** y `fullWidth: true`, nunca un párrafo comprimido con comas.
  - **Una fórmula por línea (`lines[]`):** nunca apilar varias ecuaciones en la misma línea separadas por `·`. Incluir anotaciones de símbolos y puente a Python (`codeBridge`) cuando aporte valor.
- **Ayudas visuales e interactivas:**
  - Incluir diagramas claros o laboratorios interactivos en los apartados centrales (p. ej. Train/Val/Test, Underfitting/Overfitting interactivo, K-Fold/Stratified/Series temporales, Matriz de confusión con círculo interactivo, ROC-AUC interactivo, Data Leakage).
  - Evitar duplicar contenido entre el esquema visual y las tarjetas/fórmulas inferiores: cada definición o ecuación vive en un único lugar (p. ej. las definiciones de VP/FN/FP/VN dentro de la matriz visual y las fórmulas de cada métrica dentro de su propia tarjeta).
  - Para conceptos clave que conviene dominar en profundidad, ofrecer **ejemplos reales concretos en un diálogo opcional** (modal) para mantener limpio el resumen principal.
- **Ejemplos basados en actividades del Máster:**
  - Podemos usar nuestras propias entregas/actividades del Máster como fuente de ejemplos reales **únicamente cuando el enunciado y el dataset sean fijos y comunes para toda la clase** (p. ej. *Wholesale Customers* en clustering de ML U3 o los entornos fijos de Reinforcement Learning en U4).
  - **No** usar casos de estudio elegidos libremente por un grupo/estudiante concreto (donde cada equipo escoge un tema distinto), para que el ejemplo resulte útil y reconocible para todos los compañeros.

---

## 4. Estándares de Preguntas y Tarjetas FSRS

### Formatos permitidos (100 % autocorregibles — SIN autoevaluación subjetiva)
Evitar tarjetas abiertas de tipo *"piensa la respuesta y júzgate tú mismo"*. Usar exclusivamente formatos objetivos integrados en FSRS:

1. **Test de opción única (`type: "mcq"`):**
   - 4 opciones (`A–D`).
   - Mezclar preguntas conceptuales con **`Casos prácticos` (`isScenario: true`)**: *"Dado el escenario X, ¿qué algoritmo / métrica / diagnóstico / estrategia de validación es adecuada y por qué?"*.
2. **Selección múltiple (`type: "multi"`):**
   - Ideal para listas, dimensiones, factores o propiedades múltiples (p. ej. *"Selecciona las 5 dimensiones de evaluación entre estas 8 opciones"* o *"Selecciona los 4 factores de los que depende la división Train/Val/Test"*).
   - Indicar claramente cuántas opciones son correctas o que pueden ser varias; corrección exacta automática.
3. **Emparejar (`type: "match"`):**
   - Exclusivamente **`Término en español (inglés)` → `Descripción / Idea clave`** (sin modo traducción ES ↔ EN).
   - Bloques limpios de 4–5 pares, registrados como tarjeta FSRS para garantizar dominio real de cada combinación.

### Reglas críticas de calidad en las preguntas
- **Equilibrio estricto en la longitud y posición de las opciones (ANTI-SESGO):**
  - **Nunca** hacer que la respuesta correcta sea sistemáticamente la más larga o detallada (objetivo: correcta más larga en ≤ 25–30 % de los MCQs).
  - **Distribuir `correctIndex` de forma equilibrada entre A, B, C y D** (~25 % cada letra) para evitar sesgo posicional.
  - Verificar ambos criterios automáticamente con un script antes de dar por cerrado un tema.
- **Enunciados 100 % autosuficientes:** nunca preguntar por *"la Tabla 3"* o *"el apartado 2.1 del PDF"*.
- **Explicación útil por opción (`optionRationales`) tras responder:**
  - Además de la explicación resumen (`explanation`), incluir `optionRationales` (1 a 1 con cada opción) en todas las preguntas `mcq` y `multi`.
  - Para cada distractor incorrecto, explicar concretamente **qué significa ese término en realidad o por qué falla en ese escenario**, para que cualquier error genere aprendizaje inmediato.
- **Experiencia de práctica y ciencia del aprendizaje (FSRS + Bjork / ICAP):**
  - Practicar siempre en diálogo modal a pantalla completa para evitar cambiar de pestaña y mirar el resumen durante la pregunta.
  - **Aleatorización automática:** tanto el orden de las preguntas como el orden de las opciones de respuesta (en opción única, selección múltiple y ambas columnas de emparejar) se barajan en cada sesión/intento.
  - **Variantes de transferencia (`variants[]`):** en conceptos clave de examen (`mcq`), incluir al menos 1 escenario hermano distinto compartiendo el mismo `card.id` de FSRS. Al repasar (2º/3º intento), la plataforma rota automáticamente a la variante para evaluar transferencia real y no memorización literal del enunciado.
  - **Diagnóstico previo (`Pre-Study Diagnostic`):** marcar 2 preguntas núcleo de apartados distintos con `isPretestCore: true` en cada Tema; junto con 1 bloque de glosario conforman el diagnóstico opcional de 3 preguntas (sin impacto en FSRS) antes de leer.
  - **Calibración de confianza e hipercorrección:** el usuario puede marcar opcionalmente `Seguro / Dudo` antes de responder; los errores de alta confianza reciben alerta de hipercorrección y prioridad automática en **Puntos débiles**.
  - **Packs desbloqueables y recursos de compañeros:** las guías de compañeros y PDFs oficiales se integran en el **Unit Hub** (`resources[]`), y los bancos extra o packs de discriminación intercalada (`No confundir X con Y`) se gestionan como `StudyQuestionPack` desbloqueables/pausables sin alterar el porcentaje de **Dominio base (Core)**.
  - **Telemetría anónima de dificultad:** tras responder cada pregunta, se muestra la distribución anónima de la clase (`Fallo`, `Difícil`, `Bien`, `Fácil`) para detectar preguntas exigentes y enfocar el repaso de examen.
