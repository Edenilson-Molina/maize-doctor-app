# Licencias de código abierto Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sacar la lista de librerías y tipografías de "Licencias y créditos" y mostrarla en una pantalla propia.

**Architecture:** `LicensesScreen` pasa a ser un `ScrollView` con los avisos y un enlace final. La lista se muda a `OpenSourceLicensesScreen`, registrada como ruta oculta del navegador de pestañas igual que `Licenses`.

**Tech Stack:** React Native, Expo, React Navigation, NativeWind, Jest con Testing Library.

**Spec:** `docs/superpowers/specs/2026-11-30-licencias-codigo-abierto-design.md`

## Global Constraints

- Texto del enlace: `Licencias de código abierto`.
- No se modifican `src/content/licenses.ts`, `src/content/thirdPartyLicenses.json` ni `scripts/generate-licenses.js`.
- Comentarios solo como JSDoc.
- Lint únicamente sobre los archivos modificados.

## Review Focus

- Volver atrás desde la lista debe regresar a "Licencias y créditos", no a Perfil.
- La ruta nueva no debe aparecer como pestaña en la barra inferior (`BottomTabBar` la omite al no tener entrada en `TAB_LABELS`).
- Un paquete sin texto de licencia debe seguir mostrando `El paquete no incluye el texto de la licencia.`

---

### Task 1: Pantalla de licencias de código abierto

**Files:**
- Create: `src/screens/profile/OpenSourceLicensesScreen.tsx`
- Create: `src/screens/profile/OpenSourceLicensesScreen.test.tsx`
- Modify: `src/screens/profile/LicensesScreen.tsx`
- Modify: `src/screens/profile/LicensesScreen.test.tsx`
- Modify: `src/navigation/types.ts`
- Modify: `src/navigation/RootNavigator.tsx`
- Modify: `THIRD_PARTY_NOTICES.md`

**Interfaces:**
- Produces: `export function OpenSourceLicensesScreen()`, ruta `OpenSourceLicenses: undefined` en `AppTabParamList`.

- [ ] **Step 1: Escribir las pruebas**

En `OpenSourceLicensesScreen.test.tsx`, mover la prueba `ships a license text for the font packages and reveals it on demand` desde `LicensesScreen.test.tsx`, renderizando `<OpenSourceLicensesScreen />`, y añadir:

```tsx
it('says so when a package ships no license text', async () => {
  const bare = licenses.packages.find((p) => p.text === null);
  const { findByLabelText, findByText } = await render(<OpenSourceLicensesScreen />);

  await fireEvent.press(await findByLabelText(`${bare?.name} ${bare?.version}`));
  expect(await findByText(/El paquete no incluye el texto de la licencia\./)).toBeTruthy();
});
```

Si la lista virtualizada no monta ese paquete en la prueba, simular `licenses.packages` con `jest.mock`.

En `LicensesScreen.test.tsx`, simular `useNavigation` de `@react-navigation/native` con un `mockNavigate` y añadir:

```tsx
it('links to the open source licenses without listing them', async () => {
  const { findByLabelText, queryByText } = await render(<LicensesScreen />);

  expect(queryByText(licenses.packages[0].name)).toBeNull();
  await fireEvent.press(await findByLabelText('Licencias de código abierto'));
  expect(mockNavigate).toHaveBeenCalledWith('OpenSourceLicenses');
});
```

- [ ] **Step 2: Ejecutar y ver que fallan**

Run: `npx jest src/screens/profile`
Expected: FAIL, no existe `./OpenSourceLicensesScreen` ni la etiqueta `Licencias de código abierto`.

- [ ] **Step 3: Crear `OpenSourceLicensesScreen`**

Mover `LibraryLicense`, `LibraryRow` y el `FlatList` desde `LicensesScreen.tsx`, sin cabecera y con `contentContainerClassName="px-container-padding pb-16"`.

- [ ] **Step 4: Recortar `LicensesScreen`**

`ScrollView` con las mismas clases. Sustituir el título `Librerías y tipografías` por un `Pressable` con `accessibilityRole="link"`, `accessibilityLabel="Licencias de código abierto"`, `className="justify-center min-h-touch-target mt-6"`, texto `font-body text-body-md text-primary underline`, que navegue a `OpenSourceLicenses` con `useNavigation<BottomTabNavigationProp<AppTabParamList>>()`.

- [ ] **Step 5: Registrar la ruta**

Añadir `OpenSourceLicenses: undefined` a `AppTabParamList` y un `AppTabs.Screen` con `tabBarButton: () => null` y `TopAppBar` cuyo `onBack` haga `navigation.navigate('Licenses')`.

- [ ] **Step 6: Actualizar `THIRD_PARTY_NOTICES.md`**

La ruta pasa a `Perfil > Licencias y créditos > Licencias de código abierto`; unir en una sola línea los párrafos cortados a mano del archivo.

- [ ] **Step 7: Verificar**

Run: `npx jest src/screens/profile src/content` → PASS
Run: `npm run typecheck` → sin errores
Run: `npx eslint src/screens/profile src/navigation/types.ts src/navigation/RootNavigator.tsx` → sin errores

- [ ] **Step 8: Commit (solo si el usuario lo pide)**

`feat(licenses): move open source licenses to their own screen`
