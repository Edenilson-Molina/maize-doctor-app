# Fase 1, veracidad: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Que la app deje de mostrar datos, promesas y recomendaciones que no son ciertos o que se contradicen.

**Architecture:** Cambios puntuales en pantallas existentes, sin tocar navegación, datos ni modelo. `SEVERITY_GUIDE` queda como única fuente de "qué hacer" y `DiagnosisInfo.recommendations` desaparece.

**Tech Stack:** React Native 0.86, Expo 57, NativeWind, TypeScript, Jest con `@testing-library/react-native`.

**Spec:** `docs/superpowers/specs/2026-11-29-mejora-ui-ux-design.md`, sección "Fase 1".

## Global Constraints

- Leer la documentación de Expo 57 (https://docs.expo.dev/versions/v57.0.0/) antes de usar una API de Expo.
- Trabajar en la rama `fix/ui-veracidad`.
- Todo texto nuevo trata de "usted" y lleva tildes y eñes correctas. Los textos que esta fase no menciona no se tocan.
- Solo comentarios JSDoc. Ningún comentario narrativo.
- Linter solo sobre los archivos modificados: `npx eslint <archivos>`.
- Commits en formato conventional commit, sin líneas `Co-Authored-By` ni atribuciones.
- Cada tarea termina con `npm run typecheck` sin errores.
- Los `render` de las pruebas son asíncronos y se esperan con `await`, como en las pruebas actuales.

## Review Focus

- Hay revisiones guardadas pero ninguna con GPS: el mapa muestra su estado vacío (tarea 1).
- El teléfono no reporta versión instalada: se lee "DoctorMaíz", nunca "null" (tarea 3).
- Un aviso guardado desde una versión anterior sigue pendiente: no se menciona a ningún experto (tarea 4).
- Resultado "Sana": no aparece la advertencia sobre aplicar productos (tarea 5).
- Resultado grave como necrosis letal: sin la tarjeta de recomendaciones, la guía con sus acciones sigue visible (tarea 5).

---

### Task 1: Inicio sin datos inventados y "Ver todo" funcional

**Files:**
- Modify: `src/screens/home/HomeScreen.tsx`
- Test: `src/screens/home/HomeScreen.live.test.tsx`, `src/screens/home/HomeScreen.test.tsx`

**Interfaces:**
- Consumes: `FieldCoverageMap({ scans: MapScan[] })`, que ya muestra "Sin escaneos geolocalizados" con la lista vacía.
- Produces: control "Ver todo" con `accessibilityRole="button"` y `accessibilityLabel="Ver todo"`.

- [ ] **Step 1: Escribir las pruebas que fallan**

En `HomeScreen.live.test.tsx`, reemplazar el mock de `FieldCoverageMap` y agregar la prueba:

```tsx
const mockMapProps = jest.fn();

jest.mock('@/components/FieldCoverageMap', () => ({
  FieldCoverageMap: (props: unknown) => {
    mockMapProps(props);
    return null;
  },
}));

it('leaves the map empty when no saved scan has coordinates', async () => {
  await render(<HomeScreen navigation={{ navigate: jest.fn() } as any} route={{} as any} />);

  expect(mockMapProps).toHaveBeenLastCalledWith(expect.objectContaining({ scans: [] }));
});
```

En `HomeScreen.test.tsx`:

```tsx
it('does not show a made-up field location', async () => {
  const { findByText, queryByText } = await renderHomeScreen();

  await findByText('Hola, Carlos');
  expect(queryByText('Campo Norte, Sector B')).toBeNull();
});

it('opens the history tab from Ver todo', async () => {
  const { findByLabelText } = await renderHomeScreen();

  await fireEvent.press(await findByLabelText('Ver todo'));

  expect(mockTabNavigate).toHaveBeenCalledWith('History');
});
```

- [ ] **Step 2: Verificar que fallan**

Run: `npx jest src/screens/home/HomeScreen`
Expected: FAIL en las tres pruebas nuevas.

- [ ] **Step 3: Implementar en `HomeScreen.tsx`**

En la suscripción de escaneos con coordenadas, llamar `setGeoScans(mapped)` siempre y eliminar la rama que usa `getMockScans()`. La rama `!hasNativeModule` no cambia. Quitar el bloque con icono y texto "Campo Norte, Sector B". Convertir "Ver todo" en un `Pressable` de al menos 48 px de alto que llame `tabNavigation.navigate('History')`.

- [ ] **Step 4: Verificar que pasan**

Run: `npx jest src/screens/home/HomeScreen` y `npm run typecheck`
Expected: PASS y sin errores.

- [ ] **Step 5: Commit**

```bash
git add src/screens/home
git commit -m "fix(home): stop showing invented map points and field location"
```

### Task 2: Inicio de sesión sin funciones ni estados falsos

**Files:**
- Modify: `src/screens/auth/LoginScreen.tsx`
- Test: `src/screens/auth/LoginScreen.test.tsx`

**Interfaces:**
- Produces: nada. La ruta `ForgotPassword` y su pantalla se conservan sin enlace.

- [ ] **Step 1: Cambiar la prueba**

Quitar de `renders all expected elements` la aserción de "¿Olvido su contraseña?" y agregar:

```tsx
it('does not offer or claim anything it cannot do', async () => {
  const { queryByText } = await renderLoginScreen();

  expect(queryByText('¿Olvido su contraseña?')).toBeNull();
  expect(queryByText('Sistema en linea')).toBeNull();
  expect(queryByText('RESILIENCIA & PRECISION')).toBeNull();
  expect(queryByText(/© 2024/)).toBeNull();
});
```

- [ ] **Step 2: Verificar que falla**

Run: `npx jest src/screens/auth/LoginScreen`
Expected: FAIL en la prueba nueva.

- [ ] **Step 3: Quitar de `LoginScreen.tsx` esos cuatro elementos y el import de `Icon` que queda sin uso**

- [ ] **Step 4: Verificar que pasa**

Run: `npx jest src/screens/auth/LoginScreen` y `npm run typecheck`
Expected: PASS y sin errores.

- [ ] **Step 5: Commit**

```bash
git add src/screens/auth
git commit -m "fix(auth): remove dead password link and static status text"
```

### Task 3: Perfil con etiqueta y versión reales

**Files:**
- Modify: `src/screens/profile/ProfileScreen.tsx`
- Test: `src/screens/profile/ProfileScreen.test.tsx`

**Interfaces:**
- Consumes: `Application.nativeApplicationVersion: string | null` de `expo-application`, ya instalado.

- [ ] **Step 1: Escribir las pruebas que fallan**

```tsx
let mockVersion: string | null = '1.4.2';

jest.mock('expo-application', () => ({
  get nativeApplicationVersion() {
    return mockVersion;
  },
}));

describe('ProfileScreen facts', () => {
  beforeEach(() => {
    mockVersion = '1.4.2';
    mockGetImpactStats.mockResolvedValue({ totalScans: 0, totalContributions: 0, totalActivity: 0 });
    mockGetPendingSyncCount.mockResolvedValue(0);
    mockHasMismatch.mockResolvedValue(false);
  });

  it('labels the scan count as analysed photos', async () => {
    const { findByText, queryByText } = await renderProfileScreen();

    expect(await findByText('Fotos analizadas')).toBeTruthy();
    expect(queryByText('Imágenes Validadas')).toBeNull();
  });

  it('shows the installed version', async () => {
    const { findByText, queryByText } = await renderProfileScreen();

    expect(await findByText('DoctorMaíz 1.4.2')).toBeTruthy();
    expect(queryByText(/Agri-Precision/)).toBeNull();
  });

  it('shows only the name when the version is unknown', async () => {
    mockVersion = null;

    const { findByText, queryByText } = await renderProfileScreen();

    expect(await findByText('DoctorMaíz')).toBeTruthy();
    expect(queryByText(/null/)).toBeNull();
  });
});
```

- [ ] **Step 2: Verificar que fallan**

Run: `npx jest src/screens/profile/ProfileScreen`
Expected: FAIL en las tres pruebas nuevas.

- [ ] **Step 3: Implementar en `ProfileScreen.tsx`**

Cambiar "Imágenes Validadas" por "Fotos analizadas". Reemplazar las dos líneas de versión por una sola: `DoctorMaíz {versión}`, o `DoctorMaíz` si es `null`, en un único nodo de texto.

- [ ] **Step 4: Verificar que pasan**

Run: `npx jest src/screens/profile/ProfileScreen` y `npm run typecheck`
Expected: PASS y sin errores.

- [ ] **Step 5: Commit**

```bash
git add src/screens/profile
git commit -m "fix(profile): show real scan label and installed version"
```

### Task 4: Quitar la promesa de revisión por expertos

**Files:**
- Modify: `src/screens/history/ScanDetail.tsx`, `src/screens/home/Contribute.tsx`
- Test: `src/screens/history/ScanDetail.test.tsx`, `src/screens/home/Contribute.test.tsx`

**Interfaces:**
- Consumes: `CorrectionStatus = 'pending' | 'reviewed'`. La rama `reviewed` no cambia.

| Lugar | Hoy | Queda |
|---|---|---|
| Bajo el botón de aviso | Un agrónomo humano revisará la imagen y enviará un veredicto final. | Su aviso queda guardado y nos ayuda a mejorar la app. |
| Tarjeta con aviso pendiente | Estado de Validación / Pendiente | Su aviso / Guardado |
| Línea de tiempo | Agricultor reportó duda | Usted avisó que no es correcto |
| Línea de tiempo pendiente | Esperando revisión de experto / En proceso... | Se elimina |
| Aportar, bajo el botón | Tu contribución será validada por expertos agrónomos. | Gracias. Su foto ayuda a mejorar la app. |

- [ ] **Step 1: Cambiar las pruebas**

En `ScanDetail.test.tsx`, la prueba `hides the form and shows a pending badge once a correction exists` pasa a esperar:

```tsx
expect(await findByText('Su aviso')).toBeTruthy();
expect(await findByText('Guardado')).toBeTruthy();
expect(await findByText('Usted avisó que no es correcto')).toBeTruthy();
expect(queryByText(/experto/i)).toBeNull();
expect(queryByText('¿Dudas con el resultado?')).toBeNull();
```

Y se agrega:

```tsx
it('does not promise an expert review before sending', async () => {
  const { findByText, queryByText } = await renderScanDetail();

  expect(await findByText('Su aviso queda guardado y nos ayuda a mejorar la app.')).toBeTruthy();
  expect(queryByText(/agrónomo/i)).toBeNull();
});
```

En `Contribute.test.tsx`:

```tsx
it('does not promise an expert validation', async () => {
  const { findByText, queryByText } = await renderContribute();

  expect(await findByText('Gracias. Su foto ayuda a mejorar la app.')).toBeTruthy();
  expect(queryByText(/expertos/i)).toBeNull();
});
```

- [ ] **Step 2: Verificar que fallan**

Run: `npx jest src/screens/history/ScanDetail src/screens/home/Contribute`
Expected: FAIL en la prueba modificada y en las dos nuevas.

- [ ] **Step 3: Aplicar la tabla**

El evento "Usted avisó que no es correcto" lleva `last` cuando el estado no es `reviewed`.

- [ ] **Step 4: Verificar que pasan**

Run: `npx jest src/screens/history/ScanDetail src/screens/home/Contribute` y `npm run typecheck`
Expected: PASS y sin errores.

- [ ] **Step 5: Commit**

```bash
git add src/screens/history src/screens/home
git commit -m "fix(feedback): drop the unbacked expert review promise"
```

### Task 5: Una sola fuente de "qué hacer"

**Files:**
- Modify: `src/content/diagnosis.ts`, `src/content/severity.ts`, `src/components/SeverityGuide.tsx`, `src/screens/scan/ScanResult.tsx`, `src/screens/history/HistoryScreen.tsx`
- Test: `src/content/diagnosis.test.ts`, `src/components/SeverityGuide.test.tsx`, `src/screens/scan/ScanResult.test.tsx`

**Interfaces:**
- Produces: `export const SEVERITY_EXPERT_NOTE: string` en `src/content/severity.ts`, con el valor `'Antes de comprar o aplicar un producto, confirme con un técnico agrícola.'`.
- Removes: `DiagnosisInfo.recommendations`.

- [ ] **Step 1: Cambiar las pruebas**

En `diagnosis.test.ts`, quitar las dos aserciones de `recommendations` y la prueba `classes with few training images recommend specialist confirmation`.

En `SeverityGuide.test.tsx`, importando `SEVERITY_EXPERT_NOTE` y `DIAGNOSIS_CLASSES`:

```tsx
it.each(DIAGNOSIS_CLASSES.filter((c) => c !== 'healthy'))(
  'asks to confirm with a technician before applying products for "%s"',
  async (label) => {
    const { findByText } = await render(<SeverityGuide label={label} />);

    expect(await findByText(SEVERITY_EXPERT_NOTE)).toBeTruthy();
  },
);

it('skips the product note for a healthy leaf', async () => {
  const { queryByText } = await render(<SeverityGuide label="healthy" />);

  expect(queryByText(SEVERITY_EXPERT_NOTE)).toBeNull();
});
```

En `ScanResult.test.tsx`, la prueba por clase se renombra a `renders the diagnosis and the action guide for "%s"` y su bucle se reemplaza por:

```tsx
expect(await findByText('¿Qué tan avanzado está?')).toBeTruthy();
expect(queryByText('Recomendaciones')).toBeNull();
```

- [ ] **Step 2: Verificar que fallan**

Run: `npx jest src/content src/components/SeverityGuide src/screens/scan/ScanResult`
Expected: FAIL en las pruebas de la advertencia y en las de `ScanResult` por clase.

- [ ] **Step 3: Implementar**

- `severity.ts`: agregar `SEVERITY_EXPERT_NOTE`.
- `SeverityGuide.tsx`: mostrar la advertencia después de los niveles cuando `label !== 'healthy'`.
- `ScanResult.tsx`: eliminar la tarjeta "Recomendaciones".
- `diagnosis.ts`: eliminar `recommendations` del tipo y de las nueve entradas.
- `HistoryScreen.tsx`: en `getRecommendation`, la rama de severidad media devuelve el texto `'Vigile su cultivo'` en lugar de `info.recommendations[0]`.

- [ ] **Step 4: Verificar toda la suite**

Run: `npm test`, `npm run typecheck` y `npx eslint src/content/diagnosis.ts src/content/severity.ts src/components/SeverityGuide.tsx src/screens/scan/ScanResult.tsx src/screens/history/HistoryScreen.tsx`
Expected: PASS y sin errores.

- [ ] **Step 5: Commit**

```bash
git add src/content src/components src/screens
git commit -m "fix(diagnosis): use the severity guide as the only source of actions"
```
